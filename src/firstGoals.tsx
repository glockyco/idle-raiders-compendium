import type { ReactNode } from "react";
import { farmLevels } from "./farms.ts";
import { get, product, recruitmentKills, type Page } from "./index.ts";
import { resetCost } from "./progression.ts";
import { buildingLevels } from "./buildingRequirements.ts";
import { data, fmt, raids } from "./rules.ts";
import { raidArtifacts } from "./runArtifacts.ts";
import { Link } from "./ui";
import { costBetween, wisdom } from "./wisdom.ts";

export type Goal = {
  id: string;
  title: string;
  picture: string;
  face: string;
  number: string;
  unit: string;
  text: ReactNode;
  gain: { page: Page; label?: string }[];
};
const quest = (id: string) => data.quests.find((q) => q.id === id)!;
const skeletor = raids
  .find((r) => r.id === "Crypt")!
  .spawns.find((s) => s.kind === "boss")!;
// Unlocking farm level 10 gives 100 Artifacts.
const firstWisdom =
  raids
    .filter((r) => r.tier === 1)
    .reduce((sum, r) => sum + raidArtifacts(r.id).all, 0) + 100;
const xp = "PermanentUpgradeItem0";
const tent = data.structures.find((s) => s.id === "BuildingPlanWarriorTent")!;
const farm = (n: number) => get("Farms", farmLevels[n - 1].mapKey);

export const goals: Goal[] = [
  {
    id: "party",
    title: "Gather ten raiders",
    picture: "farm-woods2.webp",
    face: "ui-party",
    number: String(recruitmentKills.at(-1)),
    unit: "kills until all ten can join",
    text: (
      <>
        Send your Warrior to <Link plain page={farm(1)} />. Ten kills open the
        next farm level. Every{" "}
        <Link plain page={get("Mechanics", "Roster")} label="new raider" />{" "}
        needs a tent, which costs {tent.cost} gold. Tents for Priests, Archers
        and Mages unlock with farm level 2.
      </>
    ),
    gain: [
      {
        page: get("Quests", "RallyYourRaiders"),
        label: "One of three skillbooks",
      },
    ],
  },
  {
    id: "key",
    title: "Find the key to the Crypt",
    picture: "farm-graveyard1.webp",
    face: "KeyToCrypt",
    number: Math.round(farmLevels[2].chance! * 100) + "%",
    unit: "chance per kill on farm level 3",
    text: (
      <>
        Kill the skeletons at <Link plain page={farm(3)} /> until one drops the
        key. Then use it from your inventory to open your first raid.
      </>
    ),
    gain: [{ page: get("Raids", "Crypt") }],
  },
  {
    id: "gear",
    title: "Equip gear and a skillbook",
    picture: "farm-desertOasis1.webp",
    face: "SkillbookIgnite",
    number: fmt(quest("ToArms").gold! + quest("AquireKnowledge").gold!),
    unit: "gold from two quests",
    text: (
      <>
        Drag a piece of gear and a skillbook onto your raiders. Clear{" "}
        <Link plain page={farm(5)} label="farm level 5" /> and{" "}
        <Link plain page={farm(8)} label="farm level 8" /> to get a skillbook
        from each.
      </>
    ),
    gain: [
      { page: get("Quests", "ToArms"), label: "200 gold for gear" },
      {
        page: get("Quests", "AquireKnowledge"),
        label: "200 gold for a skillbook",
      },
    ],
  },
  {
    id: "crypt",
    title: "Beat Skeletor",
    picture: "Crypt.png",
    face: "enemy-skeletor",
    number: fmt(skeletor.maxHp),
    unit: "HP, and he hits for 100",
    text: (
      <>
        If your raiders die, climb a few more farm levels and try again. You can
        build the <Link plain page={get("Buildings", "Market")} /> at raider
        level {buildingLevels.Market} and the{" "}
        <Link plain page={get("Buildings", "ScholarsTower")} />, which sells
        skillbooks, at level {buildingLevels.ScholarsTower}. Skeletor can also
        drop the map to the <Link plain page={get("Raids", "DawnFortress")} />,
        another tier 1 raid.
      </>
    ),
    gain: [
      { page: get("Quests", "ClearRaidCrypt"), label: "800 gold and a book" },
      { page: get("Raids", "WoodsRaid") },
    ],
  },
  {
    id: "gardens",
    title: "Clear the Gardens",
    picture: "GardensOfEternity.webp",
    face: "enemy-dragonling",
    number: "2",
    unit: "new buildings",
    text: (
      <>
        Clear <Link plain page={get("Raids", "WoodsRaid")} /> to open{" "}
        <Link plain page={get("Raids", "GardensOfEternity")} />. After that, you
        can hire mercenaries and build the Temple for your first reset.
      </>
    ),
    gain: [
      { page: get("Buildings", "MercenaryGuild") },
      { page: get("Buildings", "TempleoftheAncients") },
    ],
  },
  {
    id: "reset",
    title: "Reset for the first time",
    picture: "farm-dawnfortressbasement1.webp",
    face: "town-TempleoftheAncients",
    number: fmt(firstWisdom),
    unit: "Wisdom with all four tier 1 raids",
    text: (
      <>
        A <Link plain page={get("Mechanics", "Reset")} label="soft reset" />{" "}
        puts your raiders back to level 1, but you keep your gear, gold and
        buildings. Unlock farm level 10 and beat all four tier 1 raids first.
        That's {fmt(firstWisdom)} Wisdom for {fmt(resetCost(firstWisdom))} gold,
        plus 500 gold for the Temple. More XP costs{" "}
        {fmt(costBetween(wisdom[xp], 0, 1)!)}, and without the Dawn Fortress you
        only have {fmt(firstWisdom - raidArtifacts("DawnFortress").all)}.
      </>
    ),
    gain: [{ page: product(xp), label: "More XP" }],
  },
];
