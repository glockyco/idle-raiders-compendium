// Replayed on Steam 2.1.2. Keys include the caster because names are reused.
// Only replace the guide's duration where the live buff timer differs.
type Effect = {
  seconds: number;
  description?: string;
  durationOverride?: boolean;
  cap?: number;
};
export const testedEffects: Readonly<Record<string, Effect>> = {
  "lavrador/Enrage": {
    seconds: 10,
    durationOverride: true,
    description: "Lavrador attacks faster while enraged.",
  },
  "puppy/Corrode Armor": {
    seconds: 10,
    cap: 5,
    description:
      "Both Puppies add to the same stack count on each raider. Each hit adds 5% more damage taken, up to 25% more damage at five stacks. All stacks wear off 10 seconds after the last hit.",
  },
  "blue_witch_copy1/Cold Focus": {
    seconds: 5,
    cap: 10,
    description:
      "Each Frost Shard adds 2% to the witch’s damage. After ten shards she deals 20% more damage. Further shards keep the bonus at 20%. She loses the entire bonus 5 seconds after the last shard.",
  },
  "blue_witch_copy1/Chill": {
    seconds: 10,
    description:
      "A Frost Shard can deal extra damage and reduce the target’s attack speed by 10% for 10 seconds. Another Chill restarts those 10 seconds without slowing attacks any further.",
  },
  "witch/Dwarfcast": {
    seconds: 30,
    description:
      "Shrinks every raider and mercenary. While small, they take twice as much damage and gain 20% combat speed.",
  },
  "machineDemon/Weakened": {
    seconds: 10,
    description:
      "Each hit halves the target's damage. Further hits restart the timer without increasing the penalty.",
  },
  "oldBerserker/Disarm": {
    seconds: 5,
    description:
      "The target can still attack but deals 10% less damage. Another Disarm from either Old Berserker restarts the timer without increasing the penalty.",
  },
  "oldArcher/Mark Enemy": {
    seconds: 15,
    description:
      "The marked raider takes more damage. A new mark from any Old Archer restarts the timer without increasing the penalty.",
  },
  "oneMouth/Bite": {
    seconds: 2,
    description: "Bite can stun the target, preventing movement and attacks.",
  },
  "pharao/Crowd Stun": { seconds: 5 },
};

// Base effects measured on these enemies. Player skillbooks with the same
// names can have different modifiers, including the opposite sign.
const rageTarget =
  "Targets a non-Warrior raider or a mercenary within 180 pixels. A closer ally can be skipped. If no one qualifies, the target stays the same. Taunt can draw the enemy back.";

export const combatDescriptions: Readonly<Record<string, string>> = {
  "little_white_wolf_copy1/Infected Bite":
    "A bite can inflict two effects at once. Infected Wound deals physical damage over time. Decreased Healing reduces healing received by 25%.",
  "minor_devil/Devilish Rage": rageTarget,
  "werewolfboss/Feral Rage": rageTarget,
  "oneMouth/EnrageBuff":
    "When One Mouth enrages, it attacks faster but takes 10% more damage. Repeated triggers do not stack.",
  "oldBerserker/Primal Rage":
    "The Berserker attacks faster but takes 10% more damage while enraged. Repeated triggers do not stack.",
  "sarkophagus/Enrage":
    "Sarkophagus attacks twice as fast but takes 5% more damage while enraged. Repeated triggers do not stack.",
  "eyeMonster/Death Stare":
    "Hits a single target up to 100 pixels away for physical damage.",
  "LordPumpkin/Pumpkin Special":
    "Summons one clone per living raider until there are as many clones as raiders in your party. With four raiders and one down, the first cast creates three clones and the next can add a fourth.",
  "machineDemon/Basic Heal": "Restores 55,050 HP to itself when wounded.",
  "mummy_priest/Basic Heal":
    "Heals the ally with the lowest percentage of HP left. A guard recovers 1,155 HP and a boss recovers 11,550 HP.",
  "oldPriest/Basic Heal": "Restores 3,050 HP to the most wounded ally.",
  "raid_banditMage/Basic Heal":
    "Restores 10,000,050 HP to the most wounded ally.",
  "raid_viking_mage/Basic Heal":
    "Restores 260,000,050 HP to the most wounded ally.",
  "oldPriest/Cleanse": "Clears all removable debuffs from one ally.",
  "oldBerserker/Rallying Cry":
    "Restores 30 Rage to the Berserker and 10 energy to each other ally.",
  "anubis/Weighing of the Heart":
    "Anubis either deals physical damage based on the target's current HP or grants Immortality. A raider with Immortality still takes 10% of normal attack damage.",
  "anubis/Life Steal AOE":
    "Anubis heals 5,000 HP per nearby party member hit (50,000 HP for ten raiders), even through damage reduction. Boss Enrage increases both damage and healing.",
  "oldWarrior/Bulwark": "The Warrior takes 90% less damage from attacks.",
  "oldWarrior/Shield Block": "The Warrior takes 10% less damage from attacks.",
  "oldPriest/Protective Shield":
    "The Old Priest's shield makes one ally take 50% more damage from attacks.",
  "oldPriest/Flash Heal": "Quickly restores 3,050 HP to the most wounded ally.",
  "oldPriest/Great Heal":
    "After a long cast, restores 30,500 HP to the most wounded ally.",
  "oldPriest/AOE Heal":
    "Restores 457.5 HP to each ally around the most wounded ally.",
  "oldPriest/Rejuvenation": "Restores 457.5 HP per second to one wounded ally.",
  "sawMonster/Recharge":
    "While recharging, Saw Monster takes 2.5 times the usual damage from attacks. It then gains Charged and deals 2.1 times its usual damage.",
};
