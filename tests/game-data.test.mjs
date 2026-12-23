import { compare } from "../scripts/compare-release.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  mkdirSync,
  mkdtempSync,
  writeFileSync,
  rmSync,
  readFileSync,
  existsSync,
  symlinkSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import {
  generated,
  supplemental,
  install,
  digest,
  inventory,
} from "../scripts/game-data.mjs";

test("install only approved files from a pinned, complete release", (t) => {
  const base = mkdtempSync(join(tmpdir(), "site-inputs-"));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  const put = (name, text) => {
    const file = join(base, name);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
    return digest(text);
  };
  const meta = { build: "123", version: "demo", format: 1 };
  const hashes = Object.fromEntries(
    generated.map((key) => [
      key,
      put(
        "src/" + key + ".json",
        JSON.stringify(key === "catalog" ? meta : {}),
      ),
    ]),
  );
  const art = { "demo.png": put("public/art/demo.png", "demo") };
  put("release.json", JSON.stringify({ ...meta, ...hashes, art }));
  for (const name of supplemental) put(name, "fixture");
  put("private.txt", "omit");
  const pin = put("manifest.json", JSON.stringify(inventory(base)));
  const dest = join(base, "copy");
  mkdirSync(dest);
  assert.throws(() => install(base, dest, "wrong"), /manifest/);
  put("public/art/demo.png", "bad");
  assert.throws(() => install(base, dest, pin), /demo.png/);
  put("public/art/demo.png", "demo");
  put("copy/src/catalog.json", "mine");
  assert.throws(() => install(base, dest, pin), /EEXIST/);
  assert.equal(readFileSync(join(dest, "src/catalog.json"), "utf8"), "mine");
  assert(!existsSync(join(dest, "release.json")));
  rmSync(join(dest, "src/catalog.json"));
  install(base, dest, pin);
  assert.deepEqual(inventory(dest), inventory(base));
  assert(!existsSync(join(dest, "private.txt")));
  rmSync(join(base, "public/art/demo.png"));
  symlinkSync(
    join(dest, "public/art/demo.png"),
    join(base, "public/art/demo.png"),
    "file",
  );
  assert.throws(() => inventory(base), /Unexpected link/);
});

test("patch review identifies changed answers, save format and reader bindings", (t) => {
  const base = mkdtempSync(join(tmpdir(), "patch-review-"));
  t.after(() => rmSync(base, { recursive: true, force: true }));
  function stage(build, changes) {
    const dir = join(base, build);
    function put(file, value) {
      const path = join(dir, file);
      mkdirSync(dirname(path), { recursive: true });
      const bytes = JSON.stringify(value);
      writeFileSync(path, bytes);
      return digest(bytes);
    }
    const meta = { build, version: "demo", format: changes.format };
    const hashes = Object.fromEntries(
      generated.map((k) => [
        k,
        put(
          "src/" + k + ".json",
          k === "catalog" ? { ...meta, ...changes } : {},
        ),
      ]),
    );
    const art = { "demo.png": put("public/art/demo.png", "same") };
    put("release.json", { ...meta, ...hashes, art });
    for (const name of supplemental) put(name, {});
    put("reader/engine/runtime.js", build);
    return dir;
  }
  const a = stage("101", {
    format: 1,
    items: { blade: { name: "Old", drops: [1] }, removed: {} },
    raids: [{ id: "keep", abilities: ["a"] }],
  });
  const b = stage("102", {
    format: 2,
    items: { blade: { name: "New", drops: [2] }, added: {} },
    raids: [{ id: "keep", abilities: ["b"] }],
  });
  const report = compare(a, b);
  assert.deepEqual(report.slice(0, 9), [
    "Steam 101 → 102",
    "~ src/catalog.json.build",
    "~ src/catalog.json.format",
    "+ src/catalog.json.items.added",
    "~ src/catalog.json.items.blade.drops",
    "~ src/catalog.json.items.blade.name",
    "- src/catalog.json.items.removed",
    "~ src/catalog.json.raids.keep.abilities",
    "Review reader/engine/runtime.js",
  ]);
  assert(report.includes("Unchecked (source missing) src/io.ts"));
});
