import { useState } from "react";
import { Cite } from "./Cite";
import { get } from "./index.ts";
import { resetCost } from "./progression.ts";
import { cost } from "./researchCost.ts";
import { data, fmt } from "./rules.ts";
import {
  farmArtifacts,
  raidArtifacts,
  routeArtifacts,
} from "./runArtifacts.ts";
import { Table } from "./Table";
import { Link, Num } from "./ui";

const name = (id: string) => data.raids.find((r) => r.id === id)!.name;

export function RunArtifacts() {
  const [raid, setRaid] = useState("FrozenCoast");
  const [farm, setFarm] = useState(10);
  const total = routeArtifacts(raid) + farmArtifacts(farm);
  return (
    <section style={{ marginTop: "var(--section-gap)" }}>
      <h2 id="run" tabIndex={-1}>
        What is a run worth?
      </h2>
      <div className="calculatorRow">
        <label>
          Last raid you clear
          <select value={raid} onChange={(e) => setRaid(e.target.value)}>
            {data.chain
              .filter((c) => c.artifacts > 0)
              .map((c) => (
                <option key={c.raid} value={c.raid}>
                  {name(c.raid)}
                </option>
              ))}
          </select>
        </label>
        <Num
          name="Farm level you unlock"
          n={farm}
          min={1}
          max={10000}
          set={setFarm}
        />
        <strong aria-live="polite">
          {fmt(total)} Artifacts for {fmt(resetCost(total))} gold
        </strong>
      </div>
      <p>
        This counts every raid on the way to that one and the rewards for farm
        levels 10, 20, 30 and so on. The first{" "}
        <Link plain page={get("Mechanics", "WAIR")} label="WAIR" /> costs{" "}
        {fmt(cost(0).Wisdom)} Wisdom, so{" "}
        {total
          ? total >= cost(0).Wisdom
            ? "this run pays for it."
            : "you need " +
              fmt(Math.ceil(cost(0).Wisdom / total)) +
              " runs like this."
          : "this run doesn't get you there."}
      </p>
      <h2>When do players reset?</h2>
      <p>
        Reset when you can't beat the next raid, or when enemies on the farm
        take several hits and you slow down. Early on, unlock farm level 10
        first, but don't fight your way to level 20.{" "}
        <Cite from={["resetGuide"]} />
      </p>
    </section>
  );
}

export function RaidArtifactTable() {
  return (
    <Table cols={["Raid", "Artifacts after each reset", "Unlocks"]}>
      {data.chain.map((c) => {
        const { each, fights, all } = raidArtifacts(c.raid);
        return (
          <tr key={c.raid}>
            <td>
              <Link page={get("Raids", c.raid)} />
            </td>
            <td>
              {fmt(all)}
              {fights > 1 && (
                <small>
                  {" "}
                  ({fights} × {fmt(each)})
                </small>
              )}
            </td>
            <td>
              <span className="linkList">
                {c.unlocks.map((k) => (
                  <Link key={k} page={get("Raids", k)} />
                ))}
              </span>
            </td>
          </tr>
        );
      })}
    </Table>
  );
}
