import test from "node:test";
import assert from "node:assert/strict";
import { summons } from "../src/setSummons.ts";
import { sets } from "../src/rules.ts";

// The set list would fall back to the game's long text without a short one.
test("Every set effect that isn't a stat or a skill has a short text", () => {
  const actions = Object.values(sets).flatMap((s) =>
    s.effects.flatMap((e) => e.action ?? []),
  );
  assert(actions.length > 0);
  assert.deepEqual([...new Set(actions)].sort(), Object.keys(summons).sort());
});
