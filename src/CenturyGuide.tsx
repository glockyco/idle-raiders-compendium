import { type ReactNode, useState } from "react";
import { enemy, get, product } from "./index.ts";
import { BossTips, type Tip } from "./BossGuide";
import {
  centuryParties,
  type RaidParty,
  type Setup,
} from "./centuryParties.ts";
import { openInPlanner, PartyWindow } from "./PlayerParty";
import { sources } from "./sources.ts";
import { numericColumn, Table } from "./Table";
import { Icon, Link, PageIcon } from "./ui";
import { grants } from "./upgradeBooks.ts";
import "./centuryGuide.css";

const book = (id: string) => <PageIcon page={product("Skillbook" + id)} />;
const skill = (id: string, label: string) => (
  <Link plain page={product("Skillbook" + id)} label={label} />
);
const upgrade = (id: string) => (
  <Link plain page={get("Raider Upgrades", id)} />
);

const enchantment = (id: string, label: string) => (
  <Link plain page={get("Recipes", "Enchantment" + id)} label={label} />
);
const building = (id: string, label?: string) => (
  <Link plain page={get("Buildings", id)} label={label} />
);
const wisdom = (n: string, label: string) => (
  <Link plain page={product("PermanentUpgradeItem" + n)} label={label} />
);
const smiths = (level: number) => (
  <>
    the {building("WeaponForge")} and {building("ArmorForge")} at level {level},
    five {building("Inn", "Inns")}, five {building("Well", "Wells")}, the{" "}
    {building("Obelisk")} and the {building("WarriorMonument")}
  </>
);
const setups: Record<Setup, ReactNode> = {
  tents: (
    <>
      The party had all tents, but no {building("Inn", "Inns")},{" "}
      {building("Well", "Wells")} or {building("Obelisk")}. Those make it
      easier.
    </>
  ),
  smiths: (
    <>
      The party had all tents, {smiths(5)}. Without those, you need a higher
      level or WAIR.
    </>
  ),
  refuge: (
    <>
      The party had all tents, {smiths(10)}. It also had all ranks of{" "}
      {wisdom("7", "Longer buff duration")} and{" "}
      {wisdom("3", "Increased movement speed")}. Without those, you need a
      higher level or WAIR.
    </>
  ),
  wisdom: (
    <>
      The party had all tents, {smiths(10)}. It also had all ranks of{" "}
      {wisdom("7", "Longer buff duration")},{" "}
      {wisdom("5", "Increased energy points")} and{" "}
      {wisdom("3", "Increased movement speed")}. Without those, you need a
      higher level or WAIR.
    </>
  ),
  shield: (
    <>
      The party had all tents, {smiths(10)}. It also had all ranks of{" "}
      {wisdom("14", "Guardian Shield")}, {wisdom("7", "Longer buff duration")},{" "}
      {wisdom("5", "Increased energy points")} and{" "}
      {wisdom("3", "Increased movement speed")}. Without those, you need a
      higher level or WAIR.
    </>
  ),
};
function TestFights({
  parties,
  setup,
}: {
  parties: RaidParty[];
  setup: Setup;
}) {
  const names = parties.map(({ name }) => name ?? "Wins");
  return (
    <div className="testFights">
      <h3>
        {parties.length > 1 ? "Which one wins more?" : "When does it win?"}
      </h3>
      <Table cols={["Raiders", ...names.map(numericColumn)]}>
        {parties[0].wins.map(([level, wair], row) => (
          <tr key={level}>
            <th scope="row">
              Level&nbsp;{level}, WAIR&nbsp;{wair}
            </th>
            {parties.map(({ wins }, i) => (
              <td className="numericCell" key={i}>
                {wins[row][2]} of {wins[row][3] ?? 20}
              </td>
            ))}
          </tr>
        ))}
      </Table>
      <p>
        These are test runs in the game, from the entrance to this boss.{" "}
        {setups[setup]}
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
const skillNames: [id: string, name: string][] = [
  ["FlashHeal", "Flash Heal"],
  ["CalmingShot", "Calming Shot"],
  ["ShieldBlock", "Shield Block"],
  ["SavingThrow", "Saving Throw"],
];
const list = new Intl.ListFormat("en-GB");
function enchantTip({ roster, enchants }: RaidParty): Tip[] {
  if (!enchants) return [];
  const blessing = <>{enchantment("Blessing", "Blessing")} on Bulwark</>;
  const books = new Set(roster.flatMap(([, , skills]) => skills));
  const fast = Object.keys(enchants)
    .filter((id) => enchants[id] === "EnchantmentQuckness" && books.has(id))
    .map((id) => id.replace("Skillbook", "").replace(/Level\d$/, ""));
  const quick = list.format(
    skillNames.filter(([id]) => fast.includes(id)).map(([, name]) => name),
  );
  return [
    {
      icon: (
        <PageIcon
          page={get(
            "Recipes",
            Object.keys(enchants).length > 1
              ? "EnchantmentImpact"
              : "EnchantmentBlessing",
          )}
        />
      ),
      text:
        Object.keys(enchants).length > 1 ? (
          <>
            Put {enchantment("Impact", "Impact")} on the damage skills
            {enchants.SkillbookBulwark ? ", " : " and "}
            {enchantment("Quckness", "Quickness")} on {quick}
            {enchants.SkillbookBulwark && <>, and {blessing}</>}.
          </>
        ) : (
          <>Put {blessing}.</>
        ),
    },
  ];
}
const swap = (drops: string, instead: string, who: string): Tip => ({
  icon: <PageIcon page={product(drops)} />,
  text: (
    <>
      Once you have {item(drops)}, give it to your {who} instead of{" "}
      {item(instead)}. It only drops from this boss.
    </>
  ),
});
const guardian = (hit: string): Tip => ({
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
};
// Raids where the party isn't the one his guide has for them.
const borrowed: Record<string, ReactNode> = {
  Crypt: (
    <>
      This is the party for {raid("WoodsRaid")} from {source}, without its rare
      helmet. It wins here too.
    </>
  ),
  WoodsRaid: (
    <>This party is based on the one in {source}. It only wears common gear.</>
  ),
  GardensOfEternity: (
    <>
      This party is based on the one in {source}, but it doesn't need his rare
      items.
    </>
  ),
  DawnFortress: (
    <>
      This is the party for {raid("GardensOfEternity")}, but each Archer only
      needs one {skill("QuickShot", "Quick Shot")} here.
    </>
  ),
  BurningCave: (
    <>
      The first party is based on the one for {raid("GardensOfEternity")} in{" "}
      {source}. The second one is based on his party for{" "}
      {raid("ChamberOfTheSeal")}, with gear you can get before Lavarock.
    </>
  ),
  ForgottenSanctuary: (
    <>
      This party is based on the one for the{" "}
      {boss("CastleOfTheUndying", "werewolfboss")} in {source}. It has{" "}
      {skill("ChallengingCry", "Challenging Cry")},{" "}
      {skill("AttackAOEPassive", "Cleave")} and{" "}
      {skill("HailOfArrows", "Hail of Arrows")} for the groups of enemies here.
    </>
  ),
  BanditCastle3: (
    <>
      This party is based on the one for {raid("BanditCastle2")} in {source}.
      Here the tank wears gear with more HP and has two Bulwarks.
    </>
  ),
  TheManlyRaid2: (
    <>
      This is the party for {raid("TheManlyRaid")}, based on the one in {source}
      . It wins here too.
    </>
  ),
  HalloweenSpecial: (
    <>
      This party is based on the one for {raid("GreenHouseOfTheBotanist")} in{" "}
      {source}. It wins here too.
    </>
  ),
};
const viking = (
  <>
    If your tank dies in the first 20 seconds, start the raid again. No test run
    was won after that. He dies when three or four hits land within a second, so
    it takes some luck.
  </>
);
const tips: Record<string, Tip[]> = {
  raid_viking_boss: [
    { icon: <Icon id="enemy-raid_viking_boss" />, text: viking },
    {
      icon: book("StunCry"),
      text: (
        <>
          After your first win, {boss("TheManlyRaid", "raid_viking_boss")} can
          drop {skill("StunCry", "Stun Cry")}. Put it in place of one Cleave on
          both damage Warriors. At level&nbsp;350, the party then won 18 of 20
          test runs instead of 4.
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
          A stronger second tank helps a lot. With four copies of{" "}
          {item("Tier9ArtifactWarriorItem5")} and{" "}
          {skill("ChallengingCry", "Challenging Cry")} instead of Disarm on the
          third Warrior, the party won 38 of 40 test runs at level&nbsp;52
          instead of 26.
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
          Archers. At level&nbsp;55, the party won 33 of 40 test runs with two
          each and 2 of 40 with one. A third one doesn't help.
        </>
      ),
    },
  ],
  Kakto1Raid: [collar],
  shroom1Raid: [collar],
  botanist: [collar],
  banishedCow: [
    guardian(
      "His area attack hits everyone for about 10,000. Without it, this party lost half of its test runs.",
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
  ],
  lavarock: [
    {
      icon: <PageIcon page={product("BurningCaveWarriorShield")} />,
      text: (
        <>
          For {boss("BurningCave", "lavrador")} and{" "}
          {boss("BurningCave", "fireal")}, use the skillbooks shown here and put
          on the new gear as it drops. In 10 test runs each at level&nbsp;55,
          that party won 10 against Lavrador and 8 against Fireal.
        </>
      ),
    },
  ],
  magadom: [swap("BurningCaveMageCloak2", "BurningCaveMageCloak1", "Mages")],
  vampireboss: [
    swap("Tier6UncommonPriestCloak", "Tier5UncommonPriestPotion", "Priests"),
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
  ],
  metalElemental: [
    {
      icon: <PageIcon page={product("MountainRefugeWarriorShield")} />,
      text: (
        <>
          This party is for {boss("MountainRefuge", "metalElemental")}.{" "}
          {boss("MountainRefuge", "lavaElemental")} drops{" "}
          {item("MountainRefugeWarriorShield")} and{" "}
          {item("Tier5UncommonPriestPotion")}. Wear the gear from the party for{" "}
          {raid("RavagedAbode")} in their place until then. That won 10 of 10
          test runs against the first three bosses at level&nbsp;75.
        </>
      ),
    },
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
    {
      icon: <PageIcon page={product("ForgottenSanctuaryWarriorSword")} />,
      text: (
        <>
          Clear the <Link plain page={get("Raids", "ForgottenSanctuary")} />{" "}
          first. Four of these items only drop there.
        </>
      ),
    },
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
};
const useful = [
  "RemoveBuffsActive",
  "AvoidAOEUpgrade",
  "AvoidEnemyContactUpgrade",
  "ChallengingCryUpgrade",
  "TankAheadUpgrade",
];
// What a party did differently from the others in its test runs.
const without: Record<string, string[]> = {
  pharao: ["RemoveBuffsActive"],
  anubis: ["RemoveBuffsActive"],
  metalElemental: ["RemoveBuffsActive"],
  oneMouth: ["AvoidEnemyContactUpgrade"],
  blue_witch: ["RemoveBuffsActive", "AvoidAOEUpgrade", "TankAheadUpgrade"],
};
function upgradesFor(setup: Setup, type: string, { roster }: RaidParty) {
  // Skillbooks that players only get from a Raider Upgrade.
  const needed = roster.flatMap(([, , skills]) =>
    skills.map((id) => grants[id]).filter(Boolean),
  );
  const all = setup === "tents" || setup === "smiths" ? [] : useful;
  return [
    ...new Set([
      ...needed,
      ...all.filter((id) => !without[type]?.includes(id)),
    ]),
  ];
}

export function CenturyGuide({ raid: id }: { raid: string }) {
  const found = centuryParties[id];
  const [type, choose] = useState(() => Object.keys(found?.bosses ?? {})[0]);
  const [choice, pick] = useState(0);
  if (!found) return null;
  const { setup, bosses } = found;
  const types = Object.keys(bosses);
  const choices = bosses[type];
  const party = choices[Math.min(choice, choices.length - 1)];
  const upgrades = upgradesFor(party.setup ?? setup, type, party);
  return (
    <section className="playerParty centuryGuide" aria-labelledby="century">
      <h2 id="century" tabIndex={-1}>
        {types.length > 1 ? "Parties for each boss" : "A party for this raid"}
      </h2>
      <p>
        {borrowed[id] ??
          (types.length === 1 ? (
            <>
              This party is based on {source}. He wrote it for the original
              game, but the party still works in New Adventures.
            </>
          ) : (
            <>
              {id === "TombOfThePharao" ? "Most of these" : "These"} are based
              on {source}. He wrote it for the original game, but the parties
              still work in New Adventures.
            </>
          ))}
      </p>
      {types.length > 1 && (
        <div className="toggle" role="group" aria-label="Boss">
          {types.map((each) => (
            <button
              key={each}
              className={each === type ? "on" : ""}
              aria-pressed={each === type}
              onClick={() => choose(each)}
            >
              <Icon id={"enemy-" + each} />
              {groups[each] ?? enemy(id, each).name}
            </button>
          ))}
        </div>
      )}
      <div className="centuryFight">
        <div>
          {choices.length > 1 && (
            <div className="toggle" role="group" aria-label="Gear">
              {choices.map(({ name }, i) => (
                <button
                  key={name}
                  className={i === choice ? "on" : ""}
                  aria-pressed={i === choice}
                  onClick={() => pick(i)}
                >
                  {name}
                </button>
              ))}
            </div>
          )}
          <PartyWindow roster={party.roster} />
          <button onClick={() => openInPlanner(party, upgrades)}>
            Open in the planner
          </button>
        </div>
        <div>
          <BossTips tips={[...(tips[type] ?? []), ...enchantTip(party)]} />
          <TestFights parties={choices} setup={party.setup ?? setup} />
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
      </div>
    </section>
  );
}
