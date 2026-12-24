import { rankLimit } from "./bookRank.ts";
import { ValueTable } from "./ValueTable";
import { useSite, Link, ItemLink } from "./ui";
import { items, bookFamilies, modifies, bookLevel, pieces } from "./rules.ts";
import { get, product } from "./index.ts";

import { grantedSkills } from "./setSkills.ts";
import { comparisonRows } from "./skillComparison.ts";

export function SkillLinks({ id }: { id: string }) {
  const { p, stock } = useSite();
  const ability = items[id].skill!,
    family = bookFamilies.get(ability)!;
  const limit = rankLimit(id);
  const related = modifies[ability]
    ? [modifies[ability]]
    : Object.keys(modifies).filter((k) => modifies[k] === ability);
  const grants = grantedSkills.filter((g) => g.id === id);
  return (
    <>
      {(ability === "StunCry" || ability === "SavingThrow") && (
        <>
          <h2>Earth Shatter</h2>
          <p>
            At Expertise 85, <Link page={get("Mercenaries", "BlackKnight")} />{" "}
            deals double damage with Earth Shatter while the enemy is stunned.
            This works on bosses too, but he can't stun them himself with{" "}
            <Link page={product("MercBookStunCry")} label="Stunning Shatter" />.
          </p>
        </>
      )}
      {family.length > 1 && (
        <>
          <h2 id="compare-levels">Compare levels</h2>
          <div className="scroll">
            <ValueTable className="levels" aria-labelledby="compare-levels">
              <thead role="rowgroup">
                <tr role="row">
                  <th scope="col">Effect</th>
                  {family.map((k) => (
                    <th scope="col" key={k}>
                      {id === k ? (
                        <span aria-current="page">Lv {bookLevel(k)}</span>
                      ) : (
                        <Link
                          page={product(k)}
                          plain
                          label={"Lv " + bookLevel(k)}
                        />
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody role="rowgroup">
                {comparisonRows(family).map(({ key, label, values }) => {
                  const unit = values[0].match(
                    / (Rage|Mana|Focus|s|\(Rage\/Focus\/Mana\))$/,
                  )?.[1];
                  const shared =
                    unit && values.every((v) => v.endsWith(" " + unit))
                      ? unit
                      : "";
                  return (
                    <tr role="row" key={key}>
                      <th scope="row">
                        {label}
                        {shared && (
                          <small>
                            {" "}
                            (
                            {shared === "s"
                              ? "seconds"
                              : shared === "(Rage/Focus/Mana)"
                                ? "Rage, Focus or Mana"
                                : shared}
                            )
                          </small>
                        )}
                      </th>
                      {values.map((value, j) => (
                        <td
                          key={family[j]}
                          data-column={"Lv " + bookLevel(family[j])}
                        >
                          <span className="comparisonValue">
                            {shared
                              ? value.slice(0, -shared.length - 1)
                              : value}
                          </span>
                        </td>
                      ))}
                    </tr>
                  );
                })}
                {stock && (
                  <tr role="row">
                    <th scope="row">Owned</th>
                    {family.map((k) => (
                      <td key={k} data-column={"Lv " + bookLevel(k)}>
                        <span className="comparisonValue">
                          {stock.counts[k] ?? 0}
                        </span>
                      </td>
                    ))}
                  </tr>
                )}
              </tbody>
            </ValueTable>
          </div>
          {limit && bookLevel(id) !== limit.unconfirmed && (
            <p>
              {limit.bonusOnly && "The Scholar's Tower sells only level 1. "}
              There's no known way to get level {limit.unconfirmed}.
            </p>
          )}
        </>
      )}
      {ability === "ShieldBlock" && (
        <p>
          With <ItemLink id="PermanentUpgradeItem14" />, Shield Block also
          shields your party.
        </p>
      )}
      {ability === "BasicHeal" && (
        <p>
          <ItemLink id="PermanentUpgradeItem22" /> gives Priests an extra heal
          that they cast on their own.
        </p>
      )}
      {related.length > 0 && (
        <>
          <h2>{modifies[ability] ? "Modifies" : "Modified by"}</h2>
          {related.map((k) => {
            const ids = bookFamilies.get(k)!;
            return (
              <div className="entry" key={k}>
                <ItemLink id={ids[0]} />
                {ids.slice(1).map((key) => (
                  <Link
                    key={key}
                    page={product(key)}
                    plain
                    label={"Level " + bookLevel(key)}
                  />
                ))}
              </div>
            );
          })}
        </>
      )}
      {grants.length > 0 && (
        <>
          <h2>Granted by set bonuses</h2>
          <div className="compatibilityList">
            {grants.map(({ key, set: s, need, autohit }) => (
              <div key={key} className="entry">
                <div>
                  <Link page={get("Sets", key)} />
                  <small>
                    {autohit
                      ? "Triggers on its own. Needs no skill slot and no Mana or Focus."
                      : "Uses no skill slot."}
                  </small>
                </div>
                <span>
                  {need} pieces ·{" "}
                  {pieces(p, s) >= need ? "Active" : pieces(p, s) + " equipped"}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
