import { FightCheck, useFight } from "./FightCheck";
import { GameWindow } from "./GameWindow";
import { PartyImpact } from "./PartyImpact";
import { moveFocus } from "./keyboard";
import {
  useSite,
  Icon,
  PageIcon,
  ItemLink,
  Link,
  RotatingDamageNote,
} from "./ui";
import { useState } from "react";
import {
  type Party,
  previewTransfer,
  raiderLabel as label,
  guildKit,
  modifies,
  items,
  skillSource,
  bookFamilies,
  data,
  stats,
  fmt,
} from "./rules.ts";
import { product, get, icons } from "./index.ts";
import { SkillChanges, Compare } from "./PartyPreview";
import { PartySets } from "./PartySets";
import { towerSlots, towerTab } from "./TowerEditor";
import { activeGrants } from "./setSkills.ts";
import { mercRequirement } from "./mercRequirements.ts";

function navigateParty(event: React.KeyboardEvent<HTMLDivElement>) {
  if (!["ArrowUp", "ArrowDown"].includes(event.key)) return moveFocus(event);
  if (event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return;
  const from = event.target as HTMLButtonElement;
  const row = from.closest(".squadRow");
  if (!row) return;
  event.preventDefault();
  const next =
    event.key === "ArrowUp"
      ? row.previousElementSibling
      : row.nextElementSibling;
  if (!next?.classList.contains("squadRow")) return;
  const cell = from.closest(".squadSlots") ?? from;
  const col = Array.from(row.children).indexOf(cell);
  // God's Finger has gear, but no skills.
  const dest = next.children[Math.min(col, next.children.length - 1)];
  if (dest instanceof HTMLButtonElement) dest.focus();
  else {
    const choices = Array.from(dest.querySelectorAll("button"));
    choices[
      Math.min(choices.length - 1, Array.from(cell.children).indexOf(from))
    ]?.focus();
  }
}

export function RaiderKit({ index, skill }: { index: number; skill: boolean }) {
  const {
    p,
    focusEditor,
    owned,
    stock,
    change,
    editor: { town },
  } = useSite();
  const a = p.roster[index];
  const [destination, setDestination] = useState("");
  const [swap, setSwap] = useState(false);
  const to = Number(destination);
  const ids = skill ? a.gear : a.skills;
  let next: Party | undefined,
    issues: string[] = [];
  if (destination) {
    try {
      ({ party: next, issues } = previewTransfer(
        p,
        index,
        to,
        swap,
        owned ? stock : undefined,
      ));
      if (
        next &&
        JSON.stringify(next.roster[to]) === JSON.stringify(p.roster[to])
      )
        issues = ["Both raiders already have the same equipment and skills."];
    } catch (e) {
      issues = [e instanceof Error ? e.message : "Incompatible loadout"];
    }
  }
  const other = skill ? "Equipment" : "Skills";
  return (
    <>
      <div className="kitStrip">
        <strong>{other}</strong>
        {Array.from(
          { length: skill ? p.slots : Math.min(4, ids.length + 1) },
          (_, k) => (
            <button
              key={k}
              data-product={ids[k] || undefined}
              aria-label={
                other +
                " slot " +
                (k + 1) +
                ", " +
                (ids[k] ? product(ids[k]).name : "empty")
              }
              onClick={() => focusEditor({ tab: other, slot: k, term: "" })}
            >
              {ids[k] ? <PageIcon page={product(ids[k])} /> : "+"}
            </button>
          ),
        )}
      </div>
      {p.roster.length > 1 && (
        <details className="transfer">
          <summary>Copy or swap equipment and skills</summary>
          <div className="row">
            <label>
              Action
              <select
                value={swap ? "swap" : "copy"}
                onChange={(e) => setSwap(e.target.value === "swap")}
              >
                <option value="copy">Copy to</option>
                <option value="swap">Swap with</option>
              </select>
            </label>
            <label>
              Raider
              <select
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              >
                <option value="">Choose a raider</option>
                {p.roster.map(
                  (r, j) =>
                    index !== j && (
                      <option key={j} value={j}>
                        {label(p, j)}
                      </option>
                    ),
                )}
              </select>
            </label>
          </div>
          <div aria-live="polite">
            {issues.map((m, i) => (
              <p key={i}>{m}</p>
            ))}
            {next && !issues.length && (
              <>
                {[to, ...(swap ? [index] : [])].map((j) => (
                  <div key={j}>
                    <h3>{label(p, j)}</h3>
                    {next!.roster[j].gear.map(
                      (id, k) =>
                        id !== p.roster[j].gear[k] && (
                          <div key={k}>
                            Slot {k + 1} ·{" "}
                            {product(p.roster[j].gear[k])?.name ?? "Empty"} →{" "}
                            {product(id)?.name ?? "Empty"}
                          </div>
                        ),
                    )}
                    <SkillChanges
                      before={p.roster[j]}
                      after={next!.roster[j]}
                    />
                    <Compare
                      old={p}
                      next={next!}
                      i={j}
                      town={town}
                      showSets={j === to}
                    />
                  </div>
                ))}
                <PartyImpact
                  old={p}
                  next={next}
                  town={town}
                  exclude={swap ? [index, to] : [to]}
                />
                <button
                  className="primary"
                  onClick={() => {
                    if (next) change(next);
                    setDestination("");
                  }}
                >
                  {swap ? "Swap with " : "Copy to "}
                  {label(p, to)}
                </button>
              </>
            )}
          </div>
        </details>
      )}
    </>
  );
}
export function LoadoutRules({
  role,
  skill,
}: {
  role: string;
  skill: boolean;
}) {
  const { p } = useSite();
  const granted = skill ? activeGrants(p, role) : [];
  return (
    <>
      <details className="loadoutRules">
        <summary>
          {skill ? "How skill priority works" : "How unique equipment works"}
        </summary>
        {skill ? (
          <>
            <p>
              Your raider uses the first active skill they can cast on their
              current target. If none work, they check skills in order again to
              find a new target.
            </p>
            <p>
              Passives don't take a turn. Autohits can fire alongside a cast
              when their target is in range. They cost no resources.
            </p>
            <p>
              You can reorder skillbooks here. In the game, you can also move
              abilities you get from other sources.
            </p>
          </>
        ) : (
          <p>
            Only one raider or God’s Finger can equip a particular unique item
            at a time. A second copy doesn’t lift that restriction. In Owned
            mode, you can move set pieces between raiders and God’s Finger. To
            use other gear from God’s Finger, unequip it in the game and import
            your save again.
          </p>
        )}
      </details>
      {granted.length > 0 && (
        <div className="setGranted">
          <strong>From sets · No skill slots used</strong>
          {granted.map((g) => (
            <div key={g.key + g.id}>
              <ItemLink id={g.id} />
              <small>
                {g.autohit ? "Autohit · " : ""}
                <Link page={get("Sets", g.key)} plain />
              </small>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
export function PartyOverview() {
  const {
    p,
    focusEditor,
    editor: { town, index },
  } = useSite();
  const open = (index: number, tab: string, slot = 0) => {
    focusEditor({ index, tab, slot, term: "" });
    requestAnimationFrame(() => {
      const target = document.querySelector<HTMLElement>(
        tab === "Roster"
          ? ".roster [aria-pressed=true]"
          : ".slot.picked button",
      );
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "nearest" });
    });
  };
  const inactive = p.mercs.flatMap((owner) => {
    const kit = guildKit(owner, p.kits[owner]);
    return kit.books.flatMap((id, n) => {
      const reason = mercRequirement(owner, kit, id);
      return reason ? [{ id, owner, n, reason }] : [];
    });
  });
  const missing = p.roster.flatMap((actor, index) =>
    actor.skills.flatMap((id, slot) => {
      const base = modifies[items[id]?.skill ?? ""];
      if (!base || skillSource(p, index, base)) return [];
      return [{ index, slot, id, required: bookFamilies.get(base)![0] }];
    }),
  );
  const next = useFight();
  const idle = new Set(
    next.idle.flatMap((s) => s.slots.map((a) => a.index + "-" + a.slot)),
  );
  return (
    <div className="partyOverview">
      <div className="between">
        <h2>Raiders</h2>
        <button
          onClick={() => open(Math.min(index, p.roster.length - 1), "Roster")}
        >
          Edit roster
        </button>
      </div>
      {missing.length > 0 && (
        <details className="missingSkills">
          <summary>
            {missing.length === 1
              ? "1 skill needs another ability"
              : missing.length + " skills need other abilities"}
          </summary>
          {missing.map(({ index, slot, id, required }) => (
            <div key={index + "-" + slot} className="entry">
              <div>
                <strong>{label(p, index)}</strong> · {product(id).name}
                <br />
                Needs <ItemLink id={required} />
              </div>
              <button onClick={() => open(index, "Skills", slot)}>
                Review skill {slot + 1}
              </button>
            </div>
          ))}
        </details>
      )}
      {inactive.length > 0 && (
        <details className="missingSkills">
          <summary>
            {inactive.length === 1
              ? "1 inactive mercenary book"
              : inactive.length + " inactive mercenary books"}
          </summary>
          {inactive.map(({ id, owner, n, reason }) => (
            <div key={owner + n} className="entry">
              <div>
                <strong>{get("Mercenaries", owner).name}</strong> ·{" "}
                {data.cards[id][0].text}
                <br />
                {reason}
              </div>
              <button
                onClick={() => {
                  focusEditor({ index, tab: "Mercenaries", slot: 0, term: "" });
                  requestAnimationFrame(() =>
                    document.getElementById("merc-" + owner + "-" + n)?.focus(),
                  );
                }}
              >
                Review book {n + 1}
              </button>
            </div>
          ))}
        </details>
      )}
      <GameWindow title="Equipment and Skills" className="wideWindow kitWindow">
        <div className="squad" onKeyDown={navigateParty}>
          <div className="squadHead">
            <span>Raider</span>
            <span>Gear</span>
            <span>Skills</span>
            <span>Max HP</span>
            <span>Damage</span>
          </div>
          {p.roster.map((raider, i) => {
            const name = label(p, i),
              attributes = stats(p, raider, town);
            function slots(tab: string, ids: string[], n: number) {
              const skill = tab === "Skills";
              return (
                <div
                  className="squadSlots"
                  role="group"
                  aria-label={name + " " + tab}
                >
                  {Array.from({ length: n }, (_, k) => {
                    const id = ids[k];
                    // Skills form a dense priority queue. Every free cell adds to its end.
                    const target = skill ? Math.min(k, ids.length) : k;
                    const useless = skill && idle.has(i + "-" + k);
                    return (
                      <button
                        key={k}
                        data-idle={useless || undefined}
                        aria-label={
                          name +
                          " " +
                          (skill ? "skill" : "equipment") +
                          " slot " +
                          (k + 1) +
                          (id
                            ? ", " +
                              product(id).name +
                              (useless ? ", does nothing" : "")
                            : target < k
                              ? ", add at priority " + (target + 1)
                              : ", empty")
                        }
                        data-product={id || undefined}
                        onClick={() => open(i, tab, target)}
                      >
                        {id ? (
                          <PageIcon page={product(id)} />
                        ) : (
                          <span aria-hidden="true">+</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            }
            return (
              <div key={i} className="squadRow">
                <button
                  className="squadActor"
                  onClick={() => open(i, "Equipment")}
                >
                  <Icon id={"ui-" + icons[raider.role]} />
                  {name}
                </button>
                {slots("Equipment", raider.gear, p.slots)}
                {slots("Skills", raider.skills, 4)}
                <span className="squadStat">
                  <small>HP </small>
                  <strong>{fmt(attributes.MAX_HP)}</strong>
                </span>
                <span className="squadStat">
                  <small>Damage </small>
                  <strong>{fmt(attributes.DAMAGE)}</strong>
                </span>
              </div>
            );
          })}
          <div className="squadRow squadTower">
            <button
              className="squadActor"
              onClick={() => open(index, towerTab, p.towerPieces?.length ?? 0)}
            >
              <PageIcon page={get("Buildings", "GodsFingerTower")} />
              God’s Finger
            </button>
            <div
              className="squadSlots"
              role="group"
              aria-label="God’s Finger Equipment"
            >
              {Array.from({ length: towerSlots(p) }, (_, k) => {
                const id = p.towerPieces?.[k];
                return (
                  <button
                    key={k}
                    aria-label={
                      "God’s Finger slot " +
                      (k + 1) +
                      (id ? ", " + product(id).name : ", empty")
                    }
                    data-product={id}
                    onClick={() => open(index, towerTab, k)}
                  >
                    {id ? (
                      <PageIcon page={product(id)} />
                    ) : (
                      <span aria-hidden="true">+</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <PartySets />
        <FightCheck {...next} />
      </GameWindow>
      <p className="muted">
        {town ? "Town" : "Raid"} stats after reload. Conditional effects and
        enchantments are excluded.
      </p>
      <RotatingDamageNote party={p} />
    </div>
  );
}
