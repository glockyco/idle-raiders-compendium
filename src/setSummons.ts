// What a set does on its own in a fight. The numbers come from the game's code
// and a five-minute fight against the Metal Elemental with a party around raider
// level 60, whose raiders dealt about 210 damage per second.
export type Summon = {
  // For the list, where the full text would be too long.
  short: string;
  icon: string;
  title?: string;
  facts: [string, string][];
};
export const summons: Record<string, Summon> = {
  startBlizzard: {
    icon: "ui-blizzard",
    short: "Blizzard that deals 3,000 damage to each enemy",
    title: "The Blizzard",
    facts: [
      ["Damage", "3,000 to each enemy over 10 seconds"],
      ["How often", "About every 2 minutes on average"],
      ["Per second", "About 25 on each enemy"],
      ["Grows with your party", "No"],
      ["In the Combat Meter", "No"],
    ],
  },
  startElementalGolem: {
    icon: "enemy-earthElemental",
    short: "A golem whose hits deal 500 to 1,500",
    title: "The golem",
    facts: [
      ["Damage", "500, or 700 for the lava golem. Area attacks up to 1,500."],
      ["HP", "3,000"],
      [
        "In a test fight",
        "About 100 damage per second. The ten raiders dealt 210.",
      ],
      ["Grows with your party", "No"],
      ["In the Combat Meter", "Yes, added to one of your raiders"],
    ],
  },
  startUndyingZombie: {
    icon: "enemy-zombieboss",
    short: "Zombies that make enemies deal 10% less damage",
    title: "The zombies",
    facts: [
      ["Damage", "125"],
      ["HP", "500"],
      [
        "In a test fight",
        "About 20 damage per second. The ten raiders dealt 210.",
      ],
      ["Grows with your party", "No"],
      ["In the Combat Meter", "Yes, added to your raiders"],
    ],
  },
  startPenguinEmperor: {
    icon: "enemy-raid_penguinBaby",
    short: "Penguins that fight for you",
    title: "The penguins",
    facts: [
      ["Damage", "Half of the chosen raider's damage"],
      ["HP", "Half of the chosen raider's HP"],
      [
        "How often",
        "Three penguins every 15 seconds, for 10 seconds. More often with combat speed or shorter cooldowns.",
      ],
      ["In a test fight", "A third of the raider's damage per second"],
      ["Grows with your party", "Yes"],
      ["In the Combat Meter", "Yes, added to the raider"],
    ],
  },
  startMightyLog: {
    icon: "enemy-raid_woodLog",
    short: "Mighty Log that hits each enemy on your farm for 20% of its HP",
    title: "The Mighty Log",
    facts: [
      ["Damage", "20% of max HP to each enemy"],
      ["How often", "Every 10 seconds"],
      ["In raids", "No, only on farms"],
      ["In the Combat Meter", "No"],
    ],
  },
  startBotanist: {
    icon: "ui-sword",
    short: "One raider at a time deals 10% more damage",
    facts: [],
  },
  changeMaxFarmEnemies: {
    icon: "ui-farm",
    short: "One more enemy at a time on every farm",
    facts: [],
  },
  addMercenarySlot: {
    icon: "ui-merc",
    short: "One more active mercenary",
    facts: [],
  },
  changeXpBoostBonus: { icon: "ui-xp", short: "Twice as much XP", facts: [] },
};
