import type { ReactNode } from "react";
import { get, product } from "./index.ts";
import { Icon, Link, PageIcon } from "./ui";
import { Screenshot } from "./Screenshot";
import "./bossGuide.css";

export type Tip = { icon: ReactNode; text: ReactNode };
type Guide = {
  title: string;
  lead: ReactNode;
  picture: [name: string, alt: string, caption: string];
  tips: Tip[];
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
  text: (
    <>
      {bulwark} lowers the damage your tank takes by 75% for 10 seconds, but at
      least 10% of every hit gets through.{" "}
      <Link
        plain
        page={get("Recipes", "EnchantmentBlessing")}
        label="Blessing"
      />{" "}
      makes that 15 seconds. With two of those, one can always be active while
      the other recharges. That takes rank 10 of{" "}
      <Link
        plain
        page={product("PermanentUpgradeItem7")}
        label="Longer buff duration"
      />{" "}
      and 35% more combat speed. With three, the combat speed is enough. Turn
      off the{" "}
      <Link
        plain
        page={get("Raider Upgrades", "BulwarkUpgrade")}
        label="Bulwark upgrade"
      />{" "}
      for that, because it makes him wait until he's about to die.
    </>
  ),
};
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
      text: "Don't bring mercenaries with low damage. Each mercenary or summon adds about 1,700 to the damage per second you need. With Vikar and his three skeletons, you need 28,000.",
    },
    {
      icon: <Icon id="ui-sword" />,
      text: "With ten raiders, you need about 21,000 damage per second. At 20,000 he never dies, and at 22,000 he's dead in less than three minutes.",
    },
    {
      icon: <Icon id="ability-e3b4094817e1b4b3" />,
      text: "Weighing of the Heart hits for 90% of the HP a raider has left, before damage reduction. If Life Steal AOE follows right after that, its 1,500 damage can kill them.",
    },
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
      text: (
        <>
          Your tank needs <Skill id="ChallengingCry" label="Challenging Cry" />{" "}
          to pull all the zombies, because {taunt} only pulls one. Activate the{" "}
          <Upgrade id="ChallengingCryUpgrade" /> upgrade too, so he saves it for
          them. Five zombies deal up to 1,250 damage per second to him. If you
          kill every zombie, you need 2,600 damage per second.
        </>
      ),
    },
    wearBulwark,
    {
      icon: <Icon id="ui-Warrior" />,
      text: (
        <>
          He hits for 4,500 before {reduction}. Your tank has to survive one
          hit. The next one comes three seconds later, so your Priests have time
          to heal him.
        </>
      ),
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
      text: (
        <>
          Give both Archers two copies of{" "}
          <Skill id="CalmingShot" label="Calming Shot" />. Each shot stops the
          healing of one Suck Blood. He uses it four times in the 30 seconds a
          shot needs to recharge.
        </>
      ),
    },
    {
      icon: <Icon id="ai-RemoveBuffsActive" />,
      text: (
        <>
          Activate <Upgrade id="RemoveBuffsActive" />, so your Archers save the
          shot for Suck Blood.
        </>
      ),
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
      text: (
        <>
          Give your tank <Skill id="SavingThrow" label="Saving Throw" /> as well
          as {taunt}. When the werewolf attacks someone else, your tank pulls
          him back and stuns him for 5 seconds.
        </>
      ),
    },
    wearBulwark,
  ],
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
      text: "Lizard 1 and 2 only hit for 200, but Lizard 1 can also hit everyone near his target for 270. Lizard 2 shoots at several raiders at once.",
    },
    wearBulwark,
  ],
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
      text: "Wolfman 1 and 2 only hit for 400, but they can also hit everyone near their target for 540. Wolfman 3 sometimes attacks twice in a row.",
    },
    wearBulwark,
  ],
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
      text: "Ox 1 only hits for 400, but he can also hit everyone near his target for 540. Ox 2 hits for 700 and sometimes attacks twice in a row.",
    },
    wearBulwark,
  ],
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

export function BossTips({ tips }: { tips: Tip[] }) {
  return (
    <ul className="bossTips">
      {tips.map(({ icon, text }, i) => (
        <li key={i}>
          {icon}
          <p>{text}</p>
        </li>
      ))}
    </ul>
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
        <BossTips tips={guide.tips} />
      </div>
    </div>
  );
}
