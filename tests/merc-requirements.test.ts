import test from "node:test";
import assert from "node:assert/strict";
import { milestones } from "../src/progression.ts";
import { mercRequirement, mercSkillTitles } from "../src/mercRequirements.ts";
import { data } from "../src/rules.ts";
test("Every direct mercenary skill requirement switches at its expertise threshold", () => {
  for (const b of data.mercBooks) {
    if (b.first === null) continue;
    const check = (level: number) =>
      mercRequirement(b.owner, { level, books: [b.id] }, b.id);
    assert.equal(check(b.first), undefined);
    if (b.first > 1)
      assert.equal(check(b.first - 1), "Needs Expertise " + b.first);
  }
});
test("Judgement Day requires any active Judgement rank, in either slot", () => {
  for (const b of data.mercBooks.filter((b) => b.requires)) {
    const check = (level: number, books: string[]) =>
      mercRequirement(b.owner, { level, books }, b.id);
    assert.equal(
      check(1, [b.id]),
      "Needs Judgement (any rank) and Expertise 10",
    );
    assert.equal(check(10, [b.id]), "Needs Judgement (any rank)");
    const options = data.mercBooks.filter(
      (x) => x.owner === b.owner && x.family === b.requires,
    );
    assert.equal(options.length, 3);
    for (const x of options) {
      assert.equal(check(9, [b.id, x.id]), "Needs Expertise 10");
      assert.equal(check(10, [x.id, b.id]), undefined);
      assert.equal(check(10, [b.id, x.id]), undefined);
    }
  }
});

test("Every required mercenary ability uses its in-game Expertise milestone name", () => {
  for (const b of data.mercBooks)
    if (b.skill)
      assert.ok(
        milestones[b.owner].some(
          (row) =>
            row.level === b.first && row.title === mercSkillTitles[b.skill!],
        ),
        b.id,
      );
});
