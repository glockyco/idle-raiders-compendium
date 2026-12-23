import { testedEffects } from "../src/encounterEffects.ts";
import { responses } from "../src/counters.ts";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { data, raids } from "../src/rules.ts";
import { encounterLayout, encounterAbilities } from "../src/enemyGuide.ts";
import { enemy } from "../src/index.ts";

// Record the scope of each replay. A passing interaction does not establish
// cast priority, targeting, or timing for the entire encounter.
const beams = [
  "Avoidance steering with upgrade active and inactive",
  "Five damage ticks",
  "Defense multiplier",
  "Shield absorption",
  "Energy drain and floor",
];
const checks = new Map([
  ["WoodsRaid/harpy/Green Ray", beams],
  [
    "WoodsRaid/bigtree/Rain of Thorns",
    ["Repeated target picks", "Hit scheduling and physical damage"],
  ],

  ["TombOfThePharao/pharao/Ancient Laser", beams],
  [
    "TombOfThePharao/pharao/Crowd Stun",
    ["Radius boundary", "Shielded targets", "Dead targets"],
  ],
  [
    "TheManlyRaid2/raid_woodLog/Basic Melee Attack",
    ["Replacement stats and loot", "Group completion after second defeat"],
  ],
]);
for (const [id, type, title] of [
  ["GreenHouseOfTheBotanist", "druid", "Transformation"],
  ["CastleOfTheUndying", "vampireboss", "Bat Transformation"],
])
  checks.set([id, type, title].join("/"), [
    "Retained HP and damage, transformed abilities and return timer",
  ]);
checks.set("WoodsRaid/witch/Dwarfcast", [
  "Automatic Priest target selection with Smart Cleanse on and off",
  "Two Priests clearing different allies in the same tick",
]);
checks.set("icy_caverns_r1/little_white_wolf_copy1/Infected Bite", [
  "Two Priests on the same ally, Mana spent after Decreased Healing ends with Smart Cleanse off and on",
]);
checks
  .get("CastleOfTheUndying/vampireboss/Bat Transformation")
  .push(
    "Current Cleanse target retained across casts",
    "Full and partial shields, 50% damage reduction and independent healing",
    "Two Archers across the first four drains with Remove Buffs active",
    "First two Suck Blood damage and healing sequences with both Raider Upgrades toggled independently",
  );
checks
  .get("GreenHouseOfTheBotanist/druid/Transformation")
  .push(
    "Stun before cast, during transformation and across the return to normal form",
  );
for (const move of [
  "Basic Heal",
  "Great Heal",
  "Flash Heal",
  "AOE Heal",
  "Rejuvenation",
])
  checks.set("ForgottenSanctuary/oldPriest/" + move, [
    "Healing on deployed bosses with and without damage bonuses",
  ]);
for (const [type, move] of [
  ["oldWarrior", "Bulwark"],
  ["oldWarrior", "Shield Block"],
  ["oldPriest", "Protective Shield"],
])
  checks.set("ForgottenSanctuary/" + type + "/" + move, [
    "HP lost to a fixed attack before, during and after dispelling",
  ]);
checks.set("ArcaneManufactory/sawMonster/Recharge", [
  "Incoming attack damage, early removal and subsequent Charged damage bonus",
]);
checks.set("ForgottenSanctuary/oldBerserker/Rallying Cry", [
  "Energy granted to caster and ally",
]);
checks.set("TombOfThePharao/anubis/Weighing of the Heart", [
  "Both sides of the 66% roll and damage taken during Immortality",
]);
checks.set("TombOfThePharao/anubis/Life Steal AOE", [
  "Two targets with and without damage reduction, full raid HP changes through Boss Enrage",
]);
for (const key of [
  "BurningCave/minor_devil/Devilish Rage",
  "CastleOfTheUndying/werewolfboss/Feral Rage",
])
  checks.set(key, [
    "Reversed target order at fixed distances, Brian, 180-unit range and Taunt before and after the switch",
  ]);
