import { data, fmt, type Stock } from "./rules.ts";
export function upgradeBudget(id: string, stock?: Stock) {
  const cost = data.automation.find((a) => a.id === id)!.cost;
  const unlocked = stock?.ai.includes(id);
  const short = stock ? Math.max(0, cost - stock.wisdom) : undefined;
  const status = unlocked
    ? "Unlocked in save"
    : short === undefined
      ? undefined
      : short
        ? fmt(short) + " more needed"
        : "Enough Ancient Artifacts in save";
  return { cost, short, unlocked, status };
}
// Shared by the directory, planner, detail pages and hover previews.
// Keep the game titles. Several in-game descriptions round or omit thresholds.
// An ID names an item or a page in Mechanics.
export type Part = string | { label: string; id: string };
export const upgradeDescriptions: Record<string, Part[]> = {
  ChallengingCryUpgrade: [
    "Warriors wait until at least two enemies are in taunt range before using ",
    { label: "Challenging Cry", id: "SkillbookChallengingCry" },
    ".",
  ],
  RainOfArrowsUpgrade: [
    "While active, gives you two ",
    { label: "Hail of Arrows", id: "SkillbookHailOfArrows" },
    " skillbooks. Equip one on each of two Archers so they can attack an area together.",
  ],
  AvoidEnemyContactUpgrade: [
    "Raiders try to keep as much distance as they can while staying in attack range.",
  ],
  RemoveBuffsActive: [
    "Archers only use ",
    { label: "Calming Shot", id: "SkillbookCalmingShot" },
    " on enemies with a buff. They can still remove a buff that helps your party.",
  ],
  OverHealUpgrade: [
    "Outside town, Priests normally wait until an ally is missing at least 1.5 times the expected heal. They can heal sooner if the ally is at or below 20% HP or likely to fall that low within a second.",
  ],
  BulwarkUpgrade: [
    "Warriors use ",
    { label: "Bulwark", id: "SkillbookBulwark" },
    " when four seconds of damage at the current rate would exceed their remaining HP. They wait for an active Bulwark to end before using it again.",
  ],
  SavingThrowUpgrade: [
    "While active, gives you three ",
    { label: "Saving Throw", id: "SkillbookSavingThrow" },
    " skillbooks. A Warrior can stun an enemy targeting a Priest, Mage, Archer or mercenary for 5 seconds and draw its attacks.",
  ],
  ConcentrateAttackUpgrade: [
    "While active, gives you one ",
    { label: "Command", id: "SkillbookConcentrateAttack" },
    " skillbook. When a raider uses Command, the others focus on that raider's target.",
  ],
  TankAheadUpgrade: [
    "On raid maps with front positions, raiders with ",
    { label: "Taunt", id: "SkillbookTauntActive" },
    ", ",
    { label: "Shield Block", id: "SkillbookShieldBlockLevel1" },
    ", ",
    { label: "Challenging Cry", id: "SkillbookChallengingCry" },
    " or ",
    { label: "Bulwark", id: "SkillbookBulwark" },
    " start ahead of the party.",
  ],
  GroupTauntUpgrade: [
    "Warriors use ",
    { label: "Taunt", id: "SkillbookTauntActive" },
    " to spread attackers more evenly among the party's tanks.",
  ],
  AvoidAOEUpgrade: [
    "Raiders try to move out of lasting hazards. They can still take hits while escaping. Moving won't help against attacks that hit the whole map.",
  ],
  HealingEnergyUpgrade: [
    "In raids, a raider at 10% energy or less automatically uses a matching potion if one is ready. Warriors use a ",
    { label: "Rage Potion", id: "WrathPotion" },
    ", Archers a ",
    { label: "Focus Potion", id: "FocusPotion" },
    ", and Priests and Mages a ",
    { label: "Mana Potion", id: "ManaPotion" },
    ".",
  ],
  GroupUpUpgrade: [
    "After dying on a farm, raiders wait in town until everyone recovering there has at least 95% HP. This includes living mercenaries in town.",
  ],
  HealingPotionUpgrade: [
    "In raids, a raider at 15% HP or less triggers a ",
    { label: "Healing Potion", id: "HealingPotion" },
    " if you have one ready.",
  ],
  SmartRejuvenationUpgrade: [
    "Priests prefer wounded allies without ",
    { label: "Rejuvenation", id: "SkillbookRejuvenationLevel1" },
    ". Casting it again on the same ally refreshes the duration without adding a second heal.",
  ],
  SmartCleanseUpgrade: [
    "Raiders and mercenaries only cast ",
    { label: "Cleanse", id: "SkillbookCleanse" },
    " on allies with at least one debuff they can remove.",
  ],
  AlwaysWellRestedUpgrade: [
    "Before a manual raid, raiders rest in town for up to 30 seconds. They leave early when each raider has at least 95% HP and 95% Mana or Focus. Warriors only need the HP.",
  ],
};
export const upgradeEffects: Record<string, string> = Object.fromEntries(
  Object.entries(upgradeDescriptions).map(([id, parts]) => [
    id,
    parts
      .map((part) => (typeof part === "string" ? part : part.label))
      .join(""),
  ]),
);
