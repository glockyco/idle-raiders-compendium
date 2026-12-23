import { areas } from "./attackAreas.ts";
import { encounterAbilities } from "./enemyGuide.ts";
import { fmt, type Spawn } from "./rules.ts";

type Move = ReturnType<typeof encounterAbilities>[number];

function damageLine(a: Move, second?: Move) {
  if (!a.damage || a.amount === null) return "";
  const value = fmt(Number(a.amount.toFixed(2)));
  if (a.title === "Quick Shot" && second?.amount)
    return value + " or " + fmt(second.amount) + " damage per shot";
  if (a.title === "Cleave") return value + " extra damage per target";
  if (a.title === "Magic Missiles")
    return "3 hits × " + value + " damage · " + fmt(a.amount * 3) + " in total";
  if (a.title === "Poison")
    return value + " damage per party member over 35 hits";
  if (a.title === "Chill") return value + " extra damage per Chill";
  if (a.title === "Blow")
    return "5 hits × " + fmt(a.amount / 5) + " damage · " + value + " in total";
  if (a.damage.unit === "per thorn") {
    const hits = a.stats.find((s) => s.label === "Thorns");
    if (hits) return hits.value + " hits × " + value + " damage";
  }
  const unit = a.selectedAtCast ? "in total" : a.damage.unit;
  const ticks = a.ticks
    ? " · " +
      a.ticks +
      " hits × " +
      fmt(Number((a.amount / a.ticks).toFixed(2)))
    : "";
  return (a.divisor ? "≈" : "") + value + " damage " + unit + ticks;
}

