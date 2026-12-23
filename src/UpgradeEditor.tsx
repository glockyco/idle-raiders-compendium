import {
  type Upgrade,
  rankLimit,
  upgrades,
} from "./rules.ts";
import { useSite, Link, Icon } from "./ui";
import { upgradePages, upgradeBonus } from "./town";
import { get } from "./index.ts";

const upgradeGroups = [
  ["All raiders", ["inn", "forge", "armor", "well", "obelisk"]],
  ["Class bonuses", ["warrior", "archer", "priest", "mage", "monument"]],
  ["Permanent upgrades", ["energy", "speed"]],
] as const;
function UpgradeRow({ id }: { id: Upgrade }) {
  const { p, change } = useSite();
  const building = upgradePages[id] ? get("Buildings", upgradePages[id]) : null;
  const name =
    building?.name ??
    (id === "speed" ? "Increased movement speed" : "Increased energy points");
  const rank = p[id],
    max = rankLimit(id);
  const [, stat] = upgrades[id];
  const info = "bonus-" + id;
  return (
    <div className="rankRow">
      {building ? (
        <Link page={building} />
      ) : (
        <span className="rankName">
          <Icon id={id === "speed" ? "up_raider_runspeed" : "up_max_energy"} />
          {name}
        </span>
      )}
      <span id={info} className="rankEffect">
        {stat} <b className={rank ? "boost" : ""}>{upgradeBonus(id, rank)}</b>{" "}
        {rank > max ? (
          <strong role="alert">Above game limit</strong>
        ) : rank === max ? (
          <small>Max rank</small>
        ) : (
          <small>Next {upgradeBonus(id, rank + 1)}</small>
        )}
      </span>
      <label className="rankSelect">
        <select
          aria-label={name + " rank"}
          aria-describedby={info}
          value={rank}
          onChange={(e) => change({ ...p, [id]: Number(e.target.value) })}
        >
          {rank > max && (
            <option disabled value={rank}>
              {rank}
            </option>
          )}
          {Array.from({ length: max + 1 }, (_, n) => (
            <option key={n} value={n}>
              {n} / {max}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
export function UpgradeEditor() {
  return (
    <div className="rankGroups">
      {upgradeGroups.map(([title, keys]) => (
        <section key={title}>
          <h2>{title}</h2>
          <div>
            {keys.map((id) => (
              <UpgradeRow key={id} id={id} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
