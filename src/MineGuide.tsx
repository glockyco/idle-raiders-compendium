import { useState } from "react";
import {
  mineOutput,
  mineUpgrades,
  newMine,
  workerLimit,
  type Mine,
  type MineLevels,
} from "./mine.ts";
import { ResourceName } from "./ResourceCost";
import { get } from "./index.ts";
import { fmt } from "./rules.ts";
import { numericColumn, Table } from "./Table";
import { Icon, Link, LinkedText, Num, RankSelect, useSite } from "./ui";
import { usePreview } from "./usePreview";

const amount = (n: number) => fmt(n < 10 ? +n.toFixed(2) : Math.round(n));

export function MineGuide() {
  const { p, stock } = useSite();
  const [rank, setRank] = usePreview(p.wair);
  const saved = stock?.progress?.mine ?? newMine;
  const [edits, edit] = useState<Partial<Mine>>({});
  const mine = { ...saved, workers: saved.workers || 1, ...edits };
  function setLevel(key: keyof MineLevels, n: number) {
    // Hire a worker for each new shaft and let one go when it closes.
    const workers =
      key === "shafts"
        ? Math.max(1, mine.workers + n - mine.shafts)
        : mine.workers;
    edit({ ...edits, workers, [key]: n });
  }
  const { need, obsidian, metals, stones, wages, hours } = mineOutput(
    rank,
    mine,
  );
  const rows: [string, number][] = [
    ["Obsidian", obsidian],
    ["VariousMetals", metals],
    ["MysteryStone", stones],
  ];
  return (
    <>
      <h2>What does the mine produce?</h2>
      <p>
        Output grows with your{" "}
        <Link plain page={get("Mechanics", "WAIR")} label="WAIR rank" />. Five{" "}
        <Link plain page={get("Mechanics", "Workers")} label="workers" /> fit at
        first. Four farms each hide one more.
      </p>
      <div className="calculatorRow">
        <Num name="Current WAIR rank" max={1000000} n={rank} set={setRank} />
        <label className="numberField">
          Workers
          <RankSelect
            name="Workers"
            n={mine.workers}
            min={1}
            max={workerLimit(mine.shafts)}
            set={(workers) => edit({ ...edits, workers })}
          />
        </label>
      </div>
      <h2>Mine upgrades</h2>
      <p>
        You buy these for your Mining Cave with gold and{" "}
        <Link
          plain
          page={get("Mechanics", "Reset")}
          label="Ancient Artifacts"
        />
        .
      </p>
      <div className="mineUpgrades">
        <Table
          cols={["Upgrade", "Each level adds", numericColumn("Your level")]}
        >
          {mineUpgrades.map(({ key, icon, name, effect, levels }) => (
            <tr key={key}>
              <td>
                <span className="entityLink">
                  <Icon id={icon} />
                  {name}
                </span>
              </td>
              <td id={"mine-" + key}>
                <LinkedText parts={effect} />
              </td>
              <td className="numericCell">
                <RankSelect
                  name={name + " level"}
                  info={"mine-" + key}
                  n={mine[key]}
                  max={levels}
                  set={(n) => setLevel(key, n)}
                />
              </td>
            </tr>
          ))}
        </Table>
      </div>
      <h2>Output</h2>
      <Table numeric cols={["Resource", "Per hour", "Per day"]}>
        {rows
          .filter(([, n]) => n > 0)
          .map(([item, n]) => (
            <tr key={item}>
              <td>
                <ResourceName item={item} />
              </td>
              <td>{amount(n)}</td>
              <td>{amount(n * 24)}</td>
            </tr>
          ))}
        <tr>
          <td>
            <span className="entityLink">
              <Icon id="ui-coin" />
              Wages in gold
            </span>
          </td>
          <td>{fmt(wages)}</td>
          <td>{fmt(wages * 24)}</td>
        </tr>
      </Table>
      <p>
        The {fmt(need)} Obsidian for WAIR rank {fmt(rank + 1)} take{" "}
        <strong>{fmt(+(hours / 24).toFixed(1))} days</strong> and{" "}
        {fmt(Math.round(hours * wages))} gold in wages.
      </p>
      <p>
        The wait is the same at every rank. The mine also runs{" "}
        <Link plain page={get("Mechanics", "Offline")} label="offline" />.
      </p>
      <p>
        Lucky Strike rolls once per hour of work. Five workers get a roll every
        12 minutes.
      </p>
    </>
  );
}