checks.set("BanditCastle2/raid_miyaow/Focus on the Weakest", [
  "Lowest current HP versus lowest percentage",
]);
checks.set("BanditCastle3/raid_banditBoss/Command", [
  "Fighting and idle allies",
]);
for (const [type, move] of [
  ["oldWarrior", "Shield Block"],
  ["oldPriest", "Protective Shield"],
  ["oldPriest", "Rejuvenation"],
  ["oldBerserker", "War Cry"],
]) {
  const key = "ForgottenSanctuary/" + type + "/" + move;
  checks.set(key, [
    ...(checks.get(key) ?? []),
    "Four buffs removed together from one enemy",
  ]);
}
// These replays use build-specific skill definitions. A new build needs a
// new run before any result is carried forward.
assert.equal(
  String(data.build),
  "27427371",
  "Recheck combat fixtures on a new build",
);
const attacks = new Set([
  "Basic Melee Attack",
  "Basic Ranged Attack",
  "Quick Shot",
  "Focused Shot",
  "Mighty Blow",
  "Fireball",
  "Frost Shard",
  "Magic Missiles",
  "Cactus Needles",
  "Rain of Daggers",
  "Death Stare",
  "Pumpkin Whip",
  "Multiple Shots",
  "Cleave",
  "Ground Slam",
  "Ground Blast",
  "Blast Ring",
  "Fire Burst",
  "Leaf Explosion",
  "Eruption",
]);
const specialChecks = new Map([
  [
    "Basic Heal",
    "Target selection and HP restored to deployed bosses and guards",
  ],
  ["Fan of Ice", "Four distinct Frost Shard targets in a group of nine"],
  [
    "Hit Streak",
    "Basic cooldown changes on successful and failed rolls, including paired passives",
  ],
  ["Command", "Fighting and idle allies"],
  [
    "War Cry",
    "Outgoing damage multiplier on caster and ally before and after a single-target dispel",
  ],
  ["Focus on the Weakest", "Lowest current HP versus lowest percentage"],
  ["Cleanse", "Mark and Disarm removed together from one of two allies"],
  ["Blow", "Facing side, distance and five ticks after repositioning"],
  ["Poison", "35 ticks per raider and mercenary and total damage"],
  [
    "Pumpkin Special",
    "Living raiders, party cap, replacements, clone stats, kill credit, loot dispatch and raid clear",
  ],
]);
const rows = [];
for (const raid of raids) {
  const { markers } = encounterLayout(raid.spawns);
  for (const [type, spawn] of new Map(markers.map((s) => [s.type, s]))) {
    const page = enemy(raid.id, type);
    const variants = new Map();
    for (const ability of encounterAbilities(spawn)) {
      const variant = (variants.get(ability.title) ?? 0) + 1;
      variants.set(ability.title, variant);
      const key = [raid.id, type, ability.title].join("/");
      const replayed = [...(checks.get(key) ?? [])];
      if (attacks.has(ability.title))
        replayed.push(
          "Forced casts at two fixed rolls, pre-defense damage, target indices and configured cost",
        );
      const special = specialChecks.get(ability.title);
      if (special && !replayed.includes(special)) replayed.push(special);
      if (
        (ability.title === "Enrage" && type === "sarkophagus") ||
        ["Primal Rage", "EnrageBuff"].includes(ability.title)
      )
        replayed.push(
          "Attack speed and incoming hit before, during, after three triggers and after removal",
        );
      if (ability.summons.length)
        replayed.push(
          "Natural first wave with a stun before the cast or a stun or death one tick after it starts",
        );
      if (ability.summons.length && ability.title !== "Pumpkin Special") {
        replayed.push(
          "Four forced casts, wave count, summoned HP and base damage",
          "Survival at caster death and raid clear, raider kill credit and monster loot dispatch",
        );
        if (["botanist", "druid", "raid_penguinNest"].includes(type))
          replayed.push("Living threshold and replacement after one death");
        if (["green_witch", "blue_witch"].includes(type))
          replayed.push("Expiry callback at 60 seconds kills the summon");
      }
      if (ability.selectedAtCast)
        replayed.push(
          "Initial target selection and damage after moving away",
          "No persistent avoidance zone",
        );
      if (ability.zone && ability.zone !== "beam")
        replayed.push(
          "Steering with avoidance active and inactive",
          "Inside and outside tick damage",
          "Defense multiplier",
          ability.zone === "tracking" ? "Follows target" : "Stationary area",
        );
      const effect = testedEffects[type + "/" + ability.title];
      if (effect) {
        replayed.push("Reapplication, expiry and restored stats");
        if (effect.cap)
          replayed.push(
            "Stack limit and single-cast removal at maximum stacks",
          );
      }
      const matches = responses.filter(
        (v) => v.type === type && v.ability === ability.title,
      );
      for (const response of matches)
        replayed.push(response.book + " " + response.result);
      checks.delete(key);
      rows.push({
        raid: raid.name,
        enemy: page.name,
        path: page.path,
        ability: ability.title,
        variant,
        kind: ability.basic ? "basic" : ability.passive ? "passive" : "active",
        replayed,
      });
    }
  }
}
assert.deepEqual(
  [...checks.keys()],
  [],
  "Review changed encounter definitions",
);
assert.deepEqual(
  rows
    .filter((r) => !r.replayed.length)
    .map((r) => [r.path, r.ability, r.variant]),
  [],
  "Record checks for uncovered abilities",
);
writeFileSync(
  ".local/encounter-review.json",
  JSON.stringify({ build: data.build, rows }, null, 2),
);
console.log(
  rows.length,
  "raid ability entries,",
  rows.filter((r) => r.replayed.length).length,
  "with targeted combat checks",
);
