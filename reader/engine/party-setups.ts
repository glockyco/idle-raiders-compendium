// What decides whether a test result is still current.
import { createHash } from "node:crypto";
import type { PartyTest } from "../../src/partyTests.ts";

/** Raise this when party-fight.js plays a fight differently. */
export const version = 1;
export const runs = 40;

/** Changes with everything that affects the fight, but not with its name. */
export function fingerprint({ key, upgrades, enchants, ...test }: PartyTest) {
  const worn = new Set(test.roster.flatMap(([, , books]) => books));
  const parts = {
    ...test,
    upgrades: [...upgrades].sort(),
    enchants: Object.entries(enchants)
      .filter(([book]) => worn.has(book))
      .sort(([a], [b]) => (a < b ? -1 : 1)),
  };
  const text = JSON.stringify(parts, Object.keys(flat(parts)).sort());
  return createHash("sha256").update(text).digest("hex").slice(0, 10);
}
// All field names at any depth, so that their order doesn't matter.
function flat(value: object, names: Record<string, true> = {}) {
  for (const [name, child] of Object.entries(value)) {
    names[name] = true;
    if (child && typeof child === "object") flat(child, names);
  }
  return names;
}
