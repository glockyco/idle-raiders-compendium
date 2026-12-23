import { hazards, targeted } from "./avoidance.mjs";
import { inspect, candidate } from "../runtime.js";
import assert from "node:assert/strict";
import fs from "node:fs";
const data = JSON.parse(fs.readFileSync("../compendium/src/catalog.json"));
const { raids } = data;
const types = [
  ...new Set(raids.flatMap((r) => r.spawns.map((s) => s.type))),
].sort();
const { details, order } = await inspect(
  (p) =>
    p.evaluate(
      (types) => ({
        details: Object.fromEntries(
          types.map((type) => [type, lab.enemyGuide(type)]),
        ),
        order: lab.raidDisplay(),
      }),
      [...types, "centuryv08"],
    ),
  candidate,
);
for (const type of types)
  assert.deepEqual(
    details[type].map((s) => s.title).sort(),
    [...data.abilities[type]].sort(),
  );
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { restore } from "../archive.js";
import { extract } from "../pipeline/extract.js";
const sharp = createRequire(import.meta.resolve("../../package.json"))("sharp");
const hash = (b) => createHash("sha256").update(b).digest("hex");
const release = JSON.parse(fs.readFileSync("../compendium/release.json"));
assert.equal(release.build, restore(candidate).meta.build);
assert.equal(
  hash(fs.readFileSync("../compendium/src/catalog.json")),
  release.catalog,
);
const { entries } = restore(candidate),
  {
    result: { frames },
  } = extract(candidate);
const byHash = new Map(
  Object.entries(release.art)
    .filter(([f]) => !f.startsWith("ability-") && f.endsWith(".png"))
    .map(([f, h]) => [h, f.slice(0, -4)]),
);
const art = new Map();
for (const name of new Set(
  Object.values(details)
    .flat()
    .map((x) => x.texture)
    .filter(Boolean),
)) {
  const sprite = frames[name][0];
  const { x: left, y: top, w: width, h: height } = sprite.frame;
  const bytes = await sharp(entries.get(sprite.sheet))
    .ensureAlpha()
    .extract({ left, top, width, height })
    .rotate(sprite.rotated ? 270 : 0)
    .png()
    .toBuffer();
  const hsh = hash(bytes),
    id = byHash.get(hsh) ?? "ability-" + hsh.slice(0, 16);
  if (!byHash.has(hsh)) {
    fs.writeFileSync("../compendium/public/art/" + id + ".png", bytes);
    release.art[id + ".png"] = hsh;
  }
  art.set(name, id);
}
const guide = Object.fromEntries(
  types.map((type) => [
    type,
    details[type].map((a) => ({
      title: a.title,
      icon: art.get(a.texture),
      passive: a.passive,
      basic: a.basic,
      cooldown: a.every,
      first: a.first,
      description:
        a.key === "PharaoLaser"
          ? "Hits raiders in a line in front of the boss. The hit zones stay in place once the beam appears."
          : a.key === "CrowdStun" && type === "pharao"
            ? "Pharao stuns raiders within 100 game units of him, even through shields. Stunned raiders can’t move or use abilities."
            : a.sentence,
      stats: a.stats,
      damage: a.damage,
      summons: a.summons.map((s) => ({
        name: s.name,
        hp: s.facts?.hp,
        damage: s.facts?.damage,
        abilities: s.skills.map((k) => k.title),
      })),
      ...hazards.get(type + "/" + a.key)?.info,
      ...targeted.get(type + "/" + a.key),
    })),
  ]),
);
for (const [id, { share }] of hazards) {
  const [type, key] = id.split("/");
  const a = details[type].find((a) => a.key === key);
  assert.ok(Math.abs(a.damage.share - share) < 1e-6, id);
}
for (const [id, { ticks }] of targeted) {
  const [type, key] = id.split("/");
  const ability = details[type].find((a) => a.key === key);
  assert.equal(ability.damage.unit, "per hit");
  assert.equal(
    Number(ability.stats.find((stat) => stat.label === "Hits").value),
    ticks,
  );
  const source = raids.flatMap((r) => r.spawns).find((s) => s.type === type);
  assert.equal(
    Math.round(source.damage * ability.damage.share),
    ability.damage.amount,
  );
}
const [phase] = details.centuryv08;
assert.equal(details.centuryv08.length, 1);
assert.equal(phase.key, "BasicMelee");
assert.equal(phase.damage.amount, 95000000);
guide.raid_woodLog[0].secondPhase = {
  cooldown: phase.every,
  amount: phase.damage.amount,
};
const json = JSON.stringify(guide) + "\n";
fs.writeFileSync("../compendium/src/enemyGuide.json", json);
release.enemyGuide = hash(json);
const display = Object.fromEntries(
  raids.map((r) => {
    const sequence = order[r.id].map((f) => f.encounter);
    assert.deepEqual(
      order[r.id].flatMap((f) => f.types),
      [...new Set(sequence.flatMap((i) => r.groups[i]))],
    );
    return [r.id, sequence];
  }),
);
const raidOrder = Object.keys(order).filter((id) => Object.hasOwn(display, id));
assert.equal(raidOrder.length, raids.length);
console.log(raidOrder.join(","));
const orderJson = JSON.stringify({ raidOrder, groups: display }) + "\n";
fs.writeFileSync("../compendium/src/fightOrder.json", orderJson);
release.fightOrder = hash(orderJson);
assert.deepEqual(
  fs.readdirSync("../compendium/public/art").sort(),
  Object.keys(release.art).sort(),
  "Review missing or unexpected artwork after both generators",
);
release.art = Object.fromEntries(
  Object.entries(release.art).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
);
fs.writeFileSync(
  "../compendium/release.json",
  JSON.stringify(release, null, 2) + "\n",
);
console.log(
  types.length,
  "enemy types",
  Object.values(guide).flat().length,
  "abilities",
  art.size,
  "textures",
);
