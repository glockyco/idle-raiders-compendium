import { Fragment, type ReactNode, useState } from "react";
import { enemy, get, product } from "./index.ts";
import { BossTips, type Tip } from "./BossGuide";
import { centuryParties, type RaidParty } from "./centuryParties.ts";
import { openInPlanner, PartyWindow } from "./PlayerParty";
import { sources } from "./sources.ts";
import { numericColumn, Table } from "./Table";
import { partyWins, trialWins } from "./partyTests.ts";
import {
  type Setup,
  testSetups,
  type TestSetup,
  upgradesFor,
} from "./testSetups.ts";
import { partyUrl, sameFight, testedBoss } from "./testedParty.ts";
import { Icon, Link, PageIcon } from "./ui";
import { costBetween, wisdom as rules } from "./wisdom.ts";
import "./centuryGuide.css";

const book = (id: string) => <PageIcon page={product("Skillbook" + id)} />;
const skill = (id: string, label: string) => (
  <Link plain page={product("Skillbook" + id)} label={label} />
);
const upgrade = (id: string) => (
  <Link plain page={get("Raider Upgrades", id)} />
);

const building = (id: string, label?: string) => (
  <Link plain page={get("Buildings", id)} label={label} />
);
const wisdom = (n: string, label: string) => (
  <Link plain page={product("PermanentUpgradeItem" + n)} label={label} />
);
const list = new Intl.ListFormat("en-GB");
// Every rank a party had is the highest one, which a test checks.
function SetupText({ setup }: { setup: Setup }) {
  const { town, smiths, wisdom: ranks }: TestSetup = testSetups[setup];
  if (!town)
    return (
      <>
        The party had all tents, but no {building("Inn", "Inns")},{" "}
        {building("Well", "Wells")} or {building("Obelisk")}. Those make it
        easier.
      </>
    );
  const bought = Object.entries(ranks);
  const cost = bought.reduce(
    (sum, [id, rank]) =>
      sum + costBetween(rules["PermanentUpgradeItem" + id], 0, rank)!,
    0,
  );
  return (
    <>
      The party had all tents, the {building("WeaponForge")} and{" "}
      {building("ArmorForge")} at level {smiths}, five {building("Inn", "Inns")}
      , five {building("Well", "Wells")}, the {building("Obelisk")} and the{" "}
      {building("WarriorMonument")}.{" "}
      {bought.length > 0 && (
        <>
          It also had all ranks of{" "}
          {list
            .formatToParts(bought.map(([id]) => id))
            .map(({ type, value }, i) =>
              type === "element" ? (
                <Fragment key={i}>
                  {wisdom(value, rules["PermanentUpgradeItem" + value].name)}
                </Fragment>
              ) : (
                value
              ),
            )}
          , which cost {cost.toLocaleString("en-US")} Ancient Wisdom
          together.{" "}
        </>
      )}
      Without those, you need a higher level or WAIR.
    </>
  );
}
function Wins({ won, runs: of }: { won: number; runs: number }) {
  return (
    <td className="numericCell">
      <span className="winRate">
        {Math.round((100 * won) / of)}%{" "}
        <small>
          {won} of {of}
        </small>
      </span>
    </td>
  );
}
function TestFights({
  raid,
  boss,
  parties,
  setup,
}: {
  raid: string;
  boss: string;
  parties: RaidParty[];
  setup: Setup;
}) {
  const names = parties.map(({ name }) =>
    parties.length > 1 && name ? name : "Wins",
  );
  // Only parties with a table of their own were tested with mercenaries.
  const helped = parties.length === 1 ? parties[0].helped : undefined;
  return (
    <div className="testFights">
      <h3>Win rates</h3>
      <Table cols={["Raiders", ...names.map(numericColumn)]}>
        {parties[0].levels.map(([level, wair]) => (
          <Fragment key={level + " " + wair}>
            <tr>
              <th scope="row">
                Level&nbsp;{level}, WAIR&nbsp;{wair}
              </th>
              {parties.map((party, i) => (
                <Wins
                  key={i}
                  {...partyWins(raid, boss, party, { level, wair })}
                />
              ))}
            </tr>
            {helped?.level === level && helped.wair === wair && (
              <tr>
                <th scope="row">
                  Level&nbsp;{level}, WAIR&nbsp;{wair}
                  <small>
                    with{" "}
                    {list.format(
                      helped.mercenaries.map(
                        (id) => get("Mercenaries", id).name,
                      ),
                    )}{" "}
                    at Expertise&nbsp;{helped.expertise}
                  </small>
                </th>
                <Wins
                  {...partyWins(raid, boss, parties[0], {
                    level,
                    wair,
                    helped: true,
                  })}
                />
              </tr>
            )}
          </Fragment>
        ))}
      </Table>
      <p>
        These are test runs in the game, from the entrance to this boss.{" "}
        <SetupText setup={setup} />
      </p>
    </div>
  );
}

