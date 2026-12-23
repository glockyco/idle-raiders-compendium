# Idle Raiders Compendium

The wiki covers New Adventures on Steam. A visitor should be able to look up a drop, an unlock or a combat effect without a save. Importing progress should make the answer more specific.

## Live release

Equipment browsing by raid tier shipped in `2061121`. On the public site, "all artifacts by tiers" opened 107 Artifacts in desktop Chromium and phone-width WebKit. Tier 10 showed 12 and "No raid tier" showed only the Burning Seal. We checked all 558 items, comparison selections across tiers and attack speed ranking.

The spacing fix in `a94fc4c` keeps a 16 px gap on either side of the Artifact drop explanation. We checked it open and closed with all 107 results at 1280, 390 and 320 px. The first request for the new stylesheet returned 404. Subsequent requests matched the build. Check the script and stylesheet URLs from live HTML immediately after each deployment and repeat the browser checks if either fails.

## Next up

1. **Check the next questions against the game.** Can players identify blocked tiles before moving to the largest town? Can they see why a mercenary stopped gaining Expertise? Test a player entering from the middle of a guide. Sample aggregate search queries when available. Check map zoom and touch on a physical phone.
2. **Run the next Steam update through the [patch review](docs/maintenance.md).** We compared two fresh outputs of the same build and tested simulated changes. The first different build still needs a review of the real changes, including older links and saves.

## Checks to keep

- [Game checks](reader/engine/checks/interactions.js) cover Fireball critical hits, rehire costs, reserve limits and WAIR prices. [Set checks](reader/engine/checks/reference.js) include gear split between a raider and God’s Finger.
- [Browser journeys](reader/journeys.mjs) cover building upgrades, farm levels, mercenaries and skills. [Synthetic saves](reader/saved-journey.mjs) exercise imports, keeping a draft, replacing inventory, goals and a soft reset. Repeat them when search, saved progress or item data changes.
- Run the [accessibility scan](reader/accessibility.mjs) and [loading and recovery checks](reader/readiness.mjs) when changing navigation, controls or release packaging. Check the screenshots and try the controls by hand as well.

## How to decide what to work on

Fix incorrect answers, broken links and lost progress first. A reproducible failure is enough. For each question, record the search phrase, first useful page, missing information and a check for the fix. Include direct links from search engines as starting points. See the [search cases](tests/search.test.ts).

Use aggregate traffic and Search Console to choose pages to inspect. Page views alone cannot tell us whether someone understood a mechanic. Keep raw site searches, saves and builds out of analytics. Review unsolicited reports when they arrive. A quiet week is still a good time to test another task.

## Maintenance

Every few weeks, sample questions from [Steam discussions](https://steamcommunity.com/app/5267090/discussions/), [guides](https://steamcommunity.com/app/5267090/guides/) and community conversations. Use browser-era guides for terminology and verify answers against Steam. Follow each question through to the next in-game action. Check the six skillbooks and eleven other unconfirmed routes when new evidence appears.

Keep the [game checks](reader/engine/checks/reference.js) for raid timers, adventure talents, mastery bonuses and Artifact rolls in sync with the [browser journeys](reader/journeys.mjs). When a patch changes an item’s rarity or source, review the [acquisition checks](tests/artifact.test.ts) before updating the expected counts.

Use one [release process](docs/maintenance.md) for the site and extraction tools. Keep the game version visible and check changes at each Steam patch. Leave the old patch comparison page retired.

Defer a walkthrough, build optimizer and clear predictions until their advice can be tested on parties outside the examples used to develop it. Improve existing comparisons and planner controls when a specific task exposes a problem.
