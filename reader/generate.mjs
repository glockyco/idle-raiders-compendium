import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { writeLayout } from "./layout.mjs";
import { verifyArchive } from "./read.mjs";
import { cover } from "./cover.mjs";
import { inventory, digest, install } from "../scripts/game-data.mjs";
const jobs = [
  "raid-index",
  "validate-loot",
  "compendium/check-index",
  "compendium/check-phase",
  "compendium/check-populations",
  "checks/sets",
  "checks/raidkeys",
  "checks/questsettled",
  "checks/questpicks",
  "checks/buildxp",
  "checks/raidquest",
  "checks/workerroute",
  "checks/mining",
  "checks/levels",
  "checks/locks",
  "checks/reference",
  "checks/interactions",
  "checks/aislotraid",
  "checks/tankmaps",
  "checks/merc-books",
  "checks/merc-kits",
  "compendium/assemble",
  "farms/locations",
];
process.umask(0o077);
// A draft extracts an unreleased build beside the installed data. It keeps
// going after a failed check, so one run shows everything that needs review.
const args = process.argv.slice(2);
const draft = args.includes("--draft");
const [archive, partyArchive = archive] = args.filter(
  (arg) => !arg.startsWith("--"),
);
const failures = [];
// The guide pages show windows of the running game. Like the social image,
// the pictures vary between runs and stay out of the checksum.
const capture = () =>
  execFileSync(
    process.execPath,
    [join(repo, "reader/engine/captures.mjs"), join(repo, "public/guide")],
    {
      env: { ...process.env, STEAM_ARCHIVE: resolve(archive) },
      stdio: "inherit",
    },
  );
const repo = fileURLToPath(new URL("../", import.meta.url));
if (archive) verifyArchive(fs.readFileSync(archive));
const dir = join(repo, ".local");
fs.mkdirSync(dir, { recursive: true });
const pin = fs.readFileSync(join(repo, "game-data.sha256"), "utf8").trim();
if (!draft && fs.existsSync(join(repo, "release.json"))) {
  const manifest = inventory(repo);
  if (digest(JSON.stringify(manifest, null, 2) + "\n") !== pin)
    throw Error(
      "Generated data differs from this checkout. Use a fresh checkout to regenerate.",
    );
  if (!fs.existsSync(join(repo, "public/compendium.png"))) await cover(repo);
  if (archive && !fs.existsSync(join(repo, "public/guide"))) capture();
  console.log("Verified existing game data");
  process.exit(0);
}
if (!archive)
  throw Error("Supply the path to the installed Windows resources/app.asar");
const temp = fs.mkdtempSync(join(dir, "generate-"));
// Keep all probes and intermediate data outside the site until verification succeeds.
const cwd = join(temp, "probes"),
  site = join(temp, "compendium");
console.log(temp);
fs.mkdirSync(join(cwd, "private"), { recursive: true });
fs.mkdirSync(join(site, "public/art"), { recursive: true });
fs.writeFileSync(join(temp, ".isolated-review"), "");
fs.cpSync(join(repo, "src"), join(site, "src"), {
  recursive: true,
  filter: (f) => fs.lstatSync(f).isDirectory() || f.endsWith(".ts"),
});
const env = {
  ...process.env,
  IR_OBSERVATIONS: "private/reports",
  STEAM_ARCHIVE: resolve(archive),
};
delete env.IR_COVERAGE;
const run = (file, ...options) => {
  console.log(file);
  const log = join(temp, file.replaceAll("/", "-") + ".log");
  const fd = fs.openSync(log, "w");
  try {
    execFileSync(
      process.execPath,
      [join(repo, "reader/engine", file), ...options],
      { cwd, env, stdio: ["ignore", fd, fd] },
    );
  } catch (error) {
    const text = fs.readFileSync(log, "utf8");
    if (!draft) {
      console.error(text.slice(-2000));
      throw error;
    }
    failures.push(file);
    console.error(
      "  FAILED " +
        (text.match(
          /^\w*Error.*(?:\n(?!\s+at .*node:).*){0,40}?(?:\n\s+at .*reader.*){1,2}/m,
        )?.[0] ?? text),
    );
  } finally {
    fs.closeSync(fd);
  }
  return fs.readFileSync(log, "utf8").split("\n")[0];
};
run("pipeline/extract.js");
for (const job of jobs) run(job + ".js");
// A public test build refuses to export saves. It can load the sample party
// from an earlier release, passed as the second archive.
env.STEAM_ARCHIVE = resolve(partyArchive);
const party = run("crypt/record.js");
env.STEAM_ARCHIVE = resolve(archive);
run("crypt/view-raid.js", party);
for (const job of [
  "live",
  "town",
  "pools",
  "traders",
  "portraits",
  "farm-portraits",
  "defaults",
  "derive",
  "acquisition",
  "names",
  "export",
  "tower-check",
  "enemy-guide",
  "copy-limits",
  "bag-facts",
  "extraction",
  "achievements",
]) {
  if (job === "bag-facts" && !failures.length) writeLayout(site);
  run(
    "publication/" + job + ".mjs",
    ...({
      "tower-check": ["--write"],
      "bag-facts": ["--export"],
      extraction: ["--prepare"],
    }[job] ?? []),
  );
}

if (draft) {
  console.log(failures.length + " steps need review", failures.join(" "));
  if (failures.length) process.exit(1);
}
fs.copyFileSync(
  join(cwd, "private/extraction-profiles.json"),
  join(site, "src/extraction.json"),
);
run("planner.mjs", site);
if (failures.length) process.exit(1);

const manifest = inventory(site);
fs.writeFileSync(
  join(site, "manifest.json"),
  JSON.stringify(manifest, null, 2) + "\n",
);
if (draft) {
  const same = digest(fs.readFileSync(join(site, "manifest.json"))) === pin;
  console.log("Draft in " + site + (same ? ", same as installed" : ""));
  process.exit(0);
}
install(site, repo, pin);
await cover(repo);
capture();
fs.rmSync(temp, { recursive: true });
console.log("Verified and installed game data");
