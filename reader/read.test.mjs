import { test } from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  writeFileSync,
  rmSync,
  existsSync,
  mkdirSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readGame } from "./read.mjs";
import { textures } from "./art.js";
import sharp from "sharp";

test("reject an unknown archive before decoding or writing anything", async (t) => {
  const root = mkdtempSync(join(tmpdir(), "reader-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const archive = join(root, "test.asar"),
    out = join(root, "result");
  writeFileSync(archive, "unreviewed");
  await assert.rejects(readGame(archive, out), /Unreviewed app.asar/);
  assert(!existsSync(out));
  mkdirSync(out);
  await assert.rejects(readGame(archive, out), /Choose a new directory/);
});
test("packed sprites turn upright when extracted", async () => {
  const pixels = Buffer.from([255, 0, 0, 0, 0, 255]);
  const sheet = await sharp(pixels, {
    raw: { width: 2, height: 1, channels: 3 },
  })
    .png()
    .toBuffer();
  const frames = {
    sample: { rotated: true, frame: { x: 0, y: 0, w: 2, h: 1 } },
  };
  const atlas = textures(
    new Map([
      ["web/assets/atlases/demo-123.json", JSON.stringify({ frames })],
      ["web/assets/atlases/demo-123.png", sheet],
      ["web/assets/animations/atlas-index-123.json", "{}"],
    ]),
  );
  const { data, info } = await sharp(await atlas.render("sample"))
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  assert.deepEqual([info.width, info.height], [1, 2]);
  assert.deepEqual([...data], [0, 0, 255, 255, 0, 0]);
});
