import test from "node:test";
import assert from "node:assert/strict";
import { idleSkills } from "../src/idleSkills.ts";
import { fillRoster } from "../src/rules.ts";

const [blank] = fillRoster([]);
const party = (...books: string[][]) => ({
  roster: books.map((skills) => ({
    ...blank,
    role: "Archer",
    skills: skills.map((s) => "Skillbook" + s),
  })),
});
const alone = { count: 1, enrages: true, summons: false };
const reasons = (...args: Parameters<typeof idleSkills>) =>
  idleSkills(...args).map((s) => s.reason);
const hail = ["HailOfArrows"],
  multi = ["MultishotPassive"];

// Recorded in the game: neither skill ever hit the Metal Golem, and one Archer
// with Hail of Arrows never used it against the three brothers.
test("Skills that need more enemies do nothing against one boss", () => {
  assert.deepEqual(reasons(party(hail, hail), alone), ["three"]);
  assert.deepEqual(reasons(party(multi), alone), ["others"]);
  assert.deepEqual(reasons(party(["CharmingShot"]), alone), ["charm"]);
});
test("Two enemies are enough for extra arrows but not for Hail", () => {
  const pair = { ...alone, count: 2 };
  assert.deepEqual(reasons(party([...hail, ...multi], hail), pair), ["three"]);
});
test("Nothing is marked against three enemies or with summons", () => {
  const all = party([...hail, ...multi], hail);
  assert.deepEqual(reasons(all, { ...alone, count: 3 }), []);
  assert.deepEqual(reasons(all, { ...alone, summons: true }), []);
  assert.deepEqual(reasons(all), []);
});
test("Hail of Arrows needs two Archers in every fight", () => {
  assert.deepEqual(reasons(party(hail, multi)), ["partner"]);
  // Two copies on one Archer still count as one Archer.
  assert.deepEqual(reasons(party([...hail, ...hail])), ["partner"]);
  assert.deepEqual(idleSkills(party([...multi, ...hail]))[0].slots, [
    { index: 0, slot: 1 },
  ]);
});
test("Cleave and Explosion Arrow work against one boss", () => {
  assert.deepEqual(
    reasons(party(["AttackAOEPassive"], ["ExplosionArrow"]), alone),
    [],
  );
});
