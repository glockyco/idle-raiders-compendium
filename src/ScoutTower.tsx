import { useLayoutEffect } from "react";
import { get } from "./index.ts";
import { data } from "./rules.ts";
import { ItemLink, Link } from "./ui";
import { useReferenceView } from "./useReferenceView";
import "./scoutTower.css";

const tiers: Record<string, Record<string, string[]>> = data.scoutTower;
const rarities = [
  ["artifact", "Artifact"],
  ["rare", "Rare"],
  ["uncommon", "Uncommon"],
  ["common", "Common"],
];

export function ScoutTower() {
  const [{ tier }, change] = useReferenceView("scoutTower", { tier: "1" });
  useLayoutEffect(() => {
    const linked = new URLSearchParams(location.search).get("tier");
    if (linked && tiers[linked] && !history.state?.scoutTower)
      change({ tier: linked });
  }, []);
  return (
    <>
      <p>
        Click the tower to see all items of a tier. Items you haven't found yet
        have a lock. Point at a lock to see where the item drops. Some locks
        also show one of its stats.
      </p>
      <h2>What's behind the locks?</h2>
      <p>
        These are all items in the same order as in the game. Count from left to
        right, with eight slots in each row.
      </p>
      <label>
        Tier{" "}
        <select value={tier} onChange={(e) => change({ tier: e.target.value })}>
          {Object.keys(tiers).map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <div className="towerSlots">
        {rarities
          .filter(([key]) => tiers[tier][key].length)
          .map(([key, title]) => (
            <section key={key}>
              <h3>{title}</h3>
              <ol>
                {tiers[tier][key].map((id) => (
                  <li key={id}>
                    <ItemLink id={id} />
                  </li>
                ))}
              </ol>
            </section>
          ))}
      </div>
      <p>
        <Link
          page={get("Loot", tier)}
          label={"See the drop chances of tier " + tier + " rewards\u00a0→"}
        />
      </p>
    </>
  );
}
