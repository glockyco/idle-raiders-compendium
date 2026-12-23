import { get } from "./index.ts";
import type { pelts } from "./progression.ts";
import { ItemSource } from "./ItemSource";
import { Link } from "./ui";

type Events = (typeof pelts)[number]["events"];
export function PeltSource({ events }: { events: Events }) {
  const maps = [...new Set(events.flatMap((e) => e.maps))];

  return (
    <ItemSource page={get("Mechanics", "Adventures")} note={maps.join(" · ")}>
      <details className="peltEvents">
        <summary>How to get it during a trip</summary>
        {[false, true].map((local) => {
          const groups = new Map<string, Events>();
          for (const e of events)
            if (e.local === local)
              groups.set(e.title, [...(groups.get(e.title) ?? []), e]);
          const rows = Array.from(groups);
          if (!rows.length) return null;
          return (
            <div className="hideGroup" key={String(local)}>
              {local && (
                <p>
                  These events give a hide from the map. You may get a different
                  hide if the map has several.
                </p>
              )}
              {rows.map(([title, entries]) => {
                const e = entries[0];
                return (
                  <div key={title}>
                    <strong>{title}</strong>
                    {e.only && (
                      <>
                        {" "}
                        · <Link page={get("Mercenaries", e.only)} /> only
                      </>
                    )}
                    <div>
                      {entries
                        .map((r) =>
                          r.stage
                            ? "Win stage " + r.stage
                            : r.chance === 100
                              ? "Win the event"
                              : r.chance + "% base chance on a win",
                        )
                        .join(" · ")}
                    </div>
                    {maps.length > 1 && <small>{e.maps.join(" · ")}</small>}
                  </div>
                );
              })}
            </div>
          );
        })}
      </details>
    </ItemSource>
  );
}
