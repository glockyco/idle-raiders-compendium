// Keeps the extracted data of this game version outside the repository, so that
// a later version can be compared with it: one folder for each Steam build.
// Needs a folder for the data of all games, ~/Documents/game-data by default.
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import {
  constants,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { digest, inventory } from "./game-data.mjs";

const repo = fileURLToPath(new URL("../", import.meta.url));
const root = resolve(
  process.argv[2] ?? join(homedir(), "Documents", "game-data"),
);
assert(existsSync(root), root + " doesn't exist");

const pinned = "game-data.sha256";
const git = (...args) =>
  execFileSync("git", args, { cwd: repo, encoding: "utf8" }).trim();
const manifest = inventory(repo);
assert.equal(
  digest(JSON.stringify(manifest, null, 2) + "\n"),
  readFileSync(join(repo, pinned), "utf8").trim(),
  "The data differs from " + pinned,
);
assert.equal(git("status", "--short", pinned), "", "Commit " + pinned);

const { version, build } = JSON.parse(
  readFileSync(join(repo, "release.json"), "utf8"),
);
// A test build or the web version has no build number.
const name = Number(build) > 0 ? build : version;
const game = join(root, "idle-raiders");
mkdirSync(game, { recursive: true });
const temp = mkdtempSync(join(game, ".saving-"));
try {
  // The same layout as a checkout, so that compare-release.mjs can read it.
  for (const file of Object.keys(manifest.files)) {
    const to = join(temp, "export", file);
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(join(repo, file), to, constants.COPYFILE_FICLONE);
  }
  assert.deepEqual(inventory(join(temp, "export")), manifest);
  writeFileSync(
    join(temp, "version.json"),
    JSON.stringify(
      {
        game: "Idle Raiders: Second Run",
        app: "5267090",
        build,
        version,
        exported: statSync(join(repo, "src/catalog.json")).mtime.toISOString(),
        // The commit whose tools made this data.
        commit: git("log", "-1", "--format=%H", "--", pinned),
      },
      null,
      2,
    ) + "\n",
  );
  const target = join(game, name),
    old = temp + "-old";
  if (existsSync(target)) renameSync(target, old);
  renameSync(temp, target);
  rmSync(old, { recursive: true, force: true });
  console.log("Saved " + version + " to " + target);
} finally {
  rmSync(temp, { recursive: true, force: true });
}
