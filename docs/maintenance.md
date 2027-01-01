# Maintaining the compendium

The [main repository](https://github.com/glockyco/idle-raiders-compendium) contains the website, the extraction tools and the tests used for the current release. Start in a fresh clone with [the Windows Steam archive](../README.md#running-the-full-wiki). The build has been tested on macOS with Node 24 and Bun 1.4.5.

## What comes from the game

[generate.mjs](../reader/generate.mjs) stages the work under `.local/`. The static reader checks the archive digest before parsing it. The runtime checks run game code in sandboxed Chromium with fresh browser storage. The browser serves the game from memory and blocks outside requests. Use only a trusted local installation.

The [inventory](../scripts/game-data.mjs) checks the release, seven catalogs, three supplemental files and every game sprite against [one checksum](../game-data.sha256). The social image is rendered separately with the site's CSS, and [captures.mjs](../reader/engine/captures.mjs) photographs the game's windows for the guide pages. Both can vary between runs, so they have no checksum. To retake the screenshots, delete `public/guide` and run `bun run extract <archive>`. The site logo, avatar and links to other projects have their own checks in [check-source.mjs](../scripts/check-source.mjs).

Run `bun run extract` to verify an existing installation. Supplying an archive checks its digest too. Use a fresh clone to regenerate everything. If a probe fails, look in the staging directory printed at startup for its log. Keep the directory local.

## What comes from players

Check every tip in the game before you add it, by reading its code or running the fight. A post or guide is not enough. Only the parties on raid pages come from players. They name their posts with `Cite`, and [sources.ts](../src/sources.ts) holds the links. Discord links only open for members of the game's server, so keep a copy of the text and pictures outside Git. Name only the authors of parties shown as a recommendation, Century and Kotaro, and other players only if they want it.

## After a game update

Follow the [game-update skill](../.agents/skills/game-update/SKILL.md), from saving the old archive to publishing.

## Test runs

The win rates on the raid pages come from test runs in the game. The parties and their levels are in [centuryParties.ts](../src/centuryParties.ts), the town and Wisdom upgrades in [testSetups.ts](../src/testSetups.ts), and tests for tips that name a number of wins in [partyTests.ts](../src/partyTests.ts). [partyResults.ts](../src/partyResults.ts) is written by the test. When you change one of the others, play the changed tests again:

```sh
STEAM_ARCHIVE=<archive> node reader/engine/party-tests.mjs --at-once 4
```

It plays 40 runs of every test that has no current result, at about one run per second. Add a part of a name, such as `Pharao`, to play only those. You can stop it at any time, because every finished run is kept in `.local/party-tests`.

To compare changes to a party without touching the pages, write the variants to a JSON file in the format of `PartyTest` and pass it with `--trial`. Trial runs never count towards the pages, because the best of many variants also had luck.

Run the test with `--check` for a new build and after every change to [party-fight.js](../reader/engine/party-fight.js). It plays the same fights at normal and at slowed speed, which must match exactly, and then compares win rates with the game at its own speed. If a change makes fights play differently, raise `version` in [party-setups.ts](../reader/engine/party-setups.ts), so that all results count as outdated.

## Release checks

Run from the root after extraction.

```sh
node scripts/check-source.mjs
(cd reader && node --test read.test.mjs && ./node_modules/.bin/playwright-core install webkit)
bun run example:build
bun run test
COMPENDIUM_ORIGIN=https://idle-raiders.compendiums.org bun run build
node tests/rehearse.mjs
python3 -m http.server 4321 --bind 127.0.0.1 --directory dist
```

With the server running, run `node reader/journeys.mjs`, `node reader/accessibility.mjs` and `node reader/readiness.mjs` in a second terminal. Inspect the screenshots under `.local/journeys/`. Check touched pages with and without saved progress. The hosted source checks use fictional records and cannot verify gameplay.

## Publishing

Get approval first, then push `main` and run `bun run deploy "<what changed>"`. [The command](../scripts/deploy.mjs) builds the site and uploads the new files beside the current pages before it uploads the new pages. It then checks the live files, redirects and a missing page, and runs the browser journeys on the live site. Add `--dry-run` to rehearse without publishing.

It prints the command that restores the previous version. If a check fails, run that command and look for the cause.

The command keeps the published release in `.local/live`, because the next deployment needs its files. If that folder is missing or doesn't match the live site, build the published commit in a separate checkout and copy its `dist` there. The live version's message in `bun x wrangler@4.175.0 deployments status --config wrangler.production.jsonc` names the commit.

## What the checks cover

- [The planner check](../reader/engine/planner.mjs) loads parties of different strength in the game, swaps the gear of the raiders and God's Finger at random and compares every stat, the mercenaries and the refused items with the planner. It also runs against a test build.
- [The achievement check](../reader/engine/checks/achievements.mjs) counts up in the game and compares every counter with the importer. Run it with `STEAM_ARCHIVE=<archive>` when the achievements or the save fields change.
- [Game checks](../reader/engine/checks/interactions.js) cover Fireball critical hits, rehire costs, reserve limits and WAIR prices. [Reference checks](../reader/engine/checks/reference.js) cover raid timers, adventure talents, mastery bonuses, Artifact rolls and gear split between a raider and God's Finger. Keep them in sync with the browser journeys.
- [Browser journeys](../reader/journeys.mjs) cover building upgrades, farm levels, mercenaries and skills. [Synthetic saves](../reader/saved-journey.mjs) exercise imports, keeping a draft, replacing inventory, goals and a soft reset. Repeat them when search, saved progress or item data changes.
- Run the [accessibility scan](../reader/accessibility.mjs) and the [loading and recovery checks](../reader/readiness.mjs) when changing navigation, controls or release packaging.
- When a patch changes an item's rarity or source, review the [acquisition checks](../tests/artifact.test.ts) before updating the expected counts. Check the skillbooks and other items without a confirmed source when new evidence appears.
