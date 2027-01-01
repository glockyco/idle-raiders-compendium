import { useState } from "react";
import "./highFarms.css";
import { FirstClear } from "./FarmRewards";
import { farmAt } from "./farms.ts";
import { get, product } from "./index.ts";
import { data } from "./rules.ts";
import { Table } from "./Table";
import { Link } from "./ui";

const maps = data.farms.length;
/** What changes once every map has been played. */
export function HighFarms() {
  const [input, edit] = useState("100");
  const level = Number(input);
  const valid = Number.isInteger(level) && level >= 1 && level <= 1e6;
  return (
    <section className="highFarms" aria-labelledby="above-67">
      <h2 id="above-67" tabIndex={-1}>
        Farm levels above {maps}
      </h2>
      <p>
        After level {maps}, the maps start over. The enemies are stronger, but
        they drop the same items.
      </p>
      <p>
        From level 100 on, you have 75 seconds to get the kills for the next
        level. When the time is up, your kills go back to 0.{" "}
        <Link
          plain
          page={product("PermanentUpgradeItem12")}
          label="Longer farm map timer"
        />{" "}
        gives you more time.
      </p>
      <label>
        Farm level{" "}
        <input
          type="number"
          min={1}
          max={1e6}
          value={input}
          onChange={(e) => edit(e.target.value)}
        />
      </label>
      {valid && (
        <Table cols={["Map", "First clear"]}>
          <tr>
            <td>
              <Link page={get("Farms", farmAt(level).mapKey)} />
            </td>
            <td>
              <FirstClear level={level} />
            </td>
          </tr>
        </Table>
      )}
    </section>
  );
}
