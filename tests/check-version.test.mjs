import test from "node:test";
import assert from "node:assert/strict";
import { newReleases } from "../scripts/check-version.mjs";

const releases = [
  { version: "2.1.2-steam", build: "100" },
  { version: "2.2.0-PTR-3", build: "0" },
];
test("Known builds stay quiet and test builds don't hide their release", () => {
  const check = (build, version) => newReleases(releases, { build, version });
  assert.deepEqual(check("100", "2.1.2-web"), []);
  assert.deepEqual(check("101", "2.1.2-web"), ["New Steam build 101"]);
  assert.deepEqual(check("100", "2.2.0-web"), ["New web version 2.2.0"]);
  assert.throws(() => check(undefined, "2.1.2-web"));
  assert.throws(() => check("100", undefined));
});
