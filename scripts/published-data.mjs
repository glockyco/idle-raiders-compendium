// The data that the site is built from, in a public GitHub release, so that GitHub
// and other checkouts can build a commit without the game. published-data.json
// names the archive, so each commit fixes its data.
//
//   node scripts/published-data.mjs release   uploads the installed data
//   node scripts/published-data.mjs install   downloads the data of this commit
import { execFileSync } from "node:child_process";
import {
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
import { digest, inventory } from "./game-data.mjs";

const repo = fileURLToPath(new URL("../", import.meta.url));
const record = join(repo, "published-data.json");
const name = "game-data.tar.gz";
const releases =
  "https://github.com/glockyco/idle-raiders-compendium/releases/download/";

export async function download(release, file) {
  const response = await fetch(releases + release + "/" + file);
  assert(response.ok, release + "/" + file + " answers " + response.status);
  return Buffer.from(await response.arrayBuffer());
}

/** Checks the installed data against game-data.sha256 and lists its files. */
function installed() {
  const manifest = inventory(repo);
  assert.equal(
    digest(JSON.stringify(manifest, null, 2) + "\n"),
    readFileSync(join(repo, "game-data.sha256"), "utf8").trim(),
    "The data differs from game-data.sha256",
  );
  const guide = readdirSync(join(repo, "public/guide"));
  return [
    ...Object.keys(manifest.files),
    ...guide.map((file) => "public/guide/" + file),
    "public/compendium.png",
  ].sort();
}
const tar = (...list) =>
  execFileSync("tar", list, {
    cwd: repo,
    env: { ...process.env, COPYFILE_DISABLE: "1" },
  });

async function release() {
  const files = installed();
  const contents = digest(
    files.map((f) => digest(readFileSync(join(repo, f))) + " " + f).join("\n"),
  );
  if (
    existsSync(record) &&
    JSON.parse(readFileSync(record, "utf8")).contents === contents
  )
    return console.log("This data is already in a release");
  const { version, build } = JSON.parse(
    readFileSync(join(repo, "release.json"), "utf8"),
  );
  const tag = "data-" + build + "-" + contents.slice(0, 12);
  const temp = mkdtempSync(join(tmpdir(), "idle-raiders-data-"));
  try {
    const archive = join(temp, name);
    tar("-czf", archive, ...files);
    const bytes = readFileSync(archive);
    const notes =
      "The data that the site of this version is built from. docs/maintenance.md explains how a checkout downloads it.";
    execFileSync(
      "gh",
      ["release", "create", tag, archive, "--prerelease"].concat([
        "--title",
        "Site data for " + version,
        "--notes",
        notes,
      ]),
      { cwd: repo, stdio: "inherit" },
    );
    writeFileSync(
      record,
      JSON.stringify(
        { release: tag, bytes: bytes.length, sha256: digest(bytes), contents },
        null,
        2,
      ) + "\n",
    );
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
  console.log("Uploaded " + tag + ". Commit published-data.json.");
}

async function install() {
  assert(
    !existsSync(join(repo, "release.json")),
    "This checkout already has game data",
  );
  const { release, sha256 } = JSON.parse(readFileSync(record, "utf8"));
  const bytes = await download(release, name);
  assert.equal(digest(bytes), sha256, "The archive differs from " + record);
  const temp = mkdtempSync(join(tmpdir(), "idle-raiders-data-"));
  try {
    writeFileSync(join(temp, name), bytes);
    tar("-xzf", join(temp, name));
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
  console.log(installed().length + " files of " + release + " installed");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const actions = { release, install };
  const action = actions[process.argv[2]];
  assert(action && process.argv.length === 3, "Usage: release | install");
  await action();
}
