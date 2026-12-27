import { eventGold, specialties } from "./adventureTalents.ts";
import { normalize } from "./matchText.ts";
import { smite } from "./smite.ts";
import verified from "./verified.json" with { type: "json" };
import { data, raids } from "./rules.ts";
if (verified.build !== data.build) throw Error("Progression version mismatch");
export const { extra, summon, config, cooldown } = verified;
export const { pelts, adventurePlans, achievements } = verified;
export const adventureSources = new Set([
  ...adventurePlans.map((b) => b.id),
  ...pelts.filter((b) => b.events.length).map((b) => b.item),
  "Leather",
  "EquipmentStatUpgrade",
]);
export const plans = verified.plans;
// The address of one achievement on the achievements page.
export const achievementAnchor = (title: string) =>
  "achievement-" + normalize(title).replaceAll(" ", "-");
export const milestones: Record<
  string,
  { level: number; title: string; text: string; kind: string }[]
> = {
  ...verified.milestones,
  BlackKnight: verified.milestones.BlackKnight.map((m) =>
    m.level === 85 && m.title === "Earth Shatter VI"
      ? {
          ...m,
          text: "Earth Shatter deals twice its previous damage. Each hit doubles again if the target is stunned when it lands.",
        }
      : m,
  ),
  HolyWarrior: verified.milestones.HolyWarrior.map((m) => {
    // The game reuses the titles Smite IV and V at higher levels.
    if (!m.title.startsWith("Smite")) return m;
    const text = smiteExplanation(m.level);
    return text ? { ...m, text } : m;
  }),
};

const talentLevels: Record<string, number[]> = {};
for (const [id, name] of Object.entries(specialties)) {
  const levels = milestones[id]
    .filter((m) => m.title === "Special adventure talent")
    .map((m) => m.level)
    .sort((a, b) => a - b);
  talentLevels[id] = levels;
  milestones[id] = milestones[id].map((m) => {
    if (m.title !== "Special adventure talent") return m;
    const rank = levels.indexOf(m.level) + 2;
    return {
      ...m,
      title: name + " " + rank,
      text: "+" + eventGold(rank) + "% gold from " + name + " events",
    };
  });
}

export function adventureTalent(id: string, level: number) {
  const levels = talentLevels[id];
  const rank = 1 + levels.filter((l) => l <= level).length;
  return {
    name: specialties[id],
    rank,
    gold: eventGold(rank),
    next: levels[rank - 1],
  };
}

function smiteExplanation(level: number) {
  switch (level) {
    case 10:
      return "Deals 175% of Brian’s damage. Base cast time 2 seconds, cooldown 8 seconds.";
    case 35:
      return "Deals 275% of Brian’s damage. Base cast time drops from 2 seconds to 1.5 seconds.";
    case 65:
    case 85:
      return (
        "Deals " +
        smite(level, [])!.first +
        "% of Brian’s damage. If the enemy survives, Smite shortens the cooldown of Holy Warrior Rage by up to " +
        smite(level, [])!.cut +
        " seconds. There are always at least 25 seconds between two uses of it."
      );
    case 90:
      return "Smite’s base cooldown drops from 8 seconds to 5. Brian gets one stack of Holy Rage for each Smite the enemy survives, but not for the second hit from Judgement Day. Holy Warrior Rage uses up all stacks. With three, its damage bonus is 29% instead of 20%, for Brian, the other mercenaries and your raiders.";
  }
}
export const books = new Set(data.mercBooks.map((b) => b.id));
export { grants } from "./upgradeBooks.ts";
export const starting: Record<string, string> = {
  SkillbookBasicHeal: "Priest",
  SkillbookFireballActiveLevel1: "Mage",
};
export const woodRaid = "TheManlyRaid2";
export const bonus = raids.flatMap((r) =>
  extra
    .filter((b) => r.spawns.some((s) => s.type === b.type))
    .map((b) => ({ ...b, raid: r.id })),
);
// All raid bonus books in this build check mercenaryUnlocked on the
// book's single reader. Expertise is only checked when equipping the book.
export const bonusReaders = new Map(
  bonus
    .filter((b) => books.has(b.id))
    .map((b) => {
      const readers = data.mercBooks.filter((m) => m.id === b.id);
      if (readers.length !== 1)
        throw Error("Verify bonus drop reader for " + b.id);
      return [b.id, readers[0].owner] as const;
    }),
);
export const resetCost = (earned: number) => earned * 10;
export function routeTo(id: string): string[] {
  const path: string[] = [];
  while (true) {
    const parent = data.chain.find((c) => c.unlocks.includes(id));
    if (!parent) return path;
    if (path.includes(parent.raid)) throw Error("Cycle in raid unlocks");
    path.unshift(parent.raid);
    id = parent.raid;
  }
}

export const directPlans = new Set(
  [
    "WarriorTent",
    "ArcherTent",
    "PriestTent",
    "MageTent",
    "Market",
    "DecorationBonfire",
    "DirtRoad",
    "GodsFingerTower",
    "GodsFingerTowerRuin",
    "CraftersShop",
    "ScholarsTower",
    "TempleoftheAncients",
  ].map((k) => "BuildingPlan" + k),
);
export const basic = new Set(["SkillbookBasicMelee", "SkillbookBasicRanged"]);

export const specialSources: Record<string, string> = {
  PermanentUpgradeItem0: "Discovered at start",
  PermanentUpgradeItem1: "Discovered at start",
  PermanentUpgradeItem11: "Discovered at start",
  EquipmentSet: "Save a party equipment snapshot",
  RaiderSnapshot: "Save a single raider snapshot",
  RecipeStrangeDevice: "Castle of the Undying · timed prophecy",
  HalloweenSoulOfGirl: "Halloween · town ghosts",
};

export const recruitment: Record<
  string,
  {
    action: string;
    raid?: string;
    item?: string;
    quantity?: number;
    topic?: string;
    note?: string;
  }
> = {
  Bandit: { action: "Unlocked from the start." },
  BlackKnight: {
    action: "Manually start",
    raid: "WoodsRaid",
    note: "You don't have to clear the raid.",
  },
  Druid: {
    action: "Clear",
    raid: "GreenHouseOfTheBotanist",
    note: "You don't need a contract for Amergin.",
  },
  Ranger: { action: "Clear", raid: "BanditCastle2" },
  ExperiencedBandit: {
    action: "Complete 10 mercenary adventures.",
    topic: "Adventures",
  },
  HolyWarrior: { action: "Use", item: "MercenaryContractHolyWarrior" },
  Monk: { action: "Use", item: "MercenaryContractPadreOrso" },
  Necromancer: { action: "Use", item: "MercenaryContractNecromancer" },
  Ninja: {
    action: "Collect at least 10 and use",
    item: "NinjaNekoCat",
    quantity: 10,
    note: "Using it takes the whole stack, even if you have more than ten.",
  },
};
