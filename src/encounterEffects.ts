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
      "Each hit from either Puppy takes 5 percentage points off the raider's damage reduction, up to 25 after five hits. It wears off 10 seconds after the last hit.",
  },
  "blue_witch_copy1/Cold Focus": {
    seconds: 5,
    cap: 10,
    description:
      "The witch deals 2% more damage for each Frost Shard she casts, up to 20% after ten. She loses all of it if she doesn't cast one for 5 seconds.",
  },
  "blue_witch_copy1/Chill": {
    seconds: 10,
    description:
      "A Frost Shard can deal extra damage and make the target attack 10% slower for 10 seconds. This doesn't stack, but another Chill restarts the timer.",
  },
  "witch/Dwarfcast": {
    seconds: 30,
    description:
      "Shrinks all raiders and mercenaries. While they're small, they take twice as much damage but have 20% more combat speed.",
  },
  "machineDemon/Weakened": {
    seconds: 10,
    description:
      "A raider who gets hit deals half as much damage. This doesn't stack, but every hit restarts the timer.",
  },
  "oldBerserker/Disarm": {
    seconds: 5,
    description:
      "The raider deals 10% less damage. This doesn't stack, but another Disarm restarts the timer.",
  },
  "oldArcher/Mark Enemy": {
    seconds: 15,
    description:
      "The marked raider takes more damage. This doesn't stack, but another mark restarts the timer.",
  },
  "oneMouth/Bite": {
    seconds: 2,
    description:
      "Bite can stun the target. Stunned raiders can't move or attack.",
  },
  "pharao/Crowd Stun": { seconds: 5 },
};

// Base effects measured on these enemies. Player skillbooks with the same
// names can have different modifiers, including the opposite sign.
const rageTarget =
  "Switches to a Priest, Archer, Mage or mercenary within 180 pixels, not always the closest one. If nobody is in range, it keeps its target. Use Taunt to pull it back.";

export const combatDescriptions: Readonly<Record<string, string>> = {
  "little_white_wolf_copy1/Infected Bite":
    "A bite can cause two debuffs at once. Infected Wound deals physical damage over time. Decreased Healing makes the raider get 25% less from heals.",
  "minor_devil/Devilish Rage": rageTarget,
  "werewolfboss/Feral Rage": rageTarget,
  "oneMouth/EnrageBuff":
    "While enraged, One Mouth attacks faster but takes 10% more damage. This doesn't stack.",
  "oldBerserker/Primal Rage":
    "While enraged, the Berserker attacks faster but takes 10% more damage. This doesn't stack.",
  "sarkophagus/Enrage":
    "While enraged, Sarkophagus attacks twice as fast but takes 5% more damage. This doesn't stack.",
  "eyeMonster/Death Stare":
    "Deals physical damage to one target up to 100 pixels away.",
  "LordPumpkin/Pumpkin Special":
    "Summons a clone for each living raider. There are never more clones than raiders in your party.",
  "machineDemon/Basic Heal": "Restores 55,050 HP to itself when wounded.",
  "mummy_priest/Basic Heal":
    "Heals the ally with the lowest percentage of HP left. A guard recovers 1,155 HP and a boss recovers 11,550 HP.",
  "oldPriest/Basic Heal": "Restores 3,050 HP to the most wounded ally.",
  "raid_banditMage/Basic Heal":
    "Restores 10,000,050 HP to the most wounded ally.",
  "raid_viking_mage/Basic Heal":
    "Restores 260,000,050 HP to the most wounded ally.",
  "oldPriest/Cleanse": "Removes debuffs from one ally.",
  "oldBerserker/Rallying Cry":
    "The Berserker gets 30 Rage and his allies get 10 energy.",
  "anubis/Weighing of the Heart":
    "Anubis either deals physical damage based on the raider's current HP or gives the raider Immortality. With Immortality, normal attacks deal only 10% of their damage.",
  "anubis/Life Steal AOE":
    "Anubis hits everyone near him and heals 5,000 HP for each, so 50,000 HP for ten raiders. Damage reduction doesn't lower the healing. With Boss Enrage, he deals more damage and heals more.",
  "oldWarrior/Bulwark": "The Warrior takes 90% less damage from attacks.",
  "oldWarrior/Shield Block": "The Warrior takes 10% less damage from attacks.",
  "oldPriest/Protective Shield":
    "This shield backfires. The ally who gets it takes 50% more damage from attacks.",
  "oldPriest/Flash Heal": "Quickly restores 3,050 HP to the most wounded ally.",
  "oldPriest/Great Heal":
    "After a long cast, restores 30,500 HP to the most wounded ally.",
  "oldPriest/AOE Heal":
    "Restores 457.5 HP to each ally around the most wounded ally.",
  "oldPriest/Rejuvenation": "Restores 457.5 HP per second to one wounded ally.",
  "sawMonster/Recharge":
    "While it recharges, attacks deal 2.5 times their usual damage to Saw Monster. Afterwards it's Charged and deals 2.1 times its usual damage.",
};
