import { useState } from "react";
import { actor, classes, fillRoster, limits, raiderLabel } from "./rules.ts";
import { icons } from "./index.ts";
import { Icon, useSite } from "./ui";

export function RosterEditor({ index }: { index: number }) {
  const { p, change, focusEditor } = useSite();
  const { roster } = p;
  const [to, setTo] = useState(index);
  const full = roster.length === limits.reduce((a, b) => a + b, 0);
  const selected = raiderLabel(p, index);
  function apply(next: typeof roster, position: number) {
    change({ ...p, roster: next });
    focusEditor({ index: position, slot: 0 });
  }
  return (
    <div className="rosterEdit">
      <div className="row">
        <label>
          Move to position
          <select value={to} onChange={(e) => setTo(Number(e.target.value))}>
            {roster.map((_, k) => (
              <option key={k} value={k}>
                {k + 1} · {raiderLabel(p, k)}
              </option>
            ))}
          </select>
        </label>
        <button
          aria-label={"Move " + selected}
          disabled={index === to}
          onClick={() => {
            const next = roster.slice();
            next.splice(to, 0, ...next.splice(index, 1));
            apply(next, to);
          }}
        >
          Move
        </button>
      </div>
      <small>
        Equipment and skills move with the raider. Saved Armory assignments keep
        their original order.
      </small>
      <h3>{full ? "Roster full" : "Recruit a raider"}</h3>
      <div className="row recruits">
        {classes.map((role, k) => {
          const count = roster.filter((a) => a.role === role).length;
          const content = (
            <>
              <Icon id={"ui-" + icons[role]} />
              <span>{role}</span>
              <small>
                {count} / {limits[k]}
              </small>
            </>
          );
          return count === limits[k] ? (
            <div key={role}>{content}</div>
          ) : (
            <button
              key={role}
              aria-label={"Add " + role}
              onClick={() => apply([...roster, actor(role)], roster.length)}
            >
              {content}
            </button>
          );
        })}
      </div>
      {!full && (
        <button
          className="primary"
          onClick={() => apply(fillRoster(roster), index)}
        >
          Fill remaining positions
        </button>
      )}
      <p>
        {full
          ? "All four classes are at their limits."
          : "Each tent adds one raider of its class."}{" "}
        <a href="/mechanics/Roster/">Recruitment rules&nbsp;→</a>
      </p>
      <button
        disabled={roster.length === 1}
        onClick={() =>
          apply(
            roster.filter((_, k) => k !== index),
            Math.min(index, roster.length - 2),
          )
        }
      >
        Remove {selected}
      </button>
    </div>
  );
}
