---
name: game-update
description: Bring the compendium to a new version of Idle Raiders, from saving the old archive to the extraction, test fights, texts, checks, approval and publishing. Use when a new Steam build, web version or public test build of Idle Raiders is released.
---

# Update to a new version of Idle Raiders

Read the common rules first: `skill://game-update-steps`. If your agent can't open that address, read [the same file on GitHub](https://github.com/glockyco/omp-agent-setup/blob/main/plugin/skills/game-update-steps/SKILL.md). If you can read neither, the steps below are enough.

[Maintenance](../../../docs/maintenance.md) explains the tools, the test runs, the release checks and the upload. The [roadmap](../../../ROADMAP.md) lists what a planned version needs on top of these steps. Run all commands in the repository root. `<old>` and `<new>` stand for the paths of two archives.

Look for work that has already started before you begin: the roadmap names it, and `git branch --all --list '*release-*'` lists the branches. Merge `main` into such a branch and continue there. Otherwise start a new branch `release-<version>`.

Keep game archives, generated catalogs, artwork, debug logs and player saves out of Git.

## 1. Keep the old version and install the new one

The Creator Dashboard posts a Discord message when a new Steam build or web version appears. The web version can follow days after Steam.

1. Check that the archive of the published version is saved, because Steam overwrites it. The maintainer keeps them in `~/Documents/Idle Raiders Archive/game-builds`, named like `2.1.2-steam-27427371.asar`. The [release table](../../../reader/releases.json) has the SHA-256 of each reviewed archive.
2. Check that the extracted data of the published version is saved too, in `~/Documents/game-data/idle-raiders/<build>`. If it isn't, run `bun run save-data` in a checkout that still has it.
3. Install the update in Steam. The archive is `resources/app.asar` in the game's folder. Compare `buildid` in `appmanifest_5267090.acf` with the public build.
4. Copy the new archive to the folder of the old one, and save the patch notes from Steam. A test build has its notes only in the game, where a button opens the changelog. Its text is in the game's main script.

To prepare before a release, pack the public test build or the web version with `node reader/fetch-web.mjs <game URL> <output.asar>`. Test builds change often, so repeat every comparison and every test run on the released build.

## 2. List what changed

Compare the code before you extract anything.

1. Run `node reader/engine/rebind.mjs <27427371 archive> <new> [Steam build]`. Always start from the archive of build 27427371, because the [bindings](../../../reader/engine/bindings.js) use its names. The command adds the new build to the release table with the new names of the game's functions. Read the functions it lists for review in both builds before you run the game's code. No command prints them: `unpack` in [read.mjs](../../../reader/read.mjs) gives you the main script, `web/assets/index-*.js`, and the release table has the new names. If it can't find one, look it up and add its name to the table.
2. Run `node reader/engine/compare-abilities.mjs <old> <new>`. It lists each ability and buff whose code changed. It compares nothing else, so read the code behind every other line of the patch notes yourself.
3. Look for changes in item IDs, maps, eligibility, combat and save fields.

The data is compared in step 3.

## 3. Read the game's data again

1. Run `node reader/generate.mjs --draft <new>`. A draft leaves the installed data alone, keeps going after a failed check and prints every step that needs review. If the build refuses to export saves, as the 2.2 test builds do, pass an older archive as the second one.

   Repair the draft until no step needs review, because it has no manifest before that. One failed step makes later ones fail too, so start with the first. Its log is in the folder that the draft prints. If the game changed a rule, correct the expected value in that check and the text that states the rule. If the reader no longer finds something, repair the reader. Then run the draft again.

2. Compare the data with `node scripts/compare-release.mjs ~/Documents/game-data/idle-raiders/<old build>/export <candidate>`. The candidate is the draft's `compendium` directory or another checkout. The report lists additions (+), removals (-) and changed fields (~). Saved data has no source code, so the report says that four files are unchecked. Compare the reader's bindings and the save parser in Git. Tables can be equal although the behavior changed, so the report doesn't replace step 2.
3. Inspect the draft's `compendium/manifest.json` and the changed records. Update `game-data.sha256` only after that review. Then extract everything from scratch in an empty checkout, which must give the same checksum.
4. Run `bun run save-data` there. It copies the data and the commit that made it to `~/Documents/game-data/idle-raiders/<build>`. A test build gets its version as the folder name.

Two files may need a change first:

- If the build says that a `.d.json.ts` file is out of date, run `bun run types`. These files describe the fields of the generated data, so that GitHub can run the type check without the game's files. They must not contain IDs or text from the game. When a field is new, also give it a value in `tests/fictional/data.ts`, the small invented game that the tests on GitHub use.
- The [save importer](../../../src/io.ts) keeps working while the save format number is unchanged, and leaves out records that the catalog doesn't know. If the number changes, it refuses the save until you update it. Keep the existing positions in the [shared party format](../../../reader/layout.mjs). Replay the synthetic imports, and test links and a save from the previous version.

