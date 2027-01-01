// Prepares the two uploads of a release. The new files go up beside the current
// pages first, so no visitor gets a page whose files haven't reached their
// location. The second upload brings the new pages and keeps the scripts that
// open pages still request.
//
//   node scripts/stage-release.mjs <folder>   stages dist for the upload
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { download } from "./published-data.mjs";

const repo = fileURLToPath(new URL("../", import.meta.url));
export const scripts = (dir) =>
  readdirSync(join(dir, "_astro")).map((name) => "_astro/" + name);
// Browsers can keep hashed files, because a change gives them a new name. Every
// file has its own rule: a rule for the folder would also keep the error for a
// missing file. Cloudflare allows 100 rules.
export const forever = "public, max-age=31536000, immutable";
function keepScripts(dir) {
  const list = scripts(dir);
  assert(list.length <= 100, "Too many files for _headers");
  writeFileSync(
    join(dir, "_headers"),
    list.map((f) => "/" + f + "\n  Cache-Control: " + forever + "\n").join(""),
  );
}

/** Downloads the published site, which each deployment leaves in the release live-site. */
export async function fetchLive(dir) {
  const temp = mkdtempSync(join(tmpdir(), "idle-raiders-live-"));
  try {
    const archive = join(temp, "site.tar.gz");
    writeFileSync(archive, await download("live-site", "site.tar.gz"));
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    execFileSync("tar", ["-xzf", archive, "-C", dir]);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

export function stage(live, next, target) {
  rmSync(target, { recursive: true, force: true });
  const config = JSON.parse(
    readFileSync(join(repo, "wrangler.production.jsonc"), "utf8"),
  );
  config.assets.directory = "./files";
  const [first, second] = ["first", "second"].map((name) => {
    mkdirSync(join(target, name), { recursive: true });
    writeFileSync(
      join(target, name, "wrangler.jsonc"),
      JSON.stringify(config, null, 2) + "\n",
    );
    return join(target, name, "files");
  });
  // Hashed names never clash. Other files keep the version their pages expect.
  const beside = { recursive: true, force: false };
  cpSync(live, first, { recursive: true });
  for (const dir of ["_astro", "art", "guide"])
    cpSync(join(next, dir), join(first, dir), beside);
  cpSync(next, second, { recursive: true });
  cpSync(join(live, "_astro"), join(second, "_astro"), beside);
  keepScripts(first);
  keepScripts(second);
  return { first, second };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  assert(process.argv.length === 3, "Usage: stage-release.mjs <folder>");
  const live = join(repo, ".local/live");
  await fetchLive(live);
  stage(live, join(repo, "dist"), process.argv[2]);
}
