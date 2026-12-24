import test from "node:test";
import assert from "node:assert/strict";
import { conditions, counters, responses } from "../src/counters.ts";
import { raids } from "../src/rules.ts";
import { get, product, searchPages } from "../src/index.ts";
import { abilityDetails } from "../src/abilityPresentation.ts";
test("Every counter matches a specific enemy move and a searchable skill", () => {
  const results = searchPages("dispel");
  const moves = raids.flatMap((r) =>
    r.spawns.flatMap((s) =>
      abilityDetails(s).map((a) => s.type + "/" + a.title),
    ),
  );
  const seen = new Set<string>();
  for (const c of responses) {
    const key = c.type + "/" + c.ability;
    assert.ok(moves.includes(key), key);
    assert.ok(!seen.has(key + c.book), key);
    seen.add(key + c.book);
    assert.ok(results.includes(product(c.book)));
    assert.ok(get("Raider Upgrades", counters[c.book].upgrade));
  }
  for (const c of conditions) {
    assert.equal(product(c.gear).section, "Equipment");
    for (const r of c.raids) assert.ok(get("Raids", r));
  }
});
import { upgradeDescriptions, upgradeEffects } from "../src/raiderUpgrades.ts";
import { data } from "../src/rules.ts";
test("Every Raider Upgrade has one description across pages and planner", () => {
  assert.deepEqual(
    Object.keys(upgradeEffects).sort(),
    data.automation.map((a) => a.id).sort(),
  );
  for (const a of data.automation) {
    const page = get("Raider Upgrades", a.id);
    assert.equal(page.name, a.title);
    for (const part of upgradeDescriptions[a.id]) {
      if (typeof part !== "string")
        assert.equal(
          product(part.id).name.replace(/^Skillbook: /, ""),
          part.label,
        );
    }
    assert.ok(page.terms.includes(upgradeEffects[a.id].toLowerCase()));
  }
});
test("Calming Shot also removes vulnerability on only three enraged enemies", () => {
  const changes = responses.filter(
    (r) =>
      r.book === "SkillbookCalmingShot" &&
      r.note.includes("no longer takes extra damage"),
  );
  assert.deepEqual(
    new Set(changes.map((r) => r.type)),
    new Set(["oneMouth", "sarkophagus", "oldBerserker"]),
  );
  for (const r of changes) {
    const spawn = raids
      .flatMap((r) => r.spawns)
      .find((s) => s.type === r.type)!;
    const a = abilityDetails(spawn).find((m) => m.title === r.ability)!;
    assert.ok(
      a.description.includes(
        r.type === "sarkophagus" ? "5% more damage" : "10% more damage",
      ),
    );
  }
});
