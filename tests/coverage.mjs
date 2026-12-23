import { bookFamilies, modifies } from "../src/rules.ts";
import { comparisonRows } from "../src/skillComparison.ts";
import { hasSavedSource } from "../src/productSources.ts";
import { extraction } from "../src/extraction.ts";
import { basic, directPlans } from "../src/progression.ts";
import { acquisition as edges, availability } from "../src/acquisition.ts";
import { pages, routes, groups, product } from "../src/index.ts";
import { data, items, raids } from "../src/rules.ts";
import fs from "node:fs";
import assert from "node:assert/strict";
const ids = new Set([...Object.keys(items), ...Object.keys(data.resources)]);
const coverage = {};
for (const section of Object.keys(groups)) {
  const list = pages.filter((t) => t.section === section);
  coverage[section] = { pages: list.length };
  if (["Equipment", "Skills", "Items", "Mercenary books"].includes(section)) {
    const missing = list.filter((t) => !edges.has(t.id));
    coverage[section].builtInOrDirectUnlock = missing
      .filter((t) => directPlans.has(t.id) || basic.has(t.id))
      .map((t) => t.id);
    coverage[section].withSource = list.length - missing.length;
    coverage[section].unresolved = missing
      .filter((t) => !basic.has(t.id) && !directPlans.has(t.id))
      .map((t) => t.id);
  }
}
const gaps = Object.values(coverage).flatMap((c) => c.unresolved ?? []);
assert.deepEqual(
  gaps.sort(),
  Object.keys(availability).sort(),
  "Review new or resolved acquisition gaps",
);
const types = new Set(raids.flatMap((r) => r.spawns.map((s) => s.type)));
const report = {
  version: data.version,
  build: data.build,
  pages: routes.length,
  coverage,
  enemyTypes: types.size,
  availability,
  sourceExceptions: Object.groupBy(gaps, (id) => {
    switch (availability[id]) {
      case "defaultRecipe":
        return "alreadyKnown";
      case "raidUnlock":
        return "directRecruitment";
      case "hiddenContract":
        return "outsideRoster";
      case "higherRank":
        return "unconfirmedHigherLevel";
      default:
        return "unconfirmedSource";
    }
  }),
  missingPortraits: [...types].filter((t) => !data.sprites.includes(t)),
  excluded: [
    "QuestionMark",
    "KillsDummy",
    "GoldDummy",
    "ArtifactDummy",
    "RaidDummy",
  ],
};
assert.deepEqual(
  Object.fromEntries(
    Object.entries(report.sourceExceptions).map(([k, v]) => [k, v.length]),
  ),
  {
    alreadyKnown: 1,
    directRecruitment: 1,
    outsideRoster: 3,
    unconfirmedHigherLevel: 4,
    unconfirmedSource: 13,
  },
);
assert.equal(ids.size, 1043);
assert.equal(coverage.Equipment.withSource, 558);
assert.equal(coverage["Mercenary books"].withSource, 228);
assert.equal(report.excluded.filter((id) => product(id)).length, 0);
fs.writeFileSync("coverage.json", JSON.stringify(report, null, 2) + "\n");
console.table(
  Object.entries(coverage).map(([section, { pages, withSource }]) => ({
    section,
    pages,
    withSource,
  })),
);

// Keep the detailed inventory local. A mapped source is not proof of a drop.
const definitions = [...ids]
  .filter((id) => id !== "QuestionMark")
  .map((id) => {
    const page = product(id);
    assert.ok(page && routes.includes(page.path), id);
    const skill = items[id]?.skill;
    const related = skill && modifies[skill];
    if (related) assert.ok(bookFamilies.has(related), id);
    return {
      id,
      path: page.path,
      sources: [...(edges.get(id) ?? [])],
      availability:
        availability[id] ??
        (basic.has(id)
          ? "built-in"
          : directPlans.has(id)
            ? "direct unlock"
            : undefined),
      modifies: related || undefined,
      stats: items[id]?.mods.map((m) => m[0]),
      extraction: extraction(id).map((r) => r.item),
      tooltip: !!data.cards[id]?.length,
    };
  });
// A rule can consult a save without resolving every alternative. Keep the
// method combinations and IDs visible for review after each game update.
const multiple = definitions
  .filter((d) => d.sources.length > 1)
  .map(({ id, path, sources }) => ({
    id,
    path,
    section: product(id).section,
    sources,
    savedSourceRule: hasSavedSource(id),
  }));
const bySection = Object.groupBy(multiple, (row) => row.section);
console.table(
  Object.entries(bySection).map(([section, rows]) => ({
    section,
    multipleSources: rows.length,
    withSavedSourceRule: rows.filter((r) => r.savedSourceRule).length,
  })),
);
const comparisons = Object.fromEntries(
  [...bookFamilies]
    .filter(([, ids]) => ids.length > 1)
    .map(([skill, ids]) => {
      const rows = comparisonRows(ids);
      for (const row of rows)
        assert.ok(new Set(row.values).size > 1, skill + " " + row.key);
      return [skill, rows];
    }),
);
fs.mkdirSync(".local", { recursive: true });
fs.writeFileSync(
  ".local/definition-review.json",
  JSON.stringify(
    { build: data.build, definitions, multiple, comparisons },
    null,
    2,
  ),
);
console.log(
  definitions.length,
  "products reviewed,",
  Object.keys(comparisons).length,
  "multi-level skills",
);
await import("./encounter-coverage.mjs");
