import { useState } from "react";
import { enemy, get, product } from "./index.ts";
import { BossTips, type Tip } from "./BossGuide";
import { centuryParties } from "./centuryParties.ts";
import { openInPlanner, PartyWindow } from "./PlayerParty";
import { sources } from "./sources.ts";
import { Icon, Link, PageIcon } from "./ui";
import "./centuryGuide.css";

const book = (id: string) => <PageIcon page={product("Skillbook" + id)} />;
const skill = (id: string, label: string) => (
  <Link plain page={product("Skillbook" + id)} label={label} />
);
const upgrade = (id: string) => (
  <Link plain page={get("Raider Upgrades", id)} />
);

const tips: Record<string, Tip[]> = {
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
    {
      icon: book("ChallengingCry"),
      text: (
        <>
          He calls four mummies every 30 seconds. Your tank pulls them with{" "}
          {skill("ChallengingCry", "Challenging Cry")}, and{" "}
          {skill("HailOfArrows", "Hail of Arrows")} and{" "}
          {skill("AttackAOEPassive", "Cleave")} hit several at once.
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
      icon: <Icon id="ui-sword" />,
      text: (
        <>
          Don't bring mercenaries with low damage, because Anubis heals for each
          of them.{" "}
          <a href={enemy("TombOfThePharao", "anubis").path + "#how-to-beat"}>
            How to beat Anubis
          </a>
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
  if (!parties) return null;
  const roster = parties[boss];
  return (
    <section className="playerParty centuryGuide" aria-labelledby="century">
      <h2 id="century" tabIndex={-1}>
        Parties for{" "}
        {Object.keys(parties)
          .map((type) => enemy(raid, type).name)
          .join(" and ")}
      </h2>
      <p>
        These are from{" "}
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
          <PartyWindow roster={roster} />
          <button onClick={() => openInPlanner({ roster }, active)}>
            Open in the planner
          </button>
        </div>
        <div>
          <BossTips tips={tips[boss]} />
          <h3>Raider Upgrades</h3>
          <ul className="centuryUpgrades">
            {active.map((id) => (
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
