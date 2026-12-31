import { pieces, sets } from "./rules.ts";
import { get } from "./index.ts";
import { Link, useSite } from "./ui";

export function PartySets() {
  const { p } = useSite();
  const active = Object.entries(sets).filter(([, set]) => pieces(p, set) > 0);
  return (
    <section className="partySets">
      <h3>Party sets</h3>
      {active.length ? (
        <ul>
          {active.map(([id, set]) => {
            const n = pieces(p, set);
            return (
              <li key={id}>
                <Link plain page={get("Sets", id)} />
                <span className="setBar" aria-hidden="true">
                  {set.ids.map((_, k) => (
                    <i key={k} data-on={k < n || undefined} />
                  ))}
                </span>
                {n}/{set.ids.length}
              </li>
            );
          })}
        </ul>
      ) : (
        <p>No set pieces equipped.</p>
      )}
    </section>
  );
}
