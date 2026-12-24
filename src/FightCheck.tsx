import { get, icons } from "./index.ts";
import { needed, raidFights } from "./KeyNumbers";
import { enemyName, fmt, raiderLabel as label, raids, stats } from "./rules.ts";
import { numericColumn, Table } from "./Table";
import { Icon, Link, useSite } from "./ui";
import { useReferenceView } from "./useReferenceView";
import { survives } from "./survival.ts";

export function FightCheck() {
  const { p } = useSite();
  const [{ fight: key }, change] = useReferenceView("fightCheck", {
    fight: "",
  });
  const all = raids.map((raid) => ({
    raid,
    fights: raidFights(raid).map((f) => ({
      ...f,
      key: raid.id + "/" + f.types.join("+"),
      name: f.types.map(enemyName).join(", "),
    })),
  }));
  const fight = all.flatMap((r) => r.fights).find((f) => f.key === key);
  const enrage = <Link plain page={get("Mechanics", "BossEnrage")} />;
  return (
    <section className="partySets">
      <h3>Hardest hit</h3>
      <div className="fightCheck">
        <label>
          Fight
          <select
            value={key}
            onChange={(e) => change({ fight: e.target.value })}
          >
            <option value="">Choose a fight</option>
            {all.map(({ raid, fights }) => (
              <optgroup key={raid.id} label={raid.name}>
                {fights.map((f) => (
                  <option key={f.key} value={f.key}>
                    {f.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        {fight && (
          <>
            <Table
              cols={[
                "Raider",
                numericColumn("HP after the hit"),
                ...(fight.enrages ? [numericColumn("With Boss Enrage")] : []),
              ]}
            >
              {p.roster.map((raider, i) => {
                // Raids never use the town's walking speed.
                const s = stats(p, raider, false);
                return (
                  <tr key={i}>
                    <th scope="row">
                      <span className="entityLink">
                        <Icon id={"ui-" + icons[raider.role]} />
                        {label(p, i)}
                      </span>
                    </th>
                    {[1, ...(fight.enrages ? [1.5] : [])].map((factor) => {
                      const left = survives(s, fight.hit * factor);
                      return (
                        <td key={factor} className="numericCell">
                          {left > 0 ? (
                            <b>{fmt(Math.ceil(left))}</b>
                          ) : (
                            <b className="fallen">Dies</b>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </Table>
            <small>
              At full HP, with damage reduction but without shields and buffs
              such as{" "}
              <Link
                plain
                page={get("Skills", "SkillbookBulwark")}
                label="Bulwark"
              />
              . Your whole party has to deal {needed(fight.need)} damage per
              second{fight.enrages && <> to win before {enrage} stays on</>}.
              The{" "}
              <Link
                plain
                page={get("Mechanics", "Meters")}
                label="Combat Meter"
              />{" "}
              in the game shows how much it deals.
            </small>
          </>
        )}
      </div>
    </section>
  );
}
