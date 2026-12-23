# Idle Raiders Compendium roadmap

The goal is to be the first place a New Adventures player looks, both for facts and for what to do next. The [audit](docs/audit-2026-12-23.md) holds the evidence. Within each stage, work is ranked by its effect on players.

## 1. Before 2.2 is released

The developer plans 2.2 before the end of 2026. The test build is public, and its address is in the announcements on the game's Discord server.

1. **Keep save import working across patches.** Accept saves from the free web version. Accept other versions that use the same save format, skip records the site doesn't know, and list them in the review. Today every other version is refused, so an update locks out everyone who installs it.
   Done when saves from 2.1.2 Steam, 2.1.2 web and the 2.2 test build import, and a changed save format is still refused.
2. **Have the 2.2 data ready on release day.** Run the extraction against the test build and correct the pages the audit lists. Find the game's functions by their structure in place of their minified names, keep the build number in one file, and report changed counts together. Support more than one item layout for shared links.
   Done when a new build produces a report of differences and the updated site can go live on the day of the release.
3. **Correct the wrong and missing rules.** Fix the mine's hourly wages and add its Obsidian output. Remove Cartographer. Add a Boss Enrage page and link it from every raid boss. Fix the Ancient Wisdom and WAIR cost tables on phones.
4. **Get listed.** Google already has the sitemap. Submit it to Bing, name it in `robots.txt`, and put "Idle Raiders: Second Run" in every page title. Ask the developer for a link from the game's website and the Discord FAQ.

## 2. The largest gains

5. **Write the guides players ask for.** Start with when to reset and what to buy, then the raids where players get stuck: Tier 3, Castle of the Undying, Anubis and Tier 7 onward. Each raid guide states a party that worked, its level and WAIR, what kills the party and what to change. Link a shared build that opens in the planner. Test old advice against the current version, and ask authors before using their text.
   Move player text out of the components first, so that a guide is a content file.
   Done when the 20 advice questions from the audit each lead to a complete answer.
6. **Make search answer questions.** Ignore filler words, show the best partial match in place of "No matches", tolerate typos and plurals, and keep synonyms in a data file. Use the 62 questions from the audit as the test set, and show guides above items for questions.
   Done when no question whose answer is on the site returns an empty list.
7. **Test whether fights can be predicted.** Run the game's own fight code offline with real saves, and compare kill times and losses with the fights those games recorded.
   If the results match across several parties, publish the level and WAIR at which typical parties clear each raid, and use the same runs to check the guides. Stop if they don't match. The game's code belongs to its publisher, so the site shows results and never ships the code.
8. **Ask the developer for a data export with each release.** A file with items, enemies and prices would remove most of the extraction work and shorten every update. Until then, a daily check of the web version's `version.json` can report a new release.

## 3. Protect and widen

9. **Stop losing player work.** Save the planner draft automatically and ask the browser to keep stored data. Open a stored party that contains unknown items with empty slots, where it now shows a blank page. Keep goals whose page has moved. Open a shared link that is pasted into a tab already showing the planner.
10. **Answer the basics.** Add short pages for selling and keeping old gear, cosmetic slots, experience per level, tax income, mine, smith and church upgrades, moving saves between Steam, web and Kongregate, hotkeys and achievements. Link the developer's FAQ where it already answers a question.
11. **Name the mode where it matters.** Say "New Adventures" beside numbers that differ in Legacy, and add one page that compares the modes. Full Legacy data waits for demand.

## 4. Foundation

12. **Make CI catch broken code.** Run the type check with committed type declarations, and test save import, search and the library against a small fictional catalog.
13. **Compare the planner with the game.** Read raider stats from the running game for a range of levels and upgrades, and compare them with the planner's formulas in every extraction. This includes the open check of WAIR costs, duplicate items, enchantments and mercenary assignments after a save is reloaded.
14. **Deploy with one command.** Upload the new files beside the old ones, then the new pages, then check every script and stylesheet address. Add long caching for hashed files only after that, because a cached 404 would otherwise stay in browsers.

## Not planned

- A rewrite of the app or a new design. Pages load quickly and the design works.
- A build optimizer, until predictions match recorded fights.
- New page addresses built from item names. They would break shared links for little gain.
- The old patch comparison page.

## Choosing work

Fix wrong answers, broken links and lost progress first. A failure that can be reproduced is reason enough. The community is small, so don't wait for reports. Every few weeks, read new questions on Steam and Discord and try them on the site in the player's own words. Keep searches, saves and builds out of analytics.
