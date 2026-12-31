// Compares the party planner with the running game. The game loads parties with
// different levels, buildings, upgrades and mercenaries, swaps their gear at
// random and exports each result as a save. The planner has to read that save,
// show the same stats and allow the same gear.
import assert from "node:assert/strict";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import lz from "lz-string";
import { inspect } from "./runtime.js";
import { party, prepare } from "./staging.js";

const site = resolve(
  process.argv[2] ?? fileURLToPath(new URL("../../", import.meta.url)),
);
const load = (file) => import(pathToFileURL(join(site, "src", file)));
const { classes, conflicts, data, fields, items, mercs, pieces, sets, stats } =
  await load("rules.ts");
const { encode, parseSave } = await load("io.ts");

const attributes = {
  maxHp: "MAX_HP",
  damage: "DAMAGE",
  critChance: "CRITICAL_HIT_CHANCE",
  critBonus: "CRITICAL_HIT_DAMAGE_BONUS",
  attackSpeed: "ATTACK_SPEED",
  cooldownModifier: "COOLDOWN_MODIFIER",
  defenseModifier: "ALL_DEFENSE_MODIFIER",
  healingModifier: "HEALING_MODIFIER",
  receiveHealingModifier: "RECEIVE_HEALING_MODIFIER",
  selfHealModifier: "SELF_HEAL",
  energyGainModifier: "ENERGY_GAIN",
  minEnergyPoints: "MIN_ENERGY",
  maxEnergyPoints: "MAX_ENERGY",
  energyRegenerationModifier: "ENERGY_REGENERATION",
  movementSpeed: "MOVEMENT_SPEED",
};
const write = (save) =>
  Buffer.from(lz.compressToUint8Array(JSON.stringify(save))).toString("base64");

// The planner refuses the version name of a test build.
const plan = (save) =>
  parseSave(write({ ...JSON.parse(save), s_gameVersion: data.version }));

const towers = Object.values(data.sets).map((set) => set.ids);
// Every setup is a share of what a player can own, from nothing to everything.
const setups = [
  { level: 1, share: 0 },
  { level: 23, share: 0.2, wair: 1 },
  { level: 50, share: 0.4, wair: 3 },
  { level: 53, share: 0.5, wair: 5 },
  { level: 78, share: 0.7, wair: 9 },
  { level: 240, share: 1, wair: 14 },
];
function setUp(save, { level, share, wair = 0 }, n) {
  const next = structuredClone(save),
    { meta, buildings, permUpgrades, placedBuildings } = next.s_subsystems;
  const part = (key) => Math.floor(fields[key] * share);
  next.s_raiderLevel = level;
  for (const [name, key] of Object.entries({
    Inn: "inn",
    "Warrior Tent": "warrior",
    "Archer Tent": "archer",
    "Priest Tent": "priest",
    "Mage Tent": "mage",
    Obelisk: "obelisk",
    Well: "well",
    "Warrior Monument": "monument",
    "Weapon Forge": "obelisk",
    "Armor Forge": "obelisk",
  })) {
    for (let i = placedBuildings.length - 1; i >= 0; i--)
      if (placedBuildings[i].name === name) placedBuildings.splice(i, 1);
    for (let i = 0; i < part(key); i++)
      placedBuildings.push({ name, x: 20 + i, y: 20 });
    if (part(key)) buildings[name] = part(key);
    else delete buildings[name];
  }
  meta.smiths.levels.weapon = part("forge");
  meta.smiths.levels.armor = part("armor");
  meta.crafting.unlockedEquipmentStatImprovements = wair;
  meta.mercenaries.maximumAllowedMercenaries = mercs.length;
  for (const [i, id] of mercs.entries())
    meta.mercenaries.mercs[id] = {
      ...meta.mercenaries.mercs[id],
      locked: i >= mercs.length * share,
      currentlyActive: i < mercs.length * share && i % 2 === n % 2,
    };
  const permanent = JSON.parse(permUpgrades);
  for (const [id, count] of [
    [3, 10],
    [5, 2],
  ]) {
    const unlockCount = Math.floor(count * share);
    permanent.s_unlockedUpgrades.find((u) => u.s_id === id).s_data = {
      isActive: unlockCount > 0,
      unlockCount,
      discovered: true,
    };
  }
  next.s_subsystems.permUpgrades = JSON.stringify(permanent);
  // Set pieces on God's Finger count for the party.
  const worn = towers[n % towers.length].slice(0, Math.round(4 * share));
  next.s_subsystems.clickerEquipment = [0, 1, 2, 3].map((i) => worn[i] ?? null);
  return next;
}

const gear = Object.fromEntries(
  classes.map((role) => [
    role,
    Object.entries(items)
      .filter(([, i]) => i.kind === "Equipment" && i.allowed.includes(role))
      .map(([id]) => id),
  ]),
);
const enchantments = data.enchants.map((e) => e.id);

// The game makes raiders from their level when it starts with a save, so every
// comparison needs a fresh start.
const [start, exported] = await inspect(async (page) => {
  await page.evaluate(prepare);
  return page.evaluate(
    ([party, enchantments]) => {
      recruit(party);
      const { loadout, raiders, craftingSystem, raiderSkillSystem } = lab.scene;
      let next = 0;
      for (const { creature } of raiders)
        for (const [slot, { item: book }] of raiderSkillSystem
          .getLearned(creature)
          .entries()) {
          if (!book || slot % 2) continue;
          const fits = enchantments
            .map((id) => loadout.createItemByName(id))
            .filter((e) => craftingSystem.isEnchantmentCompatible(e, book));
          if (!fits.length) continue;
          const item = loadout.enchantedCopy(fits[next++ % fits.length], book);
          loadout.addItemToInventory(item);
          loadout.learnSkillToSlot(creature, book.name, slot, item);
        }
      const { gameSystem } = lab.scene;
      return [
        JSON.stringify(gameSystem.getSaveObject()),
        lab.scene.exportSavegameString(),
      ];
    },
    [party, enchantments],
  );
});

