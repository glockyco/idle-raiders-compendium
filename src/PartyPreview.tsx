import { SetEffects } from "./SetEffects";
import {
  useSite,
  Link,
  statName,
  displayStat,
  RotatingDamageNote,
  ItemLink,
  Icon,
} from "./ui";
import {
  bookPool,
  type Party,
  setChanges,
  stats,
  modifies,
  items,
  skillSource,
  raiderLabel as label,
  bookFamilies,
  blank,
  conflicts,
  newConflicts,
  parameterLabel,
} from "./rules.ts";
import { lowerBetter } from "./equipment.ts";
import { get, icons } from "./index.ts";
import { Table } from "./Table";
import { useState } from "react";
import { VolleyHint } from "./Volley";
import { PartyImpact } from "./PartyImpact";

export function stockVariants(
  id: string,
  stock: ReturnType<typeof useSite>["stock"],
  party: ReturnType<typeof useSite>["p"],
) {
  if (!stock) return [];
  return [...bookPool(stock, party)]
    .filter(([key, n]) => n > 0 && key.split("/")[0] === id)
    .map(([key]) => key.split("/").slice(1));
}
export function comparisonTone(k: string, before: number, after: number) {
  if (before === after) return "";
  const lowerIsBetter = lowerBetter(k);
  return after < before === lowerIsBetter ? "statGain" : "statLoss";
}
export function SetChanges({
  old,
  next,
  compact = false,
  removal = false,
  town = false,
  showImpact = false,
}: {
  old: Party;
  next: Party;
  compact?: boolean;
  removal?: boolean;
  town?: boolean;
  showImpact?: boolean;
}) {
  const changes = setChanges(old, next);
  return (
    <>
      {changes.map(({ id, set, from, to, bonuses }) => {
        if (compact && !bonuses.length) return null;
        const gain = to > from;
        const effects = (
          <SetEffects bonuses={bonuses} party={gain ? next : old} />
        );
        if (compact)
          return (
            <details key={id} className="setWarning">
              <summary className={gain ? "statGain" : "statLoss"}>
                {removal
                  ? "Removing this piece disables"
                  : gain
                    ? "Activates"
                    : "Disables"}{" "}
                {set.name} · {gain ? to : from}/{set.ids.length}
              </summary>
              {effects}
              <Link page={get("Sets", id)} />
            </details>
          );
        return (
          <div key={id} className="setDelta">
            <Link page={get("Sets", id)} /> · {from} → {to} of {set.ids.length}{" "}
            equipped
            {!!bonuses.length && (
              <div>
                <strong className={gain ? "statGain" : "statLoss"}>
                  {gain ? "Bonuses gained" : "Bonuses lost"}
                </strong>
                {effects}
              </div>
            )}
          </div>
        );
      })}
      {showImpact && changes.some((c) => c.bonuses.length > 0) && (
        <PartyImpact old={old} next={next} town={town} />
      )}
    </>
  );
}
export function RemovalEffects({
  p,
  i,
  pos,
  town,
}: {
  town: boolean;
  p: Party;
  i: number;
  pos: number;
}) {
  const next = structuredClone(p);
  next.roster[i].gear[pos] = "";
  return (
    <SetChanges old={p} next={next} compact removal showImpact town={town} />
  );
}
export function Compare({
  old,
  next,
  i,
  town = false,
  showSets = true,
}: {
  old: Party;
  next: Party;
  i: number;
  town?: boolean;
  showSets?: boolean;
}) {
  const a = stats(old, old.roster[i], town),
    b = stats(next, next.roster[i], town);
  return (
    <>
      <Table numeric cols={["Stat", "Now", "Preview"]}>
        {Object.keys(a)
          .filter((k) => a[k] !== b[k] || ["DAMAGE", "MAX_HP"].includes(k))
          .map((k) => (
            <tr key={k}>
              <td>{statName(k)}</td>
              <td>{displayStat(k, a[k])}</td>
              <td className={comparisonTone(k, a[k], b[k])}>
                {displayStat(k, b[k])}
              </td>
            </tr>
          ))}
      </Table>
      <RotatingDamageNote party={old} preview={next} />
      {showSets && <SetChanges old={old} next={next} />}
    </>
  );
}
export function SkillPairing({
  p,
  index,
  id,
}: {
  p: Party;
  index: number;
  id: string;
}) {
  const base = modifies[items[id].skill!];
  if (!base) return null;
  const source = skillSource(p, index, base);
  return (
    <p className="pairing">
      {source ? (
        "Paired with " + source
      ) : (
        <>
          {label(p, index)} needs <ItemLink id={bookFamilies.get(base)![0]} />{" "}
          for this effect.
        </>
      )}
    </p>
  );
}
export function TryItem({ id, rank }: { id: string; rank: number }) {
  const { focusEditor, mode, p, stock, owned, change, go } = useSite(),
    item = items[id],
    skill = item.kind === "Skills",
    valid = p.roster
      .map((a, i) => i)
      .filter((i) => item.allowed.includes(p.roster[i].role));
  const [index, select] = useState(valid[0]),
    [slot, target] = useState(-1),
    i = valid.includes(index) ? index : valid[0];
  if (i === undefined)
    return <a href="/party/">Add a compatible raider&nbsp;→</a>;
  const next = structuredClone(p),
    row = skill ? next.roster[i].skills : next.roster[i].gear,
    n = skill ? Math.min(row.length + 1, 4) : p.slots;
  const pos =
    slot >= 0 && slot < n
      ? slot
      : skill
        ? Math.min(row.length, 3)
        : Math.max(0, row.slice(0, n).indexOf(""));
  const old = row[pos];
  row[pos] = id;
  const unchanged = old === id && (skill || p.wair === rank);
  if (skill && old !== id) {
    next.roster[i].variants[pos] = blank();
    if (owned)
      for (const enchants of stockVariants(id, stock, p)) {
        next.roster[i].variants[pos].enchants = enchants;
        if (!conflicts(next, stock).length) break;
      }
  }
  if (!skill) next.wair = rank;
  const issues = newConflicts(p, next, owned ? stock : undefined, {
    edited: i,
    slot: skill ? next.roster[i].gear.length + pos : pos,
  });
  return (
    <>
      <div className="row">
        <label className="raiderField">
          <span>Raider</span>
          <Icon id={"ui-" + icons[p.roster[i].role]} />
          <select
            value={i}
            onChange={(e) => {
              select(+e.target.value);
              target(-1);
            }}
          >
            {valid.map((k) => (
              <option key={k} value={k}>
                {label(p, k)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Slot
          <select value={pos} onChange={(e) => target(+e.target.value)}>
            {Array.from({ length: n }, (_, k) => (
              <option key={k} value={k}>
                {k + 1}
              </option>
            ))}
          </select>
        </label>
      </div>
      {unchanged ? (
        <p>Already equipped in this slot.</p>
      ) : (
        <>
          <p>
            {old === id ? (
              "Already equipped"
            ) : old ? (
              <>
                <span>Replaces </span>
                <ItemLink id={old} />
              </>
            ) : (
              "Empty slot"
            )}
            {!skill &&
              p.wair !== rank &&
              " · Party WAIR " + p.wair + " → " + rank}
          </p>
          {skill ? (
            <>
              <h3>Skills after applying</h3>
              <SkillPairing p={next} index={i} id={id} />
              <VolleyHint p={next} index={i} id={id} />
              {next.roster[i].skills.map(
                (k, n) =>
                  k && (
                    <div
                      className={"entry " + (n === pos ? "accent" : "")}
                      key={n}
                    >
                      <span>{n + 1}</span>
                      <ItemLink id={k} />
                    </div>
                  ),
              )}
            </>
          ) : (
            <Compare old={p} next={next} i={i} />
          )}
          {!skill && (
            <PartyImpact
              old={p}
              next={next}
              exclude={[i]}
              research={p.wair !== rank && !setChanges(p, next).length}
            />
          )}
          {skill &&
            next.roster[i].variants[pos].enchants.map((e, j) => (
              <p key={j}>
                <ItemLink id={e} />
              </p>
            ))}
          {stock && !owned && (
            <p>Unrestricted draft · Inventory limits are off.</p>
          )}
          {issues.map((s, k) => (
            <p key={k}>{s}</p>
          ))}
          {owned && stock && issues.length > 0 && !conflicts(next).length && (
            <div className="referenceAction">
              <span>
                Try this setup without inventory limits? Your saved copy doesn't
                change.
              </span>
              <button onClick={() => mode(false)}>
                Switch draft to Unrestricted
              </button>
            </div>
          )}
          <button
            className="primary full"
            disabled={!!issues.length}
            onClick={() => {
              change(next);
              focusEditor({
                index: i,
                slot: pos,
                tab: skill ? "Skills" : "Equipment",
                term: "",
                town: false,
              });
              go("/party/", "selected-slot", "in-party");
            }}
          >
            {!skill && p.wair !== rank
              ? "Apply to draft with WAIR " + rank
              : "Apply to draft"}
            &nbsp;→
          </button>
        </>
      )}
    </>
  );
}
type Raider = Party["roster"][number];
export function SkillChanges({
  before,
  after,
}: {
  before: Raider;
  after: Raider;
}) {
  return Array.from(
    { length: Math.max(before.skills.length, after.skills.length) },
    (_, i) => {
      const from = before.skills[i],
        to = after.skills[i];
      const a = before.variants[i],
        b = after.variants[i];
      const different = from !== to;
      if (!different && JSON.stringify(a) === JSON.stringify(b)) return null;
      const effects = (raider: Raider) => {
        const id = raider.skills[i],
          v = raider.variants[i];
        if (!id) return "Empty";
        return (
          <>
            {different && <ItemLink id={id} />}
            {v.enchants.map((e, j) => (
              <span key={j}>
                {" "}
                {different || j > 0 ? "+ " : ""}
                <ItemLink id={e} />
              </span>
            ))}
            {!different &&
              !v.enchants.length &&
              !Object.keys(v.options).length &&
              "Unmodified"}
            {Object.entries(v.options).map(([k, n]) => (
              <span key={k}>
                {" "}
                · {parameterLabel(k)} {n}
              </span>
            ))}
          </>
        );
      };
      return (
        <div key={i}>
          Skill {i + 1} ·{" "}
          {!different && (
            <>
              <ItemLink id={to} />
              <br />
            </>
          )}
          {effects(before)} → {effects(after)}
        </div>
      );
    },
  );
}
