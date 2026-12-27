import type { ReactNode } from "react";
import { idleSkills, type Idle } from "./idleSkills.ts";
import { get, icons, product } from "./index.ts";
import { orderedRaids } from "./fightOrder.ts";
import { needed, raidFights } from "./KeyNumbers";
import { enemyName, fmt, raiderLabel as label, stats } from "./rules.ts";
import { numericColumn, Table } from "./Table";
import { Icon, Link, useSite } from "./ui";
import { useReferenceView } from "./useReferenceView";
import { survives } from "./survival.ts";

const all = orderedRaids.map((raid) => ({
  raid,
  fights: raidFights(raid).map((f) => ({
    ...f,
    key: raid.id + "/" + f.types.join("+"),
    name: f.types.map(enemyName).join(", "),
  })),
}));
const why: Record<Idle["reason"], ReactNode> = {
  partner: "Archers only use it if at least two of them have the book.",
  three: "Archers only use it against three or more enemies.",
  others:
    "The extra arrows never hit the Archer's own target. They need a second enemy nearby.",
  charm: "Bosses are immune to charm.",
};

export function useFight() {
  const { p } = useSite();
  const [{ fight: key }, change] = useReferenceView("fightCheck", {
    fight: "",
  });
  const fight = all.flatMap((r) => r.fights).find((f) => f.key === key);
  return {
    fight,
    choose: (fight: string) => change({ fight }),
    idle: idleSkills(p, fight),
  };
}

function IdleSkills({ idle, fight }: { idle: Idle[]; fight: boolean }) {
  const { p } = useSite();
  const n = idle.reduce((sum, { slots }) => sum + slots.length, 0);
  return (
    <div className="idleSkills" role="status">
      {n > 0 && (
        <>
          <strong>
            {n === 1 ? "1 skill does" : n + " skills do"} nothing
            {fight && " in this fight"}
          </strong>
          <ul>
            {idle.map(({ reason, slots }) => {
              const { index, slot } = slots[0];
              const page = product(p.roster[index].skills[slot]);
              const owners = [...new Set(slots.map((s) => s.index))];
              return (
                <li key={page.id}>
                  <span className="entityLink">
                    <Icon id={page.icon} />
                    <Link
                      plain
                      page={page}
                      label={page.name.replace("Skillbook: ", "")}
                    />
                  </span>
                  <span>{why[reason]}</span>
                  <small>{owners.map((i) => label(p, i)).join(", ")}</small>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}

export function FightCheck({
  fight,
  choose,
  idle,
}: ReturnType<typeof useFight>) {
  const { p } = useSite();
  const enrage = <Link plain page={get("Mechanics", "BossEnrage")} />;
  return (
    <section className="partySets">
      <h3>Next fight</h3>
      <div className="fightCheck">
        <label>
          Fight
          <select
            value={fight?.key ?? ""}
            onChange={(e) => choose(e.target.value)}
          >
            <option value="">Choose a fight</option>
            {all.map(({ raid, fights }) => (
              <optgroup
                key={raid.id}
                label={"Tier " + raid.tier + " · " + raid.name}
              >
                {fights.map((f) => (
                  <option key={f.key} value={f.key}>
                    {f.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <IdleSkills idle={idle} fight={!!fight} />
        {fight && (
          <>
            <Table
              cols={[
                "Raider",
                numericColumn("HP after the hardest hit"),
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
              At full HP, with damage reduction but without debuffs from the
              boss, shields and buffs such as{" "}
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
