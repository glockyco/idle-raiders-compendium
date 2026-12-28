import { useState } from "react";
import { enemy, get, product } from "./index.ts";
import { BossTips, type Tip } from "./BossGuide";
import { centuryParties } from "./centuryParties.ts";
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
// Wins in 20 fights each, played in the game from the raid's entrance. Both
// parties had the same enchantments, town and Wisdom upgrades.
const testFights = [
  { level: 60, wair: 7, wins: [19, 4] },
  { level: 65, wair: 7, wins: [20, 11] },
  { level: 70, wair: 8, wins: [20, 20] },
];
function TestFights({ names }: { names: string[] }) {
  return (
    <div className="testFights">
      <h3>Which one wins more?</h3>
      <Table cols={["Raiders", ...names.map(numericColumn)]}>
        {testFights.map(({ level, wair, wins }) => (
          <tr key={level}>
            <th scope="row">
              Level&nbsp;{level}, WAIR&nbsp;{wair}
            </th>
            {wins.map((n, i) => (
              <td className="numericCell" key={i}>
                {n} of 20
              </td>
            ))}
          </tr>
        ))}
      </Table>
      <p>
        These are test fights in the game. Both parties had the{" "}
        {building("WeaponForge")} and {building("ArmorForge")} at level 10, five{" "}
        {building("Inn", "Inns")}, five {building("Well", "Wells")}, the{" "}
        {building("Obelisk")} and the {building("WarriorMonument")}. They also
        had all ranks of {wisdom("7", "Longer buff duration")},{" "}
        {wisdom("5", "Increased energy points")} and{" "}
        {wisdom("3", "Increased movement speed")}. Without those, you need a
        higher level or WAIR.
      </p>
    </div>
  );
}

const tips: Record<string, Tip[]> = {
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
      icon: <PageIcon page={get("Recipes", "EnchantmentImpact")} />,
      text: (
        <>
          Put {enchantment("Impact", "Impact")} on the damage skills,{" "}
          {enchantment("Quckness", "Quickness")} on Flash Heal and Calming Shot,
          and {enchantment("Blessing", "Blessing")} on Bulwark.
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
const active = [
  "AvoidAOEUpgrade",
  "SavingThrowUpgrade",
  "RainOfArrowsUpgrade",
  "ChallengingCryUpgrade",
  "TankAheadUpgrade",
  "AvoidEnemyContactUpgrade",
];

export function CenturyGuide({ raid }: { raid: string }) {
  const parties = centuryParties[raid];
  const [boss, choose] = useState(() => Object.keys(parties ?? {})[0]);
  const [choice, pick] = useState(0);
  if (!parties) return null;
  const choices = parties[boss];
  const party = choices[Math.min(choice, choices.length - 1)];
  const upgrades = [
    ...(boss === "sarkophagus" ? ["RemoveBuffsActive"] : []),
    ...active,
  ];
  return (
    <section className="playerParty centuryGuide" aria-labelledby="century">
      <h2 id="century" tabIndex={-1}>
        Parties for each boss
      </h2>
      <p>
        Most of these are from{" "}
        <a href={sources.centuryGuide.url}>Century's raid guide&nbsp;↗</a>. He
        wrote it for the original game, but the parties still work in New
        Adventures.
      </p>
      <div className="toggle" role="group" aria-label="Boss">
        {Object.keys(parties).map((type) => (
          <button
            key={type}
            className={type === boss ? "on" : ""}
            aria-pressed={type === boss}
            onClick={() => choose(type)}
          >
            <Icon id={"enemy-" + type} />
            {enemy(raid, type).name}
          </button>
        ))}
      </div>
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
          <BossTips tips={tips[boss]} />
          {choices.length > 1 && (
            <TestFights names={choices.map(({ name }) => name!)} />
          )}
          <h3>Raider Upgrades</h3>
          <ul className="centuryUpgrades">
            {upgrades.map((id) => (
              <li key={id}>
                <Icon id={"ai-" + id} />
                {upgrade(id)}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
