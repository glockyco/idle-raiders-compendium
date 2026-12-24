import { type Party, type setBonuses } from "./rules.ts";
import { Link } from "./ui";
import { product } from "./index.ts";
type Bonus = ReturnType<typeof setBonuses>[number];

export function SetEffects({
  bonuses,
  party,
}: {
  bonuses: Bonus[];
  party?: Party;
}) {
  return (
    <ul className="bonusGroup">
      {bonuses.map((b, i) => {
        if (b.kind !== "bonusSkillbookForRaiderType" || !b.stat)
          return <li key={i}>{b.text}</li>;
        const n = party?.roster.filter((a) => a.role === b.who).length;
        return (
          <li key={i}>
            <Link page={product(b.stat)} label={b.skillName} />
            <small>
              {n === undefined
                ? b.who + "s"
                : n === 0
                  ? "No " + b.who + "s in this party"
                  : n + " " + b.who + (n === 1 ? "" : "s")}{" "}
              ·{" "}
              {b.autohit
                ? "Triggers on its own, no skill slot needed"
                : "No skill slot needed"}
            </small>
          </li>
        );
      })}
    </ul>
  );
}
