import { type Party, raiderLabel } from "./rules.ts";
import { lowerBetter, statName } from "./equipment.ts";
import { partyImpact } from "./rosterChanges.ts";
import { Icon, displayStat, Link } from "./ui";
import { get, product } from "./index.ts";

// Keep loadout and location fixed so the comparison isolates the research.
export function WairImpact({
  party,
  from,
  to,
  town = false,
  exclude,
}: {
  party: Party;
  from: number;
  to: number;
  town?: boolean;
  exclude?: number;
}) {
  if (from === to) return null;
  return (
    <PartyImpact
      old={{ ...party, wair: from }}
      next={{ ...party, wair: to }}
      town={town}
      exclude={exclude === undefined ? [] : [exclude]}
      research
    />
  );
}

export function PartyImpact({
  old: party,
  next,
  town = false,
  exclude = [],
  research = false,
}: {
  old: Party;
  next: Party;
  town?: boolean;
  exclude?: number[];
  research?: boolean;
}) {
  const rows = partyImpact(party, next, town).flatMap(
    ({ i, before, after, gained, lost }) => {
      const actor = party.roster[i];
      const changed = exclude.includes(i)
        ? []
        : Object.keys(before).filter(
            (k) =>
              before[k] !== after[k] &&
              displayStat(k, before[k]) !== displayStat(k, after[k]),
          );
      if (!changed.length && !gained.length && !lost.length) return [];
      return [
        <div className="wairRow" key={i}>
          <strong>
            <Icon id={get("Classes", actor.role).icon} />
            {raiderLabel(party, i)}
          </strong>
          <div>
            {gained.map((g) => (
              <div className="skillChange" key={g.key + g.id}>
                <b className="statGain">Gains</b>
                <Link
                  page={product(g.id)}
                  label={product(g.id)?.name.replace(/^Skillbook: /, "")}
                />
              </div>
            ))}
            {lost.map((g) => (
              <div className="skillChange" key={g.key + g.id}>
                <b className="statLoss">Loses</b>
                <Link
                  page={product(g.id)}
                  label={product(g.id)?.name.replace(/^Skillbook: /, "")}
                />
              </div>
            ))}
            {changed.map((k) => (
              <div key={k}>
                <span>{statName(k)}</span>
                <span>
                  {displayStat(k, before[k])} →{" "}
                  <b
                    className={
                      lowerBetter(k) === after[k] < before[k]
                        ? "statGain"
                        : "statLoss"
                    }
                  >
                    {displayStat(k, after[k])}
                  </b>
                </span>
              </div>
            ))}
          </div>
        </div>,
      ];
    },
  );
  const other = exclude.length > 0 && research;
  if (!rows.length)
    return other || !research ? null : (
      <p className="muted">
        No change to the displayed stats with the current equipment.
      </p>
    );
  return (
    <details className="wairImpact">
      <summary>
        {research ? (
          <>
            WAIR {party.wair} → {next.wair}
          </>
        ) : (
          "Stat and skill changes"
        )}{" "}
        · {rows.length} {other ? "other " : ""}
        {rows.length === 1 ? "raider" : "raiders"} affected
      </summary>
      {rows}
    </details>
  );
}
