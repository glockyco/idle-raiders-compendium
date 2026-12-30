# Idle Raiders Compendium roadmap

The goal is the best possible reference for New Adventures players: correct, complete and easy to use. Work is listed in the order to do it, but a new game version always goes first. The [audit](docs/audit-2026-12-23.md) describes the site as it was in December 2026.

## When 2.2 is released

The developer announced 2.2 for the end of 2026, as a patch with player suggestions and fixes. The site for it is on the local branch `release-2.2` and was made from the test build 2.2.0-PTR-3.

1. **Publish the 2.2 site.** Extract the released build, compare it with the test build and review what differs. Record the [fight numbers](src/fightNumbers.ts) and take the guide pictures again. Smiths use fewer metals, the Tavern replaces the Inns and the Red Church gets Healing power, so check the [town numbers](src/townIncome.ts). This also removes the Cartographer upgrade, which the game hides. If a boss, item or skill changed, check its [tips](src/BossGuide.tsx) and [parties](src/centuryParties.ts). Test the parties for Anubis and the Ravaged Abode again in any case, because they won less often in the test build.
   Done when the updated site is live.
2. **Check save import with a real 2.2 save.** The test build doesn't allow exports, so only edited saves have been tried.
   Done when a save exported from the released 2.2 imports.

## Now

3. **Bring the fight test into the project.** Parties, setups and mercenaries become data that the page and the test both read. Only the test writes results, with the date, game version and test version, and a test fails when a result is outdated. Then play every row again with 40 fights.
   Done when no win count is typed by hand and the old scripts are deleted.
4. **Cover Icy Caverns.** Test a party from the entrance and add tips for its bosses.
   Done when its page shows a party with win rates.
5. **Show what the win tables assume.** From the Castle of the Undying on, the parties have three Wisdom upgrades at every rank. Say what they cost.
   Done when a player can see that cost beside the table.

## When 2.3 is announced

The developer plans a large change to combat for 2.3 and starts its polls and test build in the new year. It will make much of the work on late raids obsolete, so don't look for better parties there until it's out.

6. **Review everything about combat.** Compare skills, roles, bosses and Boss Enrage with the test build, record the fight numbers again and check every tip in the [boss sections](src/BossGuide.tsx). Test the [parties](src/centuryParties.ts) again and replace their results.

## Later

7. **Write a guide for after the first reset.** Cover which raid comes next, what to buy first and when the first WAIR pays off. The beginner's guide stops at the first reset.
8. **Show players their next steps.** Suggest what to do next from an imported save. Start with facts, such as the next raid and its tested party. A draft is on the local branch `ideas`.

## Not planned

- Data for Legacy mode. Few players ask for it.
- Promotion, search engine listings and traffic analysis. The player base is small, and more visitors don't make the wiki better.
- Data or links from the developer. The extraction provides the facts.
- A rewrite of the app or a new design. Pages load quickly and the design works.
- A build optimizer. A party has to be played in the game to know whether it wins.
- A party for Worlds End before 2.3. All test fights were lost.
- A search through all of Discord for party screenshots. Of three players' parties tested beside the site's own, two lost every fight and one added nothing.
- New page addresses built from item names. They would break shared links for little gain.
- The old patch comparison page.

## Choosing work

Fix wrong answers, broken links and lost progress first. A failure that can be reproduced is reason enough, so don't wait for reports. Every few weeks, read new questions on Steam and Discord and try them on the site in the player's own words. Add the ones search misses to `tests/player-questions.ts`. Keep searches, saves and builds out of analytics.
