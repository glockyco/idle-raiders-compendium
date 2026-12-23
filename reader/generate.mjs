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
const repo = fileURLToPath(new URL("../", import.meta.url));
if (process.argv[2]) verifyArchive(fs.readFileSync(process.argv[2]));
const dir = join(repo, ".local");
fs.mkdirSync(dir, { recursive: true });
const pin = fs.readFileSync(join(repo, "game-data.sha256"), "utf8").trim();
if (fs.existsSync(join(repo, "release.json"))) {
  const manifest = inventory(repo);
  if (digest(JSON.stringify(manifest, null, 2) + "\n") !== pin)
    throw Error(
      "Generated data differs from this checkout. Use a fresh checkout to regenerate.",
    );
  if (!fs.existsSync(join(repo, "public/compendium.png"))) await cover(repo);
  console.log("Verified existing game data");
  process.exit(0);
}
if (!process.argv[2])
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
  STEAM_ARCHIVE: resolve(process.argv[2]),
};
delete env.IR_COVERAGE;
const run = (file, ...args) => {
  console.log(file);
  const log = join(temp, file.replaceAll("/", "-") + ".log");
  const fd = fs.openSync(log, "w");
  try {
    execFileSync(
      process.execPath,
      [join(repo, "reader/engine", file), ...args],
      { cwd, env, stdio: ["ignore", fd, fd] },
    );
  } catch (error) {
    console.error(fs.readFileSync(log, "utf8").slice(-2000));
    throw error;
  } finally {
    fs.closeSync(fd);
  }
  return fs.readFileSync(log, "utf8").split("\n")[0];
};
run("pipeline/extract.js");
for (const job of jobs) run(job + ".js");
run("crypt/view-raid.js", run("crypt/record.js"));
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
]) {
  if (job === "bag-facts") writeLayout(site);
  run(
    "publication/" + job + ".mjs",
    ...({
      "tower-check": ["--write"],
      "bag-facts": ["--export"],
      extraction: ["--prepare"],
    }[job] ?? []),
  );
}

fs.copyFileSync(
  join(cwd, "private/extraction-profiles.json"),
  join(site, "src/extraction.json"),
);

const manifest = inventory(site);
fs.writeFileSync(
  join(site, "manifest.json"),
  JSON.stringify(manifest, null, 2) + "\n",
);
install(site, repo, pin);
await cover(repo);
fs.rmSync(temp, { recursive: true });
console.log("Verified and installed game data");
