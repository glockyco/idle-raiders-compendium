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
          "). The next cast only replaces plants you’ve killed.";
      if (spawn.type === "druid")
        description =
          "Summons one of each animal (" +
          names +
          "). There can be two of each at once.";
    }
    if (spawn.type === "raid_penguinNest" && count) {
      description =
        "Up to five penguins hatch at once, until ten are alive. The first six count too.";
    }
    if (thorns && a.amount !== null) {
      const hits = Number(thorns.value);
      description =
        (a.title === "Rain of Daggers"
          ? "Each dagger"
          : a.title === "Cactus Needles"
            ? "Each needle"
            : "Each thorn") +
        " hits a random target. If all " +
        hits +
        " hit the same raider, they deal " +
        fmt(hits * a.amount) +
        " damage before defenses.";
    }
    if (spawn.type === "bigtree") {
      const sapling = a.summons[0];
      if (count && sapling.name === "Liltree" && sapling.damage != null) {
        description +=
          " Earlier ones stay in the fight. Each Liltree fires one thorn for " +
          fmt(sapling.damage) +
          " damage.";
      }
    }
    if (spawn.type === "druid" && a.title === "Transformation")
      description =
        "The Druid turns into a bear for 15 seconds and fights in melee. It keeps its HP and doesn't summon more animals, but the ones already there stay. The bear can get +2% damage for 5 seconds, which doesn't stack. You can delay the transformation with Stun Cry, but you can't interrupt it once it has started.";
    if (spawn.type === "vampireboss" && a.title === "Bat Transformation")
      description = `Turns into Count Bat for the rest of the fight and keeps its current HP. The bat attacks in melee and uses Suck Blood every 7.5 seconds. Suck Blood lasts 5 seconds and hits 4 to 6 times. Each hit deals ${fmt(spawn.damage / 20)} damage to every raider and mercenary and heals the bat for ${fmt(spawn.damage)} HP before Boss Enrage. Damage reduction and shields don't lower the healing.`;
    if (a.zone === "beam")
      description =
        "Fires a beam straight ahead. It stays where it is, even if the boss moves.";
    if (a.selectedAtCast === "area")
      description =
        "Hits the target and all raiders near it. Raiders who walk in afterwards don't get hit.";
    if (a.selectedAtCast === "map")
      description = "Hits every raider on the map several times.";
    const avoidanceLimit =
      a.selectedAtCast === "map"
        ? "doesn’t help because the attack hits the whole map."
        : a.selectedAtCast === "area"
          ? "doesn’t help once a raider has been hit."
          : "";
    const avoidance =
      a.zone === "tracking"
        ? "The fire follows its target, who can't escape it. Other raiders can walk out."
        : a.zone === "pool"
          ? "Raiders try to walk out of the area. Once they're out, they don't get hit anymore."
          : a.zone === "beam"
            ? spawn.type === "pharao"
              ? "Raiders try to walk out of the beam. Walls can get in their way, and they can't move while stunned by Crowd Stun."
              : "Raiders try to walk out of the beam. While they're in it, they take damage and lose energy."
            : "";
    const radius = areas[a.title]?.[spawn.type];
    if (radius) {
      if (a.title === "Cleave") {
        const trigger = second
          ? "Each attack has two 10% chances to trigger Cleave, and both can hit. "
          : "";
        description =
          trigger +
          "Deals extra damage to the target and everyone less than " +
          radius +
          " pixels from them.";
      } else if (a.title === "Ground Slam")
        description =
          "Hits the target and everyone less than " +
          radius +
          " pixels from them.";
      else
        description =
          "Hits everyone in your party less than " + radius + " pixels away.";
    }
    if (a.title === "Multiple Shots") {
      const arrows = a.stats.find((x) => x.label === "Extra arrows")!.value;
      description =
        "Fires up to " +
        arrows +
        " extra arrows at other raiders and mercenaries less than 100 pixels from the target.";
      if (second)
        description +=
          " There's a 10% chance for a second volley, which can hit the same ones again. Both Centaurs can shoot at the same group.";
      if (spawn.type === "oldArcher")
        description +=
          " They always deal normal damage, even if the main shot deals triple damage.";
    }
    if (a.title === "Focused Shot")
      description = `A shot that takes ${spawn.type === "raid_viking_archer" ? 2 : 3} seconds to cast.`;
    if (a.title === "Mighty Blow")
      description =
        "A melee hit that deals " +
        a.damage!.share +
        " times the enemy's base damage.";
    if (a.title === "War Cry")
      description =
        spawn.type === "oldWarrior" || spawn.type === "oldBerserker"
          ? "The whole group deals 10% more damage. Old Priests also heal 10% more."
          : "The caster and its allies deal more damage.";
    if (a.title === "Poison")
      description =
        "Poisons every raider and mercenary on the map. Walking away doesn't help.";
    if (a.title === "Quick Shot" && second)
      description =
        "The Old Archer has two Quick Shots, a normal one and one that deals triple damage. Each takes 0.5 seconds and has its own cooldown.";
    if (a.title === "Hit Streak")
      description = second
        ? "Each basic attack has two 8% chances to let the enemy attack again right away. It can only happen once per attack."
        : "Lets the enemy attack again right away. The extra attack can trigger Hit Streak too.";
    if (a.title === "Magic Missiles")
      description = "All three missiles aim at the same target.";
    if (a.title === "Fan of Ice")
      description =
        "Frost Shard can hit up to three more raiders or mercenaries. It can chill all of them.";
    if (a.title === "Blow")
      description =
        "Pushes back everyone in front of One Mouth, no matter how far away. They keep taking damage even if they get behind it.";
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
