import { snapshot } from "../runtime.js";
import { extract } from "../pipeline/extract.js";
import { assemble } from "./atlas.js";
import fs from "node:fs";
for (const source of [snapshot]) {
  const { result } = extract(source),
    dir = "private/reports/" + result.build.asar + "/";
  const atlas = assemble(result, (k) =>
    JSON.parse(fs.readFileSync(dir + k + ".json")),
  );
  console.log(result.build.displayVersion, atlas.counts);
  fs.writeFileSync(dir + "atlas.json", JSON.stringify(atlas, null, 2));
}
