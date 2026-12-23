# Idle Raiders Compendium

The wiki covers New Adventures on Steam. A visitor should be able to look up a drop, an unlock or a combat effect without a save. Importing progress should make the answer more specific.

## Next up

1. **Answer questions that cross pages.** Verify where to upgrade the Armory and War Tent, what God’s Finger contributes to sets, how instant Fireballs interact with speed and how to rehire a mercenary. Follow the Golden Sword from its drop list to a recognizable farm. Test natural questions and direct entry on a phone and desktop.
2. **Check saved progress.** Exercise early, middle, late and post-reset synthetic parties in the browser. Check WAIR costs, duplicate gear, enchantments, assignments and goals before and after reload, replacement, keeping a draft and recovering from a bad import. Compare with the game. Keep player saves private.
3. **Review usability independently.** Repeat tasks as a first-time visitor, a returning player and a collector. Check keyboard navigation, focus, accessible names, contrast, zoom, touch and maps. Measure cold loading, search readiness, history and large filtered lists. Include an open tab during an update.
4. **Rehearse a patch.** Compare builds locally for changes in names, drops, abilities, save fields and reader bindings. Identify affected explanations and retest them before release. Keep the report out of the public site.

## How to decide what to work on

Fix incorrect answers, broken links and lost progress first. A reproducible failure is enough. For each question, record the search phrase, first useful page, missing information and a check for the fix. Include direct links from search engines as starting points. See the [search cases](tests/search.test.ts).

Use aggregate traffic and Search Console to choose pages to inspect. Page views alone cannot tell us whether someone understood a mechanic. Keep raw site searches, saves and builds out of analytics. Review unsolicited reports when they arrive. A quiet week is still a good time to test another task.

## Maintenance

Every few weeks, sample questions from [Steam discussions](https://steamcommunity.com/app/5267090/discussions/), [guides](https://steamcommunity.com/app/5267090/guides/) and community conversations. Use browser-era guides for terminology and verify answers against Steam. Follow each question through to the next in-game action. Check the six skillbooks and eleven other unconfirmed routes when new evidence appears.


Keep the [game checks](reader/engine/checks/reference.js) for raid timers, adventure talents, mastery bonuses and Artifact rolls in sync with the [browser journeys](reader/journeys.mjs). When a patch changes an item’s rarity or source, review the [acquisition checks](tests/artifact.test.ts) before updating the expected counts.

Use one [release process](docs/maintenance.md) for the site and extraction tools. Keep the game version visible and check changes at each Steam patch. Leave the old patch comparison page retired.

Defer a walkthrough, build optimizer and clear predictions until their advice can be tested on parties outside the examples used to develop it. Improve existing comparisons and planner controls when a specific task exposes a problem.
