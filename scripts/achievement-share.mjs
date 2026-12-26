// Writes how many Steam players have each achievement to
// src/achievementShare.ts. Run it for every release.
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";

const url =
  "https://api.steampowered.com/ISteamUserStats/GetGlobalAchievementPercentagesForApp/v2/?gameid=5267090";
const response = await fetch(url);
assert(response.ok, "Steam answered " + response.status);
const { achievements } = (await response.json()).achievementpercentages;
assert(achievements.length > 0);
const shares = Object.fromEntries(
  achievements
    .map(({ name, percent }) => [name.replace(/^ACH_/, ""), Number(percent)])
    .sort(([a], [b]) => (a < b ? -1 : 1)),
);
writeFileSync(
  "src/achievementShare.ts",
  "// Written by scripts/achievement-share.mjs. Percent of Steam players.\n" +
    "export const readOn = " +
    JSON.stringify(new Date().toISOString().slice(0, 10)) +
    ";\nexport const shares: Record<string, number> = " +
    JSON.stringify(shares, null, 2) +
    ";\n",
);
console.log(achievements.length, "achievements");
