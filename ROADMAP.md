# Idle Raiders Compendium roadmap

The goal is the best possible reference for New Adventures players: correct, complete and easy to use. The [audit](docs/audit-2026-12-23.md) holds the evidence. Work is listed in the order to do it, but a new game version always goes first.

## When 2.2 is released

The developer announced 2.2 for the end of 2026, as a patch with player suggestions and fixes. The site for it is on the local branch `release-2.2` and was made from the test build 2.2.0-PTR-3.

1. **Publish the 2.2 site.** Extract the released build, compare it with the test build and review what differs. Record the [fight numbers](src/fightNumbers.ts) and take the guide pictures again. Smiths use fewer metals, the Tavern replaces the Inns and the Red Church gets Healing power, so check the [town numbers](src/townIncome.ts). This also removes the Cartographer upgrade, which the game hides.
   Done when the updated site is live.
2. **Check save import with a real 2.2 save.** The test build doesn't allow exports, so only edited saves have been tried.
   Done when a save exported from the released 2.2 imports.

## When 2.3 is announced

The developer plans a large change to combat for 2.3 and starts its polls and test build in the new year. Until then, don't spend time on work that depends on how fights play out.

3. **Review everything about combat.** Compare skills, roles, bosses and Boss Enrage with the test build, record the fight numbers again and check every tip in the [boss sections](src/BossGuide.tsx).
4. **Explain more bosses.** Icy Caverns, Sarkophagus and Pharao come first.
5. **Decide whether to predict fights.** Two trials didn't match real fights well enough to base advice on. Try again only if the new combat code makes it easier.

## Later

6. **Decide on a guide for resets and purchases.** The pages for the [town](src/TownGuides.tsx), WAIR and Ancient Wisdom give the costs and gains. Recommend an order only if calculations support one, and otherwise show the comparison.
7. **Make CI catch broken code.** Run the type check with committed type declarations, and test save import, search and the library against a small fictional catalog.
8. **Check the planner against the game in every extraction.** This includes WAIR costs, duplicate items, enchantments and mercenary assignments after a save is reloaded.
9. **Cache files with hashed names for longer.** Check first that a file missing during a rollout can't stay cached as an error.

10. **Show winning parties on the raid pages.** Of about 50 screenshots saved from Discord, only one names the boss it beat, the level and the WAIR. Start when there are at least a few for different raids. Leave out names, and link a build that opens in the planner.

## Not planned

- Data for Legacy mode. Few players ask for it.
- Promotion, search engine listings and traffic analysis. The player base is small, and more visitors don't make the wiki better.
- Data or links from the developer. The extraction provides the facts.
- A rewrite of the app or a new design. Pages load quickly and the design works.
- A build optimizer. Fights can't be predicted well enough.
- New page addresses built from item names. They would break shared links for little gain.
- The old patch comparison page.

## Choosing work

Fix wrong answers, broken links and lost progress first. A failure that can be reproduced is reason enough, so don't wait for reports. Every few weeks, read new questions on Steam and Discord and try them on the site in the player's own words. Add the ones search misses to `tests/player-questions.ts`. Keep searches, saves and builds out of analytics.
