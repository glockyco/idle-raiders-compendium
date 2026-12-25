import test from "node:test";
import assert from "node:assert/strict";
import { findPages, pages, searchPages } from "../../src/index.ts";

test("Names, parts of names and questions find their page", () => {
  for (const [q, path] of Object.entries({
    "Moss Blade": "/equipment/MossBlade/",
    "moss bl": "/equipment/MossBlade/",
    "millers charm": "/equipment/MillersCharm/",
    "Thorn Guard": "/skills/SkillbookThornGuard/",
    "How do I recruit Odda?": "/mercenaries/Tinker/",
    "sunken mill": "/raids/SunkenMill/",
    "Reed Bank": "/farms/reedBank/",
    taxes: "/buildings/TownHall/",
    "reset cost": "/mechanics/Reset/",
  }))
    assert.equal(searchPages(q)[0]?.path, path, q);
});
test("Word starts count as a match, typos only as a suggestion", () => {
  for (const q of ["mos bla", "barter smithy", "recr odda"])
    assert.equal(findPages(q).exact, true, q);
  const typo = findPages("mosss blaed");
  assert.equal(typo.exact, false);
  assert.equal(typo.results[0]?.path, "/equipment/MossBlade/");
});
test("An enemy that stands in two raids is listed with each raid", () => {
  const found = searchPages("Bog King").filter((p) => p.section === "Enemies");
  assert.deepEqual(found.map((p) => p.context).sort(), [
    "Bog Throne",
    "Turnip Night",
  ]);
});
test("Nonsense finds nothing, and no page is listed twice", () => {
  for (const q of ["?!", "   ", "zzqxx"]) assert.deepEqual(searchPages(q), []);
  for (const q of ["reed", "moss", "a"]) {
    const found = searchPages(q).map((p) => p.path);
    assert.equal(new Set(found).size, found.length, q);
  }
});
test("Every page has its own address", () => {
  assert.equal(new Set(pages.map((p) => p.path)).size, pages.length);
});
