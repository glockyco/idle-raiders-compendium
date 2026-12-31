// Plays the fight tests behind the parties on the raid pages and writes
// src/partyResults.ts. docs/maintenance.md says when to run it.
//
//   party-tests.mjs [part of a name]   play tests without a current result
//   party-tests.mjs --trial <file>     compare setups without touching the page
//   party-tests.mjs --check [part of a name]   test this test
//
// Every finished run is saved in .local/party-tests, so you can stop and
// start it again. --at-once <n> plays several runs side by side.
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import assert from "node:assert/strict";
import { parseArgs } from "node:util";
import { fightGroups } from "../../src/fightOrder.ts";
import { partyTests } from "../../src/partyTests.ts";
import { partyResults } from "../../src/partyResults.ts";
import { raids } from "../../src/rules.ts";
import { fingerprint, runs, version } from "./party-setups.ts";
import { encode, newSave, playRaid, setUp, useSeed } from "./party-fight.js";
import { launch, openPage, readGame } from "./runtime.js";

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    trial: { type: "string" },
    check: { type: "boolean" },
    "at-once": { type: "string", default: "1" },
  },
});
// Stop before a mistake here can fill the computer's memory.
setInterval(() => {
  if (process.memoryUsage().rss < 4e9) return;
  console.error("The test uses more than 4 GB of memory");
  process.exit(1);
}, 500).unref();
const game = readGame();
const { build } = game.meta;
const browser = await launch();

const saves = new Map();
function saveFor(page, { roster }) {
  const roles = roster.map(([role]) => role).join();
  if (!saves.has(roles)) saves.set(roles, newSave(page, roster));
  return saves.get(roles);
}
async function fight(page, test, { realTime, seed, now } = {}) {
  const save = setUp(await saveFor(page, test), test, now ?? Date.now());
  const raid = raids.find((r) => r.id === test.raid);
  const bosses = fightGroups(raid).find((group) => group.includes(test.boss));
  return page.play(
    encode(save),
    (p) =>
      p.evaluate(playRaid, {
        test: { ...test, bosses, raidName: raid.name },
        realTime,
      }),
    seed && ((p) => p.evaluate(useSeed, seed)),
  );
}
// Plays jobs side by side, each in a page that stays open.
async function each(jobs, play) {
  const queue = [...jobs];
  await Promise.all(
    Array.from({ length: Number(options["at-once"]) }, async () => {
      const page = await openPage(browser, game);
      while (queue.length) await play(page, queue.shift());
      await page.close();
    }),
  );
}
const percent = (won, all) =>
  `${won} of ${all}, ${Math.round((100 * won) / all)}%`;

/**
 * Plays every test until it has enough runs, and returns them by test. Trials
 * have a file of their own. The best of many variants also had luck, so its
 * runs must not count on the page.
 */
async function finish(tests, wanted, name = "test") {
  const folder = new URL(
    "../../.local/party-tests/" + build + "/",
    import.meta.url,
  );
  mkdirSync(folder, { recursive: true });
  const file = new URL(name + "-" + version + ".jsonl", folder);
  const played = Map.groupBy(
    existsSync(file)
      ? readFileSync(file, "utf8")
          .trim()
          .split("\n")
          .filter(Boolean)
          .map(JSON.parse)
      : [],
    (run) => run.setup,
  );
  const missing = tests.map((test) => {
    const setup = fingerprint(test);
    if (!played.has(setup)) played.set(setup, []);
    return { test, setup, runs: wanted - played.get(setup).length };
  });
  // One run of each in turn, so a stopped test still compares fairly.
  const jobs = [];
  for (let n = 0; n < wanted; n++)
    for (const job of missing) if (n < job.runs) jobs.push(job);
  console.log(tests.length, "tests,", jobs.length, "runs to play");
  await each(jobs, async (page, { test, setup }) => {
    const run = { setup, key: test.key, ...(await fight(page, test)) };
    appendFileSync(file, JSON.stringify(run) + "\n");
    const all = played.get(setup);
    all.push(run);
    if (all.length === wanted)
      console.log(
        test.key + ":",
        percent(all.filter((r) => r.won).length, wanted),
      );
  });
  return tests.map((test) => ({
    test,
    runs: played.get(fingerprint(test)).slice(0, wanted),
  }));
}

