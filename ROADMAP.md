# Idle Raiders Compendium roadmap

The goal is the best possible reference for New Adventures players: correct, complete and easy to use. The [audit](docs/audit-2026-12-23.md) holds the evidence. Work is listed in the order to do it, but a new game version always goes first.

## When 2.2 is released

The developer announced 2.2 for the end of 2026, as a patch with player suggestions and fixes. The site for it is on the local branch `release-2.2` and was made from the test build 2.2.0-PTR-3.

1. **Publish the 2.2 site.** Extract the released build, compare it with the test build and review what differs. Record the [fight numbers](src/fightNumbers.ts) and take the guide pictures again. Smiths use fewer metals, the Tavern replaces the Inns and the Red Church gets Healing power, so check the [town numbers](src/townIncome.ts). This also removes the Cartographer upgrade, which the game hides. If a boss, item or skill changed, check its [tips](src/BossGuide.tsx) and [parties](src/centuryParties.ts). Test the parties for Anubis and the Ravaged Abode again in any case, because they won less often in the test build.
   Done when the updated site is live.
2. **Check save import with a real 2.2 save.** The test build doesn't allow exports, so only edited saves have been tried.
   Done when a save exported from the released 2.2 imports.

## When 2.3 is announced

The developer plans a large change to combat for 2.3 and starts its polls and test build in the new year. Until it's out, keep improving the [tested parties](src/centuryParties.ts), because players use them now.

3. **Review everything about combat.** Compare skills, roles, bosses and Boss Enrage with the test build, record the fight numbers again and check every tip in the [boss sections](src/BossGuide.tsx). Test the [parties from Century's guide](src/centuryParties.ts) again and replace their results.
4. **Explain more bosses.** Icy Caverns comes first.
5. **Decide whether to predict fights.** Two trials didn't match real fights well enough to base advice on. Try again only if the new combat code makes it easier.

## Later

6. **Show more parties that won.** Two raid pages have only a player's party, from a screenshot on Discord. Players post them in every channel, so search the whole server for pictures. Add another only if the player says which fight it won, every item drops before that fight and the raid has no tested party yet, or a weaker one. Parties for farming a raid don't count, because they wear its own rewards. The items go into `src/playerParties.ts`.
7. **Show players their next steps.** Suggest what to do next from an imported save. A draft is on the local branch `ideas`. Wait until raids and farms can be simulated well enough to back the advice.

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
