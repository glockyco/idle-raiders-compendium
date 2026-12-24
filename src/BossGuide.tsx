import type { ReactNode } from "react";
import { get, product } from "./index.ts";
import { Icon, Link, PageIcon } from "./ui";
import { Cite } from "./Cite";
import { Screenshot } from "./Screenshot";
import type { SourceId } from "./sources.ts";
import "./bossGuide.css";

type Tip = { icon: ReactNode; title: string; text: ReactNode };
type Advice = { text: ReactNode; from: SourceId[] };
type Guide = {
  title: string;
  lead: ReactNode;
  picture: [name: string, alt: string, caption: string];
  tips: Tip[];
  players: Advice[];
};

const Skill = ({ id, label }: { id: string; label: string }) => (
  <Link plain page={product("Skillbook" + id)} label={label} />
);
const Upgrade = ({ id }: { id: string }) => (
  <Link plain page={get("Raider Upgrades", id)} />
);
const book = (id: string) => <PageIcon page={product("Skillbook" + id)} />;
const reduction = (
  <Link plain page={get("Mechanics", "Stats")} label="damage reduction" />
);

const taunt = <Skill id="TauntActive" label="Taunt" />;
const bulwark = <Skill id="Bulwark" label="Bulwark" />;
const wearBulwark: Tip = {
  icon: book("Bulwark"),
  title: "Protect your tank with Bulwark",
  text: (
    <>
      {bulwark} lowers the damage your tank takes by 75% for 10 seconds.{" "}
      <Link
        plain
        page={get("Recipes", "EnchantmentBlessing")}
        label="Blessing"
      />{" "}
      makes that 15 seconds.
    </>
  ),
};
// What players recommend comes from guides, Steam and Discord. It isn't
// checked in the game, so the page shows it under its own heading.
const oneTank: Advice = {
  text: (
    <>
      Use one tank and let the other two Warriors deal damage or buff the party.
      Give the tank two or three Bulwarks and some combat speed, so that one of
      them is always active. Then turn off the{" "}
      <Link
        plain
        page={get("Raider Upgrades", "BulwarkUpgrade")}
        label="Bulwark upgrade"
      />
      , because it makes him wait.
    </>
  ),
  from: ["oneTank", "bulwarkUpgradeOff", "castleGuide"],
};