// The Sturdy Cloak's name ends with a space in the game.
const item = (id: string) => (
  <Link plain page={product(id)} label={product(id).name.trim()} />
);
const raid = (id: string) => <Link plain page={get("Raids", id)} />;
const source = (
  <a href={sources.centuryGuide.url}>Century's raid guide&nbsp;↗</a>
);
const boss = (raidId: string, id: string, label?: string) => (
  <Link plain page={enemy(raidId, id)} label={label} />
);
const merc = (id: string) => <Link plain page={get("Mercenaries", id)} />;
// Every enchantment a tested party used, with the skills it was on.
const enchantments = ["Impact", "Quckness", "Luck", "Grace", "Blessing"];
function Enchantments({ party: { roster, enchants } }: { party: RaidParty }) {
  if (!enchants) return null;
  const books = new Set(roster.flatMap(([, , skills]) => skills));
  const used = Object.keys(enchants).filter((id) => books.has(id));
  const rows = enchantments
    .map((kind) => {
      // Two levels of a skill share a name and need only one entry.
      const skills = new Map(
        used
          .filter((id) => enchants[id] === "Enchantment" + kind)
          .map((id) => [
            product(id)
              .name.replace("Skillbook: ", "")
              .replace(/ Level \d$/, ""),
            product(id),
          ]),
      );
      return { page: get("Recipes", "Enchantment" + kind), skills };
    })
    .filter(({ skills }) => skills.size);
  return (
    <div className="partyEnchants">
      <h3>Enchantments</h3>
      <Table cols={["Enchantment", "Skills"]}>
        {rows.map(({ page, skills }) => (
          <tr key={page.id}>
            <th scope="row">
              <Link
                page={page}
                label={page.name.replace("Enchantment: ", "")}
              />
            </th>
            <td>
              <div className="enchantedSkills">
                {[...skills].map(([name, book]) => (
                  <a
                    key={name}
                    className="gameSlot"
                    href={book.path}
                    title={name}
                    aria-label={name}
                  >
                    <PageIcon page={book} />
                  </a>
                ))}
              </div>
            </td>
          </tr>
        ))}
      </Table>
    </div>
  );
}
const tried = (id: Parameters<typeof trialWins>[0]) => {
  const { won, runs } = trialWins(id);
  return won + " of " + runs;
};
// The Mercenary Guild opens after Gardens of Eternity, so earlier raids have no such tip.
const orso: Tip = {
  icon: <Icon id="merc-Monk" />,
  text: (
    <>
      Bring {merc("Monk")} as a fourth healer. The{" "}
      <Link plain page={get("Traders", "Merchant")} /> sells his contract.
    </>
  ),
};
const swap = (drops: string, instead: string, who: string): Tip => ({
  icon: <PageIcon page={product(drops)} />,
  text: (
    <>
      Once you have {item(drops)}, give it to your {who} instead of{" "}
      {item(instead)}. It only drops from this boss.
    </>
  ),
});
const guardian = (hit: ReactNode): Tip => ({
  icon: <PageIcon page={product("PermanentUpgradeItem14")} />,
  text: (
    <>
      Buy {wisdom("14", "Guardian Shield")}. {hit}
    </>
  ),
});
const collar: Tip = {
  icon: <PageIcon page={product("AntiSporeCollar")} />,
  text: (
    <>
      Keep {item("AntiSporeCollar")} on one Priest. It protects your whole party
      from the spores, which hit everyone for 20,000 or more each second.
    </>
  ),
};
// Bosses that fight together.
const groups: Record<string, string> = {
  banishedOrc1: "Banished Orcs",
  Kakto1Raid: "Cacti",
  shroom1Raid: "Mushrooms",
  minor_devil: "Devils",
  ox3: "Oxen",
  brother1: "Brothers",
  blue_witch: "Witches",
  raid_penguinBaby: "Small penguins",
  raid_penguinM: "Big penguins and nest",
};
// What players can reuse from an earlier raid, or what a skill is for.
const reuse: Record<string, ReactNode> = {
  icy_caverns_r1: <>Use the same party as for {raid("ChamberOfTheSeal")}.</>,
  ForgottenSanctuary: (
    <>
      {skill("ChallengingCry", "Challenging Cry")},{" "}
      {skill("AttackAOEPassive", "Cleave")} and{" "}
      {skill("HailOfArrows", "Hail of Arrows")} are for the groups of enemies in
      this raid.
    </>
  ),
  TheManlyRaid2: <>Use the same party as for {raid("TheManlyRaid")}.</>,
};
const viking = (
  <>
    If your tank dies in the first 20 seconds, start the raid again. No test run
    was won after that. He dies when three or four hits land within a second, so
    it takes some luck.
  </>
);
const sanctuary: Tip = {
  icon: <PageIcon page={product("ForgottenSanctuaryWarriorSword")} />,
  text: (
    <>
      Clear the {raid("ForgottenSanctuary")} first. Four of these items only
      drop there.
    </>
  ),
};
const farmed: Tip = {
  icon: <PageIcon page={product("Tier7ArtifactPriestRobe")} />,
  text: (
    <>
      Most of this gear is artifacts, so only farm it if you want to stay at
      WAIR&nbsp;0.
    </>
  ),
};
// Raids with a WAIR 0 party of his.
const kotaro: Record<string, { boss: string; url: string }> = {
  TombOfThePharao: { boss: "Anubis", url: sources.kotaroParty.url },
  ArcaneManufactory: { boss: "the Saw Monster", url: sources.kotaroSaw.url },
};
const tips: Record<string, Tip[]> = {
  raid_penguinBaby: [
    {
      icon: <PageIcon page={product("Tier13ArtifactWarriorItem4")} />,
      text: (
        <>
          If you only have one {item("Tier13ArtifactWarriorItem4")}, use{" "}
          {item("Tier13ItemSetWarriorBlade")} and{" "}
          {item("Tier13ItemSetWarriorHelmet")} instead of the other two. At
          level&nbsp;230, that won {tried("oneSamuelsAxe")} test runs.
        </>
      ),
    },
  ],
  raid_penguinM: [
    {
      icon: <Icon id="enemy-raid_penguinBaby" />,
      text: (
        <>
          Kill the six small penguins with the other party first. After that,
          every enemy can drop the <a href="/loot/14/">tier 14 items</a> you
          need here.
        </>
      ),
    },
    {
      icon: <PageIcon page={product("Tier9WarriorSetItem1")} />,
      text: (
        <>
          Keep {item("Tier9WarriorSetItem1")} on your tank. With another{" "}
          {item("Tier13ArtifactWarriorItem4")} instead, the party won{" "}
          {tried("noShieldCore")} test runs at level&nbsp;280.
        </>
      ),
    },
  ],
  raid_viking_boss: [
    { icon: <Icon id="enemy-raid_viking_boss" />, text: viking },
    {
      icon: book("StunCry"),
      text: (
        <>
          After your first win, {boss("TheManlyRaid", "raid_viking_boss")} can
          drop {skill("StunCry", "Stun Cry")}. Put it in place of one Cleave on
          both damage Warriors. At level&nbsp;350, the party then won{" "}
          {tried("stunCry")} test runs instead of{" "}
          {
            partyWins(
              "TheManlyRaid",
              "raid_viking_boss",
              {},
              { level: 350, wair: 175 },
            ).won
          }
          .
        </>
      ),
    },
  ],
  raid_woodLog: [{ icon: <Icon id="enemy-raid_viking_spear" />, text: viking }],
  banishedOrc1: [
    {
      icon: <PageIcon page={product("Tier9ArtifactWarriorItem5")} />,
      text: (
        <>
          Make your third Warrior a second tank. Give him four copies of{" "}
          {item("Tier9ArtifactWarriorItem5")}, and{" "}
          {skill("ChallengingCry", "Challenging Cry")} instead of Disarm. At
          level&nbsp;55, that won {tried("secondTank")} test runs instead of{" "}
          {
            partyWins(
              "BanishedWarriors",
              "banishedOrc1",
              {},
              { level: 55, wair: 11 },
            ).won
          }
          .
        </>
      ),
    },
  ],
  dragonling: [
    {
      icon: book("QuickShot"),
      text: (
        <>
          Don't skip the second {skill("QuickShot", "Quick Shot")} on your
          Archers. At level&nbsp;55, the party won{" "}
          {
            partyWins(
              "GardensOfEternity",
              "dragonling",
              {},
              { level: 55, wair: 0 },
            ).won
          }{" "}
          of 40 test runs with two each and {trialWins("oneQuickShot").won} with
          one. A third one doesn't help.
        </>
      ),
    },
  ],
  Kakto1Raid: [collar],
  shroom1Raid: [collar],
  botanist: [collar],
  banishedCow: [
    guardian(
      <>
        His area attack hits everyone for about 10,000. At level&nbsp;100, this
        party won {tried("noGuardianShield")} test runs without it, instead of{" "}
        {
          partyWins(
            "BanishedWarriors",
            "banishedCow",
            {},
            { level: 100, wair: 18 },
          ).won
        }
        .
      </>,
    ),
  ],
  blue_witch: [guardian("Their explosions hit everyone for about 47,000.")],
  minor_devil: [
    {
      icon: book("SavingThrow"),
      text: (
        <>
          The Minor Devils keep attacking your Priests, Archers and Mages. Your
          tank pulls them back with {skill("SavingThrow", "Saving Throw")}. You
          get the book from the {upgrade("SavingThrowUpgrade")} upgrade.
        </>
      ),
    },
    {
      icon: <Icon id="merc-Bandit" />,
      text: (
        <>
          Hire {merc("Bandit")} or {merc("BlackKnight")}.
        </>
      ),
    },
  ],
  lavarock: [
    {
      icon: <PageIcon page={product("BurningCaveWarriorShield")} />,
      text: (
        <>
          For {boss("BurningCave", "lavrador")} and{" "}
          {boss("BurningCave", "fireal")}, use the skillbooks shown here and put
          on the new gear as it drops. At level&nbsp;55, that party won{" "}
          {tried("lavrador")} test runs against Lavrador and {tried("fireal")}{" "}
          against Fireal.
        </>
      ),
    },
  ],
  magadom: [swap("BurningCaveMageCloak2", "BurningCaveMageCloak1", "Mages")],
  blue_witch_copy1: [
    {
      icon: book("FlashHealLevel1"),
      text: (
        <>
          Give your Priests the skillbooks from the party for{" "}
          {raid("FrozenCoast")}. At level&nbsp;65, that won{" "}
          {tried("coastPriests")} test runs instead of{" "}
          {
            partyWins(
              "icy_caverns_r1",
              "blue_witch_copy1",
              {},
              { level: 65, wair: 0 },
            ).won
          }
          .
        </>
      ),
    },
  ],
  vampireboss: [
    swap("Tier6UncommonPriestCloak", "Tier5UncommonPriestPotion", "Priests"),
    orso,
  ],
  ox3: [
    {
      icon: <PageIcon page={product("FrozenCoastWarriorFrozenShield")} />,
      text: (
        <>
          Beat the Lizards with the party for {raid("ChamberOfTheSeal")} first.{" "}
          {boss("FrozenCoast", "lizard2")} drops{" "}
          {item("FrozenCoastWarriorFrozenShield")} and{" "}
          {item("RavagedAbodeArcherHelmet")}.
        </>
      ),
    },
    orso,
  ],
  centaurboss: [
    {
      icon: <PageIcon page={product("FrozenCoastMageCap")} />,
      text: (
        <>
          Beat the {boss("RavagedAbode", "yeti")} with the party for{" "}
          {raid("FrozenCoast")} first. It drops {item("FrozenCoastMageCap")}.
        </>
      ),
    },
    orso,
  ],
  metalElemental: [
    {
      icon: <PageIcon page={product("MountainRefugeWarriorShield")} />,
      text: (
        <>
          This party is for {boss("MountainRefuge", "metalElemental")}.{" "}
          {boss("MountainRefuge", "lavaElemental")} drops{" "}
          {item("MountainRefugeWarriorShield")} and{" "}
          {item("Tier5UncommonPriestPotion")}. Until then, wear{" "}
          {item("FrozenCoastWarriorFrozenShield")} and{" "}
          {item("BurningCavePriestStaff")} in their place. That won{" "}
          {tried("firstGolems")} test runs against the first three bosses at
          level&nbsp;70.
        </>
      ),
    },
    orso,
  ],
  sarkophagus: [
    {
      icon: book("CalmingShot"),
      text: (
        <>
          When he's enraged, he attacks twice as fast and kills your tank. Your
          Archers end that with {skill("CalmingShot", "Calming Shot")}. Activate{" "}
          {upgrade("RemoveBuffsActive")}, so they save the shot for it.
        </>
      ),
    },
    {
      icon: <PageIcon page={get("Buildings", "ArmorForge")} />,
      text: (
        <>
          If you still lose, upgrade your{" "}
          <Link plain page={get("Buildings", "ArmorForge")} /> and{" "}
          <Link plain page={get("Buildings", "WeaponForge")} />.
        </>
      ),
    },
  ],
  pharao: [
    {
      icon: <Icon id="ai-AvoidAOEUpgrade" />,
      text: (
        <>
          Activate {upgrade("AvoidAOEUpgrade")} before the fight. His beam deals
          up to 5,600 damage, and this party usually loses if the raiders don't
          walk out of it.
        </>
      ),
    },
  ],
  anubis: [
    sanctuary,
    {
      icon: <Icon id="merc-Necromancer" />,
      text: (
        <>
          Don't bring mercenaries with low damage, because Anubis heals for each
          of them.
        </>
      ),
    },
  ],
  "anubis WAIR 0": [
    farmed,
    sanctuary,
    {
      icon: <Icon id="merc-HolyWarrior" />,
      text: (
        <>
          Bring {merc("HolyWarrior")} and {merc("BlackKnight")} once they are
          around Expertise&nbsp;100. They don't need books. You need{" "}
          {wisdom("8", "Additional Mercenary Slot")} for the second one.
        </>
      ),
    },
  ],
  "sawMonster WAIR 0": [
    farmed,
    {
      icon: <Icon id="merc-HolyWarrior" />,
      text: (
        <>
          Bring {merc("HolyWarrior")} and {merc("ExperiencedBandit")}. They save
          you more than 100 levels, even without books.
        </>
      ),
    },
  ],
};
const bossName = (raidId: string, type: string) =>
  groups[type] ?? enemy(raidId, type).name;

