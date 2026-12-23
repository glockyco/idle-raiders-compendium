import { statUrl } from "./statGuide.ts";
import { toggleReference, useReferenceView } from "./useReferenceView";
import { useSite } from "./ui";
import { fmt, items, stats, raiderLabel } from "./rules.ts";
import { multiHitDamage, directHeal, energyDrain } from "./combatExamples.ts";
type Example =
  | { book: string }
  | { fragment: string; ticks: number; amount: number; drain?: number };
export function CombatExample(props: Example) {
  const { p } = useSite();
  const [{ healer, target, hits, open }, change] = useReferenceView(
    "combat-" + ("book" in props ? props.book : props.fragment),
    {
      healer: -1,
      target: 0,
      hits: undefined as number | undefined,
      open: false,
    },
  );
  const party = p.roster;
  const priests = party
    .map((_, i) => i)
    .filter((i) => party[i].role === "Priest");
  const source = priests.includes(healer) ? healer : priests[0];
  const index = party[target] ? target : 0;
  const healing = "book" in props;
  if (healing && !directHeal(props.book, 0, 1, 1)) return null;
  if (!party.length || (healing && source === undefined))
    return (
      <p>
        <a href="/party/">
          Add {healing ? "a Priest" : "a raider"} to your party
        </a>{" "}
        to preview {healing ? "healing" : "damage"}.
      </p>
    );
  const receiver = stats(p, party[index]);
  const actor = healing ? stats(p, party[source]) : null;
  const result = healing
    ? directHeal(
        props.book,
        actor!.DAMAGE,
        actor!.HEALING_MODIFIER,
        receiver.RECEIVE_HEALING_MODIFIER,
      )!
    : multiHitDamage(
        props.amount,
        props.ticks,
        receiver.ALL_DEFENSE_MODIFIER,
        hits,
      );
  const drain =
    !healing && props.drain
      ? energyDrain(props.drain, props.ticks, hits)
      : null;
  const role = party[index].role;
  const resource =
    role === "Warrior" ? "Rage" : role === "Archer" ? "Focus" : "Mana";
  const percent = (result.total / receiver.MAX_HP) * 100;
  const option = (i: number) => (
    <option key={i} value={i}>
      {raiderLabel(p, i)}
    </option>
  );
  const fields = (
    <>
      <div className="volleyInputs">
        {healing && (
          <label>
            Priest
            <select
              value={source}
              onChange={(e) => change({ healer: Number(e.target.value) })}
            >
              {priests.map(option)}
            </select>
          </label>
        )}
        <label>
          Target
          <select
            value={index}
            onChange={(e) => change({ target: Number(e.target.value) })}
          >
            {party.map((_, i) => option(i))}
          </select>
        </label>
        {!healing && (
          <label>
            Hits taken
            <select
              value={hits ?? props.ticks}
              onChange={(e) => change({ hits: Number(e.target.value) })}
            >
              {Array.from({ length: props.ticks + 1 }, (_, n) => (
                <option key={n} value={n}>
                  {n} of {props.ticks}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <div className="volleyResult" aria-live="polite">
        <strong>
          {fmt(Number(result.total.toFixed(2)))}{" "}
          {healing ? "healing" : "damage"}
        </strong>
        <span>
          {percent > 0 && percent < 0.1
            ? "<0.1"
            : fmt(Number(percent.toFixed(1)))}
          % of {fmt(receiver.MAX_HP)} HP
        </span>
        {drain !== null && (
          <div className="energyLoss">
            <span>
              {drain === 0
                ? "No " + resource + " lost"
                : "Up to " + fmt(drain) + " " + resource + " lost"}
            </span>
            <span>
              Minimum {resource} {fmt(receiver.MIN_ENERGY)}
            </span>
          </div>
        )}
      </div>
      <small>
        {healing ? (
          <>
            {items[props.book].skill === "HealAOEActive"
              ? "Per target in range. "
              : ""}
            One non-critical cast with the standard book. Actual healing is
            limited by missing HP.
          </>
        ) : (
          <>
            After <a href={statUrl("ALL_DEFENSE_MODIFIER")}>damage reduction</a>
            , before shields.
          </>
        )}{" "}
        Uses your party’s raid stats without temporary effects.
      </small>
    </>
  );
  return healing ? (
    <section className="volley">
      <h2>Healing in your party</h2>
      {fields}
    </section>
  ) : (
    <details
      className="volley"
      open={open}
      onToggle={(e) => {
        if (e.currentTarget.open !== open)
          change({ open: e.currentTarget.open });
      }}
    >
      <summary onClick={toggleReference(change)}>
        {drain === null ? "Damage to your raiders" : "Damage and energy loss"}
      </summary>
      {fields}
    </details>
  );
}
