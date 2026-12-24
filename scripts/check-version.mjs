// Report game releases that reader/releases.json doesn't list yet.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const steam = "https://api.steamcmd.net/v1/info/5267090";
const web =
  "https://snobentertainment.com/idle-raiders-second-run/play/version.json";
const base = (version) => version.replace(/-(?:steam|web)$/, "");

// The web version can follow days after Steam, so check both. A test build
// such as 2.2.0-PTR-3 in the table doesn't count as its release.
export function newReleases(releases, { build, version }) {
  assert.match(String(build), /^\d+$/, "Unexpected Steam build");
  assert.match(String(version), /^\d+\.\d+/, "Unexpected web version");
  const found = [];
  if (!releases.some((r) => r.build === String(build)))
    found.push("New Steam build " + build);
  if (!releases.some((r) => base(r.version) === base(version)))
    found.push("New web version " + base(version));
  return found;
}
async function json(url) {
  for (let attempt = 1; ; attempt++)
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
      assert(response.ok, url + " answered " + response.status);
      return await response.json();
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise((done) => setTimeout(done, attempt * 5000));
    }
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const releases = JSON.parse(
    readFileSync(new URL("../reader/releases.json", import.meta.url)),
  );
  const [info, page] = await Promise.all([json(steam), json(web)]);
  const found = newReleases(releases, {
    build: info.data?.["5267090"]?.depots?.branches?.public?.buildid,
    version: page.displayVersion,
  });
  for (const line of found) console.log(line);
}
