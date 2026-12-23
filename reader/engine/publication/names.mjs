import { inspect, snapshot } from "../runtime.js";
import fs from "node:fs";
import { restore } from "../archive.js";
const hash = restore(snapshot).meta.asar;
const read = (k) =>
  JSON.parse(fs.readFileSync("private/decoded/" + hash + "/" + k + ".json"));
const ids = [
  ...new Set([
    ...Object.values(read("atlas").raids).flatMap((r) =>
      r.spawns.flatMap((s) => s.forms.map((f) => f.type)),
    ),
    ...Object.keys(read("data").loot),
    ...read("data").farms.flatMap((f) => f.monsterTypes ?? []),
  ]),
];
const { names, abilities, raidIcons } = await inspect((page) =>
  page.evaluate(
    ({ ids, raids }) => ({
      raidIcons: Object.fromEntries(
        raids.map(({ id, map }) => [
          id,
          { key: lab.raidArt(map), tier: lab.raidTier(map) },
        ]),
      ),
      abilities: Object.fromEntries(
        ids.map((id) => [id, lab.abilityTitles(id)]),
      ),
      names: Object.fromEntries(
        ids.map((id) => [id, lab.displayName(lab.baseType(id))]),
      ),
    }),
    { ids, raids: read("data").raidList },
  ),
);
fs.writeFileSync(
  "private/publication-names.json",
  JSON.stringify({ hash, names, abilities, raidIcons }),
);
