import { parse } from "acorn";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
const sha = bytes => createHash("sha256").update(bytes).digest("hex");

// Only interpret data literals. Unknown expressions remain visible in the audit.
function value(n) {
  if (!n) return undefined;
  switch (n.type) {
    case "Literal":
      return n.value;
    case "TemplateLiteral":
      if (!n.expressions.length) return n.quasis[0].value.cooked;
      break;
    case "MemberExpression":
      if (!n.computed) return n.property.name;
      break;
    case "UnaryExpression":
      if (n.operator === "-") return -value(n.argument);
      if (n.operator === "!") return !value(n.argument);
      break;
    case "BinaryExpression":
      if (n.operator === "/") return value(n.left) / value(n.right);
      break;
    case "ArrayExpression":
      return n.elements.map(value);
    case "ObjectExpression":
      return Object.fromEntries(
        n.properties.map((p) => [key(p), value(p.value)]),
      );
  }
  return { unresolved: n.start };
}
const key = (p) => p?.key?.name ?? p?.key?.value;
const prop = (n, k) => n.properties.find((p) => key(p) === k)?.value;
function visit(n, fn) {
  if (!n?.type) return;
  fn(n);
  for (const child of Object.values(n)) {
    if (Array.isArray(child)) for (const c of child) visit(c, fn);
    else if (child?.type) visit(child, fn);
  }
}
function chain(node) {
  const calls = Object.create(null);
  while (
    node?.type === "CallExpression" &&
    node.callee.type === "MemberExpression"
  ) {
    const name = node.callee.property.name;
    (calls[name] ??= []).unshift(node.arguments.map(value));
    node = node.callee.object;
  }
  return calls;
}
export function definitions(src, workshop) {
  const levels = new Map(),
    scaling = {};
  const readLevel = (n) => {
    if (n.type === "Literal") return n.value;
    if (n.type === "Identifier") return levels.get(n.name);
    if (n.type === "BinaryExpression" && ["+", "-"].includes(n.operator))
      return (
        readLevel(n.left) + (n.operator === "+" ? 1 : -1) * readLevel(n.right)
      );
    if (n.type === "MemberExpression" && n.property.name === "itemLevel")
      return scaling.tiers[n.object.property.value]?.itemLevel;
  };
  const flags = {},
    tuning = {};
  // Either file can hold these rows.
  function readTuning(n) {
    if (n.type !== "Property" || n.value.type !== "ObjectExpression") return;
    if (["legacy", "adventures", "div"].every((k) => prop(n.value, k)))
      tuning[key(n)] = value(n.value);
  }
  visit(
    parse(workshop, { ecmaVersion: "latest", sourceType: "module" }),
    (n) => {
      readTuning(n);
      if (n.type === "ObjectExpression") {
        if (prop(n, "TANK_MAX_HP")) scaling.attrs = value(n);
        if (prop(n, "ADD") && prop(n, "EXP")) scaling.operations = value(n);
        if (
          prop(n, 9)?.type === "ObjectExpression" &&
          prop(prop(n, 9), "itemLevel")
        )
          scaling.tiers = value(n);
        if (prop(n, "maxHpTank") && prop(n, "damage"))
          scaling[value(prop(n, "maxHp")) > 100 ? "base" : "slope"] = value(n);
        if (
          prop(n, "Warrior")?.type === "ObjectExpression" &&
          prop(prop(n, "Warrior"), "energyGainModifier")
        )
          scaling[
            value(prop(prop(n, "Warrior"), "energyGainModifier")) >= 1
              ? "baseClass"
              : "slopeClass"
          ] = value(n);
      }
      if (
        n.type === "Property" &&
        n.value.type === "ObjectExpression" &&
        prop(n.value, "mode") &&
        prop(n.value, "built")
      ) {
        flags[key(n)] = value(prop(n.value, "mode"));
      }
    },
  );
  const tree = parse(src, { ecmaVersion: "latest", sourceType: "module" });
  const gear = {},
    variants = {},
    loot = {},
    lootRules = {},
    books = {},
    farms = [],
    encounters = {},
    raids = {},
    portRaids = [],
    mapKeys = {},
    bosses = {},
    overrides = {};
  const strings = new Map(),
    evidence = {},
    rules = {};
  let contract, step, exclude;
  const mark = (name, n) => {
    evidence[name] = {
      start: n.start,
      end: n.end,
      hash: sha(src.slice(n.start, n.end)),
    };
  };
  const procConstants = new Map();
  visit(tree, (n) => {
    readTuning(n);
    if (
      n.type === "BlockStatement" &&
      n.body[0]?.type === "VariableDeclaration" &&
      n.body[0].declarations.length === 1
    ) {
      const decl = n.body[0].declarations[0];
      if (
        decl.init?.type === "Literal" &&
        typeof decl.init.value === "number" &&
        n.body[1]?.type === "ExpressionStatement"
      ) {
        const expr = n.body[1].expression;
        const build = expr.arguments?.[0]?.body;
        if (
          build?.type === "CallExpression" &&
          build.callee.property?.name === "build"
        ) {
          const call = findCall(build, "proc"),
            arg = call?.arguments[0];
          if (arg?.type === "Identifier" && arg.name === decl.id.name)
            procConstants.set(arg.start, decl.init.value);
        }
      }
    }
    if (n.type === "TemplateLiteral" && n.expressions.length === 0) {
      const literal = value(n);
      if (literal?.startsWith("Kakto1Raid.") && literal.includes(".pharao.")) {
        lootRules.enabled = literal.split(".");
        mark("enabledLoot", n);
      }
    }
    if (
      n.type === "VariableDeclarator" &&
      n.init?.type === "MemberExpression" &&
      n.init.property.name === "itemLevel" &&
      n.init.object.computed
    ) {
      const lvl = readLevel(n.init);
      if (Number.isFinite(lvl)) levels.set(n.id.name, lvl);
    }
    if (
      n.type === "VariableDeclaration" &&
      n.declarations.some((d) => d.init?.property?.name === "itemLevel")
    ) {
      for (const d of n.declarations)
        if (d.init?.type === "Literal" && typeof d.init.value === "number")
          levels.set(d.id.name, d.init.value);
    }
    if (
      n.type === "ObjectExpression" &&
      n.properties.some(
        (p) =>
          p.computed && key(p) == null && p.key?.property?.name === "ARTIFACT",
      ) &&
      src.slice(n.end, n.end + 65).includes("TANK_MAX_HP") &&
      n.properties.every((p) => p.value?.type === "Literal")
    ) {
      scaling.rarity = Object.fromEntries(
        n.properties.map((p) => [p.key.property.name, p.value.value]),
      );
    }

    if (
      n.type === "VariableDeclarator" &&
      n.init?.type === "TemplateLiteral" &&
      n.id.name
    ) {
      const v = value(n.init);
      if (typeof v === "string") strings.set(n.id.name, v);
    }
    if (n.type === "PropertyDefinition" && key(n) === "PER_LEVEL")
      step = value(n.value);
    if (
      n.type === "PropertyDefinition" &&
      key(n) === "BLACKLIST" &&
      src.slice(n.start, n.end).includes("MIN_ENERGY")
    )
      exclude = value(n.value);
    if (
      n.type === "MethodDefinition" &&
      ["getUpgradedValueForAttribute", "handleKill"].includes(key(n))
    ) {
      const code = src.slice(n.start, n.end);
      if (key(n) === "handleKill" && !code.includes("HolyOrderChurchWarriors"))
        return;
      rules[key(n)] = code;
      mark(key(n), n);
    }
    // Some builders add optional modifiers between assignment and build().
    if (n.type === "VariableDeclarator" && n.init?.type === "CallExpression") {
      const c = chain(n.init),
        id = c.name?.[0][0];
      if (c.isEquipment && typeof id === "string") {
        const tail = src.slice(n.end, n.end + 1000).split(".build()")[0];
        gear[id] = {
          id,
          title: tail.match(/\.title\(`([^`]+)`/)?.[1],
          texture: c.texture?.[0][0],
          class: c.class?.[0][0],
          rarity: c.rarity?.[0][0],
          modifiers: c.modifier ?? [],
          offset: n.start,
          conditionalModifiers: "Requires runtime resolution",
        };
      }
    }
    if (n.type === "CallExpression" && n.callee.property?.name === "build") {
      const c = chain(n),
        id = c.name?.[0][0];
      if (typeof id !== "string") return;
      if (id === "MercenaryContractHolyWarrior")
        contract = c.usableEffect[0][0];
      if (c.isAbilitySkill || c.isAbilitySkillLeveled) {
        const [skill, kind, defaults, mods] = (c.isAbilitySkill ??
          c.isAbilitySkillLeveled)[0];
        const range = c.setLevelRange?.[0];
        for (let rank = 1; rank <= (range ? range[1] - range[0] : 1); rank++) {
          const options = { ...defaults };
          for (const { attribute, operation, value } of [
            ...(mods?.[rank - 2] ?? []),
          ].reverse()) {
            if (!Object.hasOwn(options, attribute)) continue;
            const base = options[attribute];
            assert(["ADD", "MUL", "EXP"].includes(operation), operation);
            options[attribute] =
              operation === "ADD"
                ? base + value
                : operation === "MUL"
                  ? base * value
                  : base ** value;
          }
          if (Object.hasOwn(scaling.attrs, options.attribute))
            options.attribute = scaling.attrs[options.attribute];
          if (Object.hasOwn(scaling.operations, options.operator))
            options.operator = scaling.operations[options.operator];
          const name = range ? id + "Level" + rank : id;
          const title = c.title?.[0][0];
          books[name] = {
            skill,
            kind,
            options,
            title: rank === 1 ? title : title + " Level " + rank,
            texture: c.texture?.[0][0],
            class: c.class?.[0][0] ?? null,
          };
        }
      }
      if (!c.isEquipment) return;
      const one = (k) => c[k]?.[0][0];
      const resolve = (x) =>
        x?.unresolved
          ? (strings.get(src.slice(x.unresolved).match(/^[\w$]+/)?.[0]) ?? x)
          : x;
      gear[id] = {
        id,
        title: resolve(one("title")),
        texture: resolve(one("texture")),
        class: one("class"),
        rarity: one("rarity"),
        set: one("setItem"),
        weaponAnimation: Object.entries({
          onehanded: "1h",
          twohanded: "2h",
          bow: "bow",
          crossbow: "crossbow",
          spear: "spear",
          staff: "staff",
          dagger: "dagger",
        }).find(([name]) => c[name])?.[1],
        procs: c.proc?.map(([probability = 1, side = "OFFENSIVE", effect]) => ({
          probability:
            procConstants.get(probability?.unresolved) ?? probability,
          side,
          effect: effect?.attribute
            ? {
                ...effect,
                attribute: scaling.attrs[effect.attribute],
                operator: scaling.operations[effect.operator],
              }
            : effect,
        })),
        generated: one("itemLevelModifiers"),
        itemLevel: c.itemLevel
          ? readLevel(findCall(n, "itemLevel").arguments[0])
          : undefined,
        modifiers: c.modifier ?? [],
        offset: n.start,
      };
    }
    if (
      n.type === "Property" &&
      key(n) &&
      n.value.type === "ObjectExpression"
    ) {
      const obj = n.value,
        id = key(n);
      if (
        prop(obj, "encounters") &&
        prop(obj, "placement") &&
        prop(obj, "bossTypes") &&
        value(prop(obj, "active")) === true
      ) {
        const {
          map,
          name,
          difficultyLevel,
          encounters: groups,
          placement,
          bossTypes,
          icon,
          bounty = true,
        } = value(obj);
        portRaids.push({
          id,
          map: id,
          mapAsset: "port/" + map,
          name,
          difficultyLevel,
          groups,
          placement,
          bossTypes,
          icon,
          bounty,
        });
        mark(id + "Raid", obj);
      }
      if (prop(obj, "difficultyLevel") && prop(obj, "tier"))
        raids[id] = value(obj);
      if (value(prop(obj, "kind")) === "gear" && prop(obj, "from"))
        variants[id] = value(obj);
      if (
        prop(obj, "div") &&
        prop(obj, "fields") &&
        ["pharao", "anubis", "sarkophagus"].includes(id)
      ) {
        overrides[id] = value(obj);
        mark(id + "Override", obj);
      }
    }
    if (n.type !== "ObjectExpression") return;
    if (
      prop(n, "mapKey") &&
      Number.isInteger(value(prop(n, "legacyIndex"))) &&
      prop(n, "monsterTypes")
    )
      farms.push(value(n));
    if (prop(n, "maxHp") && prop(n, "type")) {
      const id = value(prop(n, "type"));
      if (["pharao", "anubis", "sarkophagus"].includes(id)) {
        const take = [
          "maxHp",
          "damage",
          "reach",
          "activeSkills",
          "movementSpeed",
        ];
        bosses[id] = Object.fromEntries(
          take.map((k) => [k, value(prop(n, k))]),
        );
        mark(id + "Base", n);
      }
    }
    for (const [name, a, b] of [
      ["metadata", "raid_krampus", "raidmob_ele"],
      ["overrides", "blue_witch_copy1", "anubis"],
      ["copies", "blue_witch_copy1", "slimey_copy3"],
    ]) {
      if (prop(n, a) && prop(n, b) && prop(n, a).type === "ObjectExpression") {
        lootRules[name] = value(n);
        mark("loot_" + name, n);
      }
    }
    if (prop(n, "rageEssence")?.type === "ArrayExpression")
      lootRules.shared = value(n);
    if (prop(n, "crypt") && Array.isArray(value(prop(n, "crypt"))?.[0]))
      Object.assign(encounters, value(n));
    if (prop(n, "tombofthepharao")) {
      const sample = value(prop(n, "tombofthepharao"));
      if (Array.isArray(sample?.[0])) Object.assign(encounters, value(n));
      if (sample === "TombOfThePharao") Object.assign(mapKeys, value(n));
    }
    if (prop(n, "pharao")?.type === "ArrayExpression" && prop(n, "anubis")) {
      for (const p of n.properties)
        if (p.value?.type === "ArrayExpression") loot[key(p)] = value(p.value);
      mark("loot", n);
    }
  });
  for (const g of Object.values(gear))
    if (g.generated) g.modifiers = [...generate(g, scaling), ...g.modifiers];
  const gauntlets = gear.Tier4RareMageGloves;
  if (gauntlets?.conditionalModifiers) {
    const body = src.slice(gauntlets.offset).split(".build()")[0];
    const tuningValue = (id) => {
      const row = tuning[id];
      assert(row && flags[row.div] === "adventures" && body.includes(id), id);
      return row.adventures;
    };
    for (const modifier of gauntlets.modifiers) {
      const offset = modifier[1].unresolved;
      const id = src.slice(offset, offset + 120).match(/^\w+\(`(\w+)`\)/)?.[1];
      modifier[1] = tuningValue(id);
    }
    assert(body.includes(".ENERGY_REGENERATION,"));
    const regen = tuningValue("frostsageGauntletsManaRegen");
    if (regen !== null)
      gauntlets.modifiers.push(["ENERGY_REGENERATION", regen, "ADD"]);
    delete gauntlets.conditionalModifiers;
  }
  const kill = rules.handleKill;
  assert(
    kill?.includes("Tier7UncommonWarriorSword") &&
      kill.includes("MercenaryContractHolyWarrior"),
  );
  assert(
    contract?.mercenaryId === "HolyWarrior" &&
      contract.kind === "unlockMercenary",
  );
  assert(step > 0 && exclude?.includes("MIN_ENERGY"));
  const raidList = Object.entries(mapKeys)
    .filter(([, id]) => raids[id])
    .map(([map, id]) => ({ id, map, ...raids[id], groups: encounters[map] }));
  raidList.push(...portRaids);
  const data = {
    scaling,
    flags,
    tuning,
    gear,
    variants,
    loot,
    lootRules,
    books,
    farms,
    raidList,
    encounters,
    bosses,
    overrides,
    contract,
    wair: { step, exclude },
    evidence,
  };
  return { data, rules };
}

function findCall(node, name) {
  while (node?.type === "CallExpression") {
    if (node.callee.property?.name === name) return node;
    node = node.callee.object;
  }
}

// The builder treats health as a separate budget. Other stats share the remainder.
function generate(g, t) {
  const level = g.itemLevel,
    attrs = g.generated;
  assert(Number.isFinite(level) && Array.isArray(attrs), g.id);
  const cls = Array.isArray(g.class) ? g.class[0] : (g.class ?? "Warrior");
  const points =
    Math.max(0, level - 100) + level * (t.rarity[g.rarity ?? "NORMAL"] - 1);
  const share =
    1 /
    (attrs.length -
      Number(attrs.includes("MAX_HP") || attrs.includes("TANK_MAX_HP")));
  return attrs.map((key) => {
    const attr = t.attrs[key],
      hp = key === "TANK_MAX_HP" || key === "MAX_HP",
      def = key === "ALL_DEFENSE_MODIFIER";
    const base = t.baseClass[cls]?.[attr] || t.base[attr] || 0;
    const rate = t.slopeClass[cls]?.[attr] || t.slope[attr] || 0;
    const amount = base + rate * points;
    assert(attr && Number.isFinite(amount), g.id + " " + key);
    return [
      hp ? "MAX_HP" : key,
      hp ? amount : def ? 1 - amount * share : amount * share,
      def ? "EXP" : "ADD",
    ];
  });
}
