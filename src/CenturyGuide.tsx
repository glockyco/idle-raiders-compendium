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
const stats = (
  <>
    five {building("Inn", "Inns")}, five {building("Well", "Wells")}, the{" "}
    {building("Obelisk")} and the {building("WarriorMonument")}
  </>
);
const smiths = (
  <>
    the {building("WeaponForge")} and {building("ArmorForge")} at level 10,{" "}
    {stats}
  </>
);
const setups: Record<Setup, ReactNode> = {
  tents: (
    <>The party had all tents, but no other buildings or Wisdom upgrades.</>
  ),
  town: (
    <>
      The party had all tents, {stats}. Without those, you need a higher level.
    </>
  ),
  smiths: (
    <>
      The party had all tents, {smiths}. Without those, you need a higher level
      or WAIR.
    </>
  ),
  wisdom: (
    <>
      The party had all tents, {smiths}. It also had all ranks of{" "}
      {wisdom("7", "Longer buff duration")},{" "}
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
                {wins[row][2]} of 20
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
const boss = (raidId: string, id: string, label?: string) => (
  <Link plain page={enemy(raidId, id)} label={label} />
);
const skillNames: [id: string, name: string][] = [
  ["FlashHealLevel1", "Flash Heal"],
  ["CalmingShot", "Calming Shot"],
];
function enchantTip({ roster, enchants }: RaidParty): Tip[] {
  if (!enchants) return [];
  const blessing = <>{enchantment("Blessing", "Blessing")} on Bulwark</>;
  const quick = skillNames
    .filter(([id]) =>
      roster.some(([, , skills]) => skills.includes("Skillbook" + id)),
    )
    .map(([, name]) => name)
    .join(" and ");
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
            Put {enchantment("Impact", "Impact")} on the damage skills,{" "}
            {enchantment("Quckness", "Quickness")} on {quick}, and {blessing}.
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
const tips: Record<string, Tip[]> = {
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
          This party is for the Metal Golem. Much of its gear drops from the
          first three golems. The party for {raid("RavagedAbode")} won 10 of 10
          test fights against those at level&nbsp;80 and WAIR&nbsp;3.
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
const early = [
  "SavingThrowUpgrade",
  "RainOfArrowsUpgrade",
  "AvoidEnemyContactUpgrade",
];
const later = [
  "AvoidAOEUpgrade",
  ...early,
  "ChallengingCryUpgrade",
  "TankAheadUpgrade",
];
function upgradesFor(setup: Setup, type: string) {
  if (setup === "tents") return [];
  if (setup !== "wisdom") return early;
  if (["pharao", "anubis", "metalElemental"].includes(type)) return later;
  return ["RemoveBuffsActive", ...later].filter(
    (id) => type !== "oneMouth" || id !== "AvoidEnemyContactUpgrade",
  );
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
  const upgrades = upgradesFor(setup, type);
  const source = (
    <a href={sources.centuryGuide.url}>Century's raid guide&nbsp;↗</a>
  );
  return (
    <section className="playerParty centuryGuide" aria-labelledby="century">
      <h2 id="century" tabIndex={-1}>
        {types.length > 1 ? "Parties for each boss" : "A party for this raid"}
      </h2>
      <p>
        {types.length === 1 ? (
          <>
            This party is from {source}. He wrote it for the original game, but
            the party still works in New Adventures.
          </>
        ) : (
          <>
            {id === "TombOfThePharao" ? "Most of these" : "These"} are from{" "}
            {source}. He wrote it for the original game, but the parties still
            work in New Adventures.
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
              onClick={() => choose(each)}
            >
              <Icon id={"enemy-" + each} />
              {enemy(id, each).name}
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
          <TestFights parties={choices} setup={setup} />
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
