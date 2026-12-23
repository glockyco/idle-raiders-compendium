import { restore } from "../archive.js";
import { snapshot } from "../runtime.js";
import { parseExpressionAt } from "acorn";
import assert from "node:assert/strict";
import fs from "node:fs";
function value(n) {
  switch (n.type) {
    case "ObjectExpression":
      return Object.fromEntries(
        n.properties.map((p) => [p.key.name ?? p.key.value, value(p.value)]),
      );
    case "ArrayExpression":
      return n.elements.map(value);
    case "Literal":
      return n.value;
    case "TemplateLiteral":
      assert.equal(n.expressions.length, 0);
      return n.quasis[0].value.cooked;
    case "UnaryExpression":
      if (n.operator === "!") return !value(n.argument);
      if (n.operator === "-") return -value(n.argument);
  }
  throw Error(n.type);
}
const { entries, meta } = restore(snapshot);
const js = [...entries]
  .find(([k]) => /^web\/assets\/index-[^/]+\.js$/.test(k))[1]
  .toString();
function read(start) {
  let pos = js.indexOf(start);
  assert(pos > 0);
  let node = parseExpressionAt(js, pos, { ecmaVersion: "latest" });
  return value(node.expressions?.[0] ?? node);
}
const m = read("{Bandit:{addedCards:");
const a = JSON.parse(fs.readFileSync("private/publication-acquisition.json"));
const d = JSON.parse(fs.readFileSync("../compendium/src/catalog.json"));
assert.equal(a.hash, meta.asar);
assert.equal(d.build, meta.build);
const rows = read("{anubis:{extra:");
const available = d.raids.flatMap((r) => [
  ...new Set(r.spawns.map((s) => s.type)),
]);
const extra = [...new Set(available)].flatMap((type) =>
  (rows[type]?.extra ?? []).map(({ item: id, chance, amount }) => ({
    type,
    id,
    chance,
    amount,
  })),
);
assert.deepEqual(extra, a.extra);
// Validate the detailed definitions against the observed levels before publication.
const observed = JSON.parse(fs.readFileSync("private/merc-levels.json")).find(
  (row) => row.hash === meta.asar,
).data;
assert.deepEqual(
  Object.keys(observed),
  d.kits.map((k) => k.id),
);
assert.deepEqual(Object.keys(m).sort(), Object.keys(observed).sort());
const milestones = Object.fromEntries(
  Object.entries(m).map(([id, t]) => {
    const list = t.milestones
      .map(({ level, title, text, kind }) => ({ level, title, text, kind }))
      .sort((a, b) => a.level - b.level || a.title.localeCompare(b.title));
    assert.deepEqual(
      list.map(({ level, title }) => ({ level, title })),
      observed[id].milestones.map(({ level, title }) => ({ level, title })),
    );
    return [id, list];
  }),
);
assert.deepEqual(a.plans, [
  { type: "werewolfboss", id: "BuildingPlanEternalArchive", chance: 1 },
]);
const adventurePlans = a.buildings
  .filter((b) => b.via === "adventure")
  .map(({ id, kind }) => ({ id, kind }));
assert.equal(adventurePlans.length, 30);
assert.equal(a.starting, "SkillbookFireballActiveLevel1");
assert.equal(a.pelts.length, 9);
for (const row of [...adventurePlans, ...a.pelts])
  assert(d.resources[row.id ?? row.item]);
const output = {
  adventurePlans,
  pelts: a.pelts,
  build: meta.build,
  plans: a.plans,
  extra,
  summon: a.summon,
  config: a.config,
  cooldown: a.cooldown,
  milestones,
};
fs.writeFileSync(
  "../compendium/src/verified.json",
  JSON.stringify(output) + "\n",
);
console.log(Object.values(milestones).flat().length, extra.length);
