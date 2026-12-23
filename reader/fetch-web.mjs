// Download a public browser build of the game and pack it like the Steam archive,
// so the extractor can read it. The page's own file map names every asset.
import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

// The Electron archive layout that readWebFiles expects.
export function pack(entries) {
  const root = { files: {} };
  let offset = 0;
  for (const [path, bytes] of entries) {
    const parts = path.split("/");
    const name = parts.pop();
    let folder = root;
    for (const part of parts) folder = folder.files[part] ??= { files: {} };
    folder.files[name] = { size: bytes.length, offset: String(offset) };
    offset += bytes.length;
  }
  const json = Buffer.from(JSON.stringify(root));
  const padded = Math.ceil(json.length / 4) * 4;
  const head = Buffer.alloc(16 + padded);
  head.writeUInt32LE(4, 0);
  head.writeUInt32LE(padded + 8, 4);
  head.writeUInt32LE(padded + 4, 8);
  head.writeUInt32LE(json.length, 12);
  json.copy(head, 16);
  return Buffer.concat([head, ...entries.map(([, bytes]) => bytes)]);
}

async function download(base) {
  const files = new Map();
  async function get(path, guessed = false) {
    if (files.has(path)) return;
    assert(
      /^[\w@. ()/-]+$/.test(path) && !path.includes(".."),
      "Unexpected path: " + path,
    );
    files.set(path, null);
    const response = await fetch(new URL(path, base));
    const type = response.headers.get("content-type") ?? "";
    if (guessed && !response.ok) return files.delete(path);
    assert(response.ok, response.status + " " + path);
    // The host answers missing files with its own home page.
    assert(path.endsWith(".html") || !type.includes("text/html"), path);
    files.set(path, Buffer.from(await response.arrayBuffer()));
  }
  await get("index.html");
  await get("version.json");
  const html = files.get("index.html").toString();
  const asset = String.raw`assets\/[^"'?#]+\.\w+`;
  const paths = new Set(
    [
      ...html.matchAll(RegExp(`"${asset}"\\s*:\\s*"(${asset})"`, "g")),
      ...html.matchAll(RegExp(`(?:src|href)="\\./(${asset})"`, "g")),
    ].map((m) => m[1]),
  );
  assert(paths.size > 500, "No file map in index.html");
  const queue = [...paths];
  await Promise.all(
    Array.from({ length: 12 }, async () => {
      while (queue.length) await get(queue.pop());
    }),
  );
  // The bundler names its own images and fonts only inside scripts and styles.
  // Some strings only look like one. The browser checks report a file that is
  // really missing.
  const names = [...files]
    .filter(([path]) => /^assets\/[^/]+\.(?:js|css)$/.test(path))
    .flatMap(([, bytes]) => [
      ...bytes
        .toString()
        .matchAll(
          /["'`(](?:\.?\/)?(?:assets\/)?([\w@. ()-]+-[\w-]{8}\.(?:png|webp|gif|svg|jpg|woff2?|ttf|js|css))["'`)]/g,
        ),
    ])
    .map((m) => "assets/" + m[1]);
  await Promise.all([...new Set(names)].map((path) => get(path, true)));
  return [...files].sort(([a], [b]) => (a < b ? -1 : 1));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , url, output] = process.argv;
  assert(url && output, "Usage: node reader/fetch-web.mjs <game URL> <output>");
  const entries = await download(url.replace(/\/*$/, "/"));
  const archive = pack(entries.map(([path, bytes]) => ["web/" + path, bytes]));
  fs.writeFileSync(output, archive, { flag: "wx" });
  const version = JSON.parse(new Map(entries).get("version.json"));
  console.log(
    version.displayVersion,
    entries.length + " files",
    createHash("sha256").update(archive).digest("hex"),
  );
}
