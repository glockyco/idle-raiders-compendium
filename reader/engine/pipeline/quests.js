import { parseExpressionAt } from "acorn";
import assert from "node:assert/strict";
import { sha } from "../archive.js";
import { gameSource } from "./table.js";
export function questDefinitions(entries) {
  const file = [...entries.keys()].find((k) =>
      /^web\/assets\/index-[^/]+\.js$/.test(k),
    ),
    raw = gameSource(entries),
    refs = [];
  function expression(marker, skip = 0) {
    const start = raw.indexOf(marker);
    assert(start >= 0 && start === raw.lastIndexOf(marker), marker);
    const seq = parseExpressionAt(raw, start + skip, { ecmaVersion: "latest" }),
      n = seq.type === "SequenceExpression" ? seq.expressions[0] : seq;
    refs.push([n.start, n.end, sha(raw.slice(n.start, n.end))]);
    return n;
  }
  const prop = (v, k) => v.properties.find((p) => p.key?.name === k)?.value;
  function literal(n, spread) {
    assert(n);
    if (n.type === "TemplateLiteral" && !n.expressions.length)
      return n.quasis[0].value.cooked;
    if (n.type === "Literal") return n.value;
    if (n.type === "UnaryExpression" && n.operator === "!")
      return !literal(n.argument);
    if (n.type === "ArrayExpression") return n.elements.map((v) => literal(v));
    if (n.type === "ObjectExpression") {
      const obj = {};
      for (const p of n.properties) {
        if (p.type === "SpreadElement") {
          assert(spread);
          Object.assign(obj, spread(p.argument));
          continue;
        }
        assert(!p.computed && !p.method && p.kind === "init");
        const k = p.key.name ?? p.key.value;
        assert(!Object.hasOwn(obj, k));
        obj[k] = literal(p.value);
      }
      return obj;
    }
    throw Error("Unsupported quest value " + n.type + " at " + n.start);
  }
  const quests = new Map();
  function add(id, kind, fields = {}) {
    assert(!quests.has(id));
    quests.set(id, { id, kind, previous: [], reward: {}, ...fields });
  }
  for (const v of expression("[{name:`RallyYourRaiders`,options:").elements) {
    const id = literal(prop(v, "name"));
    if (id === "LayFoundations") continue;
    const reward = prop(prop(v, "options"), "reward"),
      requires = prop(v, "dependsOn"),
      scroll = prop(v, "scroll");
    add(id, "story", {
      previous: requires ? literal(requires) : [],
      scroll: scroll ? literal(scroll) : false,
      reward: reward ? literal(reward) : {},
    });
  }
  const aliases = literal(expression("{crypt:`Crypt`,LairOfTheSeer:")),
    optional = new Set();
  for (const marker of [
    "[{name:`Crypt`,mapKey:`crypt`,bossTypes:",
    "[{name:`Lair of the Seer`,mapKey:`LairOfTheSeer`,bossTypes:",
  ])
    for (const d of expression(marker).elements) {
      const o = prop(d, "optional");
      if (o && literal(o)) optional.add(aliases[literal(prop(d, "mapKey"))]);
    }
  const ids = expression(
    "{Crypt:{name:`Crypt`,difficultyLevel:",
  ).properties.map((v) => v.key.name);
  const extras = literal(
    expression("{MountainRefuge:[`MaxActiveRaiderUpgrades`]"),
  );
  const base = literal(
    expression("{Crypt:[`BuildingPlanGodsFingerTower`]"),
    (v) => {
      assert(
        raw.includes(v.name + "={MountainRefuge:[`MaxActiveRaiderUpgrades`]"),
      );
      return extras;
    },
  );
  assert(raw.includes("new Set([`BuildingPlanGodsFingerTower`])"));
  for (const [i, id] of ids.entries()) {
    const items = (base[id] ?? []).filter(
      (x) => x !== "BuildingPlanGodsFingerTower",
    );
    const next =
      !optional.has(id) && ids.slice(i + 1).find((x) => !optional.has(x));
    if (next) items.push(next);
    add("ClearRaid" + id, "raid", {
      raid: id,
      optional: optional.has(id),
      reward: { items },
    });
  }
  const port = "icy_caverns_r1";
  const portNode = expression(port + ":{active:", port.length + 1);
  assert(literal(prop(portNode, "active")));
  const reach = literal(prop(portNode, "reach"));
  assert.equal(reach.mode, "mainLine");
  assert(ids.includes(reach.after));
  add("ClearRaid" + port, "raid", { raid: port, port: true, reach });
  for (const k of literal(
    expression("[`townhall`,`craftinghouse`,`scholarsTower`"),
  ))
    add("PlaceBuilding" + k, "building", { building: k, xpShare: 0.5 });
  const gates = literal(expression("[10,20,35,50,65,80,95,110,125]")),
    hireIds = literal(expression("[2,3,4,5,6,7,8,9,10];function"));
  for (const i of hireIds)
    add("HireRaider" + i, "hire", {
      partyRequired: i - 1,
      farmKills: gates[i - 2],
    });
  const overrides = literal(expression("{AquireKnowledge:{reward:")),
    custom = literal(expression("{enterRaid_q1:{description:"));
  for (const [id, v] of Object.entries(custom))
    add(id, v.kind, {
      previous: v.after ? [v.after] : [],
      ...(v.building
        ? { building: v.building, count: v.count }
        : { raid: v.raid }),
    });
  const claims = literal(expression("{RallyYourRaiders:{pick:"), (node) => {
    assert.equal(node.type, "CallExpression");
    return Object.fromEntries(
      hireIds.map((i) => ["HireRaider" + i, { raider: true }]),
    );
  });
  for (const [id, spec] of Object.entries({ ...overrides, ...custom }))
    claims[id] = spec.reward;
  for (const [id, claim] of Object.entries(claims)) {
    assert(quests.has(id));
    quests.get(id).claim = claim;
  }
  add(
    literal(expression("`MercenaryAdventuresExperiencedBandit`")),
    "adventure",
  );
  return { file, refs, quests: [...quests.values()] };
}
