import { tables } from "./table.js";
import assert from "node:assert/strict";
export function townTiers(entries) {
  const table = tables(entries);
  const data = [
    [
      "Armory",
      table("[{tier:1,gold:5e4,items:[],art:`assets/buildings/armory-tier1"),
      table("{loadouts:1,snapshotAutoUpdate:"),
    ],
    [
      "War Tent",
      table("[{tier:1,gold:1e5,items:[],art:`assets/buildings/war-tent-tier1"),
      table("{autoRaids:1,retry:"),
    ],
    [
      "Red Church Cathedral",
      table("[{tier:1,gold:5e3,items:[],art:`assets/buildings/cathedral-tier1"),
      {},
    ],
  ];
  return data.map(([name, tiers, gates]) => {
    assert(tiers.every((v, i) => v.tier === i + 1));
    assert(
      Object.values(gates).every(
        (v) => Number.isInteger(v) && v > 0 && v <= tiers.length,
      ),
    );
    return {
      name,
      tiers: tiers.map(({ tier, gold, items }) => ({ tier, gold, items })),
      gates,
    };
  });
}
