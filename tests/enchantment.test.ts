import test from "node:test";
import assert from "node:assert/strict";
import { fresh, variant } from "../src/rules.ts";
import { decode, encode } from "../src/io.ts";
test("One slot per book, with last choice restored for old planner builds", () => {
  const id = "SkillbookUnrelentingAssault";
  const ritual = "EnchantmentRitual",
    other = "EnchantmentGreaterHealing";
  const party = fresh();
  party.roster[0].skills = [id];
  party.roster[0].variants = [{ options: {}, enchants: [ritual] }];
  const plan = { party, loadouts: { Generic: party } };
  const serialized = encode(plan);
  for (const choices of [
    [ritual, ritual, ritual],
    [ritual, other],
  ]) {
    assert.throws(() => variant(id, { options: {}, enchants: choices }));
    const legacy = serialized.replaceAll(
      JSON.stringify([ritual]),
      JSON.stringify(choices),
    );
    const restored = decode(legacy);
    for (const p of [restored.party, restored.loadouts.Generic])
      assert.deepEqual(p.roster[0].variants[0].enchants, choices.slice(-1));
    assert.equal(encode(decode(encode(restored))), encode(restored));
  }
  assert.throws(() =>
    decode(
      serialized.replaceAll(
        JSON.stringify([ritual]),
        JSON.stringify(["invalid", ritual]),
      ),
    ),
  );
});