// Keep the game records and both original links. Show a pair together only
// when we have tested how the two abilities interact.
const paired = new Set([
  "Quick Shot",
  "Multiple Shots",
  "Cleave",
  "Hit Streak",
]);
export function abilityDetails(spawn: Spawn) {
  const moves = encounterAbilities(spawn);
  const variants = new Map<string, Move[]>();
  for (const move of moves) {
    const group = variants.get(move.title);
    if (group) group.push(move);
    else variants.set(move.title, [move]);
  }
  const visible = moves.filter(
    (a) => !paired.has(a.title) || variants.get(a.title)?.[0] === a,
  );
  return visible.map((a) => {
    const slug =
      "ability-" +
      a.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/-$/, "");
    const group = variants.get(a.title)!;
    const second = paired.has(a.title) ? group[1] : undefined;
    const n = group.indexOf(a) + 1;
    const timing = [
      a.passive ? "Passive" : null,
      a.first !== null ? "Initial delay " + fmt(a.first) + " s" : null,
      a.cooldown !== null
        ? "Cooldown " + fmt(Number(a.cooldown.toFixed(2))) + " s"
        : null,
    ]
      .filter(Boolean)
      .join(" · ");
    const count = a.stats.find(
      (s) => s.label === "Monsters" && a.summons.length === 1,
    );
    const thorns = a.stats.find(
      (s) => s.label === "Thorns" && a.damage?.unit === "per thorn",
    );
    let description = count
      ? (count.value === "1"
          ? "Summons one "
          : "Summons " + count.value + " × ") +
        a.summons[0].name +
        "."
      : a.description;
    if (a.summons.length > 1) {
      const names = new Intl.ListFormat("en").format(
        a.summons.map((s) => s.name),
      );
      if (spawn.type === "botanist")
        description =
          "Summons one of each plant (" +
          names +
          "). Later casts replace only the plants you’ve killed.";
      if (spawn.type === "druid")
        description =
          "Summons one of each animal (" +
          names +
          "). Each type can have up to two alive at once. Later casts skip any type already at two.";
    }
    if (spawn.type === "raid_penguinNest" && count) {
      description =
        "Hatch counts the six original penguins and any living hatchlings. With ten or more alive, none hatch. With nine or fewer, five hatch at once, so nine can become fourteen.";
    }
    if (thorns && a.amount !== null) {
      const hits = Number(thorns.value);
      description =
        (a.title === "Rain of Daggers"
          ? "Each dagger"
          : a.title === "Cactus Needles"
            ? "Each needle"
            : "Each thorn") +
        " picks a random target. One raider can take all " +
        hits +
        " hits for " +
        fmt(hits * a.amount) +
        " damage before defenses.";
    }
    if (spawn.type === "bigtree") {
      const sapling = a.summons[0];
      if (count && sapling.name === "Liltree" && sapling.damage != null) {
        description +=
          " Earlier summons stay in the fight. Each Liltree fires one thorn for " +
          fmt(sapling.damage) +
          " damage.";
      }
    }
    if (spawn.type === "druid" && a.title === "Transformation")
      description =
        "The Druid keeps its HP and fights in melee as a bear for 15 seconds. Summoning stops, but animals already summoned stay alive. The bear can gain +2% damage for 5 seconds. This bonus does not stack. Stun Cry can delay the cast. Once the cast starts, stunning the Druid cannot interrupt it or prolong bear form.";
    if (spawn.type === "vampireboss" && a.title === "Bat Transformation")
      description = `Turns into Count Bat for the rest of the fight and keeps its current HP. The bat attacks in melee and uses Suck Blood (7.5 s cooldown). Suck Blood lasts 5 seconds. Depending on when the first pulse lands, it pulses 4 to 6 times. Each pulse deals ${fmt(spawn.damage / 20)} damage to every raider and mercenary and heals the bat for ${fmt(spawn.damage)} HP before Boss Enrage. Damage reduction applies before shields. Neither reduces the healing.`;
    if (a.zone === "beam")
      description =
        "Fires a beam straight ahead. The beam stays in place even if the boss moves.";
    if (a.selectedAtCast === "area")
      description =
        "Hits raiders near the target when the cast lands. Raiders who move in afterward are safe from this cast.";
    if (a.selectedAtCast === "map")
      description = "Hits every raider on the map repeatedly.";
    const avoidanceLimit =
      a.selectedAtCast === "map"
        ? "doesn’t help because the attack hits regardless of position."
        : a.selectedAtCast === "area"
          ? "can’t prevent later hits once a raider is caught."
          : "";
    const avoidance =
      a.zone === "tracking"
        ? "The fire follows its target. Other raiders can move out, but the marked raider carries the fire with them."
        : a.zone === "pool"
          ? "The area stays where it formed. Raiders try to walk out. Once outside, they avoid the remaining hits unless they step back in."
          : a.zone === "beam"
            ? spawn.type === "pharao"
              ? "Raiders try to leave the beam before the next hit. Walls can delay their escape. The Pharao’s separate Crowd Stun can stop them moving, but it doesn’t accompany every beam."
              : "Raiders try to leave the beam unless stunned. Only raiders inside the beam at the moment of each hit take damage and lose energy."
            : "";
    const radius = areas[a.title]?.[spawn.type];
    if (radius) {
      if (a.title === "Cleave") {
        const trigger = second
          ? "Each attack has two separate 10% chances to trigger Cleave. Both can hit. "
          : "";
        description =
          trigger +
          "Deals extra damage to the original target and anyone less than " +
          radius +
          " pixels from them.";
      } else if (a.title === "Ground Slam")
        description =
          "Hits the target and everyone less than " +
          radius +
          " pixels from them.";
      else
        description =
          "Hits everyone in your party less than " +
          radius +
          " pixels from the caster.";
    }
    if (a.title === "Multiple Shots") {
      const arrows = a.stats.find((x) => x.label === "Extra arrows")!.value;
      description =
        "Fires up to " +
        arrows +
        " extra arrows at different allies less than 100 pixels from the target. None hits the original target.";
      if (second)
        description +=
          " Each attack has a 10% chance to fire a second volley that can hit the same allies again. Both Centaurs can target the same group.";
      if (spawn.type === "oldArcher")
        description +=
          " Extra arrows deal base damage even when the main shot deals triple damage.";
    }
    if (a.title === "Focused Shot")
      description = "Takes 3 seconds to fire at its target.";
    if (a.title === "Mighty Blow")
      description =
        "A single melee hit for " +
        a.damage!.share +
        " times the enemy's base damage.";
    if (a.title === "War Cry")
      description =
        spawn.type === "oldWarrior" || spawn.type === "oldBerserker"
          ? "The caster and its allies deal 10% more damage. The Old Priest also heals for 10% more while affected."
          : "Increases damage for the caster and its allies.";
    if (a.title === "Poison")
      description =
        "Poisons every raider and mercenary on the map. Moving away cannot stop the remaining hits.";
    if (a.title === "Quick Shot" && second)
      description =
        "The Old Archer has two Quick Shots with separate cooldowns. Each takes 0.5 seconds. When both are ready, it uses the normal shot first. The triple-damage shot can follow immediately or after a basic attack.";
    if (a.title === "Hit Streak")
      description = second
        ? "Each basic attack gets two 8% chances to reset its cooldown. Even if both succeed, the attacker gets only one reset."
        : "Resets the basic attack cooldown, allowing another attack. The next attack can trigger Hit Streak again.";
    if (a.title === "Magic Missiles")
      description = "All three missiles aim at the same target.";
    if (a.title === "Fan of Ice")
      description =
        "Frost Shard can hit up to three additional party members. Each gets one shard and can be chilled.";
    if (a.title === "Blow")
      description =
        "Pushes back everyone on the side One Mouth faces, even far away. Moving behind it after the push does not stop the damage.";
    return {
      ...a,
      // Keep the guide key for counter matching and existing fragment links.
      label: a.title === "EnrageBuff" ? "Enrage" : a.title,
      alias: second ? slug + "-2" : undefined,
      fragment: n === 1 ? slug : slug + "-" + n,
      timing:
        spawn.type === "vampireboss" && a.title === "Bat Transformation"
          ? "Once per fight"
          : timing,
      description,
      damageText: damageLine(a, second),
      avoidance,
      avoidanceLimit,
      stats: a.stats
        .map((stat) =>
          spawn.type === "raid_banditMage" &&
          stat.label === "Cost to execute" &&
          /^\d+$/.test(stat.value)
            ? { ...stat, value: stat.value + " Mana" }
            : stat,
        )
        .filter(
          (s) =>
            !(
              s.label === "Turns back after" &&
              (spawn.type === "druid" || spawn.type === "vampireboss")
            ) &&
            !(second && s.label === "Chance to trigger") &&
            s.label !== "Extra arrows" &&
            s !== count &&
            !(s.label === "Monsters" && a.summons.length > 1) &&
            s !== thorns &&
            !(a.ticks && s.label === "Hits"),
        ),
    };
  });
}
