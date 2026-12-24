import { useState } from "react";
import { expertiseXp, killExpertise, raiderXp, xpBetween } from "./levels.ts";
import { get } from "./index.ts";
import { fmt } from "./rules.ts";
import { Table } from "./Table";
import { Link, Num, RankSelect, useSite } from "./ui";
import { usePreview } from "./usePreview";

function useLevels(start: number) {
  const [from, setFrom] = usePreview(start);
  const [target, setTarget] = useState<number>();
  const to = Math.max(from + 1, target ?? from + 1);
  return { from, to, setFrom, setTarget };
}

function LevelTable({
  cost,
  rows,
}: {
  cost: (level: number) => number;
  rows: number[];
}) {
  return (
    <Table numeric cols={["Level", "XP to next level", "Total from level 1"]}>
      {rows.map((level) => (
        <tr key={level}>
          <td>{level}</td>
          <td>{fmt(cost(level))}</td>
          <td>{fmt(xpBetween(cost, 1, level))}</td>
        </tr>
      ))}
    </Table>
  );
}

export function RaiderLevels() {
  const { p } = useSite();
  const { from, to, setFrom, setTarget } = useLevels(p.level);
  return (
    <>
      <p>
        All your raiders share one level. Enemies give you XP when you defeat
        them, and you also earn some while you're{" "}
        <Link plain page={get("Mechanics", "Offline")} label="offline" />.
      </p>
      <div className="calculatorRow">
        <Num name="Current level" min={1} max={999} n={from} set={setFrom} />
        <Num
          name="Target level"
          min={from + 1}
          max={1000}
          n={to}
          set={setTarget}
        />
      </div>
      <p role="status">
        You need <strong>{fmt(xpBetween(raiderXp, from, to))} XP</strong> to get
        from level {from} to {to}.
      </p>
      <h2>XP per level</h2>
      <p>
        Levels get much more expensive at level 50. The step from 49 to 50 costs{" "}
        {fmt(raiderXp(49))} XP, and the step from 50 to 51 costs{" "}
        {fmt(raiderXp(50))}.
      </p>
      <LevelTable
        cost={raiderXp}
        rows={[
          1, 5, 10, 20, 30, 40, 49, 50, 51, 55, 60, 70, 80, 90, 100, 125, 150,
          200,
        ]}
      />
    </>
  );
}

export function ExpertiseLevels() {
  const { from, to, setFrom, setTarget } = useLevels(1);
  const [tiers, setTiers] = useState(0);
  const [training, setTraining] = useState(0);
  return (
    <>
      <p>
        Each <a href="/mercenaries/">mercenary</a> has their own Expertise. The
        first level already takes {fmt(expertiseXp(1))} XP.
      </p>
      <div className="calculatorRow">
        <Num
          name="Current Expertise"
          min={1}
          max={999}
          n={from}
          set={setFrom}
        />
        <Num
          name="Target Expertise"
          min={from + 1}
          max={1000}
          n={to}
          set={setTarget}
        />
      </div>
      <p role="status">
        They need <strong>{fmt(xpBetween(expertiseXp, from, to))} XP</strong> to
        get from Expertise {from} to {to}.
      </p>
      <h2>How mercenaries earn Expertise</h2>
      <p>
        Hire a mercenary and keep them alive on the map where your party fights.
        They get XP for every enemy defeated there. You can also send
        mercenaries you haven't hired on{" "}
        <Link plain page={get("Mechanics", "Adventures")} label="adventures" />.
      </p>
      <p>
        Defeated enemies give 10% more Expertise XP for each raid tier you've
        completed, counting up from tier 1. You don't need the optional raids
        for this. You keep this bonus after a{" "}
        <Link plain page={get("Mechanics", "Reset")} label="soft reset" />.
        Mercenary Training adds 25% per level and is one of the{" "}
        <Link
          plain
          page={get("Mechanics", "Wisdom")}
          label="Ancient Wisdom upgrades"
        />
        .
      </p>
      <div className="calculatorRow">
        <label className="numberField">
          Completed raid tiers
          <RankSelect
            name="Completed raid tiers"
            max={16}
            n={tiers}
            set={setTiers}
          />
        </label>
        <label className="numberField">
          Mercenary Training
          <RankSelect
            name="Mercenary Training"
            max={25}
            n={training}
            set={setTraining}
          />
        </label>
      </div>
      <p role="status">
        An enemy worth 1,000 XP gives each mercenary{" "}
        <strong>
          {fmt(killExpertise(1000, tiers, training))} Expertise XP
        </strong>
        .
      </p>
      <h2>XP per level</h2>
      <LevelTable
        cost={expertiseXp}
        rows={[
          1, 5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 99, 100, 125, 150, 200,
        ]}
      />
    </>
  );
}
