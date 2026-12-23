import { test } from "node:test";
import assert from "node:assert/strict";
import { bagRouter } from "../src/bag-routing.ts";
const books = "SkillbookMightyBlowLevel1";
const rest = Array.from({ length: 12 }, (_, i) => i);
const groups = rest.map((i) => ({ from: i, to: i }));
test("Routing distinguishes internal rarity order, weapon type, and enchanted books", () => {
  const route = bagRouter(
    {
      rest,
      groups,
      rules: [
        [
          true,
          "equipment",
          4,
          4,
          [
            ["weapon", "is", "dagger"],
            ["rarity", ">=", 1],
          ],
        ],
        [
          true,
          "equipment",
          6,
          6,
          [
            ["rarity", "oneOf", [0, 3]],
            ["tier", "=", 1],
          ],
        ],
        [
          true,
          "books",
          7,
          7,
          [
            ["class", "is", "Warrior"],
            ["enchanted", "is", true],
            ["name", "contains", "MIGHTY"],
            ["skillType", "is", "active"],
          ],
        ],
      ],
    },
    new Map(),
  )!;
  assert.equal(route("Tier10ArtifactArcherItem4"), 384);
  assert.equal(route("AncientSword"), 576);
  assert.equal(route(books + "/EnchantmentGrace"), 672);
  assert.equal(route(books), 0);
});
test("Full destinations expand to groups, then follow next or rest and finally global overflow", () => {
  const slots = new Map<number, string>();
  const fill = (bag: number) => {
    for (let i = 0; i < 96; i++) slots.set(bag * 96 + i, "occupied");
  };
  const settings: Parameters<typeof bagRouter>[0] = {
    rest: [9],
    groups: [{ from: 0, to: 1 }, ...groups.slice(2)],
    rules: [
      [true, "books", 1, 1, []],
      [true, "books", 4, 4, []],
    ],
  };
  const first = () => bagRouter(settings, slots)!(books);
  assert.equal(first(), 96);
  fill(1);
  assert.equal(first(), 0);
  fill(0);
  assert.equal(first(), 384);
  settings.rules![0][5] = "rest";
  assert.equal(first(), 864);
  fill(9);
  assert.equal(first(), 192);
  rest.forEach(fill);
  assert.equal(first(), undefined);
});
test("Unknown rules and automatic sorting require review", () => {
  assert.equal(
    bagRouter({ groups, rest, general: { auto: true } }, new Map()),
    undefined,
  );
  assert.equal(
    bagRouter(
      {
        groups,
        rest,
        rules: [[true, "books", 1, 1, [["tier", "oneOf", [4, 1]]]]],
      },
      new Map(),
    ),
    undefined,
  );
  assert.equal(
    bagRouter({ groups: groups.slice(1), rest }, new Map()),
    undefined,
  );
});
