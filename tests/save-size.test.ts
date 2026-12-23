import test from "node:test";
import assert from "node:assert/strict";
import lz from "lz-string";
import { saveLength } from "../src/save-size.ts";
test("Save preflight agrees with the game codec across dictionary widths and Unicode", () => {
  for (const text of [
    "x",
    "雪",
    "abc😀💛".repeat(300),
    "a".repeat(300000),
    Array.from({ length: 25000 }, (_, i) => String.fromCharCode(i)).join(""),
    JSON.stringify(
      Array.from({ length: 10000 }, (_, i) => ({
        id: i,
        name: "Raider " + (i % 9),
      })),
    ),
  ]) {
    const encoded = lz.compressToUint8Array(text);
    assert.equal(
      saveLength(encoded),
      lz.decompressFromUint8Array(encoded).length,
    );
    assert.throws(() => saveLength(encoded.slice(0, -4)));
  }
});
test("Expansion limits apply before building the decoded string", () => {
  const bytes = lz.compressToUint8Array("xy".repeat(25000));
  assert.throws(() => saveLength(bytes, 50000), /size/);
  assert.equal(saveLength(bytes, 50001), 50000);
  assert.throws(() => saveLength(Uint8Array.of(255, 255)), /header/);
});
