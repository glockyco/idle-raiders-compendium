# Idle Raiders Compendium roadmap

The goal is the best possible reference for New Adventures players: correct, complete and easy to use. The [audit](docs/audit-2026-12-23.md) holds the evidence. Work is listed in the order to do it, but a new game version always goes first.

## When 2.2 is released

The developer plans 2.2 before the end of 2026. The site for it was made from the public test build and is ready.

1. **Publish the 2.2 site.** Extract the released build, compare it with the test build and review what differs. This also removes the Cartographer upgrade, which the game hides.
   Done when the updated site is live.
2. **Check save import with a real 2.2 save.** The test build doesn't allow exports, so only edited saves have been tried.
   Done when a save exported from the released 2.2 imports.

## Next

3. **Fill the missing facts.** Cover keeping and extracting old gear, cosmetic slots, experience per level, Expertise thresholds, tax income, smith and church upgrades, moving saves between Steam, web and Kongregate, achievements, and hotkeys together with the game's Combat Meter and Income Meter. Let players find the meters as "DPS meter" too. Check each fact in the game and write it for 2.2.
   Done when the 42 factual questions from the audit each lead to a complete answer.
4. **Keep damaged saves and moved goals usable.** Open stored parties that contain items the site no longer knows, where they now show a blank page. Keep goals whose page has moved.
5. **Explain the bosses that stop players.** Show what kills a party, when it happens and what counters it, using only mechanics checked in the game. Start with Tier 3, Castle of the Undying and Anubis.
6. **Read the main pages as a player.** Rewrite text that is clipped, vague or hard to follow, starting with the pages players ask about most.

## Advice

7. **Test whether fights can be predicted.** Run the game's own fight code offline and compare kill times and losses with fights that real games recorded. The first trial didn't match, so find out why before building on it. Stop if several parties still don't match.
   The game's code belongs to its publisher, so the site shows results and never ships the code.
8. **Add winning parties to the raid pages, if predictions match.** State the party, its level and WAIR, and link a shared build that opens in the planner. If they don't match, recommend no parties.
9. **Decide on a guide for resets and purchases.** List every claim it needs and check each one. Costs and gains can be calculated. Recommend an order only if the calculations support one, and otherwise show the comparison.

## Later

10. **Name the mode where it matters.** Say "New Adventures" beside numbers that differ in Legacy, and add one page that compares the modes. Full Legacy data waits for demand.
11. **Make CI catch broken code.** Run the type check with committed type declarations, and test save import, search and the library against a small fictional catalog.
12. **Compare the planner with the game.** Read raider stats from the running game for a range of levels and upgrades, and compare them with the planner's formulas in every extraction. This includes the open check of WAIR costs, duplicate items, enchantments and mercenary assignments after a save is reloaded.
13. **Cache files with hashed names for longer.** Check first that a file missing during a rollout can't stay cached as an error.

## Not planned

- Promotion, search engine listings and traffic analysis. The player base is small, and more visitors don't make the wiki better.
- Data or links from the developer. The extraction provides the facts.
- A rewrite of the app or a new design. Pages load quickly and the design works.
- A build optimizer, until predictions match recorded fights.
- New page addresses built from item names. They would break shared links for little gain.
- The old patch comparison page.

## Choosing work

Fix wrong answers, broken links and lost progress first. A failure that can be reproduced is reason enough, so don't wait for reports. Every few weeks, read new questions on Steam and Discord and try them on the site in the player's own words. Add the ones search misses to `tests/player-questions.ts`. Keep searches, saves and builds out of analytics.
