import { smite } from "./smite.ts";
import { MilestoneEffects } from "./Expertise";
import { grants, reconcileGrants } from "./upgradeBooks.ts";
import { raiderLabel } from "./rules.ts";
import { upgradeEffects } from "./raiderUpgrades.ts";
import { useSite, Num, Link, Icon } from "./ui";
import { guildKit, data, mercs, ai, fields } from "./rules.ts";
import { mercRequirement } from "./mercRequirements.ts";
import { product, get } from "./index.ts";
import { milestones, recruitment } from "./progression.ts";
import { hireLabel } from "./hiring.ts";

function MercSetup({
  id,
  rows,
}: {
  id: string;
  rows: (typeof milestones)[string];
}) {
  const { p, change, owned, stock, goals } = useSite(),
    kit = guildKit(id, p.kits?.[id]);
  const owner = get("Mercenaries", id).name;
  const strike = id === "HolyWarrior" && smite(kit.level, kit.books);
  const choices = data.mercBooks
    .filter((b) => b.owner === id)
    .sort((a, b) =>
      data.cards[a.id][0].text.localeCompare(data.cards[b.id][0].text),
    );
  function edit(level: number, books: string[]) {
    change({ ...p, kits: { ...p.kits, [id]: { level, books } } });
  }
  return (
    <div className="row wide" role="group" aria-label={owner}>
      <Num
        name="Expertise"
        context={owner}
        max={100}
        min={1}
        n={kit.level}
        set={(n) => edit(n, kit.books)}
      />
      {[0, 1].map((n) => {
        const selected = choices.find((b) => b.id === kit.books[n]);
        const requirement = selected && mercRequirement(id, kit, selected.id);
        const other = choices.find((b) => b.id === kit.books[1 - n]);
        const control = "merc-" + id + "-" + n;
        return (
          <div className="mercBookField" key={n}>
            <label htmlFor={control}>Book {n + 1}</label>
            <select
              id={control}
              aria-label={"Book " + (n + 1) + " for " + owner}
              aria-describedby={requirement ? control + "-need" : undefined}
              value={kit.books[n] ?? ""}
              onChange={(e) => {
                const books = [...kit.books];
                books[n] = e.target.value;
                edit(kit.level, books.filter(Boolean));
              }}
            >
              <option value="">Empty</option>
              {choices
                .filter((b) => !owned || stock?.counts[b.id])
                .map((b) => (
                  <option
                    key={b.id}
                    value={b.id}
                    disabled={b.family === other?.family}
                  >
                    {data.cards[b.id][0].text}
                    {goals.active.includes(product(b.id)) && " · On your list"}
                  </option>
                ))}
            </select>
            {requirement && <small id={control + "-need"}>{requirement}</small>}
            {selected && (
              <Link
                page={product(selected.id)}
                label={data.cards[selected.id][0].text + " · Details"}
              />
            )}
          </div>
        );
      })}
      {strike && (
        <div className="smitePreview">
          <strong>Smite</strong>
          <span>
            {strike.first}% of Brian’s damage
            {strike.second ? " + " + strike.second + "% on the second hit" : ""}
          </span>
          {strike.cut > 0 && (
            <small>
              If the enemy survives, Smite shortens the cooldown of Holy Warrior
              Rage by up to {strike.cut} seconds off Holy Warrior Rage’s
              cooldown
              {strike.stacks ? " and adds one Holy Rage stack" : ""}.
              {strike.second > 0 && " The second hit deals damage only."}
            </small>
          )}
        </div>
      )}
      {rows.length ? (
        <details className="levelGains">
          <summary>
            Expertise {kit.level} ·{" "}
            {rows.length === 1 ? "1 milestone" : rows.length + " milestones"}
            {rows.length <= 3 && (
              <span className="gainNames">
                {rows.map((m) => m.title).join(", ")}
              </span>
            )}
          </summary>
          <MilestoneEffects rows={rows} />
        </details>
      ) : (
        <small className="levelGains">
          No new milestones at Expertise {kit.level}.
        </small>
      )}
    </div>
  );
}
export function Choices({ kind }: { kind: "mercs" | "ai" }) {
  const { p, stock, owned, change, plan } = useSite(),
    key = kind === "mercs" ? "mercSlots" : "aiSlots",
    values = kind === "mercs" ? mercs : ai;
  function remove(id: string) {
    const next = { ...p, [kind]: p[kind].filter((k) => k !== id) };
    if (kind === "mercs") return change(next);
    const book = Object.keys(grants).find((k) => grants[k] === id);
    if (!book) return change(next);
    const { party, removed } = reconcileGrants(next, book);
    {
      const affected = Object.values(plan.loadouts).filter((v) =>
        v.roster.some((a) => a.skills.includes(book)),
      ).length;
      const names = removed.map(
        ({ index, slot }) => raiderLabel(p, index) + " · Skill " + (slot + 1),
      );
      if (
        (names.length ||
          affected ||
          (stock?.counts[book] ?? 0) > (stock?.enchanted[book] ?? 0)) &&
        !confirm(
          [
            "Turn off " + get("Raider Upgrades", id).name + "?",
            names.length
              ? "Unequip " +
                product(book).name +
                " from " +
                names.join(", ") +
                "."
              : "",
            affected
              ? "Saved assignments that need this upgrade · " +
                affected +
                ". They’ll stay saved."
              : "",
            "In the game, turning this off also destroys enchanted copies.",
          ]
            .filter(Boolean)
            .join("\n"),
        )
      )
        return;
    }
    change(party);
  }
  return (
    <section className="choices">
      {kind === "mercs" ? (
        <h2 id="mercenaries" tabIndex={-1}>
          Mercenaries
        </h2>
      ) : (
        <h2>Raider Upgrades</h2>
      )}
      <div className="capacity">
        <label>
          {kind === "mercs" ? "Active slots" : "Raider Upgrade slots"}
          <select
            value={p[key]}
            onChange={(e) => change({ ...p, [key]: Number(e.target.value) })}
          >
            {Array.from(
              {
                length:
                  Math.min(
                    fields[key],
                    owned && stock ? stock[key] : fields[key],
                  ) + 1,
              },
              (_, n) => (
                <option key={n} value={n} disabled={n < p[kind].length}>
                  {n}
                </option>
              ),
            )}
          </select>
        </label>
        <div className="chosenSlots">
          {p[kind].map((id) => {
            const page = get(
              kind === "mercs" ? "Mercenaries" : "Raider Upgrades",
              id,
            );
            return (
              <button
                key={id}
                aria-label={"Remove " + page.name}
                onClick={() => remove(id)}
              >
                <Icon id={page.icon} />
                {page.name} ×
              </button>
            );
          })}
          {p[key] > p[kind].length && (
            <span>{p[key] - p[kind].length} open · Choose below</span>
          )}
          {!p[key] && (
            <span>
              {owned ? "No unlocked slots" : "Choose a slot count to start"}
            </span>
          )}
        </div>
      </div>
      {kind === "mercs" && (
        <p>
          {owned
            ? "Choose from unlocked mercenaries. Hiring costs and availability reflect your save."
            : "Set the number you can hire at once. Additional Mercenary Slot raises the limit in game."}{" "}
          <a href="/mercenaries/">View&nbsp;contracts&nbsp;→</a>
        </p>
      )}
      {values.map((id) => {
        const recruit = kind === "mercs" ? recruitment[id] : undefined,
          on = p[kind].includes(id),
          locked = owned && !stock?.[kind].includes(id),
          page = get(kind === "mercs" ? "Mercenaries" : "Raider Upgrades", id),
          level = p.kits?.[id]?.level ?? stock?.kits?.[id]?.level ?? 1,
          rows = milestones[id]?.filter((m) => m.level === level) ?? [];
        return (
          <div
            key={id}
            tabIndex={kind === "ai" ? -1 : undefined}
            className={"entry choiceRow" + (on ? " chosen" : "")}
          >
            <label>
              <input
                id={kind === "ai" ? "upgrade-" + id : undefined}
                type="checkbox"
                checked={on}
                disabled={!on && (locked || p[kind].length >= p[key])}
                onChange={() =>
                  on
                    ? remove(id)
                    : change({
                        ...p,
                        kits:
                          kind === "mercs"
                            ? {
                                ...p.kits,
                                [id]: guildKit(id, stock?.kits?.[id]),
                              }
                            : p.kits,
                        [kind]: [...p[kind], id],
                      })
                }
              />
              <Icon id={page.icon} />
              <strong>
                {page.name}
                {locked && " · Locked"}
              </strong>
              {kind === "mercs" && (!on || stock?.progress?.hiring) && (
                <small>
                  {locked && recruit ? (
                    <>
                      {recruit.action}{" "}
                      {recruit.raid
                        ? get("Raids", recruit.raid).name
                        : recruit.item
                          ? product(recruit.item).name
                          : ""}
                    </>
                  ) : (
                    <>
                      Expertise {level}
                      {!on && rows.length === 1 && " · " + rows[0].title}
                      {!on &&
                        rows.length > 1 &&
                        " · " + rows.length + " milestones"}
                      {stock?.progress?.hiring && (
                        <span className="saveStatus">
                          Imported save · {hireLabel(stock, id)}
                        </span>
                      )}
                    </>
                  )}
                </small>
              )}
              {kind === "ai" && <small>{upgradeEffects[id]}</small>}
            </label>
            {page && (
              <a href={page.path} aria-label={"Details for " + page.name}>
                <span>Details&nbsp;</span>→
              </a>
            )}
            {on && kind === "mercs" && <MercSetup id={id} rows={rows} />}
          </div>
        );
      })}
    </section>
  );
}
