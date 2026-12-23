# Idle Raiders Compendium

The wiki covers New Adventures on Steam. A visitor should be able to look up a drop, an unlock or a combat effect without a save. Importing progress should make the answer more specific.

## Next up

1. **Find gaps before someone reports them.** Try a batch of questions from [Steam discussions](https://steamcommunity.com/app/5267090/discussions/), [guides](https://steamcommunity.com/app/5267090/guides/) and older browser references. Use old guides for vocabulary. Check each answer against the supported Steam build. Prioritize questions where a search returns a familiar term but misses the player’s intent.
2. **Follow the answer through the site.** Test finding the source, checking prerequisites and choosing the next action on a phone and desktop. Include an empty inventory, a partially completed save and a return visit. Check whether farm names on the Golden Sword page are recognizable in game. Extend the [browser journeys](reader/journeys.mjs) when fixing a failure.
3. **Check progress against the game.** Start with synthetic saves. Compare first WAIR costs, equipped duplicates, enchantments and mercenary assignments after a reload. Check that reimporting preserves draft choices and goals where intended. Independently supplied saves can supplement these tests. Keep them private.
4. **Review acquisition exceptions at each patch.** Six skillbooks and eleven other items still lack confirmed acquisition routes. Keep a distinction between an item having an effect and a player being able to get it. Recheck when an award, save or code change supplies new evidence.

## How to decide what to work on

Fix incorrect answers, broken links and lost progress first. A reproducible failure is enough. For each question, record the search phrase, first useful page, missing information and a check for the fix. Include direct links from search engines as starting points. See the [search cases](tests/search.test.ts).

Use aggregate traffic and Search Console to choose pages to inspect. Page views alone cannot tell us whether someone understood a mechanic. Keep raw site searches, saves and builds out of analytics. Review unsolicited reports when they arrive. A quiet week is still a good time to test another task.

## Maintenance

Keep the [game checks](reader/engine/checks/reference.js) for raid timers, adventure talents, mastery bonuses and Artifact rolls in sync with the [browser journeys](reader/journeys.mjs). When a patch changes an item’s rarity or source, review the [acquisition checks](tests/artifact.test.ts) before updating the expected counts.

Use one [release process](docs/maintenance.md) for the site and extraction tools. Keep the game version visible and check changes at each Steam patch. Leave the old patch comparison page retired.

Defer a walkthrough, build optimizer and clear predictions until their advice can be tested on parties outside the examples used to develop it. Improve existing comparisons and planner controls when a specific task exposes a problem.
