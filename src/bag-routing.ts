import { items, itemRouting } from "./rules.ts";

// The saved rarity enum is not in increasing rarity order.
const grades = [0, 3, 1, 2];
export function bagFacts(key: string) {
  const [id, enchant] = key.split("/");
  const item = items[id],
    book = item.kind === "Skills";
  const routing = itemRouting[id];
  return {
    kind: book ? "books" : "equipment",
    tier: routing.tier,
    rarity: routing.rarity,
    class: item.allowed.length === 4 ? [] : item.allowed,
    name: item.name,
    weapon: routing.weapon ?? "none",
    set: !!item.set,
    unique: !!item.unique,
    enhanced: false,
    bookLevel: routing.level,
    skillType: item.rarity === "PASSIVE" ? "passive" : "active",
    enchanted: !!enchant,
  };
}
type Facts = ReturnType<typeof bagFacts>;
type Group = { from: number; to: number; auto?: boolean };
type Rule = [
  boolean,
  string,
  number,
  number,
  [keyof Facts, string, unknown][],
  string?,
];
type Settings = {
  rules?: Rule[];
  groups: Group[];
  rest: number[];
  general?: { auto?: boolean };
};
const bag = (n: number) => Number.isInteger(n) && n >= 0 && n < 12;
function supported(kind: string, c: Rule[4][number]) {
  if (!Array.isArray(c) || c.length !== 3) return false;
  const [attr, op, v] = c;
  const book = kind === "books";
  const choice = (options: string[]) =>
    ["is", "isNot"].includes(op) &&
    typeof v === "string" &&
    options.includes(v);
  switch (attr) {
    case "class":
      return choice([
        "Warrior",
        "Archer",
        "Mage",
        "Priest",
        "none",
        ...(book ? ["Mercenary"] : []),
      ]);
    case "name":
      return (
        ["contains", "notContains"].includes(op) &&
        typeof v === "string" &&
        v.length <= 40
      );
    case "weapon":
      return (
        !book &&
        choice([
          "1h",
          "2h",
          "bow",
          "crossbow",
          "spear",
          "dagger",
          "staff",
          "none",
        ])
      );
    case "skillType":
      return book && choice(["active", "passive"]);
    case "unique":
    case "enhanced":
    case "set":
    case "enchanted":
      return (
        book === (attr === "enchanted") && op === "is" && typeof v === "boolean"
      );
    case "tier":
    case "rarity":
    case "bookLevel": {
      if (attr === "bookLevel" && !book) return false;
      const valid = (n: unknown) =>
        typeof n === "number" &&
        Number.isInteger(n) &&
        n >= (attr === "bookLevel" ? 1 : 0) &&
        n <= (attr === "tier" ? 16 : 3);
      if (op === "oneOf")
        return (
          attr !== "bookLevel" &&
          Array.isArray(v) &&
          v.length > 0 &&
          v.every((n, i) => valid(n) && (!i || n > v[i - 1]))
        );
      return [">=", "=", "!=", "<", "<=", ">"].includes(op) && valid(v);
    }
    default:
      return false;
  }
}
function match(f: Facts, [attr, op, v]: Rule[4][number]) {
  const value = f[attr];
  if (attr === "class")
    return (
      (v === "none" ? !f.class.length : f.class.includes(String(v))) !==
      (op === "isNot")
    );
  if (attr === "name")
    return (
      f.name.toLowerCase().includes(String(v).toLowerCase()) !==
      (op === "notContains")
    );
  if (op === "oneOf") return Array.isArray(v) && v.includes(value);
  if (typeof value === "number" && typeof v === "number") {
    const a = attr === "rarity" ? grades.indexOf(value) : value,
      b = attr === "rarity" ? grades.indexOf(v) : v;
    switch (op) {
      case ">=":
        return a >= b;
      case "<=":
        return a <= b;
      case "<":
        return a < b;
      case ">":
        return a > b;
    }
  }
  return (value === v) !== ["!=", "isNot"].includes(op);
}
// New stacks try the destination, the whole group spanning it, then
// eligible overflow bags and their groups. Last resort is any free slot.
export function bagRouter(s: Settings, slots: Map<number, string>) {
  if (
    !s ||
    s.general?.auto ||
    !Array.isArray(s.groups) ||
    !Array.isArray(s.rest) ||
    !s.rest.every(bag)
  )
    return;
  let next = 0;
  for (const g of s.groups) {
    if (!g || g.auto || g.from !== next || !bag(g.to) || g.to < next) return;
    next = g.to + 1;
  }
  if (next !== 12) return;
  const rules = s.rules ?? [];
  if (!Array.isArray(rules) || rules.length > 20) return;
  for (const rule of rules) {
    if (!Array.isArray(rule)) return;
    const [on, kind, a, b, conditions] = rule;
    if (on !== true || !["equipment", "books"].includes(kind)) continue;
    if (
      !bag(a) ||
      !bag(b) ||
      a > b ||
      !Array.isArray(conditions) ||
      conditions.length > 4 ||
      conditions.some((c) => !supported(kind, c))
    )
      return;
  }
  const free = (from: number, to: number) => {
    for (let i = from * 96; i < (to + 1) * 96; i++) if (!slots.has(i)) return i;
  };
  return (key: string) => {
    const f = bagFacts(key);
    for (const [on, kind, a, b, conditions, overflow] of rules) {
      if (
        on !== true ||
        kind !== f.kind ||
        !conditions.every((c) => match(f, c))
      )
        continue;
      const group = (n: number) =>
        s.groups.find((g) => g.from <= n && g.to >= n)!;
      const slot = free(a, b) ?? free(group(a).from, group(b).to);
      if (slot !== undefined) return slot;
      if (overflow === "rest") break;
    }
    for (const g of s.groups) {
      let eligible = false;
      for (let i = g.from; i <= g.to; i++)
        if (s.rest.includes(i)) {
          eligible = true;
          const slot = free(i, i);
          if (slot !== undefined) return slot;
        }
      if (eligible && g.to > g.from) {
        const slot = free(g.from, g.to);
        if (slot !== undefined) return slot;
      }
    }
    return free(0, 11);
  };
}
