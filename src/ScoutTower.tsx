import { useLayoutEffect } from "react";
import { get, product } from "./index.ts";
import { data } from "./rules.ts";
import { PageIcon, Link } from "./ui";
import { useReferenceView } from "./useReferenceView";
import "./gameWindow.css";
import "./scoutTower.css";

const tiers: Record<string, Record<string, string[]>> = data.scoutTower;
const rarities = [
  ["artifact", "Artifact"],
  ["rare", "Rare"],
  ["uncommon", "Uncommon"],
  ["common", "Common"],
];
// The game draws 24 slots for each rarity.
const slots = 24;

// Looks like the window in the game, so that players find a locked item by
// its place instead of counting.
export function ScoutTower() {
  const [{ tier }, change] = useReferenceView("scoutTower", { tier: 1 });
  const last = Object.keys(tiers).length;
  useLayoutEffect(() => {
    const linked = new URLSearchParams(location.search).get("tier");
    if (linked && tiers[linked] && !history.state?.scoutTower)
      change({ tier: Number(linked) });
  }, []);
  return (
    <>
      <p>
        Click the tower to see all items of the tiers you've reached. Items you
        haven't found yet have a lock. Point at a lock to see where the item
        drops. Some locks also show one of the item's stats.
      </p>
      <h2>What's behind the locks?</h2>
      <p>
        Every item is in the same slot as in the game. Point at an item to see
        its stats, or click it to see how to get it.
      </p>
      <div className="gameWindow" role="group" aria-label="Scout Tower items">
        <div className="gameTitle">Scout Tower</div>
        <div className="towerTier">
          <button
            aria-label="Previous tier"
            disabled={tier === 1}
            onClick={() => change({ tier: tier - 1 })}
          />
          <select
            aria-label="Tier"
            value={tier}
            onChange={(e) => change({ tier: Number(e.target.value) })}
          >
            {Object.keys(tiers).map((t) => (
              <option key={t} value={t}>
                Tier {t}
              </option>
            ))}
          </select>
          <button
            aria-label="Next tier"
            disabled={tier === last}
            onClick={() => change({ tier: tier + 1 })}
          />
        </div>
        <div className="towerPanels">
          {rarities.map(([key, title]) => {
            const ids = tiers[tier][key];
            return (
              <section key={key} data-rarity={key}>
                <h3>
                  {title} <span>{ids.length}</span>
                </h3>
                <ol>
                  {ids.map((id) => {
                    const page = product(id)!;
                    return (
                      <li key={id}>
                        <a href={page.path} aria-label={page.name}>
                          <PageIcon page={page} />
                        </a>
                      </li>
                    );
                  })}
                  {Array.from({ length: slots - ids.length }, (_, i) => (
                    <li key={i} aria-hidden="true" />
                  ))}
                </ol>
              </section>
            );
          })}
        </div>
      </div>
      <p>
        <Link
          page={get("Loot", String(tier))}
          label={"See the drop chances of tier " + tier + " world drops\u00a0→"}
        />
      </p>
    </>
  );
}
