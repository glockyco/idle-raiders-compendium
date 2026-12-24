import type { ReactNode } from "react";
import { get, product } from "./index.ts";
import { Icon, Link, PageIcon } from "./ui";
import { fmt } from "./rules.ts";
import { Screenshot } from "./Screenshot";
import "./bossGuide.css";

type Row = {
  label: string;
  icons?: string[];
  value: number;
  tone?: "good" | "bad";
};
type Tip = { icon: ReactNode; title: string; text: ReactNode };
type Guide = {
  title: string;
  lead: ReactNode;
  picture: [name: string, alt: string, caption: string];
  meter: { title: string; rows: Row[]; note: ReactNode };
  tips: Tip[];
  players: ReactNode[];
};

const Skill = ({ id, label }: { id: string; label: string }) => (
  <Link plain page={product("Skillbook" + id)} label={label} />
);
const Upgrade = ({ id }: { id: string }) => (
  <Link plain page={get("Raider Upgrades", id)} />
);
const book = (id: string) => <PageIcon page={product("Skillbook" + id)} />;
const meterHint = (
  <>
    Press C in the game to open the{" "}
    <Link plain page={get("Mechanics", "Meters")} label="Combat Meter" />. Add
    up the numbers in brackets to get your party's damage per second.
  </>
);
const reduction = (
  <Link plain page={get("Mechanics", "Stats")} label="damage reduction" />
);
const beforeEnrage = (damage: number, who = "him") => (
  <>
    Before {reduction}. To kill {who} before{" "}
    <Link plain page={get("Mechanics", "BossEnrage")} /> stays on at 5:00, your
    party has to deal {fmt(damage)} damage per second.
  </>
);
const raiders = ["ui-Warrior", "ui-priest", "ui-archer", "ui-mage"];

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
const oneTank = (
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
);
const hits = (rows: [id: string, label: string, value: number][]): Row[] => {
  const most = Math.max(...rows.map(([, , value]) => value));
  return rows.map(([id, label, value]) => ({
    label,
    icons: ["enemy-" + id],
    value,
    tone: value === most ? "bad" : undefined,
  }));
};

