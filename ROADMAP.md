# Idle Raiders Compendium roadmap

The goal is the best possible reference for New Adventures players: correct, complete and easy to use. The [audit](docs/audit-2026-12-23.md) holds the evidence. Work is listed in the order to do it, but a new game version always goes first.

## When 2.2 is released

The developer announced 2.2 for the end of 2026, as a patch with player suggestions and fixes. The site for it is on the local branch `release-2.2` and was made from the test build 2.2.0-PTR-3.

1. **Publish the 2.2 site.** Extract the released build, compare it with the test build and review what differs. Record the [fight numbers](src/fightNumbers.ts) and take the guide pictures again. This also removes the Cartographer upgrade, which the game hides.
   Done when the updated site is live.
2. **Check save import with a real 2.2 save.** The test build doesn't allow exports, so only edited saves have been tried.
   Done when a save exported from the released 2.2 imports.

## Next

3. **Explain gold, materials and drop chance.** Players ask about these every day, and the numbers are in the game's code.
   - Red Church Cathedral: what each tier and upgrade does and how much gold it brings.
   - Town Hall: how much tax each building pays.
   - Smiths: how much gold crafting brings for the metals it uses, beside the metals that higher WAIR ranks cost.
   - Drop chance: everything that raises it, on one page.

   Check each fact in 2.2 too, because it changes the smiths and the Red Church.
   Done when "how to boost drop rate", "is it worth crafting at the smiths for gold" and "what do the Red Cathedral tiers do" lead to pages that answer them.

4. **Fix the searches that fail.** "vikar curse" and "explosive shot" find nothing, and "does cleave chance stack" lists enemies before the skill. Add them to `tests/player-questions.ts`.
5. **Make the party planner look like the game.** First compare its stats with the running game for a few real parties, because players will compare them with the fight numbers. Then show equipment, skills and inventory in the same places and slots as the game's windows, like the [Scout Tower](src/ScoutTower.tsx) page. Keep everything the planner can do now. Compare the party with the numbers of the fight it is planned for.
6. **Show parties that players used.** Put them under "What players recommend" on the raid pages, with level and WAIR and a link that opens the party in the planner. Leave out names.

## When 2.3 is announced

The developer plans a large change to combat for 2.3 and starts its polls and test build in the new year. Until then, don't spend time on work that depends on how fights play out.

7. **Review everything about combat.** Compare skills, roles, bosses and Boss Enrage with the test build, record the fight numbers again and check every tip in the [boss sections](src/BossGuide.tsx).
8. **Explain more bosses.** Icy Caverns, Sarkophagus and Pharao come first.
9. **Decide whether to predict fights.** Two trials didn't match real fights well enough to base advice on. Try again only if the new combat code makes it easier.

## Later

10. **Decide on a guide for resets and purchases.** Item 3 gives the costs and gains. Recommend an order only if calculations support one, and otherwise show the comparison.
11. **Make CI catch broken code.** Run the type check with committed type declarations, and test save import, search and the library against a small fictional catalog.
12. **Check the planner against the game in every extraction.** This includes WAIR costs, duplicate items, enchantments and mercenary assignments after a save is reloaded.
13. **Cache files with hashed names for longer.** Check first that a file missing during a rollout can't stay cached as an error.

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
