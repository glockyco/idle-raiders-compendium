import { useState, type ReactNode } from "react";
import { farmLevels } from "./farms.ts";
import { GameWindow } from "./GameWindow";
import { get, product } from "./index.ts";
import { fmt, offline } from "./rules.ts";
import { Table } from "./Table";
import { Icon, Link, Num, PageIcon } from "./ui";
import { usePreview } from "./usePreview";
import "./idleGuide.css";

function Slider({
  name,
  n,
  min = 1,
  max,
  set,
  children,
}: {
  name: string;
  n: number;
  min?: number;
  max: number;
  set: (n: number) => void;
  children: ReactNode;
}) {
  return (
    <label className="idleSlider">
      <span>
        {name} <strong>{children}</strong>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={n}
        onChange={(e) => set(e.target.valueAsNumber)}
      />
    </label>
  );
}

const upgrade = (id: string) => product("PermanentUpgradeItem" + id).path;
const parts: {
  name: string;
  icon: ReactNode;
  href?: string;
  open?: string;
  closed?: string;
}[] = [
  {
    name: "Items",
    icon: <PageIcon page={product("Tier8ArtifactMageStaff")} />,
  },
  {
    name: "Artifacts",
    icon: <Icon id="ui-raid" />,
    href: upgrade("11"),
    open: "Needs Forbidden Knowledge",
  },
  { name: "Raids", icon: <Icon id="ui-sword" />, open: "Needs Auto raid" },
  {
    name: "Mine",
    icon: <PageIcon page={get("Buildings", "MiningCave")} />,
    href: get("Buildings", "MiningCave").path,
    closed: "Yes",
  },
  {
    name: "Adventures",
    icon: <PageIcon page={get("Mechanics", "Adventures")} />,
    href: get("Mechanics", "Adventures").path,
    closed: "Yes",
  },
  {
    name: "Taxes",
    icon: <Icon id="ui-coin" />,
    href: upgrade("24"),
    closed: "Needs Tax collector overtime",
  },
];

function Side({
  open,
  farm,
  xp,
  gold,
}: {
  open: boolean;
  farm: (typeof farmLevels)[number];
  xp: number;
  gold: number;
}) {
  return (
    <GameWindow
      title={open ? "Game open" : "Game closed"}
      className={"wideWindow idleSide " + (open ? "idleOpen" : "idleClosed")}
    >
      <img
        className="idleMap"
        alt=""
        src={"/art/farm-" + farm.mapKey + ".webp"}
      />
      <div className="idleTotals">
        <div>
          <Icon id="ui-xp" />
          <span>
            <strong>{fmt(xp)}</strong> XP
          </span>
        </div>
        <div>
          <Icon id="ui-coin" />
          <span>
            <strong>{fmt(gold)}</strong> gold
          </span>
        </div>
      </div>
      <ul className="idleParts">
        {parts.map(({ name, icon, href, open: whenOpen, closed }) => {
          const detail = open ? (whenOpen ?? "Yes") : (closed ?? "No");
          const body = (
            <>
              {icon}
              <strong>{name}</strong>
              <small>{detail}</small>
            </>
          );
          return (
            <li key={name} data-off={(!open && !closed) || undefined}>
              {href && (open || closed) ? (
                <a href={href}>{body}</a>
              ) : (
                <div>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </GameWindow>
  );
}

export function IdleGuide({ current }: { current: number }) {
  const [hours, setHours] = useState(8),
    [level, setLevel] = usePreview(current),
    [farmLevel, setFarm] = useState(7),
    [rate, setRate] = useState(60);
  const farm = farmLevels[farmLevel - 1] ?? farmLevels[0];
  // Increased monster count adds up to five enemies to every farm.
  const most = Math.floor(((farm.cap + 5) * 60) / farm.respawn),
    kills = Math.min(rate, most) * 60 * hours;
  const closed = offline(hours * 3600, level);
  return (
    <>
      <p className="idleLead">
        Leave the game open if you can. You can minimize it, but don't let your
        computer sleep.
      </p>
      <div className="idleControls">
        <Slider name="Time away" n={hours} max={72} set={setHours}>
          {hours} {hours === 1 ? "hour" : "hours"}
        </Slider>
        <Slider
          name="Kills per minute"
          n={Math.min(rate, most)}
          max={most}
          set={setRate}
        >
          {Math.min(rate, most)}
        </Slider>
        <Num
          name="Farm level"
          n={farmLevel}
          min={1}
          max={farmLevels.length}
          set={setFarm}
        />
        <Num name="Raider level (closed)" n={level} min={1} set={setLevel} />
      </div>
      <p>
        Check your kills in the{" "}
        <Link plain page={get("Mechanics", "Meters")} label="Income Meter" />.
        Bonuses and taxes aren't included.
      </p>
      <div className="idleSides">
        <Side
          open
          farm={farm}
          xp={kills * farm.xpBounty}
          gold={kills * farm.goldBounty}
        />
        <Side open={false} farm={farm} xp={closed.xp} gold={closed.gold} />
      </div>
      <h2 id="overnight" tabIndex={-1}>
        Before you leave
      </h2>
      <div className="idleSteps">
        <section>
          <h3>Keep your computer awake</h3>
          <p>
            Turn off sleep mode in your computer's settings. You can minimize
            the game or turn off the screen.
          </p>
        </section>
        <section>
          {/* Measured in the game with the same party on farms 4, 7, 10, 29 and 43. */}
          <h3>Stay on an easy farm</h3>
          <p>
            For gold and drops, stay on{" "}
            <Link plain page={get("Farms", "desert1")} label="farm level 7" />.
            It has ten weak enemies on a small map, so your raiders walk little
            and kill a lot. Extract its staves for metals and some Obsidian.
          </p>
          <p>
            <Link
              plain
              page={get("Farms", "dawnfortressbasement1")}
              label="Farm level 10"
            />{" "}
            only gets you more kills once most enemies there die in one or two
            hits. Higher levels give more XP per kill, but not more gold.
          </p>
        </section>
        <section>
          <h3>Or climb with a limit</h3>
          <p>
            Build the <Link plain page={get("Buildings", "WarTent")} /> and open
            Tactics. Set "When no raid is left" to "Farm a set map level", enter
            the highest level you want and turn on Auto raid. The further you
            climb, the more gold your next reset costs.
          </p>
        </section>
      </div>
      <details>
        <summary>How much do you get while the game is closed?</summary>
        <p>
          You get 1,000 gold per hour.{" "}
          {level < 50 ? (
            <>
              In the first 20 hours, you get {fmt(offline(72000, level).xp)} XP
              in total. After that, you get 5,000 XP per hour.
            </>
          ) : (
            "You also get 5,000 XP per hour."
          )}{" "}
          You have to be away for at least 30 seconds, and it stops after seven
          days.
        </p>
        <Table numeric cols={["Time away", "Gold", "XP"]}>
          {[1, 8, 20, 24, 72, 168].map((h) => {
            const totals = offline(h * 3600, level);
            return (
              <tr key={h}>
                <td>
                  {h} {h === 1 ? "hour" : "hours"}
                </td>
                <td>{fmt(totals.gold)}</td>
                <td>{fmt(totals.xp)}</td>
              </tr>
            );
          })}
        </Table>
      </details>
    </>
  );
}