// The damage a party needs comes from reader/engine/boss-fights.mjs, which
// records these fights in the running game. It killed the boss before 5:00 in
// every recording. For Frozen Coast, it is the enemies' HP divided by 300
// seconds. Hits are before damage reduction.
const anubis: Guide = {
  title: "Anubis",
  lead: "About every three seconds, Anubis heals 5,000 HP for each raider, mercenary and summon in the fight. If your party deals less damage than that, he never dies.",
  picture: [
    "boss-anubis",
    "Anubis fights ten raiders while the red and yellow sparks of Life Steal AOE cover the room",
    "Anubis uses Life Steal AOE.",
  ],
  meter: {
    title: "Damage per second you need",
    rows: [
      { label: "10 raiders", icons: raiders, value: 21000 },
      {
        label: "10 raiders, 1 mercenary",
        icons: ["merc-HolyWarrior"],
        value: 23000,
        tone: "bad",
      },
      {
        label: "10 raiders, Vikar, 3 skeletons",
        icons: ["merc-Necromancer"],
        value: 28000,
        tone: "bad",
      },
    ],
    note: meterHint,
  },
  tips: [
    {
      icon: <Icon id="merc-Necromancer" />,
      title: "Leave weak helpers at home",
      text: "Each mercenary or summon adds about 2,000 to the damage you need. Only bring those who deal more than that.",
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
    <>
      Get more levels and WAIRs first. Most players who are stuck here don't
      deal enough damage yet.
    </>,
    <>
      Bring fewer raiders. One player won at WAIR 6 with a single strong Warrior
      who had two Mighty Blows, Primal Rage and Blood Lust, while everyone else
      was dead.
    </>,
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
  meter: {
    title: "Damage per second you need",
    rows: [
      { label: "Zombie Boss alone", icons: ["enemy-zombieboss"], value: 1900 },
      { label: "with all his zombies", value: 2600, tone: "bad" },
    ],
    note: meterHint,
  },
  tips: [
    {
      icon: book("ChallengingCry"),
      title: "Keep the zombies on your tank",
      text: (
        <>
          {taunt} only pulls one enemy at a time.{" "}
          <Skill id="ChallengingCry" label="Challenging Cry" /> makes all
          enemies near your Warrior attack him.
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
    <>
      Kill the zombies quickly with{" "}
      <Skill id="HailOfArrows" label="Hail of Arrows" /> or{" "}
      <Skill id="ExplosionArrow" label="Explosion Arrow" />.
    </>,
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
  meter: {
    title: "Damage per second you need",
    rows: [
      {
        label: "Without Calming Shot",
        icons: ["enemy-vampireboss"],
        value: 4250,
        tone: "bad",
      },
    ],
    note: meterHint,
  },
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
  players: [<>Give your Archers four Calming Shots in total.</>],
};
const werewolf: Guide = {
  title: "the Werewolf Boss",
  lead: "The Werewolf Boss deals more than 9,000 damage per second to the raider he attacks. Every 20 seconds, he leaves your tank and attacks a Priest, Archer or Mage.",
  picture: [
    "boss-werewolf",
    "The Werewolf Boss fights three Warriors while the other raiders stand behind them",
    "The Werewolf Boss, back on the Warriors.",
  ],
  meter: {
    title: "Damage per second you need",
    rows: [
      { label: "Werewolf Boss", icons: ["enemy-werewolfboss"], value: 2400 },
    ],
    note: meterHint,
  },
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
  players: [oneTank],
};
const lizards: Guide = {
  title: "the three lizards",
  lead: "All three lizards fight you at the same time. Lizard 3 hits the hardest.",
  picture: [
    "boss-lizards",
    "Three lizards with a spear, a shield and a bow fight the party",
    "Lizard 1, 2 and 3 in Frozen Coast.",
  ],
  meter: {
    title: "Damage per hit",
    rows: hits([
      ["lizard1", "Lizard 1", 200],
      ["lizard2", "Lizard 2", 200],
      ["lizard3", "Lizard 3", 900],
    ]),
    note: beforeEnrage(110, "all three"),
  },
  tips: [
    {
      icon: <Icon id="enemy-lizard1" />,
      title: "Watch out for their other attacks",
      text: "Lizard 1 can hit everyone near his target for 270 more. Lizard 2 shoots at several raiders at once.",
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
  meter: {
    title: "Damage per hit",
    rows: hits([
      ["wolfman1", "Wolfman 1", 400],
      ["wolfman2", "Wolfman 2", 400],
      ["wolfman3", "Wolfman 3", 850],
    ]),
    note: beforeEnrage(180, "all three"),
  },
  tips: [
    {
      icon: <Icon id="enemy-wolfman1" />,
      title: "Watch out for their other attacks",
      text: "Wolfman 1 and 2 can hit everyone near their target for 540 more. Wolfman 3 sometimes attacks twice in a row.",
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
  meter: {
    title: "Damage per hit",
    rows: hits([
      ["ox1", "Ox 1", 400],
      ["ox2", "Ox 2", 700],
      ["ox3", "Ox 3", 1000],
    ]),
    note: beforeEnrage(230, "all three"),
  },
  tips: [
    {
      icon: <Icon id="enemy-ox1" />,
      title: "Watch out for their other attacks",
      text: "Ox 1 can hit everyone near his target for 540 more. Ox 2 sometimes attacks twice in a row.",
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

// Looks like the game's Combat Meter, where players read their own numbers.
function FightMeter({ title, rows, note }: Guide["meter"]) {
  const most = Math.max(...rows.map((r) => r.value));
  return (
    <div className="fightMeter">
      <h3>{title}</h3>
      <ul>
        {rows.map(({ label, icons = [], value, tone }) => (
          <li key={label} data-tone={tone}>
            <span
              className="fightBar"
              style={{ width: `calc((100% - 4.5rem) * ${value / most})` }}
            />
            <span className="fightLabel">
              {icons.map((id) => (
                <Icon key={id} id={id} />
              ))}
              {label}
            </span>
            <strong>{fmt(value)}</strong>
          </li>
        ))}
      </ul>
      <p>{note}</p>
    </div>
  );
}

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
        <FightMeter {...guide.meter} />
      </div>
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
      <section className="bossPlayers">
        <h3>What players recommend</h3>
        <ul>
          {guide.players.map((text, i) => (
            <li key={i}>{text}</li>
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