function save(finished) {
  const results = { ...partyResults };
  for (const { test, runs: all } of finished)
    results[test.key] = {
      setup: fingerprint(test),
      build,
      test: version,
      date: new Date().toISOString().slice(0, 10),
      won: all.filter((run) => run.won).length,
      runs: all.length,
    };
  const rows = partyTests
    .filter(({ key }) => results[key])
    .map(({ key }) => {
      const fields = Object.entries(results[key]).map(
        ([name, value]) => `    ${name}: ${JSON.stringify(value)},\n`,
      );
      return `  ${JSON.stringify(key)}: {\n${fields.join("")}  },\n`;
    });
  writeFileSync(
    new URL("../../src/partyResults.ts", import.meta.url),
    `// Written by reader/engine/party-tests.mjs. Don't edit it by hand.
export const partyResults: Record<
  string,
  {
    // Changes with everything that affects the fight.
    setup: string;
    build: string;
    // Version of the test itself.
    test: number;
    date: string;
    won: number;
    runs: number;
  }
> = {
${rows.join("")}};
`,
  );
}

// Fights that once depended on the computer's speed, and two close ones.
const checked = [
  "WoodsRaid/witch/L35 W0",
  "TombOfThePharao/pharao/L55 W6",
  "GardensOfEternity/dragonling/L55 W0",
  "ChamberOfTheSeal/magadom/L50 W0",
]
  .filter((key) => key.includes(positionals[0] ?? ""))
  .map((key) => partyTests.find((test) => test.key === key));
async function check() {
  // Runs can only be the same if the game sees the same time.
  const now = Date.now();
  for (const test of checked) {
    const traces = [];
    for (const slower of [1, 5]) {
      const page = await openPage(browser, game, {
        slower,
        importTime: now,
      });
      for (const seed of [1, 2])
        traces.push(await fight(page, test, { seed, now }));
      await page.close();
    }
    for (const n of [0, 1]) {
      const [normal, slow] = [traces[n], traces[n + 2]].map((run) => run.trace);
      const differs = normal.findIndex((sum, second) => sum !== slow[second]);
      assert(
        differs < 0 && normal.length === slow.length,
        `${test.key}: a slow computer changes run ${n + 1} after ${differs} seconds`,
      );
    }
    console.log(test.key + ": the same on a slow computer");
  }
  for (const test of checked) {
    const won = [0, 0],
      played = [0, 0];
    const jobs = Array.from({ length: 2 * runs }, (_, n) => n % 2);
    await each(jobs, async (page, real) => {
      const run = await fight(page, test, { realTime: real === 1 });
      played[real]++;
      if (run.won) won[real]++;
    });
    assert.deepEqual(played, [runs, runs]);
    console.log(
      test.key + ":",
      percent(won[0], runs) + " in the test,",
      percent(won[1], runs) + " at the game's own speed",
    );
    // Would happen by chance once in a thousand comparisons.
    const share = (won[0] + won[1]) / (2 * runs);
    const spread = Math.sqrt((2 * share * (1 - share)) / runs);
    assert(
      Math.abs(won[0] - won[1]) / runs <= 3.3 * spread,
      "The test plays differently from the game",
    );
  }
}

try {
  if (options.check) await check();
  else if (options.trial) {
    const tests = JSON.parse(readFileSync(options.trial, "utf8"));
    for (const { test, runs: all } of await finish(tests, runs, "trial"))
      console.log(
        test.key + ":",
        percent(all.filter((run) => run.won).length, all.length),
      );
  } else {
    const outdated = partyTests.filter((test) => {
      const { setup, build: played, test: by } = partyResults[test.key] ?? {};
      return (
        test.key.includes(positionals[0] ?? "") &&
        !(setup === fingerprint(test) && played === build && by === version)
      );
    });
    save(await finish(outdated, runs));
  }
} finally {
  await browser.close();
}
