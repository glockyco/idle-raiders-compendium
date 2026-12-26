// Compares the achievements page with the running game. The game counts up and
// exports a save. The importer has to read the same counters and achievements.
import assert from "node:assert/strict";
import lz from "lz-string";
import { inspect } from "../runtime.js";
import { prepare } from "../staging.js";
import { achievements } from "../../../src/progression.ts";
import { parseSave } from "../../../src/io.ts";
import { data } from "../../../src/rules.ts";

const { saved, states } = await inspect(async (page) => {
  await page.evaluate(prepare);
  return page.evaluate(() => {
    const s = lab.scene,
      stats = s.statSystem,
      { engine } = s.achievements;
    stats.setMaxGold(812345);
    stats.setSoftResets(41);
    stats.totalFarmMonsterKills = 54321;
    stats._totalDismemberedItems = 63;
    stats.setTotalFinishedRaids({ Crypt: 17 });
    s.progressionSystem._maxFarmUnlocked = 12;
    s.progressionSystem._maxFarmLevelReached = 45;
    s.craftingSystem.unlockedEquipmentStatImprovements = 4;
    s.mercAdventuresHost.runs.completed = 37;
    s.mercExpertise().byMerc.set("Bandit", {
      level: 33,
      xp: 0,
      books: [],
    });
    engine.addTaxGold(345678);
    engine.recordReset(7400);
    engine.event("raidLost");
    s.achievements.tick(5);
    return {
      saved: s.gameSystem.getSaveObject(),
      states: Object.fromEntries(
        lab.achievements.map(({ id }) => [id, engine.state(id)]),
      ),
    };
  });
});
// The importer refuses the version name of a test build.
const save = { ...saved, s_gameVersion: data.version };
const { stock } = parseSave(
  Buffer.from(lz.compressToUint8Array(JSON.stringify(save))).toString("base64"),
);
const { unlocked, values } = stock.progress.achievements;
let compared = 0;
for (const { id, stat, max } of achievements) {
  const state = states["ACH_" + id];
  assert.equal(unlocked.includes(id), state.unlocked, id);
  if (!stat) continue;
  assert.equal(Math.min(values[stat], max), state.now, id);
  if (values[stat] > 0) compared++;
}
const goals = achievements.filter((a) => a.stat).length;
assert.equal(compared, goals, "Some counters were never tested");
assert(unlocked.length > 10);
console.log(
  achievements.length,
  "achievements,",
  unlocked.length,
  "unlocked,",
  goals,
  "counters match",
);
