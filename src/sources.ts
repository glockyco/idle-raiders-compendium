// Posts and guides behind everything the site doesn't take from the game.
// Facts from the game need no source. Every update checks those.
type Source = { place: "Discord" | "Steam"; date: string; url: string };
const discord = (date: string, post: string): Source => ({
  place: "Discord",
  date,
  url: "https://discord.com/channels/1002307173864439818/" + post,
});
const steam = (date: string, path: string): Source => ({
  place: "Steam",
  date,
  url: "https://steamcommunity.com/" + path,
});

export const sources = {
  botanicumParty: discord(
    "2026-12-17",
    "1580193030374293604/1583212740787572837",
  ),
  penguinParty: discord(
    "2026-11-01",
    "1550612445847101460/1566442065317859422",
  ),
  werewolfParty: discord(
    "2026-12-12",
    "1551297424440688650/1581420701770850324",
  ),
  oneTank: discord("2026-12-11", "1551297424440688650/1580998687633440871"),
  bulwarkUpgradeOff: discord(
    "2026-12-12",
    "1551297424440688650/1581417909249376323",
  ),
  anubisLevels: discord(
    "2026-12-15",
    "1551297424440688650/1582410863246184550",
  ),
  anubisAlone: steam(
    "2026-12-20",
    "app/5267090/discussions/1/743820496266793014/#c743820756921692321",
  ),
  resetGuide: steam("2026-12-13", "sharedfiles/filedetails/?id=3854286481"),
  nightlyDrops: discord(
    "2026-12-04",
    "1550612445847101460/1578208393611575377",
  ),
  nightlyGold: discord("2026-09-27", "1550612445847101460/1553578939056656388"),
  resetsNeedYou: discord(
    "2026-12-16",
    "1551297424440688650/1582668552945532941",
  ),
  climbLimit: discord("2026-12-18", "1583496041544687616/1583496041544687616"),
  classUpgrades: discord(
    "2026-12-20",
    "1551297424440688650/1584259395678769323",
  ),
  mercenarySlot: discord(
    "2026-12-13",
    "1551297424440688650/1581812956239495300",
  ),
  firstKillLoot: discord(
    "2026-10-03",
    "1551297424440688650/1555955108590784513",
  ),
  forbiddenKnowledge: discord(
    "2026-12-07",
    "1550612445847101460/1579613102847299605",
  ),
  moreGold: discord("2026-12-14", "1580193030374293604/1581860438357057650"),
  castleGuide: steam("2026-12-07", "sharedfiles/filedetails/?id=3852433441"),
} satisfies Record<string, Source>;
export type SourceId = keyof typeof sources;

// The game version for which these posts were last read. A test fails after an
// update until someone checks whether the advice still holds.
export const sourcesReadFor = "2.1.2";
