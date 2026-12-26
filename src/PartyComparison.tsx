import { product } from "./index.ts";
import type { PlayerParty } from "./playerParties.ts";
import { fmt, stats, type Actor, type Party } from "./rules.ts";
import { Table, numericColumn } from "./Table";
import { PageIcon, useSite } from "./ui";
import "./partyComparison.css";

const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
function numbers(p: Party) {
  const all = p.roster.map((a) => stats(p, a, false));
  const taken = all.map((s) => s.MAX_HP / s.ALL_DEFENSE_MODIFIER);
  return {
    toughest: Math.max(...taken),
    weakest: Math.min(...taken),
    damage: sum(all.map((s) => s.DAMAGE)),
  };
}
// Both parties at the same level and WAIR, so only gear and skills differ.
export function PartyComparison({ known }: { known: PlayerParty }) {
  const { p } = useSite();
  if (!p.roster.some((a) => a.gear.some(Boolean))) return null;
  const theirs: Party = {
    ...p,
    roster: known.roster.map(([role, gear, skills]) => ({
      role,
      gear: [...gear],
      skills: [...skills],
      variants: skills.map(() => ({ options: {}, enchants: [] })),
    })) as Actor[],
    towerPieces: undefined,
  };
  const mine = numbers({ ...p, towerPieces: undefined }),
    other = numbers(theirs);
  const family = (id: string) => id.replace(/Level\d$/, "");
  const skills = (party: Party) =>
    new Map(
      party.roster.flatMap((a) =>
        a.skills.filter(Boolean).map((id) => [family(id), id] as const),
      ),
    );
  const have = skills(p),
    use = skills(theirs);
  const only = (a: Map<string, string>, b: Map<string, string>) =>
    [...a].filter(([k]) => !b.has(k)).map(([, id]) => id);
  const rows: [string, number, number][] = [
    ["Biggest hit a raider survives", mine.toughest, other.toughest],
    ["Biggest hit everyone survives", mine.weakest, other.weakest],
    ["Damage of all raiders added up", mine.damage, other.damage],
  ];
  return (
    <div className="partyComparison">
      <h3>Next to your party</h3>
      <p>
        Both at level {fmt(p.level)} and WAIR {p.wair}, so only the gear
        differs.
      </p>
      <Table cols={["", numericColumn("Yours"), numericColumn("Theirs")]}>
        {rows.map(([name, a, b]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            <td className="numericCell" data-better={a >= b || undefined}>
              {fmt(Math.floor(a))}
            </td>
            <td className="numericCell" data-better={b > a || undefined}>
              {fmt(Math.floor(b))}
            </td>
          </tr>
        ))}
      </Table>
      {[
        ["Skills only they use", only(use, have)] as const,
        ["Skills only you use", only(have, use)] as const,
      ].map(
        ([name, ids]) =>
          ids.length > 0 && (
            <div className="onlySkills" key={name}>
              <strong>{name}</strong>
              <div>
                {ids.map((id) => {
                  const label = product(id).name.replace("Skillbook: ", "");
                  return (
                    <a
                      key={id}
                      className="gameSlot"
                      href={product(id).path}
                      title={label}
                      aria-label={label}
                    >
                      <PageIcon page={product(id)} />
                    </a>
                  );
                })}
              </div>
            </div>
          ),
      )}
    </div>
  );
}
