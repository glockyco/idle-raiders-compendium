import { ResourceCost } from "./ResourceCost";
import { useState } from "react";
import { guildCost } from "./guild.ts";
import { useSite } from "./ui";

export function GuildCost({
  upgrade: g,
}: {
  upgrade: Parameters<typeof guildCost>[0];
}) {
  const { stock } = useSite();
  const rank = stock?.progress?.guild?.[g.key];
  const [start, setStart] = useState(0),
    [goal, setGoal] = useState<number>();
  const from = rank ?? start;
  if (from === g.levels) return null;
  const target = Math.max(from + 1, goal ?? 0);
  const prices = guildCost(g, from, target, stock);
  const levels = Array.from({ length: g.levels + 1 }, (_, i) => (
    <option value={i} key={i}>
      {i}
    </option>
  ));
  return (
    <section className="costPanel guildBudget">
      <h2>Plan an upgrade</h2>
      <div className="costFields">
        {rank === undefined ? (
          <label>
            Current level{" "}
            <select
              value={from}
              onChange={(e) => setStart(Number(e.target.value))}
            >
              {levels.slice(0, -1)}
            </select>
          </label>
        ) : (
          <div className="savedField">
            Saved level<strong>{rank}</strong>
          </div>
        )}
        <label>
          Target level{" "}
          <select
            value={target}
            onChange={(e) => setGoal(Number(e.target.value))}
          >
            {levels.slice(from + 1)}
          </select>
        </label>
      </div>
      <div aria-live="polite">
        {prices.map(({ id, amount, have, missing }) => (
          <ResourceCost
            key={id}
            item={id === "gold" ? "Gold" : id}
            total={amount}
            available={have}
            missing={missing}
          />
        ))}
      </div>
    </section>
  );
}
