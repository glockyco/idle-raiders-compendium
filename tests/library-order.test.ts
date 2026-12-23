import { orderCopies, nextCopyName } from "../src/library.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
test("Put recent copies first and retain an intelligible order for older libraries", () => {
  const entries = [
    { name: "Save 10" },
    { name: "A", savedAt: 5 },
    { name: "Save 2" },
    { name: "B", savedAt: 7 },
  ];
  assert.deepEqual(
    entries.sort(orderCopies).map((e) => e.name),
    ["B", "A", "Save 2", "Save 10"],
  );
});
test("Deleting the first copy does not duplicate another default name", () => {
  assert.equal(
    nextCopyName([{ name: "Save 2" }, { name: "Save 3" }], true),
    "Save 4",
  );
  assert.equal(nextCopyName([{ name: "Draft 2" }], false), "Draft 3");
});
