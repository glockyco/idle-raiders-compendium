import type { ReactNode } from "react";
import { get } from "./index.ts";
import { items } from "./rules.ts";
import { Screenshot } from "./Screenshot";
import { ItemLink, Link } from "./ui";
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

function TrickAnEfreet() {
  return (
    <>
      <p>
        An Efreet is a red genie that shows up on your farm and buffs the
        monsters. Charm it with an Archer and it buffs your raiders instead.
      </p>
      <div className="questGuide">
        <aside>
          <section>
            <h2>What you need</h2>
            <ul>
              <li>
                <ItemLink id="ProphecyScrollTrickAnEfreet" />
              </li>
              <li>
                <ItemLink id="SkillbookCharmingShot" />
              </li>
              <li>
                <ItemLink id="SummonEfreet" />
                <small>Optional</small>
              </li>
            </ul>
          </section>
          <section>
            <h2>Reward</h2>
            <p>
              None, but the{" "}
              <Link
                plain
                page={get("Items", "SummonEfreet")}
                label="Efreet's buff"
              />{" "}
              lasts 30 minutes.
            </p>
          </section>
        </aside>
        <section>
          <h2>Walkthrough</h2>
          <ol>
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
                <ItemLink id="ProphecyScrollTrickAnEfreet" /> is a rare drop
                from any enemy that isn't a boss. Double-click it to start the
                quest before you go after an Efreet.
              </p>
            </Step>
            <Step
              title="Equip Charming Shot"
              pictures={[
                {
                  name: "efreet-books",
                  size: [436, 227],
                  alt: "Skills of five raiders. Both Archers have three copies of Charming Shot",
                  caption:
                    "Two Archers with three copies of Charming Shot each.",
                },
              ]}
            >
              <p>
                Give <ItemLink id="SkillbookCharmingShot" /> to an Archer. The
                more copies you equip, the better your chances, so fill several
                skill slots and use a second Archer if you can.
              </p>
            </Step>
            <Step title="Pick a harder farm">
              <p>
                Archers use Charming Shot on whatever they're attacking, which
                is often another monster. On an easy <a href="/farms/">farm</a>,
                the Efreet dies before they get to it. Pick a farm where
                monsters survive for a while, and turn off Automatic Farm Map
                Increase so you stay there.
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
                Use <ItemLink id="SummonEfreet" />, which has a 10-minute
                cooldown. If you don't have one, just keep farming. Every five
                minutes, there's a 15% chance that an Efreet shows up. It leaves
                after five minutes.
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
                Keep fighting until an Archer charms the Efreet. It then stays
                on your side for{" "}
                {items.SkillbookCharmingShot.options.buffDuration} seconds. As
                soon as it buffs one of your raiders, the quest is done. If it
                dies or leaves first, try again with the next one.
              </p>
            </Step>
          </ol>
        </section>
      </div>
    </>
  );
}

export const questGuides: Partial<Record<string, () => ReactNode>> = {
  TrickAnEfreet,
};
