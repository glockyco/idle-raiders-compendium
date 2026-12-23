import { inspect, snapshot } from "./runtime.js";
import { extract } from "./extract.js";
import fs from "node:fs";
import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";
for (const source of [snapshot]) {
  const {
    result: { build, data },
  } = extract(source);
  const rows = await inspect(
    (p) =>
      p.evaluate(() => {
        const rows = [];
        for (let i = 0; lab.raidDef(i); i++) {
          const {
            mapKey: map,
            encounters: groups,
            bossTypes,
            difficultyLevel,
            name,
          } = lab.raidDef(i);
          if (lab.raidIndex(map) !== i) throw Error("Ambiguous map key " + map);
          rows.push({
            map,
            name,
            difficultyLevel,
            bossTypes,
            groups,
            pointsPerEligibleGroup: lab.bounty(map)
              ? lab.points(difficultyLevel)
              : 0,
          });
        }
        return rows;
      }),
    source,
  );
  const unresolved = [];
  for (const row of rows) {
    const found = data.raidList.find((v) => v.map === row.map);
    if (!found) {
      unresolved.push(row.map);
      continue;
    }
    row.id = found.id;
    row.mapAsset = found.mapAsset ?? found.map;
    if (found.bossTypes && !isDeepStrictEqual(row.bossTypes, found.bossTypes))
      unresolved.push(row.map + ".bossTypes");
    if (
      row.pointsPerEligibleGroup !==
      (found.bounty === false ? 0 : 20 + 10 * found.difficultyLevel)
    )
      unresolved.push(row.map + ".points");
    for (const field of ["difficultyLevel", "groups"]) {
      if (!isDeepStrictEqual(found[field], row[field]))
        unresolved.push(row.map + "." + field);
    }
  }
  for (const v of data.raidList)
    if (!rows.some((r) => r.map === v.map)) unresolved.push(v.map + " missing");
  const dir = "private/reports/" + build.asar;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    dir + "/raid-index.json",
    JSON.stringify({ rows, unresolved }, null, 2),
  );
  console.log(
    build.displayVersion,
    rows.length,
    unresolved,
    rows.filter((r) => !r.pointsPerEligibleGroup).map((r) => r.map),
  );
  assert.deepEqual(unresolved, []);
}
