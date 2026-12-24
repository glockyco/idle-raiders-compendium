import test from "node:test";
import assert from "node:assert/strict";
import { findPages } from "../src/index.ts";
import { playerQuestions } from "./player-questions.ts";

test("Questions in the players' own words lead to a page that answers them", () => {
  for (const [question, paths] of Object.entries(playerQuestions)) {
    if (!paths.length) continue;
    const found = findPages(question).results.map((p) => p.path);
    assert(
      found.slice(0, 3).some((path) => paths.some((p) => path.startsWith(p))),
      question + " found " + (found.join(", ") || "nothing"),
    );
  }
});
test("Close matches need a subject the site knows", () => {
  for (const query of [
    "pokemon",
    "mysteryxyz drops",
    "t999 gear",
    "how to respec",
    "can i play on mac",
    "hell 3",
  ])
    assert.deepEqual(findPages(query).results, [], query);
  assert.equal(findPages("ancient sword").exact, true);
  assert.equal(findPages("ancent sword").exact, false);
  // Each enemy appears once, although its abilities have links too.
  const paths = findPages("any trick for anubis").results.map(
    (p) => p.path.split("#")[0],
  );
  assert.equal(new Set(paths).size, paths.length);
});
