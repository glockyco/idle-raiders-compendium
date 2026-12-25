import { restore } from "../archive.js";
import { snapshot } from "../runtime.js";
import { questDefinitions } from "../pipeline/quests.js";
import { gates } from "../models/recruitment.js";
import fs from "node:fs";
import assert from "node:assert/strict";
import { xpCost } from "../mechanics.js";
import { lootIndex, raidLoot } from "../models/raid-loot.js";
import { tables } from "../pipeline/table.js";
import { assemble } from "../compendium/atlas.js";
import { guildDefinitions } from "../pipeline/guild.js";
import { recipes } from "../pipeline/recipes.js";
import { townTiers } from "../pipeline/town-tiers.js";
import { extract } from "../pipeline/extract.js";
const { entries, meta } = restore(snapshot),
  h = meta.asar,
  { result: r } = extract(snapshot),
  { data, maps, build } = r,
  root = "private/decoded/" + h + "/",
  read = (p) => JSON.parse(fs.readFileSync(p)),
  trial = (k) => read("private/reports/" + h + "/" + k + ".json"),
  write = (f, v) => fs.writeFileSync(f, JSON.stringify(v) + "\n");
assert.equal(build.asar, h);
{
  const staticSet = questDefinitions(entries),
    defs = staticSet.quests,
    byId = new Map(defs.map((v) => [v.id, v])),
    live = trial("questsettled");
  const picks = [
      "SkillbookHitstreakPassive",
      "SkillbookHealstreakPassive",
      "SkillbookIgnite",
      "SkillbookFrostShardActiveLevel1",
    ],
    keys = [...picks, "SummonMerchant"];
  assert.equal(live.rows.length, 63);
  assert.deepEqual(new Set(live.rows.map((v) => v.id)), new Set(byId.keys()));
  assert.equal(byId.size, 63);
  const catalog = [],
    links = {};
  function link(group, target, id) {
    links[group] ??= {};
    (links[group][target] ??= []).push(id);
  }
  for (const v of live.rows) {
    const d = byId.get(v.id),
      claim = d.claim;
    assert.deepEqual(v.previous, d.previous, v.id);
    assert.deepEqual(
      v.next.slice().sort(),
      defs
        .filter((w) => w.previous.includes(v.id))
        .map((w) => w.id)
        .sort(),
      v.id,
    );
    assert.deepEqual(
      v.reward,
      {
        items: [],
        entities: [],
        ancientArtifacts: 0,
        gold: 0,
        xp: (d.xpShare ?? 0) * live.xp,
        ...d.reward,
      },
      v.id,
    );
    if (d.farmKills) {
      assert.equal(d.farmKills, gates[d.partyRequired - 1]);
      assert.equal(v.progress.max, d.farmKills);
    }
    const accepted = claim ? (claim.pick ?? [null, ...picks]) : [];
    assert.deepEqual(
      v.claims.map((x) => x.pick),
      accepted,
      v.id,
    );
    for (const c of v.claims) {
      const paid = [];
      if (claim.gold) paid.push(["gold", claim.gold]);
      for (const k of claim.items ?? []) paid.push(["item", k]);
      if (c.pick) paid.push(["item", c.pick]);
      assert.deepEqual(
        c,
        { pick: c.pick, ok: true, early: false, again: false, paid },
        v.id,
      );
    }
    for (const k of v.previous) link("successors", k, v.id);
    if (d.raid) link("raid", d.raid, v.id);
    if (d.building) link("building", d.building, v.id);
    for (const k of v.reward.items) link("listedReward", k, v.id);
    for (const k of claim?.items ?? []) link("claimItem", k, v.id);
    for (const k of claim?.pick ?? []) link("choice", k, v.id);
    catalog.push({
      ...d,
      title: v.title,
      description: v.description,
      next: v.next,
    });
  }
  const real = trial("questpicks");
  assert.equal(real.length, 17);
  for (const v of real) {
    const claim = byId.get(v.id).claim,
      ok = !claim.pick || claim.pick.includes(v.pick);
    assert.deepEqual(v, {
      id: v.id,
      pick: v.pick,
      finished: true,
      ok,
      repeat: false,
      gold: ok ? (claim.gold ?? 0) : 0,
      items: keys.map((k) =>
        Number(ok && (v.pick === k || (claim.items ?? []).includes(k))),
      ),
    });
  }
  write(root + "quests.json", {
    hash: h,
    quests: catalog,
    links,
    file: staticSet.file,
    refs: staticSet.refs,
  });
}
{
  const buildings = trial("buildxp"),
    raids = trial("raidquest"),
    individual = trial("aislotraid"),
    defs = read(root + "quests.json").quests,
    quests = defs.filter((v) => v.kind === "raid"),
    registry = trial("raid-index").rows;
  let xp = 0,
    level = 1,
    gold = 1e7;
  assert.equal(buildings.length, 6);
  const benefits = [];
  for (const [i, v] of buildings.entries()) {
    const def = defs.find((q) => q.id === v.id);
    assert.equal(def.xpShare, 0.5);
    const cost = [5000, 1500, 100, 100, 500, 1000][i],
      state = (status, count, money, times) => [
        xp,
        xpCost(level),
        xpCost(level) / 2,
        status,
        count,
        money,
        times,
      ],
      before = state(2, 0, gold, 0),
      award = xpCost(level) * def.xpShare;
    xp += award;
    if (xp >= xpCost(level)) xp -= xpCost(level++);
    gold -= cost;
    const placed = state(2, 1, gold, 1),
      complete = state(1, 1, gold, 1);
    assert.deepEqual(v, {
      name: v.name,
      id: v.id,
      before,
      placed,
      complete,
      claim: i === 0,
      after: complete,
      removed: state(1, 0, gold + cost, 1),
      rebuilt: complete,
    });
    benefits.push({
      name: v.name,
      id: v.id,
      firstBuildXPShare: def.xpShare,
      repeatXP: 0,
    });
  }
  assert.equal(raids.limit, 13);
  assert.deepEqual(raids.initial, { open: [], done: [], slots: 3 });
  assert.equal(quests.length, 28);
  assert.equal(individual.length, 28);
  assert.equal(raids.rows.length, 28);
  const result = [],
    done = new Set(),
    open = new Set(),
    names = quests.map((v) => v.raid),
    special = "HalloweenSpecial",
    limit = registry.find((v) => v.map === "core2").difficultyLevel;
  let slots = 3;
  function state() {
    return { slots, open: names.filter((k) => open.has(k)), done: [...done] };
  }
  for (const [i, q] of quests.entries()) {
    const id = q.raid,
      r = registry.find((v) => v.id === id),
      v = raids.rows[i];
    assert.equal(v.id, id);
    assert.equal(v.map, r.map);
    if (q.optional || id === "Crypt") open.add(id);
    assert(open.has(id));
    assert.deepEqual(v.before, state());
    const adds = q.port
      ? !!q.reach.aiSlot
      : q.optional || r.difficultyLevel >= limit;
    const n = 3 + Number(adds);
    assert.deepEqual(
      individual.find((x) => x[0] === r.map),
      [r.map, 3, n, n, 3],
    );
    assert.equal(adds, !!q.reward.items?.includes("MaxActiveRaiderUpgrades"));
    slots = Math.min(13, slots + Number(adds));
    assert.deepEqual(v.first, state());
    const grants = [
      ...(q.reward.items ?? []).filter((k) => names.includes(k)),
      ...quests.filter((w) => w.reach?.after === id).map((w) => w.raid),
    ];
    done.add(id);
    for (const k of grants) open.add(k);
    assert.deepEqual(v.chain, state());
    if (id === special) open.delete(id);
    result.push({
      raid: id,
      map: r.map,
      firstClearSlot: adds,
      artifacts: r.pointsPerEligibleGroup,
      unlocks: grants,
    });
  }
  open.delete("icy_caverns_r1");
  assert.deepEqual(raids.reset, state());
  fs.writeFileSync(
    root + "questEffects.json",
    JSON.stringify(
      {
        hash: h,
        buildings: benefits,
        raids: result,
        baseSlots: 3,
        maxSlots: 13,
      },
      null,
      2,
    ) + "\n",
  );
}
{
  const { defs, port, matrix } = trial("raidkeys");
  const rows = lootIndex(data.raidList, defs, [port]);
  const scenarios = [];
  for (let tier = 1; tier <= 16; tier++) {
    const finished = rows
      .filter(
        (v) =>
          v.chainTier &&
          v.chainTier < tier &&
          !["DawnFortress", "ForgottenSanctuary", "HalloweenSpecial"].includes(
            v.id,
          ),
      )
      .map((v) => v.id);
    for (const { boss, tiers } of matrix) {
      const v = raidLoot(rows, finished, boss ? [boss] : []);
      assert.equal(v.tier, tier);
      assert.equal(v.loot, tiers[tier - 1]);
      scenarios.push({
        tier,
        boss,
        loot: v.loot,
        contributing: v.contributing,
      });
    }
  }
  assert.equal(scenarios.length, 1552);
  const file = "loot-" + build.asar + ".json";
  fs.writeFileSync(
    "private/" + file,
    JSON.stringify({ asar: build.asar, rows, scenarios }, null, 2),
  );
}
const positions = trial("tankmaps");
assert.deepEqual(
  positions.map((v) => v.map).sort(),
  data.raidList.map((v) => v.map).sort(),
);
let checks = 0;
for (const { map, spots, samples } of positions) {
  const raid = data.raidList.find((v) => v.map === map),
    m = maps[raid.mapAsset ?? map];
  const coords = m.markers
    .filter((v) => v.properties.some((t) => t.name === "tankspot"))
    .map(({ x, y }) => [x, y])
    .sort(([x, y], [a, b]) => x - a || y - b);
  assert.deepEqual(spots, coords, map);
  assert.equal(samples.length, 4 * spots.length);
  for (const [enabled, tank, index, destination] of samples) {
    const [x, y] = coords[index];
    assert.deepEqual(
      destination,
      enabled && tank ? { x: (x + 0.5) * m.tile, y: (y + 0.5) * m.tile } : null,
    );
    checks++;
  }
}
assert.equal(checks, 400);
write("private/markers-" + h + ".json", {
  hash: h,
  positions: positions.map(({ map, spots }) => ({ map, spots })),
});
r.atlas = assemble(r, trial);
for (const raid of Object.values(r.atlas.raids)) {
  const points = (name) =>
    maps[raid.asset].markers
      .filter((v) => v.properties.some((t) => t.name === name))
      .map((v) => [v.x, v.y]);
  raid.tankspots = positions.find((v) => v.map === raid.map).spots;
  raid.entrances = points("entrance");
  raid.cameraTiles = [...points("camera"), ...points("cameraStart")];
}
write(root + "atlas.json", r.atlas);
write(root + "guild.json", guildDefinitions(entries));
write(root + "strategyBuildings.json", townTiers(entries));
write(root + "recipes.json", recipes(entries));
{
  const { farms } = data;
  const spots = farms.flatMap(({ mapKey: key, name }, i) =>
    maps[key].markers
      .filter((v) =>
        v.properties.some(
          (t) => t.name === "genericNPCSpot" && t.value === "mineWorkerSpot",
        ),
      )
      .map(({ x, y }) => ({ key, name, level: i + 1, x, y })),
  );
  assert.equal(farms.length, 67);
  assert.deepEqual(
    spots.map((v) => v.level),
    [26, 38, 49, 58],
  );
  const claimed = [],
    route = trial("workerroute");
  assert.deepEqual(
    route.map((v) => v.level),
    [1, 26, 38, 49, 58, 26, 93],
  );
  for (const v of route) {
    const key = farms[(v.level - 1) % farms.length].mapKey,
      mark = spots.find((t) => t.key === key),
      fresh = !!mark && !claimed.includes(key);
    assert.equal(v.key, key);
    assert.equal(v.active, !!mark);
    assert.deepEqual(v.spot, mark ? [mark.x, mark.y] : null);
    assert.deepEqual(
      v.pos,
      fresh ? v.spot.map((n) => (n + 0.5) * maps[key].tile) : null,
    );
    const state = (waiting) => [
      waiting,
      waiting,
      5 + claimed.length,
      [...claimed],
    ];
    assert.deepEqual(v.before, state(false));
    assert.deepEqual(v.spawned, state(fresh));
    if (fresh) claimed.push(key);
    assert.deepEqual(v.after, state(false));
  }
  write(root + "workers.json", spots);
}
{
  const table = tables(entries)("{Bandit:{addedCards:"),
    kits = trial("merc-kits"),
    books = trial("merc-books"),
    hash = h;
  const owners = Object.keys(table);
  assert.deepEqual(owners.sort(), kits.map((k) => k.id).sort());
  const data = {};
  for (const owner of owners) {
    const { milestones } = table[owner],
      kit = kits.find((k) => k.id === owner);
    const grants = milestones.flatMap((v) =>
      (v.grants ?? []).map((g) => ({ level: v.level, name: g.name })),
    );
    const issues = [];
    for (const g of grants) {
      const level = kit.levels[g.level - 1];
      if (![...level.active, ...level.passive, ...level.auto].includes(g.name))
        issues.push(g);
    }
    const eligible = books.actual.filter((v) => v.owner === owner);
    const slots = books.pairs
      .filter((v) => v.id === owner)
      .reduce((n, v) => n + v.selections.length, 0);
    const fields = milestones
      .map(({ level, kind, title, sets, grants, tunes }) => ({
        level,
        kind,
        title,
        sets,
        grants,
        tunes,
      }))
      .sort((a, b) => a.level - b.level || a.title.localeCompare(b.title));
    data[owner] = { milestones: fields, issues, grants, eligible, slots, kit };
    console.log(
      hash.slice(0, 8),
      owner,
      fields.length,
      grants.length,
      issues.map((v) => v.name),
    );
  }
  for (const owner of owners) assert.deepEqual(data[owner].issues, []);
  write("private/merc-levels.json", [{ hash: h, data }]);
}
