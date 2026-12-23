import { useState } from "react";
import {
  bookFamilies,
  bookLevel,
  items,
  pieces,
  sets,
  type Party,
} from "./rules.ts";
import { projectMissiles, volleyRequirement } from "./missiles.ts";
import { Num } from "./ui";

const bases = bookFamilies.get("MagicMissiles")!,
  bonuses = bookFamilies.get("ArcaneBombardment")!;
const relevant = (id: string) =>
  bases.includes(id) ||
  bonuses.includes(id) ||
  items[id]?.skill === "ArcaneBarrage";

export function VolleyHint({
  p,
  index,
  id,
}: {
  p: Party;
  index: number;
  id: string;
}) {
  if (!relevant(id)) return null;
  const actor = p.roster[index];
  const skills = actor.skills.filter(relevant);
  const base = skills.filter((k) => bases.includes(k));
  const extras = skills.filter((k) => bonuses.includes(k));
  // Don't present the standard book calculation as an effective cost for custom or set-granted skills.
  if (
    base.length !== 1 ||
    !extras.length ||
    actor.skills.some(
      (k, i) =>
        relevant(k) &&
        (actor.variants[i]?.enchants.length ||
          Object.keys(actor.variants[i]?.options ?? {}).length),
    ) ||
    Object.values(sets).some((s) =>
      s.effects.some(
        (e) =>
          e.kind === "bonusSkillbookForRaiderType" &&
          e.who === actor.role &&
          e.stat &&
          relevant(e.stat) &&
          pieces(p, s) >= e.need,
      ),
    )
  )
    return null;
  return (
    <p className="pairing">
      <strong>{volleyRequirement(base[0], extras)}</strong>
    </p>
  );
}

export function Missiles({ id }: { id: string }) {
  const [base, setBase] = useState(bases.includes(id) ? id : bases[0]);
  const [first, setFirst] = useState(bonuses.includes(id) ? id : bonuses[0]);
  const [second, setSecond] = useState("");
  const [mana, setMana] = useState(
    items[base].options.cost + items[first].options.cost + 1,
  );
  const barrage = items[id].skill === "ArcaneBarrage";
  const extras = [first, second].filter(Boolean);
  const result = projectMissiles(base, extras, barrage, mana);
  const options = (ids: string[]) =>
    ids.map((k) => (
      <option key={k} value={k}>
        Level {bookLevel(k)} · {items[k].options.cost} mana
      </option>
    ));
  return (
    <section className="volley">
      <h2>How many missiles will fire?</h2>
      <div className="volleyInputs">
        <label>
          Magic Missiles
          <select value={base} onChange={(e) => setBase(e.target.value)}>
            {options(bases)}
          </select>
        </label>
        <Num name="Starting mana" n={mana} set={setMana} />
        <label>
          Arcane Bombardment
          <select
            value={first}
            onChange={(e) => {
              setFirst(e.target.value);
              if (!e.target.value) setSecond("");
            }}
          >
            <option value="">None</option>
            {options(bonuses)}
          </select>
        </label>
        <label>
          Second copy
          <select
            disabled={!first}
            value={second}
            onChange={(e) => setSecond(e.target.value)}
          >
            <option value="">None</option>
            {options(bonuses)}
          </select>
        </label>
      </div>
      <div className="volleyResult" role="status">
        <strong>
          {result.shots
            ? result.shots + " missiles"
            : "Need " +
              (items[base].options.cost - mana) +
              " more mana to cast"}
        </strong>
        <span>
          {result.spent} mana spent · {result.left} left
        </span>
      </div>
      {extras.length > 0 && (
        <p>
          <strong>{volleyRequirement(base, extras)}</strong> After the base
          cast, each book adds two missiles only if you have more than its cost
          left.{" "}
          {second && "The first book spends mana before the second can fire."}
        </p>
      )}
      {barrage && (
        <p>
          Arcane Barrage resets the cooldown when the last missile launches.
        </p>
      )}
      <small>One cast with standard books and no mana regeneration.</small>
    </section>
  );
}
export function MissileExample({ id }: { id: string }) {
  return relevant(id) ? <Missiles key={id} id={id} /> : null;
}