const party = (raid: string): Advice => ({
  text: (
    <>
      <a href={get("Raids", raid).path + "#player-party"}>Look at a party</a>{" "}
      that beat him.
    </>
  ),
  from: ["werewolfParty"],
});
// The numbers for Anubis with mercenaries come from
// reader/engine/boss-fights.mjs, which records those fights in the running
// game. Hits are before damage reduction.
const anubis: Guide = {
  title: "Anubis",
  lead: "About every three seconds, Anubis heals 5,000 HP for each raider, mercenary and summon in the fight. If your party deals less damage than that, he never dies.",
  picture: [
    "boss-anubis",
    "Anubis fights ten raiders while the red and yellow sparks of Life Steal AOE cover the room",
    "Anubis uses Life Steal AOE.",
  ],
  tips: [
    {
      icon: <Icon id="merc-Necromancer" />,
      title: "Leave weak helpers at home",
      text: "Each mercenary or summon adds about 2,000 to the damage you need. With Vikar and his three skeletons, you need 28,000 per second. Only bring those who deal more than they add.",
    },
    {
      icon: <Icon id="ui-sword" />,
      title: "A little more damage decides it",
      text: "At 20,000 damage per second, ten raiders never kill him. At 22,000, they need less than three minutes.",
    },
    {
      icon: <Icon id="ability-e3b4094817e1b4b3" />,
      title: "Watch out for both abilities together",
      text: "Weighing of the Heart can take 90% of a raider's HP. The next Life Steal AOE deals 1,500 damage to everyone and can kill that raider.",
    },
  ],
  players: [
    {
      text: <>Get more levels and WAIRs first.</>,
      from: ["anubisLevels"],
    },
    {
      text: (
        <>
          Bring fewer raiders. One player won at WAIR 6 with a single strong
          Warrior who had two Mighty Blows, Primal Rage and Blood Lust, while
          everyone else was dead.
        </>
      ),
      from: ["anubisAlone"],
    },
    party("TombOfThePharao"),
  ],
};
const zombie: Guide = {
  title: "the Zombie Boss",
  lead: "The Zombie Boss hits hard but slowly. He calls five more zombies after 20 seconds and then every 30 seconds, and they go after your whole party.",
  picture: [
    "boss-zombie",
    "The Zombie Boss and five smaller zombies fight ten raiders",
    "The Zombie Boss with his first five zombies.",
  ],
  tips: [
    {
      icon: book("ChallengingCry"),
      title: "Keep the zombies on your tank",
      text: (
        <>
          {taunt} only pulls one enemy at a time.{" "}
          <Skill id="ChallengingCry" label="Challenging Cry" /> makes all
          enemies near your Warrior attack him. If you have to kill every
          zombie, you need 2,600 damage per second.
        </>
      ),
    },
    wearBulwark,
    {
      icon: <Icon id="ui-Warrior" />,
      title: "Bring a Warrior who survives 4,500 damage",
      text: (
        <>
          That's one hit before {reduction}. The next one comes three seconds
          later, so your Priests have time to heal.
        </>
      ),
    },
  ],
  players: [
    oneTank,
    {
      text: (
        <>
          Kill the zombies quickly with{" "}
          <Skill id="HailOfArrows" label="Hail of Arrows" /> or{" "}
          <Skill id="ExplosionArrow" label="Explosion Arrow" />.
        </>
      ),
      from: ["castleGuide"],
    },
  ],
};
const vampire: Guide = {
  title: "the Vampire Boss",
  lead: "The Vampire Boss turns into a bat and stays one. The bat heals about 2,000 HP per second with Suck Blood, so you need a lot more damage than for the Zombie Boss.",
  picture: [
    "boss-bat",
    "The bat form of the Vampire Boss fights ten raiders between candles and blood",
    "The Vampire Boss as a bat.",
  ],
  tips: [
    {
      icon: book("CalmingShot"),
      title: "Stop the healing",
      text: (
        <>
          Give both Archers <Skill id="CalmingShot" label="Calming Shot" />.
          Each shot stops the healing of one Suck Blood.
        </>
      ),
    },
    {
      icon: <Icon id="ai-RemoveBuffsActive" />,
      title: "Activate Remove Buffs",
      text: (
        <>
          With <Upgrade id="RemoveBuffsActive" />, Archers save the shot for
          Suck Blood.
        </>
      ),
    },
  ],
  players: [
    {
      text: <>Give your Archers four Calming Shots in total.</>,
      from: ["castleGuide"],
    },
  ],
};
const werewolf: Guide = {
  title: "the Werewolf Boss",
  lead: "The Werewolf Boss hits harder than anyone else in this raid. Every 20 seconds, he leaves your tank and attacks a Priest, Archer or Mage.",
  picture: [
    "boss-werewolf",
    "The Werewolf Boss fights three Warriors while the other raiders stand behind them",
    "The Werewolf Boss, back on the Warriors.",
  ],
  tips: [
    {
      icon: book("SavingThrow"),
      title: "Pull him back right away",
      text: (
        <>
          Give your tank <Skill id="SavingThrow" label="Saving Throw" /> as well
          as {taunt}. When the werewolf attacks a weaker raider, your tank pulls
          him back and stuns him for 5 seconds.
        </>
      ),
    },
    wearBulwark,
  ],
  players: [oneTank, party("CastleOfTheUndying")],
};
const lizards: Guide = {
  title: "the three lizards",
  lead: "All three lizards fight you at the same time. Lizard 3 hits the hardest.",
  picture: [
    "boss-lizards",
    "Three lizards with a spear, a shield and a bow fight the party",
    "Lizard 1, 2 and 3 in Frozen Coast.",
  ],
  tips: [
    {
      icon: <Icon id="enemy-lizard1" />,
      title: "Watch out for the other two",
      text: "Lizard 1 and 2 only hit for 200, but Lizard 1 can also hit everyone near his target for 270. Lizard 2 shoots at several raiders at once.",
    },
    wearBulwark,
  ],
  players: [oneTank],
};
const wolfmen: Guide = {
  title: "the three wolfmen",
  lead: "All three wolfmen fight you at the same time. Wolfman 3 hits the hardest.",
  picture: [
    "boss-wolfmen",
    "Three wolfmen with long spears attack the Warriors",
    "Wolfman 1, 2 and 3 in Frozen Coast.",
  ],
  tips: [
    {
      icon: <Icon id="enemy-wolfman1" />,
      title: "Watch out for the other two",
      text: "Wolfman 1 and 2 only hit for 400, but they can also hit everyone near their target for 540. Wolfman 3 sometimes attacks twice in a row.",
    },
    wearBulwark,
  ],
  players: [oneTank],
};
const oxen: Guide = {
  title: "the three oxen",
  lead: "All three oxen fight you at the same time. Ox 3 hits the hardest.",
  picture: [
    "boss-oxen",
    "Three oxen stand side by side and fight the Warriors",
    "Ox 1, 2 and 3 in Frozen Coast.",
  ],
  tips: [
    {
      icon: <Icon id="enemy-ox1" />,
      title: "Watch out for the other two",
      text: "Ox 1 only hits for 400, but he can also hit everyone near his target for 540. Ox 2 hits for 700 and sometimes attacks twice in a row.",
    },
    wearBulwark,
  ],
  players: [oneTank],
};
const guides: Record<string, Guide> = {
  lizard1: lizards,
  lizard2: lizards,
  lizard3: lizards,
  wolfman1: wolfmen,
  wolfman2: wolfmen,
  wolfman3: wolfmen,
  ox1: oxen,
  ox2: oxen,
  ox3: oxen,
  zombieboss: zombie,
  vampireboss: vampire,
  werewolfboss: werewolf,
  anubis,
};

export function BossGuide({ type }: { type: string }) {
  const guide = guides[type];
  if (!guide) return null;
  const [name, alt, caption] = guide.picture;
  return (
    <div
      role="region"
      className="bossGuide"
      aria-labelledby="how-to-beat"
      data-boss={type}
    >
      <h2 id="how-to-beat" tabIndex={-1}>
        How to beat {guide.title}
      </h2>
      <p>{guide.lead}</p>
      <div className="bossFight">
        <Screenshot name={name} size={[600, 312]} alt={alt}>
          {caption}
        </Screenshot>
        <ul className="bossTips">
          {guide.tips.map((tip) => (
            <li key={tip.title}>
              {tip.icon}
              <div>
                <h3>{tip.title}</h3>
                <p>{tip.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <section className="bossPlayers">
        <h3>What players recommend</h3>
        <ul>
          {guide.players.map(({ text, from }, i) => (
            <li key={i}>
              {text} <Cite from={from} />
            </li>
          ))}
        </ul>
        <p>
          Something wrong or missing?{" "}
          <a href="https://github.com/glockyco/idle-raiders-compendium/issues">
            Tell us on GitHub
          </a>
          .
        </p>
      </section>
    </div>
  );
}
