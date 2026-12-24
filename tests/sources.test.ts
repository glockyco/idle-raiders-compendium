import test from "node:test";
import assert from "node:assert/strict";
import { gameVersion } from "../src/rules.ts";
import { sourcesReadFor } from "../src/sources.ts";

test("Players' advice was reviewed for this game version", () => {
  assert.equal(
    sourcesReadFor,
    gameVersion,
    "Read the posts in src/sources.ts again, then update sourcesReadFor",
  );
});
