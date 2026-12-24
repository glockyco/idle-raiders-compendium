# Idle Raiders Compendium roadmap

The goal is to be the first place a New Adventures player looks, both for facts and for what to do next. The [audit](docs/audit-2026-12-23.md) holds the evidence. Work is listed in the order to do it, but a new game version always goes first.

## When 2.2 is released

The developer plans 2.2 before the end of 2026. The site for it was made from the public test build and is ready.

1. **Publish the 2.2 site.** Extract the released build, compare it with the test build and review what differs. This also removes the Cartographer upgrade, which the game hides.
   Done when the updated site is live.
2. **Check save import with a real 2.2 save.** The test build doesn't allow exports, so only edited saves have been tried.
   Done when a save exported from the released 2.2 imports.
3. **Write to the developer.** Ask for a link from the game's website and the Discord FAQ, and for a file with items, enemies and prices with each release. That file would remove most of the extraction work.

## Next

4. **Stop losing player work.** Save the planner draft automatically and ask the browser to keep stored data. Open a shared link that is pasted into a tab already showing the planner. Then open stored parties that contain unknown items, and keep goals whose page has moved.
5. **Write one guide, on when to reset and what to buy.** It builds on costs and rules the site already has. Decide on the format of further guides after players have read this one.
6. **Read the main pages as a player.** Rewrite text that is clipped, vague or hard to follow, starting with the pages players ask about most.
7. **Get listed in Bing** and look at the traffic figures. Use them to choose the guides after the first one.

## Raid guides

8. **Test whether fights can be predicted.** Run the game's own fight code offline and compare kill times and losses with fights that real games recorded. The first trial didn't match, so find out why before building on it. Stop if several parties still don't match.
   The game's code belongs to its publisher, so the site shows results and never ships the code.
9. **Write the raid guides from the results.** No saves of parties that beat the harder raids are at hand, so the simulation has to supply them. Start where players get stuck: Tier 3, Castle of the Undying, Anubis and Tier 7 onward. Each guide states a party that wins, its level and WAIR, what kills the party and what to change. Link a shared build that opens in the planner. If the simulation fails, ask the authors of existing guides whether their parties may be used.
    Done when the 20 advice questions from the audit each lead to a complete answer.

## Later

10. **Answer the basics.** Add short pages for selling and keeping old gear, cosmetic slots, experience per level, tax income, smith and church upgrades, moving saves between Steam, web and Kongregate, achievements, and hotkeys together with the game's Combat Meter and Income Meter. Let players find the meters as "DPS meter" too. Link the developer's FAQ where it already answers a question.
11. **Name the mode where it matters.** Say "New Adventures" beside numbers that differ in Legacy, and add one page that compares the modes. Full Legacy data waits for demand.
12. **Make CI catch broken code.** Run the type check with committed type declarations, and test save import, search and the library against a small fictional catalog.
13. **Compare the planner with the game.** Read raider stats from the running game for a range of levels and upgrades, and compare them with the planner's formulas in every extraction. This includes the open check of WAIR costs, duplicate items, enchantments and mercenary assignments after a save is reloaded.
14. **Cache files with hashed names for longer.** Check first that a file missing during a rollout can't stay cached as an error.

## Not planned

- A rewrite of the app or a new design. Pages load quickly and the design works.
- A build optimizer, until predictions match recorded fights.
- New page addresses built from item names. They would break shared links for little gain.
- The old patch comparison page.

## Choosing work

Fix wrong answers, broken links and lost progress first. A failure that can be reproduced is reason enough. The community is small, so don't wait for reports. Every few weeks, read new questions on Steam and Discord and try them on the site in the player's own words. Add the ones search misses to `tests/player-questions.ts`. Keep searches, saves and builds out of analytics.
