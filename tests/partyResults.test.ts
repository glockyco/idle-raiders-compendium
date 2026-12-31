import test from "node:test";
import assert from "node:assert/strict";
import { fingerprint, runs, version } from "../reader/engine/party-setups.ts";
import releases from "../reader/releases.json" with { type: "json" };
import { centuryParties } from "../src/centuryParties.ts";
import { partyResults } from "../src/partyResults.ts";
import { partyTests, partyWins } from "../src/partyTests.ts";

const again = "Run reader/engine/party-tests.mjs, see docs/maintenance.md: ";

test("Every number of wins comes from the party and the test as they are now", () => {
  for (const each of partyTests) {
    const result = partyResults[each.key];
    assert(result, again + each.key);
    assert.equal(result.setup, fingerprint(each), again + each.key);
    assert.equal(result.build, releases.at(-1)!.build, again + each.key);
    assert.equal(result.test, version, again + each.key);
    assert.equal(result.runs, runs, again + each.key);
  }
  assert.equal(Object.keys(partyResults).length, partyTests.length);
});
test("Whatever changes a fight outdates its result, but a new name doesn't", () => {
  const [each] = partyTests;
  const now = fingerprint(each);
  assert.equal(fingerprint({ ...each, key: "other" }), now);
  assert.equal(
    fingerprint({ ...each, enchants: { NoSuchBook: "EnchantmentLuck" } }),
    now,
  );
  assert.notEqual(fingerprint({ ...each, level: each.level + 1 }), now);
  assert.notEqual(
    fingerprint({ ...each, setup: { ...each.setup, wisdom: { 3: 10 } } }),
    now,
  );
  assert.notEqual(
    fingerprint({ ...each, roster: each.roster.toReversed() }),
    now,
  );
});
// A party on a raid page has to win most fights at a strength the page names.
test("Every tested party wins, and more often when it is stronger", () => {
  for (const [raid, { bosses }] of Object.entries(centuryParties))
    for (const [boss, choices] of Object.entries(bosses))
      for (const party of choices) {
        const name = [raid, boss, party.name].join(" ");
        assert.equal(party.levels.length, 3, name);
        const share = party.levels.map(([level, wair]) => {
          const { won, runs } = partyWins(raid, boss, party, { level, wair });
          return won / runs;
        });
        assert(share[2] >= 0.75, name);
        // By chance, a stronger party can win a little less often.
        for (const i of [1, 2]) assert(share[i] >= share[i - 1] - 0.151, name);
        // Parties share a table, except one for WAIR 0.
        if (party.name !== "WAIR 0")
          assert.deepEqual(party.levels, choices[0].levels, name);
      }
});
