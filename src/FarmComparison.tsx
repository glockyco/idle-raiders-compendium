import { clearRewards } from "./farms.ts";
import { FirstClear } from "./FarmRewards";
import { useState } from "react";
import { farmAccess } from "./save-progress.ts";
import { get } from "./index.ts";
import { baseRates, farmLevels } from "./farms.ts";
import { fmt } from "./rules.ts";
import { ItemLink, pct, useSite } from "./ui";

export function FarmComparison({ ready }: { ready: boolean }) {
  const { stock } = useSite();
  const frontier = stock?.progress?.frontier ?? 1;
  const start = Math.min(farmLevels.length - 1, Math.max(1, frontier - 1));
  const [pair, pick] = useState<number[]>(() =>
    !ready ? [1, 2] : (history.state?.farmPair ?? [start, start + 1]),
  );
  const [rates, measure] = useState<Record<number, string>>(() =>
    !ready ? {} : (history.state?.farmRates ?? {}),
  );
  const chosen = pair.map((n) => farmLevels[n - 1]);
  const values = chosen.map((f) => baseRates(f, rates[f.level] ?? ""));
  const reference = values[0] ? 0 : 1;
  const target = 1 - reference;
  const measured = values[reference];
  function row(
    title: string,
    render: (f: (typeof farmLevels)[number], j: number) => React.ReactNode,
  ) {
    return (
      <div className="farmMetric">
        <span>{title}</span>
        {chosen.map((f, j) => (
          <div key={j}>{render(f, j)}</div>
        ))}
      </div>
    );
  }
  return (
    <details className="farmCompare">
      <summary>Compare two farms</summary>
      {row("Farm", (f, j) => {
        const page = get("Farms", f.mapKey);
        return (
          <>
            <select
              aria-label={"Farm " + (j + 1)}
              value={f.level}
              onChange={(e) => {
                const selected = pair.slice();
                selected[j] = Number(e.target.value);
                pick(selected);
                history.replaceState(
                  { ...history.state, farmPair: selected },
                  "",
                );
              }}
            >
              {farmLevels.map((x) => (
                <option
                  key={x.level}
                  value={x.level}
                  disabled={x.level === pair[1 - j]}
                >
                  {x.level} · {x.name}
                </option>
              ))}
            </select>
            <a href={page.path} data-no-preview="">
              <img alt="" src={"/art/" + page.icon} />
              {page.name}
            </a>
            {stock?.progress && (
              <small>{farmAccess(stock.progress, f.level)}</small>
            )}
          </>
        );
      })}
      {row("HP per enemy", (f) => fmt(f.maxHp))}
      {row("Damage", (f) => fmt(f.damage))}
      {row("Base enemy slots", (f) => f.cap)}
      {row("XP per kill", (f) => fmt(f.xpBounty))}
      {row("Gold per kill", (f) => fmt(f.goldBounty))}
      {row("First clear", (f) => (
        <FirstClear level={f.level} />
      ))}
      {chosen.some((f) => clearRewards(f.level).pending) &&
        row("Claim at reset", (f) => {
          const { pending } = clearRewards(f.level);
          return pending ? fmt(pending) + " Ancient Artifacts" : "—";
        })}
      {row("Map drop", (f) =>
        f.drop ? (
          <>
            <ItemLink id={f.drop} />
            <small>{pct(f.chance!)} per loot roll</small>
          </>
        ) : (
          "—"
        ),
      )}
      <p>
        Enter the kills per minute you measured on each farm. Hourly estimates
        use base rewards and exclude bonuses, events and clear rewards.
      </p>
      {row("Kills per minute", (f) => (
        <input
          aria-label={f.name + " kills per minute"}
          type="number"
          inputMode="decimal"
          min="0"
          step="any"
          placeholder="Kills/min"
          value={rates[f.level] ?? ""}
          onChange={(e) => {
            const next = { ...rates, [f.level]: e.target.value };
            measure(next);
            history.replaceState({ ...history.state, farmRates: next }, "");
          }}
        />
      ))}
      <div aria-live="polite">
        {row("Base XP per hour", (_, j) =>
          values[j] ? fmt(values[j].xp) : "—",
        )}
        {row("Base gold per hour", (_, j) =>
          values[j] ? fmt(values[j].gold) : "—",
        )}
        {measured && measured.xp > 0 && (
          <p>
            To match {chosen[reference].name} for XP, aim for{" "}
            <strong>
              {fmt(
                Math.ceil(
                  (measured.xp / (60 * chosen[target].xpBounty)) * 100,
                ) / 100,
              )}{" "}
              kills per minute
            </strong>{" "}
            on {chosen[target].name}.
          </p>
        )}
      </div>
    </details>
  );
}
