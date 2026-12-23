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
