import test from "node:test";
import assert from "node:assert/strict";
import { routes, paths } from "../src/index.ts";
import { metadata } from "../src/metadata.ts";
test("Every route has its own title and description", () => {
  for (const field of ["title", "description"] as const) {
    const seen = new Map<string, string>();
    for (const route of routes) {
      const label = metadata(route)[field];
      assert.ok(
        label && !seen.has(label),
        field + " " + route + " duplicates " + seen.get(label),
      );
      seen.set(label, route);
    }
  }
});
test("Search distinguishes names shared by different readers, spawns and items", () => {
  for (const path of [
    "/enemies/BurningCave-puppy/",
    "/equipment/BurningCaveArcherTorso/",
    "/mercenary-books/MercBookBrothersShareBrother/",
  ]) {
    const page = paths.get(path)!;
    assert.ok(
      page.context && metadata(path).title.includes(page.context),
      path,
    );
  }
});

test("Public previews answer the lookup without leaking internal version strings", () => {
  assert.equal(
    metadata("/").title,
    "Idle Raiders: Second Run Wiki | New Adventures Compendium",
  );
  for (const route of routes) {
    const { description } = metadata(route);
    assert.doesNotMatch(
      description,
      /undefined|NaN|\d-steam|Reference for Steam| · $/,
      route,
    );
    assert.ok(description.length <= 170, route);
  }
  for (const [path, expected] of Object.entries({
    "/quests/ClearRaidWoodsRaid/": /Gardens of Eternity/,
    "/skills/SkillbookIgnite/": /Witch in Witch Woods.*Fireball/,
    "/equipment/AncientSword/": /Skeletor.*\+2 Damage/,
    "/farms/woods2/": /Spiked Slimes/,
    "/recipes/EnchantmentLuck/": /Magic Dust/,
    "/mechanics/WAIR/": /Wisdom/,
  }))
    assert.match(metadata(path).description, expected);
});

test("Unconfirmed items and ranks explain their status before effects", async () => {
  const { availability, availabilityLabel } =
    await import("../src/acquisition.ts");
  const { itemSummary } = await import("../src/ItemSummary.ts");
  for (const [id, kind] of Object.entries(availability)) {
    const page = [...paths.values()].find(
      (p) => p.id === id && ["Items", "Skills"].includes(p.section),
    )!;
    const summary = metadata(page.path).description;
    assert.ok(summary.includes(availabilityLabel(id)!), id);
    if (kind === "defaultRecipe")
      assert.match(itemSummary(id)!, /already knows/);
    if (kind === "raidUnlock")
      assert.match(itemSummary(id)!, /without this contract/);
    if (kind === "hiddenContract") {
      assert.doesNotMatch(summary, /hirable/);
      assert.match(itemSummary(id)!, /does not add anyone/);
    }
  }
});
