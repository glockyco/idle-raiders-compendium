import { Cite } from "./Cite";
import { GameWindow } from "./GameWindow";
import { get, product } from "./index.ts";
import { fmt } from "./rules.ts";
import { Icon, Link, PageIcon, useSite } from "./ui";
import { useReferenceView } from "./useReferenceView";
import { costBetween, wisdom } from "./wisdom.ts";
import "./wisdomAdvice.css";

// Century's order, from the raid guide in sources.ts. Each tier lists the
// ranks to have before its raid.
type Tier = {
  tier: number;
  raid: string;
  boss: string;
  ranks: [upgrade: number, rank: number][];
  wair?: string;
  note?: string;
};
const tiers: Tier[] = [
  {
    tier: 2,
    raid: "BurningCave",
    boss: "lavarock",
    ranks: [[0, 1]],
    note: "Buy this after your first reset.",
  },
  {
    tier: 3,
    raid: "FrozenCoast",
    boss: "ox3",
    ranks: [
      [0, 4],
      [11, 1],
      [9, 2],
    ],
    note: "This takes about ten short runs with a reset after each.",
  },
  { tier: 4, raid: "RavagedAbode", boss: "yeti", ranks: [] },
  {
    tier: 5,
    raid: "MountainRefuge",
    boss: "metalElemental",
    ranks: [
      [3, 10],
      [0, 10],
      [2, 10],
      [7, 10],
      [5, 2],
    ],
    note: "Start with movement speed, so that your runs go faster.",
  },
  {
    tier: 6,
    raid: "CastleOfTheUndying",
    boss: "werewolfboss",
    ranks: [[1, 10]],
    wair: "2 to 3",
    note: "WAIRs cost a lot of gold, so start on More Gold.",
  },
  {
    tier: 7,
    raid: "TombOfThePharao",
    boss: "anubis",
    ranks: [[1, 20]],
    wair: "7 to 8",
    note: "Your next WAIRs need even more gold.",
  },
  {
    tier: 8,
    raid: "LairOfTheSeer",
    boss: "oneMouth",
    ranks: [],
    wair: "8",
  },
  {
    tier: 9,
    raid: "ArcaneManufactory",
    boss: "machineDemon",
    ranks: [[0, 20]],
    wair: "8",
    note: "More XP gets you back to a high level faster after a reset.",
  },
  {
    tier: 10,
    raid: "BanishedWarriors",
    boss: "banishedCow",
    ranks: [[14, 5]],
    wair: "10 to 12",
    note: "Guardian Shield protects everyone when a Warrior uses Shield Block.",
  },
  {
    tier: 11,
    raid: "CovensSeat",
    boss: "green_witch",
    ranks: [
      [17, 1],
      [18, 1],
      [19, 1],
    ],
    wair: "20",
    note: "One rank of each is enough until tier 14.",
  },
  {
    tier: 12,
    raid: "LastBotanicum",
    boss: "shroom2Raid",
    ranks: [
      [12, 3],
      [13, 2],
    ],
    wair: "30",
    note: "Both help you climb to higher farm levels.",
  },
  {
    tier: 13,
    raid: "BanditCastle1",
    boss: "raid_banditBoss",
    ranks: [],
    wair: "35 to 40",
  },
  {
    tier: 14,
    raid: "Penguin2",
    boss: "raid_krampus",
    ranks: [
      [17, 20],
      [18, 20],
      [19, 20],
    ],
    wair: "75",
    note: "You don't need these for the first tier 14 raid, only for this one.",
  },
  {
    tier: 15,
    raid: "TheManlyRaid",
    boss: "raid_viking_boss",
    ranks: [
      [17, 30],
      [18, 50],
    ],
    wair: "90",
    note: "No Mercy makes the biggest difference here.",
  },
  {
    tier: 16,
    raid: "WorldsEnd",
    boss: "raid_Izerous",
    ranks: [],
    wair: "100",
    note: "Put everything you have into More XP and the three damage upgrades.",
  },
];
const id = (n: number) => "PermanentUpgradeItem" + n;
const ranksBy = (tier: number) =>
  new Map(tiers.filter((t) => t.tier <= tier).flatMap((t) => t.ranks));
// Tier 16 has no fixed ranks. These take all the Wisdom you can get.
const endless = [0, 17, 18, 19];
// In the order you first buy them, so that the window fills up from the start.
const upgrades = [0, 11, 9, 3, 2, 7, 5, 1, 14, 17, 18, 19, 12, 13];

export function WisdomAdvice() {
  const { stock } = useSite();
  const [{ tier }, change] = useReferenceView("wisdomTier", { tier: 5 });
  const { raid, wair, note, ranks } = tiers.find((t) => t.tier === tier)!;
  const saved = stock?.discoveries;
  const target = ranksBy(tier),
    before = ranksBy(tier - 1);
  const have = (n: number) =>
    saved ? (saved[id(n)]?.rank ?? 0) : (before.get(n) ?? 0);
  const cost = [...target].reduce(
    (sum, [n, rank]) =>
      sum + (have(n) < rank ? costBetween(wisdom[id(n)], have(n), rank)! : 0),
    0,
  );
  // The note is about the tier's first upgrade.
  const [first] = ranks;
  const advice =
    note && (!first || have(first[0]) < first[1])
      ? note
      : cost > 0
        ? "Buy the highlighted ranks first."
        : "Nothing new to buy. Save your Wisdom for the next tier.";
  return (
    <>
      <h2 id="when-to-buy" tabIndex={-1}>
        What should I buy next?
      </h2>
      <p>
        Choose the raid you want to beat, and you see the ranks to have before
        it. They come from a guide to all 16 tiers of the original game. The
        costs are from this version. <Cite from={["raidGuide"]} />
      </p>
      <GameWindow title="Ancient Wisdom" className="wideWindow wisdomPlan">
        <div className="planTiers" role="group" aria-label="Raid tier">
          {tiers.map((t) => (
            <button
              key={t.tier}
              aria-pressed={t.tier === tier}
              aria-label={"Tier " + t.tier}
              onClick={() => change({ tier: t.tier })}
            >
              <Icon id={"enemy-" + t.boss} />
              {t.tier}
            </button>
          ))}
        </div>
        <div className="planGoal" aria-live="polite">
          <div>
            <small>Before tier {tier}</small>
            <Link plain page={get("Raids", raid)} />
            <p>{advice}</p>
          </div>
          <div>
            <small>Cost of {saved ? "missing" : "new"} ranks</small>
            <strong>{tier === 16 ? "All you have" : fmt(cost)}</strong>
          </div>
          <div>
            <small>
              Recommended{" "}
              <Link plain page={get("Mechanics", "WAIR")} label="WAIR" />
            </small>
            <strong>{wair ?? "None yet"}</strong>
          </div>
        </div>
        <ul className="planUpgrades">
          {upgrades.map((n) => {
            const rank = target.get(n),
              now = have(n),
              all = tier === 16 && endless.includes(n),
              buy = all || (!!rank && now < rank),
              state = buy ? "buy" : now ? "done" : "later";
            return (
              <li key={n} data-state={state}>
                <a href={product(id(n)).path}>
                  <PageIcon page={product(id(n))} />
                  <span>{wisdom[id(n)].name}</span>
                  <strong>
                    {all
                      ? "As many as you can"
                      : buy
                        ? now + " → " + rank
                        : now
                          ? "Rank " + now
                          : "Later"}
                  </strong>
                </a>
              </li>
            );
          })}
        </ul>
      </GameWindow>
    </>
  );
}
