import { inspect, candidate } from "../runtime.js";
import fs from "node:fs";
// Resolve against the isolated review even when publication is symlinked.
const { raids } = JSON.parse(fs.readFileSync("../compendium/src/catalog.json"));

// For isolated casts only. Tests of encounter groups, summons and raid
// completion must deploy the raid instead. Never relabel game-created summons.
const roles = {};
for (const raid of raids)
  for (const { type, kind } of raid.spawns) {
    if (roles[type] && roles[type] !== kind)
      throw Error("Ambiguous raid role " + type);
    roles[type] = kind;
  }
export function isolatedRaid(callback) {
  return inspect(async (page) => {
    await page.evaluate((roles) => {
      lab.raidActor = (type) => {
        const s = lab.scene;
        const sprite = s.spawnMonster(2, 2, 1, 1, type);
        const v = sprite.creature;
        if (roles[type] === "boss") {
          s.assignRaidBossGroup([sprite], {
            encounters: [[type]],
            bossTypes: [type],
          });
          if (
            v.family !== "boss" ||
            v.originalFamily !== "boss" ||
            !v.bossGroup
          )
            throw Error(type);
        } else if (roles[type] === "guard") {
          // spawnRaidTrash changes only the current family. Healing uses originalFamily.
          v.family = "raidmonster";
          if (v.originalFamily !== "monsters") throw Error(type);
        } else throw Error("No raid role for " + type);
        return v;
      };
    }, roles);
    return callback(page);
  }, candidate);
}
