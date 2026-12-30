// Posts with the parties on raid pages, the only thing not taken from the game.
// Facts from the game need no source. Every update checks those.
type Source = {
  place: "Discord" | "Kongregate";
  date: string;
  url: string;
};
const discord = (date: string, post: string): Source => ({
  place: "Discord",
  date,
  url: "https://discord.com/channels/1002307173864439818/" + post,
});

export const sources = {
  penguinParty: discord(
    "2026-11-01",
    "1550612445847101460/1566442065317859422",
  ),
  witchParty: discord("2026-12-13", "1551297424440688650/1581725794215006218"),
  kotaroParty: discord("2026-10-14", "1550612445847101460/1559997511937302548"),
  kotaroSaw: discord("2026-10-20", "1550612445847101460/1562029404811431996"),
  centuryGuide: {
    place: "Kongregate",
    date: "2017-12-09",
    url: "https://web.archive.org/web/20190614032657/http://www.kongregate.com/forums/3-general-gaming/topics/960183-idle-raiders-second-run-centurys-complete-raid-guide-for-all-tiers-t1-t16",
  },
} satisfies Record<string, Source>;
export type SourceId = keyof typeof sources;

// The game version for which these posts were last read. A test fails after an
// update until someone checks whether the parties still work.
export const sourcesReadFor = "2.1.2";
