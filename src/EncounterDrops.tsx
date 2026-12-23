import { ownedCopies } from "./inventory.ts";
import { dropRequirement, rewardBlock } from "./rewardOdds.ts";
import { type Spawn, items, skillType, skillSummary, data } from "./rules.ts";
import { useSite, ItemLink, effect, pct } from "./ui";
import { numericColumn, Table } from "./Table";
import { get } from "./index.ts";
import { plans, bonus, bonusReaders } from "./progression.ts";

export function Drops({
  s,
  secondPhase,
  pair,
}: {
  s: Spawn;
  pair?: boolean;
  secondPhase: boolean;
}) {
  const { p, stock } = useSite();
  return (
    <div className="drops">
      <h2 id="drops" tabIndex={-1}>
        {pair
          ? "Drops after both bosses fall"
          : secondPhase
            ? "Second phase drops"
            : "Drops"}
      </h2>
      {s.loot.length ? (
        <>
          <Table
            cols={[
              "Item",
              "Type",
              "Effect · WAIR " + p.wair,
              numericColumn("Per roll"),
              ...(stock ? [numericColumn("Owned")] : []),
            ]}
          >
            {[...s.loot]
              .sort((a, b) => b.p - a.p)
              .map(({ id, p: chance }, idx) => {
                const item = items[id];
                const blocked = rewardBlock(id, stock);
                return (
                  <tr key={idx}>
                    <td>
                      <ItemLink id={id} />
                      {dropRequirement(id) && (
                        <small>{blocked ?? dropRequirement(id, stock)}</small>
                      )}
                    </td>
                    <td>
                      {item?.weapon === "1h"
                        ? "One-handed"
                        : item?.weapon === "2h"
                          ? "Two-handed"
                          : item?.kind === "Skills"
                            ? skillType(item) + " skill"
                            : (item?.kind ?? "Item")}
                    </td>
                    <td>
                      {item?.kind === "Skills"
                        ? skillSummary(item)
                        : item?.mods
                            .map((m) => effect(m, p.wair))
                            .join(" · ") ||
                          data.resources[id]?.description ||
                          (item && skillType(item)) ||
                          "—"}
                    </td>
                    <td className="numericCell">
                      {blocked ? "Blocked" : pct(chance)}
                    </td>
                    {stock && (
                      <td className="numericCell">{ownedCopies(stock, id)}</td>
                    )}
                  </tr>
                );
              })}
          </Table>
          <p className="muted">
            {pair
              ? "One regular loot roll for the pair."
              : s.draws === 1
                ? "One regular loot roll per kill."
                : s.draws + " regular loot rolls per kill."}{" "}
            {s.loot.length > 1 &&
              s.loot.some((l) => dropRequirement(l.id)) &&
              "Chances assume all listed items can drop."}{" "}
            {bonus.some((b) => b.type === s.type) &&
              "Bonus drops are separate."}
          </p>
          {s.kind === "boss" && !secondPhase ? (
            <details>
              <summary>First kill after a reset</summary>
              <p>
                You get one regular roll plus one per rank of{" "}
                <ItemLink id="PermanentUpgradeItem9" />. That’s two rolls at
                rank 1 and three at rank 2.{" "}
                {s.draws === 2
                  ? "With no ranks, the first kill gives just one roll. Later kills give two."
                  : "Later kills give one roll."}{" "}
                Each roll uses the same base chances above.
              </p>
            </details>
          ) : s.kind === "guard" && s.loot.length === 1 && s.loot[0].p < 1 ? (
            <p className="muted">
              <ItemLink id="PermanentUpgradeItem2" /> raises this chance from{" "}
              {pct(s.loot[0].p)} to {pct(s.loot[0].p * 1.5)} at rank 1 and{" "}
              {pct(s.loot[0].p * 2)} at rank 2.
            </p>
          ) : null}
        </>
      ) : (
        <p>This enemy has no regular drops.</p>
      )}
      {plans
        .filter((b) => b.type === s.type)
        .map((b) => (
          <p key={b.id}>
            If you haven’t unlocked the building yet, this boss can also drop{" "}
            <ItemLink id={b.id} /> ({pct(b.chance)}).
          </p>
        ))}
      {bonus.some((b) => b.type === s.type) && (
        <>
          <h3>Bonus drops</h3>
          {bonus
            .filter((b) => b.type === s.type)
            .map((b, i) => (
              <div key={i} className="entry">
                <ItemLink id={b.id} />
                <span>
                  {pct(b.chance)} for {b.amount}
                  {bonusReaders.has(b.id) &&
                    " · Requires " +
                      get("Mercenaries", bonusReaders.get(b.id)!).name +
                      " unlocked"}
                </span>
              </div>
            ))}
        </>
      )}
    </div>
  );
}
