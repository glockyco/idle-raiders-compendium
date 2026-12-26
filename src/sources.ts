// Posts and guides behind everything the site doesn't take from the game.
// Facts from the game need no source. Every update checks those.
type Source = {
  place: "Discord" | "Steam" | "Century's guide";
  date: string;
  url: string;
};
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
  witchParty: discord("2026-12-13", "1551297424440688650/1581725794215006218"),
  golemParty: discord("2026-12-05", "1551297424440688650/1578740941114843136"),
  manufactoryParty: discord(
    "2026-10-20",
    "1550612445847101460/1562029404811431996",
  ),
  orcParty: discord("2026-12-23", "1551297424440688650/1585135318305214496"),
  covenParty: discord("2026-12-21", "1550612282025975839/1584513711328985221"),
  throneParty: discord("2026-10-12", "1550612445847101460/1559348970600271937"),
  penguinMasterParty: discord(
    "2026-12-25",
    "1550612445847101460/1585977544102907914",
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
  climbLimit: discord("2026-12-18", "1583496041544687616/1583496041544687616"),
  dropGuide: steam("2026-12-21", "sharedfiles/filedetails/?id=3860316704"),
  raidGuide: {
    place: "Century's guide",
    date: "2017-12-09",
    url: "https://web.archive.org/web/20190614032657/http://www.kongregate.com/forums/3-general-gaming/topics/960183-idle-raiders-second-run-centurys-complete-raid-guide-for-all-tiers-t1-t16",
  },
  castleGuide: steam("2026-12-07", "sharedfiles/filedetails/?id=3852433441"),
} satisfies Record<string, Source>;
export type SourceId = keyof typeof sources;

// The game version for which these posts were last read. A test fails after an
// update until someone checks whether the advice still holds.
export const sourcesReadFor = "2.1.2";