// Public test builds lock their exports, so there only the save object is
// compared.
if (!exported.startsWith("IRPTR"))
  assert.equal(encode(parseSave(exported)), encode(plan(start)));

// Runs in the page. Reads the party, then swaps gear on the raiders and on
// God's Finger and reads it again.
function play([attributes, gear, towers, seed, swaps]) {
  const s = lab.scene,
    g = s.gameSystem;
  const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const worn = () =>
    s.raiders.map((r) =>
      [0, 1, 2, 3].map((k) => g.getEquippedItem(r.creature, k)?.name ?? ""),
    );
  const look = (refused = []) => ({
    save: JSON.stringify(g.getSaveObject()),
    stats: s.raiders.map(({ creature }) =>
      Object.fromEntries(attributes.map((k) => [k, creature[k]])),
    ),
    mercenaries: s.mercenaries.map((m) => m.creature.type).sort(),
    refused,
  });
  const rounds = [look()];
  for (let i = 0; i < swaps; i++) {
    const refused = [];
    // Three pieces of one set and one of another. The game skips a piece that
    // a raider wears.
    const [set, other] = [0, 0].map(
      () => towers[Math.floor(random() * towers.length)],
    );
    [...set.slice(0, 3), other.at(-1)].forEach((id, slot) =>
      g.equipItem(s.clicker.entity, s.loadout.createItemByName(id), slot, true),
    );
    for (const [raider, { creature }] of s.raiders.entries())
      for (let slot = 0; slot < 4; slot++) {
        const party = worn(),
          ids = gear[creature.type];
        // Try a second copy of something worn often enough to meet the unique
        // items.
        const second = party.flat().filter((id) => ids.includes(id));
        const from = random() < 0.2 && second.length ? second : ids;
        const id = from[Math.floor(random() * from.length)];
        if (party[raider][slot] === id) continue;
        const item = s.loadout.createItemByName(id);
        if (!g.equipItem(creature, item, slot, true))
          refused.push([raider, slot, id, party]);
      }
    rounds.push(look(refused));
  }
  return rounds;
}
const games = [];
for (const [n, setup] of setups.entries()) {
  const visit = (save, swaps) =>
    inspect(
      (page) =>
        page.evaluate(play, [
          Object.keys(attributes),
          gear,
          towers,
          n + 1,
          swaps,
        ]),
      undefined,
      save,
    );
  const rounds = await visit(write(setUp(JSON.parse(start), setup, n)), 25);
  const [again] = await visit(write(JSON.parse(rounds.at(-1).save)), 0);
  games.push([...rounds, { ...again, reloaded: true }]);
}

const differences = new Map(),
  tested = new Set();
let refusals = 0;
for (const [n, rounds] of games.entries()) {
  let previous;
  for (const round of rounds) {
    const { party, stock, skipped } = plan(round.save);
    assert.deepEqual(skipped, []);
    assert.equal(party.level, setups[n].level);
    assert.equal(party.wair, setups[n].wair ?? 0);
    assert.deepEqual([...party.mercs].sort(), round.mercenaries);
    assert.ok(
      party.roster.some((a) => a.variants.some((v) => v.enchants.length)),
      "No enchanted skillbook was tested",
    );
    for (const [i, actor] of party.roster.slice(0, 10).entries()) {
      actor.gear.forEach((id) => id && tested.add(id));
      const planned = stats(party, actor, true);
      // The full set gives a random raider more damage every minute. The
      // planner says that it leaves this out.
      const boosted = pieces(party, sets.SetOfTheBotanist) === 4;
      for (const [attribute, key] of Object.entries(attributes)) {
        if (boosted && key === "DAMAGE") continue;
        const real = round.stats[i][attribute];
        if (Math.abs(real - planned[key]) > 1e-6 * Math.max(1, Math.abs(real)))
          differences.set(key, [
            ...(differences.get(key) ?? []),
            {
              setup: n,
              role: actor.role,
              game: real,
              planner: planned[key],
              gear: actor.gear,
            },
          ]);
      }
    }
    for (const [raider, slot, id, worn] of round.refused) {
      refusals++;
      const next = structuredClone(party);
      worn.forEach((gear, i) => (next.roster[i].gear = gear));
      next.roster[raider].gear[slot] = id;
      assert.ok(conflicts(next, stock).length, "The planner allows " + id);
    }
    if (round.reloaded) assert.equal(encode({ party, loadouts: {} }), previous);
    previous = encode({ party, loadouts: {} });
  }
}
for (const [key, rows] of differences)
  console.error(key, rows.length, JSON.stringify(rows.slice(0, 3)));
assert.equal(
  differences.size,
  0,
  "The planner shows other stats than the game",
);
console.log(
  "The planner matches " +
    games.flat().length +
    " saves with " +
    tested.size +
    " of " +
    new Set(Object.values(gear).flat()).size +
    " pieces of gear and " +
    refusals +
    " refused ones",
);
