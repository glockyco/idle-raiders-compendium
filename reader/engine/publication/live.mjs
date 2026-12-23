import { inspect, snapshot } from "../runtime.js";
import { restore } from "../archive.js";
import fs from "node:fs";
const records = await inspect((page) =>
  page.evaluate(() =>
    Object.fromEntries(
      [...lab.items].map(([id, t]) => [
        id,
        {
          name: t.title,
          texture: t.textureName,
          kind: t.kind,
          description:
            typeof t.description === "string" ? t.description : undefined,
          price: t.price,
        },
      ]),
    ),
  ),
);
fs.writeFileSync(
  "private/publication-items.json",
  JSON.stringify({ snapshot, records }),
);
console.log(
  Object.keys(records).length,
  records.KeyToCrypt,
  records.AncientSword,
);
