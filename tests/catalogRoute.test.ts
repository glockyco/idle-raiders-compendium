import { test } from "node:test";
import assert from "node:assert/strict";
import { catalogUrl, catalogFilters } from "../src/catalogRoute.ts";

test("catalog links combine class and tier bounds with existing stat links", () => {
  const path = catalogUrl(
    "Equipment",
    { role: "Warrior", minTier: "1", maxTier: "3", filter: "a & b" },
    "/equipment/?stat=maxHp",
  );
  const q = new URL(path, "https://example.org").searchParams;
  assert.equal(q.get("stat"), "maxHp");
  assert.deepEqual(catalogFilters("Equipment", q.toString()), {
    farmFilter: "",
    rarity: "",
    role: "Warrior",
    filter: "a & b",
    minTier: "1",
    maxTier: "3",
    enchantment: "",
  });
});
test("directories accept only their own compatible filters", () => {
  const q =
    "?class=Mage&mercenary=Bandit&enchantment=EnchantmentLuck&minTier=3&maxTier=1";
  assert.equal(catalogFilters("Equipment", q).maxTier, "3");
  assert.equal(catalogFilters("Mercenary books", q).role, "Bandit");
  assert.deepEqual(catalogFilters("Skills", q), {
    farmFilter: "",
    rarity: "",
    role: "Mage",
    filter: "",
    enchantment: "EnchantmentLuck",
    minTier: "",
    maxTier: "",
  });
  assert.deepEqual(
    catalogFilters("Skills", "?class=invalid&enchantment=invalid"),
    catalogFilters("Skills", ""),
  );
});
test("Farm reward links survive reload without leaking into other directories", () => {
  const path = catalogUrl("Farms", { farmFilter: "artifacts" });
  assert.equal(path, "/farms/?reward=artifacts");
  assert.equal(
    catalogFilters("Farms", "?reward=artifacts").farmFilter,
    "artifacts",
  );
  assert.equal(catalogFilters("Farms", "?reward=unknown").farmFilter, "");
  assert.equal(catalogFilters("Skills", "?reward=artifacts").farmFilter, "");
});

test("equipment rarity combines with tiers, class and stat and ignores invalid links", () => {
  const path = catalogUrl(
    "Equipment",
    { rarity: "artifact", minTier: "2", role: "Mage" },
    "/equipment/?stat=maxHp",
  );
  assert.equal(
    path,
    "/equipment/?stat=maxHp&class=Mage&rarity=artifact&minTier=2",
  );
  assert.equal(
    catalogFilters("Equipment", path.split("?")[1]).rarity,
    "artifact",
  );
  assert.equal(catalogFilters("Equipment", "?rarity=made-up").rarity, "");
  assert.equal(catalogFilters("Skills", "?rarity=artifact").rarity, "");
});

test("gear without a raid tier has a shareable filter separate from ranges", () => {
  const url = catalogUrl("Equipment", { tier: "none", rarity: "artifact" });
  assert.equal(url, "/equipment/?rarity=artifact&tier=none");
  assert.equal(catalogFilters("Equipment", url.split("?")[1]).tier, "none");
  assert.equal(
    catalogFilters("Equipment", "?minTier=1&tier=none").tier,
    undefined,
  );
  assert.equal(catalogFilters("Skills", "?tier=none").tier, undefined);
});
