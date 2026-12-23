import { inspect, snapshot } from "../runtime.js";
import fs from "node:fs";
import lz from "lz-string";

// Only the party used for the map and portraits is needed for extraction.
const root = fs.mkdtempSync("private/crypt-reference-");
console.log(root);
const slot = await inspect(
  (p) =>
    p.evaluate(() => {
      const s = lab.scene,
        g = s.gameSystem,
        l = s.loadout;
      const config = { level: 10, count: 4, gear: true };
      const pos = s.raiders[0].creature.getPosition();
      for (const type of [
        "Priest",
        "Archer",
        "Mage",
        "Warrior",
        "Priest",
        "Archer",
        "Mage",
        "Warrior",
        "Priest",
      ].slice(0, config.count - 1)) {
        s.raiders.push(
          s.spawnRaider(Math.floor(pos.x / 24), Math.floor(pos.y / 24), type),
        );
        s.partyClasses.push(type);
      }
      s.rebuildHudRoster();
      for (let i = 1; i < config.level; i++) g.doLevelUp(true);
      for (let i = 0; i < (config.wair ?? 0); i++)
        l.useItem(l.createItemByName("EquipmentStatUpgrade"));
      if (config.gear)
        for (const [i, name] of ["AncientSword", "LeatherArmor"].entries()) {
          if (
            !g.equipItem(
              s.raiders[i].creature,
              l.createItemByName(name),
              0,
              true,
            )
          )
            throw Error("gear");
        }

      return s.exportSavegameString();
    }),
  snapshot,
  null,
  Date.UTC(2026, 11, 15, 12),
);
const save = JSON.parse(
  lz.decompressFromUint8Array(
    Buffer.from(slot.trim().split("\n").at(-1), "base64"),
  ),
);
fs.writeFileSync(root + "/equipped.json", JSON.stringify({ save }), {
  flag: "wx",
  mode: 0o600,
});
