import { type ReactNode } from "react";
import { type Entry, type Plan } from "./io.ts";
import { get, product } from "./index.ts";
import {
  data,
  fields,
  sets,
  pieces,
  stats,
  pretty,
  type Actor,
  type Party,
} from "./rules.ts";
import { RotatingDamageNote, Icon, displayStat, statName } from "./ui";
import { upgradePages } from "./town";
import { assignmentName } from "./Assignments";

function book(a: Actor | undefined, i: number) {
  const id = a?.skills[i];
  if (!id || !a) return "";
  const v = a.variants[i];
  return [
    product(id).name,
    ...v.enchants.map((e) => product(e).name),
    ...Object.entries(v.options)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, n]) => pretty(k) + " " + n),
  ].join(" + ");
}
function differences(a: Party, b: Party) {
  const changes: { label: ReactNode; left: ReactNode; right: ReactNode }[] = [];
  function row(label: ReactNode, left?: ReactNode, right?: ReactNode) {
    if (left !== right)
      changes.push({
        label,
        left: left === "" || left == null ? "—" : left,
        right: right === "" || right == null ? "—" : right,
      });
  }
  const names: Record<string, string> = {
    level: "Level",
    wair: "WAIR",
    armory: "Armory tier",
    slots: "Equipment slots",
    mercSlots: "Mercenary slots",
    aiSlots: "Raider Upgrade slots",
    energy: "Increased energy points",
    speed: "Increased movement speed",
  };
  for (const k of Object.keys(fields) as (keyof Party & keyof typeof fields)[])
    row(
      names[k] ?? get("Buildings", upgradePages[k])?.name ?? pretty(k),
      a[k],
      b[k],
    );
  const automation = (p: Party) =>
    p.ai.map((k) => get("Raider Upgrades", k)?.name ?? pretty(k)).join(", ");
  row("Raider Upgrades", automation(a), automation(b));
  for (const set of Object.values(sets)) {
    const x = pieces(a, set),
      y = pieces(b, set);
    if (x !== y)
      row(set.name, x + " / " + set.ids.length, y + " / " + set.ids.length);
  }
  const groups = [
    {
      title: "Party",
      icon: "",
      role: "",
      positions: [] as number[],
      rows: changes.splice(0),
    },
  ];
  for (const id of new Set([...a.mercs, ...b.mercs])) {
    const page = get("Mercenaries", id);
    const left = a.kits[id],
      right = b.kits[id];
    const position = (p: Party) =>
      p.mercs.includes(id) ? p.mercs.indexOf(id) + 1 : "Inactive";
    row("Party slot", position(a), position(b));
    row("Expertise", left?.level, right?.level);
    for (let i = 0; i < 2; i++) {
      const label = (book?: string) =>
        book ? data.cards[book][0].text : undefined;
      row("Book " + (i + 1), label(left?.books[i]), label(right?.books[i]));
    }
    groups.push({
      title: page.name,
      icon: page.icon ?? "",
      role: "",
      positions: [],
      rows: changes.splice(0),
    });
  }
  for (let i = 0; i < Math.max(a.roster.length, b.roster.length); i++) {
    const x = a.roster[i],
      y = b.roster[i];
    row("Class", x?.role, y?.role);
    for (let j = 0; j < 4; j++) {
      const item = (actor?: Actor) =>
        actor?.gear[j] ? product(actor.gear[j]).name : "";
      row("Equipment " + (j + 1), item(x), item(y));
    }
    for (
      let j = 0;
      j < Math.max(x?.skills.length ?? 0, y?.skills.length ?? 0);
      j++
    )
      row("Skill " + (j + 1), book(x, j), book(y, j));
    const l = x && stats(a, x),
      r = y && stats(b, y);
    for (const key of new Set([
      ...Object.keys(l ?? {}),
      ...Object.keys(r ?? {}),
    ])) {
      row(
        statName(key),
        l && displayStat(key, l[key]),
        r && displayStat(key, r[key]),
      );
    }
    if (!changes.length) continue;
    const role = x?.role === y?.role ? x.role : "";
    const rows = changes.splice(0);
    const same =
      role &&
      groups.find(
        (g) =>
          g.role === role && JSON.stringify(g.rows) === JSON.stringify(rows),
      );
    if (same) same.positions.push(i + 1);
    else
      groups.push({
        title: "Raider " + (i + 1),
        icon: "",
        role,
        positions: [i + 1],
        rows,
      });
  }
  return groups.filter((g) => g.rows.length);
}
export function Comparison({
  current,
  saved,
}: {
  current: Plan;
  saved: Entry;
}) {
  const groups = differences(current.party, saved.party);
  const changed = groups.reduce((n, g) => n + g.positions.length, 0);
  const keys = [
    ...new Set([
      ...Object.keys(current.loadouts),
      ...Object.keys(saved.loadouts),
    ]),
  ];
  const assignments = keys.filter(
    (k) =>
      JSON.stringify(current.loadouts[k]?.roster) !==
      JSON.stringify(saved.loadouts[k]?.roster),
  );
  return (
    <>
      {groups.length > 0 && (
        <p>
          <strong>
            {changed
              ? changed +
                (changed === 1
                  ? " roster position differs"
                  : " roster positions differ")
              : "Party settings differ"}
          </strong>
          {" · "}Stat differences use the values you’d see after reloading the
          game.
        </p>
      )}
      {groups.length > 0 && (
        <RotatingDamageNote party={current.party} preview={saved.party} />
      )}
      {groups.length === 0 ? (
        <p>The active raiders and party settings match.</p>
      ) : (
        <table className="buildDiff" role="table" aria-label="Party changes">
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col">Setting</th>
              <th scope="col">Draft</th>
              <th scope="col" aria-label={"Saved · " + saved.name}>
                Saved
              </th>
            </tr>
          </thead>
          {groups.map((g) => (
            <tbody role="rowgroup" key={g.title}>
              <tr role="row">
                <th colSpan={3} scope="rowgroup">
                  {g.role ? (
                    <span className="diffRole">
                      <Icon id={get("Classes", g.role).icon} />
                      {g.role} ·{" "}
                      {g.positions.length === 1 ? "Position" : "Positions"}{" "}
                      {g.positions.join(", ")}
                    </span>
                  ) : g.icon ? (
                    <span className="diffRole">
                      <Icon id={g.icon} />
                      {g.title}
                    </span>
                  ) : (
                    g.title
                  )}
                </th>
              </tr>
              {g.rows.map((r, i) => (
                <tr role="row" key={i}>
                  <th scope="row">{r.label}</th>
                  <td>{r.left}</td>
                  <td>{r.right}</td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      )}
      {assignments.length > 0 && (
        <>
          <h3>Armory changes</h3>
          {assignments.map((k) => (
            <p key={k}>
              {assignmentName(k)} ·{" "}
              {!current.loadouts[k]
                ? "Saved party only"
                : !saved.loadouts[k]
                  ? "Current draft only"
                  : "Different loadouts"}
            </p>
          ))}
        </>
      )}
    </>
  );
}
