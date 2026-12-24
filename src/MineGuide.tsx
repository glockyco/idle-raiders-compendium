import { useState } from "react";
import {
  maxWorkers,
  mineOutput,
  mineUpgrades,
  newMine,
  type Mine,
} from "./mine.ts";
import { ResourceName } from "./ResourceCost";
import { get } from "./index.ts";
import { fmt } from "./rules.ts";
import { Table } from "./Table";
import { Link, LinkedText, Num, useSite } from "./ui";
import { usePreview } from "./usePreview";

const amount = (n: number) => fmt(n < 10 ? +n.toFixed(2) : Math.round(n));

export function MineGuide() {
  const { p, stock } = useSite();
  const [rank, setRank] = usePreview(p.wair);
  const saved = stock?.progress?.mine ?? newMine;
  const [edits, edit] = useState<Partial<Mine>>({});
  const mine = { ...saved, workers: saved.workers || 1, ...edits };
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
        Enter your{" "}
        <Link plain page={get("Mechanics", "WAIR")} label="WAIR rank" /> and how
        many <Link plain page={get("Mechanics", "Workers")} label="workers" />{" "}
        you have.
      </p>
      <div className="calculatorRow">
        <Num name="Current WAIR rank" max={1000000} n={rank} set={setRank} />
        <Num
          name="Workers"
          min={1}
          max={maxWorkers}
          n={mine.workers}
          set={(workers) => edit({ ...edits, workers })}
        />
      </div>
      <h3>Mine upgrades</h3>
      <p>
        You buy these for your Mining Cave with gold and{" "}
        <Link
          plain
          page={get("Mechanics", "Reset")}
          label="Ancient Artifacts"
        />
        . Each level adds the bonus shown.
      </p>
      <ul className="mineUpgrades">
        {mineUpgrades.map(({ key, name, effect, levels }) => (
          <li key={key}>
            <div>
              <strong>{name}</strong>
              <span>
                <LinkedText parts={effect} />
                {key === "shafts" &&
                  ", up to " +
                    levels +
                    ". Count these workers in the field above."}
              </span>
            </div>
            {key !== "shafts" && (
              <Num
                name={"Level (max " + levels + ")"}
                context={name}
                max={levels}
                n={mine[key]}
                set={(n) => edit({ ...edits, [key]: n })}
              />
            )}
          </li>
        ))}
      </ul>
      <h3>Output</h3>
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
          <td>Wages</td>
          <td>{fmt(wages)} gold</td>
          <td>{fmt(wages * 24)} gold</td>
        </tr>
      </Table>
      <p>
        The {fmt(need)} Obsidian for{" "}
        <Link
          plain
          page={get("Mechanics", "WAIR")}
          label={"WAIR rank " + fmt(rank + 1)}
        />{" "}
        take <strong>{fmt(+(hours / 24).toFixed(1))} days</strong> and{" "}
        {fmt(Math.round(hours * wages))} gold in wages.
      </p>
      <p>
        The mine speeds up with your WAIR rank, so this wait stays the same. It
        also runs{" "}
        <Link plain page={get("Mechanics", "Offline")} label="offline" />.
      </p>
      <p>
        Lucky Strike rolls once per hour of work. Five workers get a roll every
        12 minutes.
      </p>
    </>
  );
}
