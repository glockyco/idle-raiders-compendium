// Publish dist in two steps. The new files go up beside the current pages
// first, so no visitor gets a page whose files haven't reached their location.
import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const repo = fileURLToPath(new URL("../", import.meta.url));
process.chdir(repo);
const origin = "https://idle-raiders.compendiums.org";
const config = join(repo, "wrangler.production.jsonc");
// The previous release's own files. Kept after every deployment.
const live = ".local/live";
const dry = process.argv.includes("--dry-run");
const args = process.argv.slice(2).filter((a) => a !== "--dry-run");
assert(args.length === 1, 'Usage: deploy.mjs [--dry-run] "<what changed>"');

const run = (command, list, options = {}) =>
  execFileSync(command, list, { encoding: "utf8", ...options });
const git = (...list) => run("git", list).trim();
const wrangler = (...list) =>
  run("bun", ["x", "wrangler@4.175.0", ...list, "--config", config], {
    env: { ...process.env, WRANGLER_HIDE_BANNER: "true" },
  });
const files = (dir) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile())
    .map((f) => join(f.parentPath, f.name).slice(dir.length + 1));

assert.equal(git("status", "--porcelain"), "", "Commit your changes first");
// Steam's percentages change slowly, but shouldn't get old.
const { readOn } = await import("../src/achievementShare.ts");
assert(
  Date.now() - Date.parse(readOn) < 30 * 24 * 60 * 60 * 1000,
  "The Steam percentages are from " +
    readOn +
    ". Run node scripts/achievement-share.mjs and commit the result.",
);
const commit = git("rev-parse", "--short", "HEAD");
if (!dry) {
  git("fetch", "origin", "main");
  assert.equal(
    git("rev-parse", "HEAD"),
    git("rev-parse", "origin/main"),
    "Push main first, so the published source is public",
  );
}
run("bun", ["run", "build"], {
  env: { ...process.env, COMPENDIUM_ORIGIN: origin },
  stdio: ["ignore", "ignore", "inherit"],
});

async function get(path) {
  // A new file can take a moment to reach this location.
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(origin + path, { redirect: "manual" });
    const body = Buffer.from(await response.arrayBuffer());
    if (response.status < 400 || attempt === 6)
      return { status: response.status, headers: response.headers, body };
    await new Promise((done) => setTimeout(done, 5000));
  }
}
const assets = (html) =>
  [...html.toString().matchAll(/\/_astro\/[\w.-]+/g)].map((m) => m[0]).sort();
async function serves(dir, list) {
  for (const file of list) {
    const { status, body } = await get("/" + file);
    assert.equal(status, 200, file);
    assert(body.equals(readFileSync(join(dir, file))), file + " differs");
  }
}
const scripts = (dir) =>
  readdirSync(join(dir, "_astro")).map((name) => "_astro/" + name);
// Browsers can keep hashed files, because a change gives them a new name. Every
// file has its own rule: a rule for the folder would also keep the error for a
// missing file. Cloudflare allows 100 rules.
const forever = "public, max-age=31536000, immutable";
function keepScripts(dir) {
  const list = scripts(dir);
  assert(list.length <= 100, "Too many files for _headers");
  writeFileSync(
    join(dir, "_headers"),
    list.map((f) => "/" + f + "\n  Cache-Control: " + forever + "\n").join(""),
  );
}

assert(existsSync(live), "Rebuild the published commit into " + live);
assert.deepEqual(
  assets((await get("/")).body),
  assets(readFileSync(join(live, "index.html"))),
  live + " isn't the published release. Rebuild the published commit into it.",
);

const temp = mkdtempSync(join(tmpdir(), "compendium-deploy-"));
const upload = (name, dir, message) => {
  const list = ["deploy", "--assets", dir, "--message", message];
  if (dry) list.push("--dry-run");
  wrangler(...list);
  console.log((dry ? "Would publish " : "Published ") + name);
};
const { versions } = JSON.parse(
  wrangler("deployments", "status", "--json").replace(/^[^{]*/, ""),
);
const rollback =
  "bun x wrangler@4.175.0 rollback " +
  versions[0].version_id +
  " --config wrangler.production.jsonc";
console.log("To go back: " + rollback);
try {
  // Hashed names never clash. Other files keep the version their pages expect.
  const first = join(temp, "first"),
    second = join(temp, "second");
  const beside = { recursive: true, force: false };
  cpSync(live, first, { recursive: true });
  for (const dir of ["_astro", "art", "guide"])
    cpSync(join("dist", dir), join(first, dir), beside);
  cpSync("dist", second, { recursive: true });
  cpSync(join(live, "_astro"), join(second, "_astro"), beside);
  keepScripts(first);
  keepScripts(second);

  upload("new files", first, "Files for " + commit);
  if (!dry) await serves(first, scripts(first));
  upload("new pages", second, args[0] + " (" + commit + ")");
  if (!dry) {
    await serves(second, scripts(second));
    // An edge can still answer with the previous page for a moment.
    const wanted = assets(readFileSync("dist/index.html"));
    for (let attempt = 1; ; attempt++) {
      const found = assets((await get("/")).body);
      if (found.join() === wanted.join()) break;
      assert(attempt < 6, "The home page is still the previous one");
      await new Promise((done) => setTimeout(done, 5000));
    }
    const added = files("dist").filter(
      (f) => /^(art|guide)\//.test(f) && !existsSync(join(live, f)),
    );
    await serves("dist", ["sitemap.xml", ...added]);
    // Cloudflare adds its own lines to robots.txt.
    assert(
      (await get("/robots.txt")).body
        .toString()
        .includes("Sitemap: " + origin + "/sitemap.xml"),
      "robots.txt",
    );
    for (const line of readFileSync("dist/_redirects", "utf8")
      .trim()
      .split("\n")) {
      const [from, to, status] = line.split(" ");
      const { status: found, headers } = await get(from);
      assert.equal(found, Number(status), from);
      assert.equal(new URL(headers.get("location"), origin).pathname, to);
    }
    const cached = async (path) => {
      const { status, headers } = await fetch(origin + path);
      return [status, headers.get("cache-control") === forever];
    };
    assert.deepEqual(await cached("/" + scripts("dist")[0]), [200, true]);
    for (const path of ["/no-such-page/", "/_astro/no-such-file.js"])
      assert.deepEqual(await cached(path), [404, false], path);
    // The browser journeys test this release even if one of them fails, so
    // the next deployment must build on it.
    rmSync(live, { recursive: true });
    cpSync("dist", live, { recursive: true });
    run("node", ["journeys.mjs", origin], {
      cwd: "reader",
      stdio: ["ignore", "ignore", "inherit"],
    });
    console.log("Live checks passed for " + commit);
  }
} catch (error) {
  if (!dry) console.error("Deployment failed. To go back: " + rollback);
  throw error;
} finally {
  rmSync(temp, { recursive: true, force: true });
}
