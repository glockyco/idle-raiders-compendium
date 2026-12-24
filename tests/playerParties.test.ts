import test from "node:test";
import assert from "node:assert/strict";
import { playerParties } from "../src/playerParties.ts";
import { items, raids } from "../src/rules.ts";

// A game update can remove or rename an item, which would break the raid page.
test("Players' parties only use gear and skills their raiders can wear", () => {
  for (const { raids: won, roster } of Object.values(playerParties)) {
    for (const id of won)
      assert(
        raids.some((r) => r.id === id),
        id,
      );
    assert.equal(roster.length, 10);
    for (const [role, gear, skills] of roster)
      for (const id of [...gear, ...skills]) {
        assert(items[id], id);
        assert(items[id].allowed?.includes(role) ?? true, role + " " + id);
      }
  }
});
