import { Table } from "./Table";
import { fmt, rankLimit, upgrades, type Upgrade } from "./rules";
import { placementGold, upgradeBonus, upgradePages } from "./town";
import { useSite } from "./ui";
import "./referenceAction.css";

export function BuildingBonus({ id }: { id: string }) {
  const { p, focusEditor } = useSite();
  const key = Object.keys(upgradePages).find((k) => upgradePages[k] === id) as
    | Upgrade
    | undefined;
  if (!key) return null;
  const rank = p[key],
    max = rankLimit(key),
    stat = upgrades[key][1];
  const placements = key === "inn" || key === "well";
  return (
    <>
      <div className="referenceAction">
        <div>
          <strong>
            Draft rank · {rank} / {max}
          </strong>
          <span>
            {stat} <b>{upgradeBonus(key, rank)}</b>
          </span>
        </div>
        {rank < max && (
          <div>
            Next {upgradeBonus(key, rank + 1)}
            {placements && " for " + fmt(placementGold(rank)) + " gold"}
          </div>
        )}
        <a
          href="/party/"
          onClick={() => focusEditor({ tab: "Town & bonuses" })}
        >
          Edit town bonuses in the party planner&nbsp;→
        </a>
      </div>
      {placements && (
        <>
          <h2>Cost by placement</h2>
          <Table numeric cols={["Building", "Gold", "Total bonus"]}>
            {Array.from({ length: max }, (_, i) => (
              <tr key={i}>
                <th scope="row">
                  {i + 1}
                  {i + 1 === rank && " · Draft"}
                </th>
                <td>{fmt(placementGold(i))}</td>
                <td>{upgradeBonus(key, i + 1)}</td>
              </tr>
            ))}
          </Table>
        </>
      )}
    </>
  );
}