/** On an enemy's own page: which tested party beats it. */
export function BossParty({ raid: id, type }: { raid: string; type: string }) {
  const tested = testedBoss(id, type);
  if (!tested) return null;
  const party = centuryParties[id].bosses[tested][0];
  const [level, wair] = party.levels.at(-1)!;
  // The name of a whole fight, such as Oxen, already includes this enemy.
  const covered =
    type === tested || (tested in groups && sameFight(id, type, tested));
  return (
    <section aria-labelledby="boss-party">
      <h2 id="boss-party" tabIndex={-1}>
        Tested party
      </h2>
      <Table cols={["Against", "Raiders", numericColumn("Wins")]}>
        <tr>
          <td>
            <a href={partyUrl(id, type)}>
              {!covered && enemy(id, type).name + " and "}
              {bossName(id, tested)}&nbsp;→
            </a>
          </td>
          <td>
            Level&nbsp;{level}, WAIR&nbsp;{wair}
          </td>
          <Wins {...partyWins(id, tested, party, { level, wair })} />
        </tr>
      </Table>
    </section>
  );
}

// Raids that no party has won in the fight test.
const unbeaten: Record<string, ReactNode> = {
  WorldsEnd: (
    <section aria-labelledby="century">
      <h2 id="century" tabIndex={-1}>
        Tested parties
      </h2>
      <p>All test runs were lost, up to level&nbsp;1,500 and WAIR&nbsp;575.</p>
    </section>
  ),
};

