import type { ReactNode } from "react";
import { enemy, get } from "./index.ts";
import { data, fmt, items, raids } from "./rules.ts";
import { farmsFor } from "./productSources.ts";
import { Screenshot } from "./Screenshot";
import { Icon, ItemLink, Link, pct } from "./ui";
import "./questGuide.css";

// Every picture of a guide has the same proportions.
type Picture = { name: string; size: [number, number]; alt: string };
const map: [number, number] = [600, 312];

function Step({
  title,
  children,
  pictures = [],
}: {
  title: string;
  children: ReactNode;
  pictures?: (Picture & { caption: string })[];
}) {
  return (
    <li>
      <h3>{title}</h3>
      {children}
      {pictures.length > 0 && (
        <div className="stepPictures">
          {pictures.map(({ caption, ...picture }) => (
            <Screenshot key={picture.name} {...picture}>
              {caption}
            </Screenshot>
          ))}
        </div>
      )}
    </li>
  );
}

function Guide({
  intro,
  need,
  reward,
  children,
}: {
  intro: ReactNode;
  need: ReactNode[];
  reward: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <p>{intro}</p>
      <div className="questGuide">
        <aside>
          <section>
            <h2>What you need</h2>
            <ul>
              {need.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2>Reward</h2>
            {reward}
          </section>
        </aside>
        <section>
          <h2>Walkthrough</h2>
          <ol>{children}</ol>
        </section>
      </div>
    </>
  );
}

// The chance that a raid enemy drops an item, per loot roll.
function dropChance(raid: string, type: string, item: string) {
  const loot = raids
    .find((r) => r.id === raid)!
    .spawns.find((s) => s.type === type)!.loot;
  return pct(loot.find((l) => l.id === item)!.p);
}
const Raid = ({ id }: { id: string }) => <Link page={get("Raids", id)} />;
const Enemy = ({ raid, type }: { raid: string; type: string }) => (
  <Link page={enemy(raid, type)} />
);
const cooldown = (
  <Link
    plain
    page={get("Mechanics", "RaidCooldown")}
    label="after the cooldown"
  />
);
function ReadScroll({ id }: { id: string }) {
  return (
    <Step title="Read the scroll">
      <p>
        <ItemLink id={"ProphecyScroll" + id} /> is a rare drop from any enemy
        that isn't a boss. Double-click it to start the quest.
      </p>
    </Step>
  );
}

function FindKeyToTheCrypt() {
  const [first, second] = farmsFor("KeyToCrypt").map((f) => ({
    ...f,
    chance: f.loot.find((l) => l.id === "KeyToCrypt")!.weight,
  }));
  return (
    <Guide
      intro="Skeletons on two early farms drop the key to your first raid, the Crypt."
      need={[<Link page={get("Farms", first.farm.mapKey)} />]}
      reward={
        <p>
          The <ItemLink id="KeyToCrypt" /> itself, which opens the Crypt.
        </p>
      }
    >
      <Step
        title={"Farm on level " + first.level}
        pictures={[
          {
            name: "quest-key",
            size: map,
            alt: "Raiders fighting skeletons between graves",
            caption: "Skeletons on Graveyard Entrance.",
          },
        ]}
      >
        <p>
          The skeletons on level {first.level} drop the key with a chance of{" "}
          {pct(first.chance)}. On{" "}
          <Link plain page={get("Farms", second.farm.mapKey)} /> (level{" "}
          {second.level}), it's only {pct(second.chance)}.
        </p>
      </Step>
      <Step title="Open the Crypt">
        <p>
          Double-click the key in your inventory. The <Raid id="Crypt" /> then
          stays open, even after a{" "}
          <Link plain page={get("Mechanics", "Reset")} label="soft reset" />.
        </p>
      </Step>
    </Guide>
  );
}

function FindCrafterDwarf() {
  return (
    <Guide
      intro="The Runesmith crafts items, enchants skillbooks and turns spare gear into materials. You find him on a farm."
      need={[
        <Raid id="ChamberOfTheSeal" />,
        <Link page={get("Farms", "corefarmmap")} />,
      ]}
      reward={
        <p>
          You can build the <Link page={get("Buildings", "CraftersShop")} />.
        </p>
      }
    >
      <Step title="Clear the Chamber Of The Sealer">
        <p>
          The Runesmith only shows up once you've cleared{" "}
          <Raid id="ChamberOfTheSeal" />.
        </p>
      </Step>
      <Step title="Go to farm level 23">
        <p>
          Travel to <Link page={get("Farms", "corefarmmap")} />. You don't have
          to clear it.
        </p>
      </Step>
      <Step
        title="Click the dwarf"
        pictures={[
          {
            name: "quest-runesmith",
            size: map,
            alt: "A dwarf with a red beard and a hammer near the top edge of the farm",
            caption: "The Runesmith on farm level 23.",
          },
        ]}
      >
        <p>
          He stands near the top of the map. You can see the exact spot on the{" "}
          <Link
            plain
            page={get("Farms", "corefarmmap")}
            label="map of the farm"
          />
          .
        </p>
      </Step>
      <Step title="Build his shop">
        <p>
          Go back to town and build the{" "}
          <Link plain page={get("Buildings", "CraftersShop")} />.
        </p>
      </Step>
    </Guide>
  );
}

function FindDawnFortress() {
  return (
    <Guide
      intro="Skeletor in the Crypt has a map to another raid, the Dawn Fortress Throne Room."
      need={[
        <ItemLink id="ProphecyScrollFindDawnFortress" />,
        <Raid id="Crypt" />,
      ]}
      reward={
        <p>
          You can play <Raid id="DawnFortress" />.
        </p>
      }
    >
      <ReadScroll id="FindDawnFortress" />
      <Step
        title="Kill Skeletor"
        pictures={[
          {
            name: "quest-skeletor",
            size: map,
            alt: "The raiders fighting a huge skeleton with a shield",
            caption: "Skeletor in the Crypt.",
          },
        ]}
      >
        <p>
          <Enemy raid="Crypt" type="skeletor" /> drops the{" "}
          <ItemLink id="MapToDawnFortress" /> with a chance of{" "}
          {dropChance("Crypt", "skeletor", "MapToDawnFortress")}. If you don't
          get it, run the Crypt again {cooldown}.
        </p>
      </Step>
      <Step title="Use the map">
        <p>
          Double-click the map in your inventory. This opens the raid and
          finishes the quest.
        </p>
      </Step>
    </Guide>
  );
}

function ClaimTheBurnedOutSeal() {
  return (
    <Guide
      intro="The Burned Out Seal is a sword you can turn into the Burning Seal, an Artifact. This quest is the first half."
      need={[
        <ItemLink id="ProphecyScrollClaimTheBurnedOutSeal" />,
        <Raid id="ChamberOfTheSeal" />,
      ]}
      reward={
        <p>
          The <ItemLink id="BurnedOutSeal" /> itself and the next quest,{" "}
          <Link page={get("Quests", "ReigniteTheSeal")} />.
        </p>
      }
    >
      <ReadScroll id="ClaimTheBurnedOutSeal" />
      <Step
        title="Kill Magadom"
        pictures={[
          {
            name: "quest-magadom",
            size: map,
            alt: "The raiders fighting a giant made of fire",
            caption: "Magadom is the giant made of fire.",
          },
        ]}
      >
        <p>
          <Enemy raid="ChamberOfTheSeal" type="magadom" /> drops the seal with a
          chance of {dropChance("ChamberOfTheSeal", "magadom", "BurnedOutSeal")}
          . If you don't get it, run the raid again {cooldown}.
        </p>
      </Step>
      <Step title="Keep the seal">
        <p>
          Don't extract it at the Runesmith. You need it for{" "}
          <Link plain page={get("Quests", "ReigniteTheSeal")} />.
        </p>
      </Step>
    </Guide>
  );
}

function ReigniteTheSeal() {
  return (
    <Guide
      intro="Turn the Burned Out Seal into the Burning Seal, a sword that can summon fire elementals."
      need={[
        <ItemLink id="BurnedOutSeal" />,
        <>
          <ItemLink id="EssenceOfRage" /> ×3
        </>,
      ]}
      reward={<ItemLink id="BurningSeal" />}
    >
      <Step title="Get the Burned Out Seal">
        <p>
          You get it in the quest{" "}
          <Link page={get("Quests", "ClaimTheBurnedOutSeal")} />.
        </p>
      </Step>
      <Step
        title="Collect three Essences of Rage"
        pictures={[
          {
            name: "quest-essence",
            size: map,
            alt: "The raiders fighting a group of fire puppies",
            caption: "Guards that drop the essences in Burning Cave.",
          },
        ]}
      >
        <p>
          <Enemy raid="BurningCave" type="raidmob_ele" /> and{" "}
          <Enemy raid="BurningCave" type="raidmob_puppy" /> in{" "}
          <Raid id="BurningCave" /> drop them with a chance of{" "}
          {dropChance("BurningCave", "raidmob_ele", "EssenceOfRage")}. You can't
          find more while you have three in your inventory.
        </p>
      </Step>
      <Step
        title="Use the seal in the Chamber Of The Sealer"
        pictures={[
          {
            name: "quest-seal",
            size: map,
            alt: "The Burned Out Seal and three Essences of Rage in the inventory",
            caption: "The Burned Out Seal and three Essences of Rage.",
          },
        ]}
      >
        <p>
          Start <Raid id="ChamberOfTheSeal" /> and double-click the Burned Out
          Seal in your inventory while you're looking at the raid.
        </p>
      </Step>
    </Guide>
  );
}

function BuildTheBeastSlayer() {
  const parts: [string, string][] = [
    ["wolfman3", "WolfBones"],
    ["ox1", "OxHide"],
    ["lizard1", "LizardSinew"],
  ];
  const recipe = data.recipes.find((r) => r.id === "Beastslayer")!;
  return (
    <Guide
      intro="Collect the schematics and three materials in Frozen Coast, then let the Runesmith craft the Beast Slayer."
      need={[
        <ItemLink id="ProphecyScrollBuildTheBeastSlayer" />,
        <Link page={get("Buildings", "CraftersShop")} />,
        <Raid id="FrozenCoast" />,
        ...recipe.items.map(({ item, count }) => (
          <>
            <ItemLink id={item} />
            {count > 1 && " ×" + count}
          </>
        )),
        <span className="entityLink">
          <Icon id="ui-coin" />
          {fmt(recipe.gold)} gold
        </span>,
      ]}
      reward={<ItemLink id="Beastslayer" />}
    >
      <ReadScroll id="BuildTheBeastSlayer" />
      <Step title="Learn the recipe">
        <p>
          <Enemy raid="FrozenCoast" type="ox2" /> drops the{" "}
          <ItemLink id="RecipeBeastslayer" /> with a chance of{" "}
          {dropChance("FrozenCoast", "ox2", "RecipeBeastslayer")}. Double-click
          them to teach the Runesmith.
        </p>
      </Step>
      <Step
        title="Collect the materials"
        pictures={[
          {
            name: "quest-ox",
            size: map,
            alt: "The raiders fighting a huge lizard in the snow",
            caption: "A boss in Frozen Coast.",
          },
        ]}
      >
        <p>
          These bosses in <Raid id="FrozenCoast" /> have what you need:
        </p>
        <ul>
          {parts.map(([type, item]) => (
            <li key={item}>
              <ItemLink id={item} /> from{" "}
              <Link plain page={enemy("FrozenCoast", type)} /> (
              {dropChance("FrozenCoast", type, item)} chance)
            </li>
          ))}
        </ul>
        <p>
          <Link
            plain
            page={get("Mechanics", "Adventures")}
            label="Mercenaries"
          />{" "}
          can also bring back a Warox Hide. The Leatherworker keeps one for you
          by default.
        </p>
      </Step>
      <Step
        title="Craft it"
        pictures={[
          {
            name: "quest-craft",
            size: [666, 346],
            alt: "The recipe card of the Beast Slayer with its price",
            caption: "The price is at the bottom of the card.",
          },
        ]}
      >
        <p>
          Craft the <Link page={get("Recipes", "Beastslayer")} /> at the
          Runesmith. He forgets the recipe afterwards.
        </p>
      </Step>
    </Guide>
  );
}

function FindStrangeDeviceSchematics() {
  return (
    <Guide
      intro="Clear Castle of the Undying in under 60 seconds to get the schematics for the Strange Device."
      need={[
        <ItemLink id="ProphecyScrollFindStrangeDeviceSchematics" />,
        <Raid id="CastleOfTheUndying" />,
      ]}
      reward={<ItemLink id="RecipeStrangeDevice" />}
    >
      <Step title="Read the scroll">
        <p>
          <ItemLink id="ProphecyScrollFindStrangeDeviceSchematics" /> is a rare
          drop from any enemy that isn't a boss. Double-click it before you try.
          A fast run without the quest doesn't count.
        </p>
      </Step>
      <Step title="Get strong enough">
        <p>
          You have to kill all three bosses in one minute, so come back when
          they die within seconds. The{" "}
          <Link plain page={get("Buildings", "EternalArchive")} /> helps with
          every run. Your party deals more damage to enemies you've killed often
          and moves 1% faster each time you clear the raid.
        </p>
      </Step>
      <Step
        title="Clear the raid"
        pictures={[
          {
            name: "quest-undying",
            size: map,
            alt: "The raiders fighting a zombie in a green hall",
            caption: "The first boss in Castle of the Undying.",
          },
        ]}
      >
        <p>
          The time starts when the raid starts. When you clear{" "}
          <Raid id="CastleOfTheUndying" /> in under 60 seconds, the schematics
          appear in your inventory.
        </p>
      </Step>
      <Step title="Craft the Strange Device">
        <p>
          Double-click the schematics, then craft the{" "}
          <Link page={get("Recipes", "StrangeDevice")} /> at the{" "}
          <Link
            plain
            page={get("Buildings", "CraftersShop")}
            label="Runesmith"
          />
          .
        </p>
      </Step>
    </Guide>
  );
}

function TrickAnEfreet() {
  return (
    <Guide
      intro="An Efreet is a red genie that shows up on your farm and buffs the monsters. Charm it with an Archer and it buffs your raiders instead."
      need={[
        <ItemLink id="ProphecyScrollTrickAnEfreet" />,
        <ItemLink id="SkillbookCharmingShot" />,
        <>
          <ItemLink id="SummonEfreet" />
          <small>Optional</small>
        </>,
      ]}
      reward={
        <p>
          None, but the{" "}
          <Link
            plain
            page={get("Items", "SummonEfreet")}
            label="Efreet's buff"
          />{" "}
          lasts 30 minutes.
        </p>
      }
    >
      <Step
        title="Read the scroll"
        pictures={[
          {
            name: "efreet-quest",
            size: [508, 264],
            alt: "Trick an Efreet in the Quest Log, still without success",
            caption: "The quest in your Quest Log.",
          },
        ]}
      >
        <p>
          <ItemLink id="ProphecyScrollTrickAnEfreet" /> is a rare drop from any
          enemy that isn't a boss. Double-click it to start the quest before you
          go after an Efreet.
        </p>
      </Step>
      <Step
        title="Equip Charming Shot"
        pictures={[
          {
            name: "efreet-books",
            size: [436, 227],
            alt: "Skills of five raiders. Both Archers have three copies of Charming Shot",
            caption: "Two Archers with three copies of Charming Shot each.",
          },
        ]}
      >
        <p>
          Give <ItemLink id="SkillbookCharmingShot" /> to an Archer. The more
          copies you equip, the better your chances, so fill several skill slots
          and use a second Archer if you can.
        </p>
      </Step>
      <Step title="Pick a harder farm">
        <p>
          Archers use Charming Shot on whatever they're attacking, which is
          often another monster. On an easy <a href="/farms/">farm</a>, the
          Efreet dies before they get to it. Pick a farm where monsters survive
          for a while, and turn off Automatic Farm Map Increase so you stay
          there.
        </p>
      </Step>
      <Step
        title="Summon an Efreet"
        pictures={[
          {
            name: "efreet-appears",
            size: map,
            alt: "A red Efreet next to the raiders on a farm map",
            caption: "An Efreet on a farm.",
          },
        ]}
      >
        <p>
          Use <ItemLink id="SummonEfreet" />, which has a 10-minute cooldown. If
          you don't have one, just keep farming. Every five minutes, there's a
          15% chance that an Efreet shows up. It leaves after five minutes.
        </p>
      </Step>
      <Step
        title="Charm it"
        pictures={[
          {
            name: "efreet-charmed",
            size: map,
            alt: "Pink hearts above the charmed Efreet",
            caption: "Hearts appear when the Efreet is charmed.",
          },
          {
            name: "efreet-strengthens",
            size: map,
            alt: "The charmed Efreet next to raiders who glow blue",
            caption: "Raiders glow blue when they get the buff.",
          },
        ]}
      >
        <p>
          Keep fighting until an Archer charms the Efreet. It then stays on your
          side for {items.SkillbookCharmingShot.options.buffDuration} seconds.
          As soon as it buffs one of your raiders, the quest is done. If it dies
          or leaves first, try again with the next one.
        </p>
      </Step>
    </Guide>
  );
}

export const questGuides: Partial<Record<string, () => ReactNode>> = {
  FindKeyToTheCrypt,
  FindCrafterDwarf,
  FindDawnFortress,
  ClaimTheBurnedOutSeal,
  ReigniteTheSeal,
  BuildTheBeastSlayer,
  FindStrangeDeviceSchematics,
  TrickAnEfreet,
};
