import type { ReactNode } from "react";
import { get } from "./index.ts";
import { items } from "./rules.ts";
import { Screenshot } from "./Screenshot";
import { ItemLink, Link } from "./ui";
import "./questGuide.css";

function Step({
  title,
  children,
  pictures,
}: {
  title: string;
  children: ReactNode;
  pictures?: ReactNode;
}) {
  return (
    <li>
      <div>
        <h3>{title}</h3>
        {children}
      </div>
      {pictures && <div className="stepPictures">{pictures}</div>}
    </li>
  );
}

function TrickAnEfreet() {
  return (
    <>
      <p>
        An Efreet is a red genie that visits your farm map and strengthens the
        monsters there. Charm it, and it strengthens your raiders instead.
      </p>
      <h2>Walkthrough</h2>
      <ol className="questSteps">
        <Step
          title="Read the scroll"
          pictures={
            <Screenshot
              name="efreet-quest"
              size={[970, 600]}
              phone={[508, 345]}
              alt="Quest Log with Trick an Efreet in progress"
            >
              The Quest Log lists the prophecy until you succeed.
            </Screenshot>
          }
        >
          <p>
            <ItemLink id="ProphecyScrollTrickAnEfreet" /> is a rare drop. Read
            it before you charm an Efreet, because the game forgets earlier
            tries when you close it.
          </p>
        </Step>
        <Step
          title="Equip Charming Shot"
          pictures={
            <Screenshot
              name="efreet-books"
              size={[424, 176]}
              alt="Four raiders with their skills. The Archer has three copies of Charming Shot"
            >
              This Archer has three copies of Charming Shot.
            </Screenshot>
          }
        >
          <p>
            Give an Archer <ItemLink id="SkillbookCharmingShot" />. Put copies
            into several skill slots and on a second Archer if you can. Then
            your chance to charm the Efreet is higher.
          </p>
        </Step>
        <Step title="Pick a harder farm map">
          <p>
            Your Archers charm the enemy they're shooting at, and that isn't
            always the Efreet. On an easy <a href="/farms/">farm map</a>, your
            raiders kill it within seconds. Choose a map where monsters survive
            for a while, and turn off Automatic Farm Map Increase so that your
            raiders stay there.
          </p>
        </Step>
        <Step
          title="Bring an Efreet"
          pictures={
            <Screenshot
              name="efreet-appears"
              size={[600, 330]}
              alt="A red Efreet next to the raiders on a farm map"
            >
              The Efreet comes to your raiders on its own.
            </Screenshot>
          }
        >
          <p>
            Use <ItemLink id="SummonEfreet" />. You can use it again after 10
            minutes. Without it, an Efreet has a 15% chance to appear every five
            minutes while you farm. It leaves after five minutes.
          </p>
        </Step>
        <Step
          title="Keep fighting until it's charmed"
          pictures={
            <>
              <Screenshot
                name="efreet-charmed"
                size={[600, 330]}
                alt="Pink hearts above the charmed Efreet"
              >
                Hearts rise when the Efreet is charmed.
              </Screenshot>
              <Screenshot
                name="efreet-strengthens"
                size={[600, 330]}
                alt="The charmed Efreet next to a Mage who glows blue"
              >
                The raiders with a blue glow just got its bonus.
              </Screenshot>
            </>
          }
        >
          <p>
            The charm lasts {items.SkillbookCharmingShot.options.buffDuration}{" "}
            seconds. The quest is complete as soon as the Efreet strengthens a
            raider next to it. If it dies or leaves first, try again with the
            next one.
          </p>
        </Step>
      </ol>
      <h2>Rewards</h2>
      <p>
        The quest itself gives no reward. The{" "}
        <Link
          plain
          page={get("Items", "SummonEfreet")}
          label="bonus from the Efreet"
        />{" "}
        stays on your raiders for 30 minutes.
      </p>
    </>
  );
}

export const questGuides: Partial<Record<string, () => ReactNode>> = {
  TrickAnEfreet,
};
