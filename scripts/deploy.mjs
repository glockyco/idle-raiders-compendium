// Publishes the newest commit of main, then checks the live site. GitHub builds
// and uploads it in .github/workflows/deploy.yml.
//
//   bun run deploy             GitHub builds and uploads
//   bun run deploy --direct    builds and uploads from here, for a day on which
//                              GitHub's workflows don't work
//   bun run deploy --dry-run   the same as --direct without uploading
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { fetchLive, forever, scripts, stage } from "./stage-release.mjs";

const repo = fileURLToPath(new URL("../", import.meta.url));
process.chdir(repo);
const origin = "https://idle-raiders.compendiums.org";
const [flag, ...others] = process.argv.slice(2);
assert(
  others.length === 0 && [undefined, "--direct", "--dry-run"].includes(flag),
  "Usage: deploy.mjs [--direct | --dry-run]",
);
const dry = flag === "--dry-run";

const run = (command, list, options = {}) =>
  execFileSync(command, list, { encoding: "utf8", ...options });
const shown = { stdio: ["ignore", "inherit", "inherit"] };
const git = (...list) => run("git", list).trim();
const wrangler = (...list) =>
  run("bun", ["x", "wrangler@4.175.0", ...list], {
    env: { ...process.env, WRANGLER_HIDE_BANNER: "true" },
  });
const files = (dir) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile())
    .map((f) => join(f.parentPath, f.name).slice(dir.length + 1));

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

/** Checks the live site against the files of its release, and `before` holds the release it replaced. */
async function check(site, before) {
  // An edge can still answer with the previous page for a moment.
  const wanted = assets(readFileSync(join(site, "index.html")));
  for (let attempt = 1; ; attempt++) {
    const found = assets((await get("/")).body);
    if (found.join() === wanted.join()) break;
    assert(attempt < 24, "The home page isn't the one of this release");
    await new Promise((done) => setTimeout(done, 5000));
  }
  // Pages that were open before still ask for their scripts.
  await serves(site, scripts(site));
  await serves(before, scripts(before));
  const added = files(site).filter(
    (f) => /^(art|guide)\//.test(f) && !existsSync(join(before, f)),
  );
  await serves(site, ["sitemap.xml", ...added]);
  // Cloudflare adds its own lines to robots.txt.
  assert(
    (await get("/robots.txt")).body
      .toString()
      .includes("Sitemap: " + origin + "/sitemap.xml"),
    "robots.txt",
  );
  for (const line of readFileSync(join(site, "_redirects"), "utf8")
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
  assert.deepEqual(await cached("/" + scripts(site)[0]), [200, true]);
  for (const path of ["/no-such-page/", "/_astro/no-such-file.js"])
    assert.deepEqual(await cached(path), [404, false], path);
  run("node", ["journeys.mjs", origin], {
    cwd: "reader",
    stdio: ["ignore", "ignore", "inherit"],
  });
}

assert.equal(git("status", "--porcelain"), "", "Commit your changes first");
// Steam's percentages change slowly, but shouldn't get old.
const { readOn } = await import("../src/achievementShare.ts");
assert(
  Date.now() - Date.parse(readOn) < 30 * 24 * 60 * 60 * 1000,
  "The Steam percentages are from " +
    readOn +
    ". Run node scripts/achievement-share.mjs and commit the result.",
);
const commit = git("rev-parse", "HEAD");
if (!dry) {
  git("fetch", "origin", "main");
  assert.equal(
    commit,
    git("rev-parse", "origin/main"),
    "Push main first, so the published source is public",
  );
}

const before = ".local/live";
await fetchLive(before);
assert.deepEqual(
  assets((await get("/")).body),
  assets(readFileSync(join(before, "index.html"))),
  "The release live-site isn't the published site. docs/maintenance.md says how to repair it.",
);

if (!flag) {
  const started = run("gh", [
    ...["workflow", "run", "deploy.yml", "--ref", "main"],
    ...["-f", "commit=" + commit],
  ]);
  const [address, id] = /https:\S+\/actions\/runs\/(\d+)/.exec(started) ?? [];
  assert(id, "GitHub didn't start the deployment:\n" + started);
  console.log("GitHub builds and uploads the site: " + address);
  console.log("Its summary names the way back.");
  const watch = ["--exit-status", "--compact", "--interval", "15"];
  // Waiting must not block Node, or it keeps using connections that the other side has closed meanwhile.
  const waiting = spawn("gh", ["run", "watch", id, ...watch], shown);
  const [code] = await once(waiting, "exit");
  assert.equal(code, 0, "The deployment failed: " + address);
  const site = ".local/published";
  await fetchLive(site);
  await check(site, before);
} else {
  run("bun", ["run", "build"], {
    env: { ...process.env, COMPENDIUM_ORIGIN: origin },
    stdio: ["ignore", "ignore", "inherit"],
  });
  const uploads = ".local/uploads";
  const { first } = stage(before, "dist", uploads);
  const config = ["--config", "wrangler.production.jsonc"];
  const status = wrangler("deployments", "status", "--json", ...config);
  const { versions } = JSON.parse(status.replace(/^[^{]*/, ""));
  console.log(
    "To go back: bun x wrangler@4.175.0 rollback " +
      versions[0].version_id +
      " --name idle-raiders-compendium",
  );
  const upload = (name) =>
    wrangler(
      ...["deploy", "--config", join(uploads, name, "wrangler.jsonc")],
      ...["--message", commit, ...(dry ? ["--dry-run"] : [])],
    );
  upload("first");
  if (!dry) await serves(first, scripts(first));
  upload("second");
  if (!dry) {
    // The browser journeys test this release even if one of them fails, so
    // the next deployment must build on it.
    run("tar", ["-czf", ".local/site.tar.gz", "-C", "dist", "."], {
      env: { ...process.env, COPYFILE_DISABLE: "1" },
    });
    const keep = ["release", "upload", "live-site", ".local/site.tar.gz"];
    run("gh", [...keep, "--clobber"], shown);
    await check("dist", before);
  }
}
console.log((dry ? "Dry run passed for " : "Live checks passed for ") + commit);
