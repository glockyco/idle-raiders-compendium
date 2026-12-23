# Player review for Steam 2.1.2

The starting point was the public release at `697aa33`. We repeated the browser walkthroughs locally and on the public site after deploying `63fb346`. These were task walkthroughs with synthetic saves. No players were recruited or observed.

## Where players got stuck

| Question or task | Observation and follow-up |
| --- | --- |
| [Tier 10 help](https://steamcommunity.com/app/5267090/discussions/1/743820933935066267/) | "T10" only showed rewards. It now includes Banished Warriors. "T10 bosses" goes to the map. Selecting the second orc used to hide the pair's drops. Both linked pairs now show their encounter table from either boss. The stats alone cannot establish a safe party level. |
| [Light Arrows II](https://steamcommunity.com/app/5267090/discussions/0/743820933934949047/) | The item description promised a reduction. Equipping each rank at Expertise 25 and 100 gave mana costs of 85, 75 and 60 against a baseline of 75. Verified Light Draw separately. Recheck both families on the next patch. |
| [Bartering](https://steamcommunity.com/app/5267090/discussions/0/567053171230538089/) | The smith pages only described party bonuses. The price range includes Bartering but omits the visitor's adjustment. The game test holds the base price fixed and varies the visitor. |
| [Quest tracking](https://steamcommunity.com/app/5267090/discussions/1/652622279516165485/) | A search for a vanished tracker had no result. The quest list now gives the exact settings path and tracking limit. |
| [Buff duration](https://steamcommunity.com/sharedfiles/filedetails/?id=3852433441) | Searching for "longer buff duration" already led to the scroll, its effect and the Merchant unlock. Keep this path. |
| Collect a missing skillbook | "Protective Shield drop" returned a boss ability first. "Rejuvenation III" returned a mercenary book. The skill pages now rank first and keep the unconfirmed source visible. The test covers all six skillbooks with unconfirmed routes. |
| Switch saves without mixing up inventory | The library listed copies in random ID order. A retained draft and its original save could have the same level and WAIR. New copies sort newest first. Older copies without dates sort by name. Source labels distinguish the draft from a borrowed inventory. |

## Repeat the review

Use the [release checks](maintenance.md). The [browser journeys](../reader/journeys.mjs) exercise keyboard search, map selection, a drop link and Back, plus touch and map enlargement in phone-width WebKit. The [library sequence](../reader/saved-journey.mjs) compares copies, opens the earlier save, borrows a different inventory and reloads. The [runtime checks](../reader/engine/checks/interactions.js) verify book costs and visitor prices.

The initial 25 search phrases were selected from discussions, guide comments and related tasks. Their frequency is unknown. The [catalog check](../tests/search.test.ts) tests recognizable names, including book titles without their prefixes. It cannot tell us whether players know what to call an enemy or find the advice useful.
