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
    "Warriors only use ",
    { label: "Challenging Cry", id: "SkillbookChallengingCry" },
    " when at least two enemies are close to them.",
  ],
  RainOfArrowsUpgrade: [
    "You get two ",
    { label: "Hail of Arrows", id: "SkillbookHailOfArrows" },
    " skillbooks. Give them to two Archers, who then attack together when there are three or more enemies.",
  ],
  AvoidEnemyContactUpgrade: [
    "Raiders stay as far away from enemies as their attack range allows.",
  ],
  RemoveBuffsActive: [
    "Archers only use ",
    { label: "Calming Shot", id: "SkillbookCalmingShot" },
    " on enemies with a buff. Some enemy buffs help your party, and Archers remove those too.",
  ],
  OverHealUpgrade: [
    "Priests don't waste big heals on small wounds. They wait until an ally is missing 1.5 times the HP they'd heal. If the ally is at 20% HP or about to drop that low, they heal right away.",
  ],
  BulwarkUpgrade: [
    "Warriors use ",
    { label: "Bulwark", id: "SkillbookBulwark" },
    " when they'd otherwise die within four seconds. They don't use it again until the last one has run out.",
  ],
  SavingThrowUpgrade: [
    "You get three ",
    { label: "Saving Throw", id: "SkillbookSavingThrow" },
    " skillbooks. When an enemy attacks a Priest, Mage, Archer or mercenary, a Warrior can stun it for 5 seconds and make it attack him instead.",
  ],
  ConcentrateAttackUpgrade: [
    "You get one ",
    { label: "Command", id: "SkillbookConcentrateAttack" },
    " skillbook. When a raider uses Command, everyone else attacks the same enemy.",
  ],
  TankAheadUpgrade: [
    "In raids where part of the party starts at the front, raiders with ",
    { label: "Taunt", id: "SkillbookTauntActive" },
    ", ",
    { label: "Shield Block", id: "SkillbookShieldBlockLevel1" },
    ", ",
    { label: "Challenging Cry", id: "SkillbookChallengingCry" },
    " or ",
    { label: "Bulwark", id: "SkillbookBulwark" },
    " stand there.",
  ],
  GroupTauntUpgrade: [
    "Warriors use ",
    { label: "Taunt", id: "SkillbookTauntActive" },
    " so that each tank gets about the same number of attackers.",
  ],
  AvoidAOEUpgrade: [
    "Raiders walk out of fire, beams and other areas that keep dealing damage. They can still get hit on the way out, and it doesn't help against attacks that hit the whole map.",
  ],
  HealingEnergyUpgrade: [
    "In raids, raiders drink a potion when they're down to 10% energy. Warriors use a ",
    { label: "Rage Potion", id: "WrathPotion" },
    ", Archers a ",
    { label: "Focus Potion", id: "FocusPotion" },
    ", and Priests and Mages a ",
    { label: "Mana Potion", id: "ManaPotion" },
    ".",
  ],
  GroupUpUpgrade: [
    "Raiders who die on a farm wait in town until everyone there is back at 95% HP, including mercenaries.",
  ],
  HealingPotionUpgrade: [
    "In raids, raiders drink a ",
    { label: "Healing Potion", id: "HealingPotion" },
    " when they're down to 15% HP.",
  ],
  SmartRejuvenationUpgrade: [
    "Priests cast ",
    { label: "Rejuvenation", id: "SkillbookRejuvenationLevel1" },
    " on wounded allies who don't have it yet. A second one on the same ally only restarts the timer.",
  ],
  SmartCleanseUpgrade: [
    "Raiders and mercenaries only cast ",
    { label: "Cleanse", id: "SkillbookCleanse" },
    " when an ally has a debuff it can remove.",
  ],
  AlwaysWellRestedUpgrade: [
    "When you start a raid yourself, raiders first rest in town for up to 30 seconds. They leave sooner if everyone is at 95% HP and Priests, Archers and Mages are at 95% Mana or Focus.",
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