export function CenturyGuide({
  raid: id,
  focus,
}: {
  raid: string;
  focus: string;
}) {
  const found = centuryParties[id];
  // Show the party for the enemy selected on the map, until the reader picks
  // another one here.
  const [picked, pick] = useState({ focus: "", type: "", choice: 0 });
  if (!found) return unbeaten[id] ?? null;
  const { setup, bosses } = found;
  const types = Object.keys(bosses);
  const { type, choice } =
    picked.focus === focus
      ? picked
      : { type: testedBoss(id, focus) ?? types[0], choice: 0 };
  const choices = bosses[type];
  const party = choices[choice];
  // A WAIR 0 party was tested at other levels, so it gets its own table.
  const strength = ({ levels }: RaidParty) => levels.join(" ");
  const rivals = choices.filter((c) => strength(c) === strength(party));
  const upgrades = upgradesFor(
    party.setup ?? setup,
    party.roster,
    party.without,
  );
  return (
    <section className="playerParty centuryGuide" aria-labelledby="century">
      <h2 id="century" tabIndex={-1}>
        {types.length > 1 ? "Parties for each boss" : "A party for this raid"}
      </h2>
      <p>
        {reuse[id]} Based on {source}.
        {kotaro[id] && (
          <>
            {" "}
            The WAIR&nbsp;0 party for {kotaro[id].boss} is based on{" "}
            <a href={kotaro[id].url}>Kotaro's post on Discord&nbsp;↗</a>.
          </>
        )}
      </p>
      {types.length > 1 && (
        <div className="toggle" role="group" aria-label="Boss">
          {types.map((each) => (
            <button
              key={each}
              className={each === type ? "on" : ""}
              aria-pressed={each === type}
              onClick={() => pick({ focus, type: each, choice: 0 })}
            >
              <Icon id={"enemy-" + each} />
              {bossName(id, each)}
            </button>
          ))}
        </div>
      )}
      {choices.length > 1 && (
        <div className="toggle" role="group" aria-label="Gear">
          {choices.map(({ name }, i) => (
            <button
              key={name}
              className={i === choice ? "on" : ""}
              aria-pressed={i === choice}
              onClick={() => pick({ focus, type, choice: i })}
            >
              {name}
            </button>
          ))}
        </div>
      )}
      <div className="centuryFight">
        <div>
          <PartyWindow roster={party.roster} />
          <button onClick={() => openInPlanner(party, upgrades)}>
            Open in the planner
          </button>
          {upgrades.length > 0 && (
            <>
              <h3>Raider Upgrades</h3>
              <ul className="centuryUpgrades">
                {upgrades.map((each) => (
                  <li key={each}>
                    <Icon id={"ai-" + each} />
                    {upgrade(each)}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
        <div>
          <BossTips tips={tips[type + " " + party.name] ?? tips[type] ?? []} />
          <Enchantments party={party} />
          <TestFights
            raid={id}
            boss={type}
            parties={rivals}
            setup={party.setup ?? setup}
          />
        </div>
      </div>
    </section>
  );
}
