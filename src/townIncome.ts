// Gold per tax collection for each tier or level of a building.
export const taxes: [building: string, gold: number[]][] = [
  ["WeaponForge", [20, 40, 60, 80, 100, 120, 140, 160, 180, 200]],
  ["ArmorForge", [20, 40, 60, 80, 100, 120, 140, 160, 180, 200]],
  ["RedChurchCathedral", [50, 75, 100, 125]],
  ["Market", [100]],
  ["Leatherworker", [100]],
  ["Armory", [50, 75, 100]],
  ["CraftersShop", [75]],
  ["MercenaryGuild", [50]],
  ["Inn", [30]],
  ["ScholarsTower", [25]],
  ["RedChurch", [25]],
  ["WarriorTent", [5]],
  ["PriestTent", [5]],
  ["ArcherTent", [5]],
  ["MageTent", [5]],
];
// What your share of the sales brings when a smith crafts all the time and
// visitors buy everything. Recorded in the game over 30,000 sales per row, with
// Bartering, Crafting Quality Chance and Efficient Smelting at the same level.
export const smithIncome = [
  { level: 0, metals: 50, gold: 455 },
  { level: 5, metals: 35, gold: 760 },
  { level: 10, metals: 20, gold: 1076 },
];
export const churchUpgrades = [
  { tier: 1, name: "Walking speed", prices: [800, 1500, 2600, 3900, 5300] },
  {
    tier: 2,
    name: "Ability range",
    prices: [800, 1500, 2600, 3900, 5300, 6900, 8700, 10500, 12400, 14400],
  },
  { tier: 3, name: "Offertory", prices: [2500, 5000, 8900, 13500, 18700] },
  {
    tier: 4,
    name: "Blessed Offerings",
    prices: [10000, 20000, 38200, 61900, 90000],
  },
];
