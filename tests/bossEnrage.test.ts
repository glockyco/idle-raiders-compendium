import test from "node:test";
import assert from "node:assert/strict";
import { bossEnrage } from "../src/bossEnrage.ts";

test("Boss Enrage follows the game's timer", () => {
  const rows: [seconds: number, damage: number, speed: number][] = [
    [179, 0, 0],
    [180, 50, 20],
    [189, 50, 20],
    [190, 0, 0],
    [210, 50, 20],
    [249, 50, 20],
    [250, 0, 0],
    [299, 0, 0],
    [300, 50, 20],
    [329, 50, 20],
    [330, 100, 40],
    [420, 250, 100],
    [450, 300, 100],
  ];
  for (const [seconds, damage, speed] of rows) {
    const now = bossEnrage(seconds);
    assert.deepEqual(
      [Math.round(now.damage * 100), Math.round(now.speed * 100)],
      [damage, speed],
      String(seconds),
    );
  }
});