## 4. Fix what is affected and look for new things

### Record the numbers again

Set `STEAM_ARCHIVE=<new>` for these commands.

| What changed                                                                                   | Command                                                                                                                                                                              |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Always                                                                                         | `node reader/engine/party-tests.mjs`, see [Test runs](../../../docs/maintenance.md#test-runs). A test fails until every result comes from the new build. Run it with `--check` first |
| Always                                                                                         | `node scripts/achievement-share.mjs`. The deployment refuses numbers older than 30 days                                                                                              |
| A boss or the combat rules                                                                     | `node reader/engine/key-numbers.mjs`, about ten minutes for all raids                                                                                                                |
| A boss with a section in [BossGuide.tsx](../../../src/BossGuide.tsx), or a skill it recommends | `node reader/engine/boss-fights.mjs`, then correct the numbers                                                                                                                       |
| The combat rules or a skill in [idleSkills.ts](../../../src/idleSkills.ts)                     | `node reader/engine/idle-skills.mjs`. It fails when a skill that the planner marks as useless hits                                                                                   |

- If a [test](../../../tests/fightNumbers.test.ts) finds an ability that hits harder than the recorded hit, the boss rarely used it. Enter the ability's damage as the hardest hit.
- The same fight varies a little, so repeat a result that is close to a limit.
- If a party wins fewer than 30 of 40 runs at its highest level, raise that level or look for a better party. If it wins all 40 at its lowest level, look for a lower one.

### Check the rules that are written by hand

No command finds these when the game changes them. Look up each one in the new code, and measure it in the game where the code doesn't settle it.

| File                                                                                                   | Rules                                                                                            |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| [HighFarms.tsx](../../../src/HighFarms.tsx), [farms.ts](../../../src/farms.ts)                         | Maps that repeat, the time limit from level 100, rewards for a first clear                       |
| [Directory.tsx](../../../src/Directory.tsx), [rewardOdds.ts](../../../src/rewardOdds.ts)               | When world drops change their tier, what blocks a drop                                           |
| [Mastery.tsx](../../../src/Mastery.tsx)                                                                | Bonuses and Obsidian from the Eternal Archive                                                    |
| [Mechanic.tsx](../../../src/Mechanic.tsx), [WisdomPanel.tsx](../../../src/WisdomPanel.tsx)             | Trip prices, adventure gold, notes on Wisdom upgrades                                            |
| [Product.tsx](../../../src/Product.tsx), [enchantNotes.ts](../../../src/enchantNotes.ts)               | Several copies of a passive, Hail of Arrows with Time Pressure, Quickness and Grace at high WAIR |
| [TownMaps.tsx](../../../src/TownMaps.tsx), [townIncome.ts](../../../src/townIncome.ts)                 | Sizes and prices of town maps, taxes, smiths                                                     |
| [statGuide.ts](../../../src/statGuide.ts)                                                              | Base values and limits of each stat                                                              |
| [InterfaceGuides.tsx](../../../src/InterfaceGuides.tsx), [MeterGuide.tsx](../../../src/MeterGuide.tsx) | Backups, moving saves, letters for big numbers                                                   |

Add a row when you write a new rule by hand.

### Correct the texts

- Check changed drops, enemy abilities and names against the affected pages and search terms. Add tests for changed rules.
- Read the posts in [sources.ts](../../../src/sources.ts) again. Remove parties for fights that work differently now, and check the tips in BossGuide.tsx against the new code. Set `sourcesReadFor` to the new version only after that. A [test](../../../tests/sources.test.ts) fails until you do.
- Read what players asked on Steam and Discord since the last update, and try their questions in the site's search.
- [AGENTS.md](../../../AGENTS.md) has the rules for every text that players read.

## 5. Check the result

Run the [release checks](../../../docs/maintenance.md#release-checks), and `node scripts/check-source.mjs` against the staged files before each commit. Look at the changed pages at desktop and phone width. Import a save that was exported from the released version. Test builds don't export saves.

## 6. Show one card

Show the card that the common rules describe. Add a table of the parties whose win rates changed, with the old and the new wins, and name the exact commits. Pushing, uploading the data with `bun run release-data` and publishing need the maintainer's yes.

## 7. Publish and say that it is up to date

Run `bun run release-data` and commit `published-data.json`. Then follow [Publishing](../../../docs/maintenance.md#publishing). Players see the version on the home page and at the bottom of every page. Both come from the extracted data, so check on the live site that they name the new version.

Keep the archive of every published version. Of the extracted data, keep the published version and the one before it. Delete older data only when the new version is public and checked, and name it on the card first.
