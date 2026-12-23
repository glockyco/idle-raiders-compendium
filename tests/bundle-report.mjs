import fs from "node:fs";
import assert from "node:assert/strict";
import { gzipSync } from "node:zlib";
// Count emitted files, including future chunks. Network traces establish
// which files a page actually loads and when.
const bytes = { application: 0, runtime: 0, worker: 0, equipmentPreviews: 0 };
for (const path of fs.readdirSync("dist/_astro", { recursive: true })) {
  if (!path.endsWith(".js")) continue;
  const group = path.startsWith("import.worker-")
    ? "worker"
    : path.startsWith("_equipment-previews.")
      ? "equipmentPreviews"
      : /^(client|react-dom)\./.test(path)
        ? "runtime"
        : "application";
  bytes[group] += gzipSync(fs.readFileSync("dist/_astro/" + path)).length;
}
console.log("Emitted JavaScript (gzip bytes)", bytes);
for (const [group, size] of Object.entries(bytes)) {
  assert.ok(
    size > 0,
    "Missing " +
      group +
      " JavaScript. Check the build output and chunk classification.",
  );
}
