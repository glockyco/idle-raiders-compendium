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
  artwork,
  reviewed,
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
  for (const name of [...reviewed, ...artwork]) put(name, "fixture");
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
