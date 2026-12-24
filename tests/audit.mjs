import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { paths, product, routes } from "../src/index.ts";
const expected = new Set(routes.map((route) => route.slice(1) + "index.html"));
expected.add("404.html");
const files = fs
  .readdirSync("dist", { recursive: true })
  .filter((f) => !fs.statSync("dist/" + f).isDirectory());
const exact = new Set(files);
const release = JSON.parse(fs.readFileSync("release.json"));
const digest = (path) =>
  createHash("sha256").update(fs.readFileSync(path)).digest("hex");
assert.equal(digest("src/routing.json"), release.routing);
assert.equal(digest("src/tower.json"), release.tower);
assert.equal(digest("src/catalog.json"), release.catalog);
assert.equal(digest("src/fightOrder.json"), release.fightOrder);
assert.equal(digest("src/enemyGuide.json"), release.enemyGuide);
assert.equal(digest("src/verified.json"), release.verified);
assert.equal(digest("src/wisdom.json"), release.wisdom);
let links = 0;
const pictures = new Set();
const shown = new Map();
for (const f of files) {
  const path = "dist/" + f;
  if (f === "_redirects") {
    assert.equal(
      fs.readFileSync(path, "utf8"),
      "/mechanics/History/ /about/ 301\n/mechanics/History /about/ 301\n",
    );
    continue;
  }
  if (f.startsWith("guide/")) {
    assert.match(f, /^guide\/[a-z-]+\.webp$/);
    pictures.add("/" + f);
    continue;
  }
  if (f.startsWith("art/")) {
    assert.equal(digest(path), release.art[f.slice(4)], f);
    continue;
  }
  if (f.endsWith(".html")) assert(expected.delete(f), f);
  else
    assert(
      f === "sitemap.xml" ||
        f === "robots.txt" ||
        f === "compendium.png" ||
        f === "dragon-book.png" ||
        f === "dragon-16.png" ||
        /^_astro\/[\w.-]+\.(js|css|webp)$/.test(f),
      f,
    );
  const src = fs.readFileSync(path, "utf8");
  if (/^enemies\/[^/]+\/index\.html$/.test(f))
    assert(
      src.includes('class="enemyFacts"') &&
        src.includes('class="encounterGuide"') &&
        !src.includes('class="battle '),
      f,
    );
  if (/^raids\/[^/]+\/index\.html$/.test(f))
    assert(
      src.includes('class="raidSelection"') &&
        !src.includes('class="encounterGuide"'),
      f,
    );
  assert(
    !/\/Users\/|s_subsystems"\s*:|private\/decoded|app\.asar|\.acf\b|sentinel-id/.test(
      src,
    ),
    "Disallowed data in " + f,
  );
  if (!f.endsWith(".html")) continue;
  const page = paths.get("/" + f.replace(/index\.html$/, ""));
  if (page && product(page.id) === page) {
    const kind = page.section === "Equipment" ? "gearTip"
      : page.section === "Items" ? "plainTip" : "bookTip";
    assert(src.includes(`class="productPage"><div class="gameCard ${kind}"`), f);
    assert(src.includes('class="tip-title"'), f);
  }
  // Check rendered copy only. URLs and search aliases intentionally retain "automation".
  const visible = src
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");
  const issue = visible.match(/\b(?:undefined|NaN|Automation|AI (?:slots?|upgrades?))\b/i);
  assert.ok(!issue, f + " has unexpected player text " + issue?.[0]);
  // Check all prerendered tables, including specialized layouts outside Table.
  if (src.includes("<table")) {
    const tables = [...src.matchAll(/<table\b/g)];
    const framed = [
      ...src.matchAll(/<div class="scroll(?: [^"]*)?">\s*<table\b/g),
    ];
    assert.equal(
      framed.length,
      tables.length,
      f + " needs the shared table wrapper",
    );
    for (const [, part, rows] of src.matchAll(
      /<(thead|tbody)\b[^>]*>([\s\S]*?)<\/\1>/g,
    )) {
      for (const [header] of rows.matchAll(/<th\b[^>]*>/g)) {
        const scope = part === "thead" ? "col" : "row";
        assert.ok(
          header.includes('scope="' + scope + '"'),
          f + " wrong header role " + header,
        );
      }
    }
  }
  assert(
    src.includes('href="/dragon-16.png"') &&
      src.includes('src="/dragon-book.png"'),
    f,
  );
  assert(src.includes('name="referrer" content="no-referrer"'), f);
  if (f !== "404.html") {
    assert(
      src.includes('name="description"') && src.includes('property="og:title"'),
      f,
    );
    if (!src.includes('rel="canonical"') || f === "library/index.html")
      assert(src.includes('name="robots" content="noindex"'), f);
  }
  for (const [tag, url] of src.matchAll(
    /<(?:img|source)\b[^>]*?(?:src|srcset)="(\/guide\/[^"]*)"[^>]*>/gi,
  ))
    shown.set(url, tag);
  for (const [, url] of src.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const [path] = url.split(/[?#]/);
    const target = path.slice(1) + (path.endsWith("/") ? "index.html" : "");
    assert(exact.has(target), "Broken link " + f + " → " + url);
    links++;
  }
}
// The guide pages state the size of each screenshot. Its file has two pixels
// for each of theirs.
assert.deepEqual([...shown.keys()].sort(), [...pictures].sort());
for (const [url, tag] of shown) {
  const { width, height } = await sharp("dist" + url).metadata();
  const size = (key) => Number(tag.match(new RegExp(key + '="(\\d+)"'))[1]);
  assert.deepEqual([size("width") * 2, size("height") * 2], [width, height], url);
}
for (const f of Object.keys(release.art))
  assert(fs.existsSync("dist/art/" + f), f);
const origin = process.env.COMPENDIUM_ORIGIN;
if (origin)
  assert(
    fs
      .readFileSync("dist/robots.txt", "utf8")
      .includes("\nSitemap: " + new URL("/sitemap.xml", origin).href + "\n"),
  );
assert.equal(expected.size, 0);
console.log({
  routes: routes.length,
  links,
  assets: Object.keys(release.art).length,
});

await import("./bundle-report.mjs");
await import("./import-worker.mjs");
await import("./equipment-previews.mjs");

const cover = fs.readFileSync("dist/compendium.png");
assert.equal(cover.toString("ascii", 1, 4), "PNG");
assert.equal(cover.readUInt32BE(16), 1200);
assert.equal(cover.readUInt32BE(20), 630);
