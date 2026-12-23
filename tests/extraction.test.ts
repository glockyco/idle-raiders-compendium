import { test } from "node:test";
import assert from "node:assert/strict";
import {
  extraction,
  extractionSources,
  extractionStack,
} from "../src/extraction.ts";
import { product } from "../src/index.ts";
import { acquisition } from "../src/acquisition.ts";

test("the runesmith combines fractional returns within a stack", () => {
  assert.deepEqual(extraction("AncientSword", 10), [
    { item: "VariousMetals", count: 10, probability: 0 },
    { item: "Obsidian", count: 1, probability: 0 },
  ]);
  assert.equal(extraction("AncientSword")[1].probability, 0.1);
  assert.equal(extraction("BasicCrossbow", 5)[1].count, 3);
  assert.deepEqual(
    extraction("EnchantmentRitual", 2).map((r) => r.count),
    [50, 4],
  );
  assert.equal(extraction("ForgottenSanctuaryArtifactArcherCloak").length, 1);
  for (const qty of [NaN, Infinity, -1, 0, 1.2])
    assert.deepEqual(extraction("AncientSword", qty), []);
  assert.deepEqual(extraction("Leather"), []);
});
test("all runesmith sources and materials resolve to catalog entries", () => {
  assert.equal(extractionSources.size, 4);
  for (const [id, sources] of extractionSources) {
    assert.ok(product(id));
    assert.ok(acquisition.get(id)?.has("Runesmith extraction"));
    assert.equal(new Set(sources).size, sources.length);
    for (const k of sources) {
      assert.ok(product(k));
      assert.ok(
        extraction(k).some(
          (row) => row.item === id && (row.count || row.probability),
        ),
      );
    }
  }
});

test("minimum single stacks cover a shortfall even if the bonus roll fails", () => {
  assert.equal(extractionStack("HealingPotion", "MysteryStone", 10), 100);
  assert.equal(extractionStack("HealingPotion", "MagicDust", 100), 100);
  assert.equal(extractionStack("HealingPotion", "Obsidian", 1), undefined);
  for (const n of [0, -5, 1.5, NaN, Infinity])
    assert.equal(extractionStack("HealingPotion", "MagicDust", n), undefined);
  for (const [item, sources] of extractionSources)
    for (const id of sources) {
      for (const n of [1, 3, 200, 999999]) {
        const size = extractionStack(id, item, n)!;
        const count = (q: number) =>
          extraction(id, q).find((row) => row.item === item)?.count ?? 0;
        assert.ok(
          count(size) >= n && count(size - 1) < n,
          id + " " + item + " " + n,
        );
      }
    }
});
