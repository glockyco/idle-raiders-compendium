import { matcher } from "./matchText.ts";
import { TrackGoal } from "./GoalControls";
import { ritualUnavailable } from "./crafting.ts";
import { availabilityLabel } from "./acquisition.ts";
import { GrantSteps } from "./InventoryReview";
import { encounterFromSearch } from "./encounterRoute.ts";
import { sourceStep } from "./productSources.ts";
import { productSearch } from "./productSearch.ts";
import { ClearFilters } from "./ClearFilters";
import { draftCopies, reconcileGrants } from "./upgradeBooks.ts";
import { BookCard } from "./BookCard";
import {
  useSite,
  Num,
  Icon,
  PageIcon,
  Link,
  StatFilters,
  displayStat,
  ItemLink,
  statName,
  effect,
  RotatingDamageNote,
  StatLink,
  DraftStatus,
} from "./ui";
import {
  stats,
  type Party,
  conflicts,
  newConflicts,
  items,
  data,
  limits,
  fields,
  raiderLabel as label,
  parameterLabel,
  parameterValue,
  appliedEnchant,
  blank,
  skillSummary,
  skillType,
  sets,
  pieces,
  gearCopies,
} from "./rules.ts";
import { Fragment, useLayoutEffect, useRef, useState } from "react";
import { matchesSkillEffect } from "./skillEffects.ts";
import { matchesGear, gearOrder } from "./equipment.ts";
import { moveFocus } from "./keyboard";
import { icons, get, product } from "./index.ts";
import { GameWindow } from "./GameWindow";
import { PartyOverview, RaiderKit, LoadoutRules } from "./PartyOverview";
import { Loadouts } from "./Loadouts";
import { Choices } from "./PartyChoices";
import { WairImpact } from "./PartyImpact";
import { UpgradeEditor } from "./UpgradeEditor";
import { RosterEditor } from "./RosterEditor";
import { TowerEditor, towerTab } from "./TowerEditor";
import {
  SkillPairing,
  stockVariants,
  RemovalEffects,
  comparisonTone,
  SetChanges,
  Compare,
} from "./PartyPreview";
import { VolleyHint } from "./Volley";
import { EffectFilter } from "./EffectFilter";

function MissingSource({ id }: { id: string }) {
  const { stock, p } = useSite();
  if (stock?.reserved.includes(id) && !stock.counts[id])
    return <small>Equipped by God's Finger in your save</small>;
  if (stock && (stock.counts[id] || draftCopies(p, stock, id))) return null;
  const note = availabilityLabel(id);
  if (note) return <small>{note}</small>;
  if (!stock) return null;
  const step = sourceStep(id, stock);
  if (!step) return <small>None in your imported inventory.</small>;
  return (
    <small>
      None in save · <a href={step.page.path}>{step.label}</a>
    </small>
  );
}

// The game's own order and headings.
const statGroups: [title: string, keys: string[]][] = [
  ["", ["MAX_HP"]],
  [
    "Offense",
    [
      "DAMAGE",
      "ATTACK_SPEED",
      "COOLDOWN_MODIFIER",
      "CRITICAL_HIT_CHANCE",
      "CRITICAL_HIT_DAMAGE_BONUS",
    ],
  ],
  [
    "Defense",
    ["ALL_DEFENSE_MODIFIER", "RECEIVE_HEALING_MODIFIER", "SELF_HEAL"],
  ],
  [
    "Energy",
    ["MAX_ENERGY", "MIN_ENERGY", "ENERGY_GAIN", "ENERGY_REGENERATION"],
  ],
  ["Movement and healing", ["MOVEMENT_SPEED", "HEALING_MODIFIER"]],
];
export function PartyEditor() {
  const {
    plan,
    p,
    change,
    prev,
    undo,
    share,
    save,
    owned,
    stock,
    mode,
    hasDraft,
  } = useSite();
  const {
    editor: { tab, index, slot, term, town },
    focusEditor,
  } = useSite();
  const [encounter, setEncounter] =
    useState<ReturnType<typeof encounterFromSearch>>();
  useLayoutEffect(() => {
    if (location.hash === "#mercenaries") focusEditor({ tab: "Mercenaries" });
    if (new URLSearchParams(location.search).get("tab") === "skills")
      focusEditor({ tab: "Skills", term: "", slot: 0 });
    const target = encounterFromSearch(location.search);
    if (target) {
      setEncounter(target);
      focusEditor({ tab: "Loadouts" });
    }
  }, []);
  const select = (index: number) => focusEditor({ index });
  const choose = (tab: string) =>
    focusEditor({
      tab,
      ...(tab === "Skills" || tab === "Equipment" ? { term: "", slot: 0 } : {}),
    });
  const target = (slot: number) => focusEditor({ slot });
  const filter = (term: string) => focusEditor({ term });
  const setTown = (town: boolean) => focusEditor({ town });
  // God's Finger is part of the Equipment tab.
  const current = tab === towerTab ? "Equipment" : tab;
  const i = Math.min(index, p.roster.length - 1),
    a = p.roster[i],
    s = stats(p, a, town),
    skill = tab === "Skills",
    row = skill ? a.skills : a.gear,
    size = skill ? Math.min(row.length + 1, 4) : p.slots,
    pos = Math.min(slot, size - 1);
  const edit = (fn: (q: Party) => void) => {
    const q = structuredClone(p);
    fn(q);
    change(q);
  };
  const repair = reconcileGrants(p);
  const stockIssues = stock ? conflicts(p, stock) : [];
  const [effectFilter, setEffectFilter] = useState("");
  const [keys, filterStats] = useState<string[]>([]);
  const searchInput = useRef<HTMLInputElement>(null);
  const filtered = Boolean(term.trim() || (skill ? effectFilter : keys.length));
  const named = matcher(term);
  const matches = (
    tab === "Equipment" || skill ? Object.keys(items) : []
  ).filter((id) => {
    const t = items[id];
    return (
      t.kind === tab &&
      (skill ? matchesSkillEffect(t, effectFilter) : matchesGear(t, keys)) &&
      t.allowed.includes(a.role) &&
      named(productSearch(id).picker)
    );
  });
  const available = matches
    .filter((id) => !owned || (stock && gearCopies(p, stock, id)))
    .sort((a, b) =>
      !skill && keys.length
        ? gearOrder(a, b, keys[0], p.wair)
        : items[a].name.localeCompare(items[b].name),
    );
  return (
    <>
      <div className="between plannerHead">
        <div>
          <h1>Party planner</h1>
          <small>
            {p.roster.length} of {limits.reduce((a, b) => a + b)} raiders ·{" "}
            {!hasDraft
              ? "Example party"
              : stock
                ? "Imported inventory"
                : "Manual draft"}
          </small>
          <DraftStatus />
        </div>
        <div className="row">
          <button onClick={undo} disabled={!prev}>
            ↶ Undo
          </button>
          <button onClick={save}>Save draft</button>
          <button className="primary" onClick={share}>
            Share build
          </button>
        </div>
      </div>
      <div className="row controls">
        <Num
          name="Level"
          n={p.level}
          min={1}
          set={(level) => change({ ...p, level })}
        />
        <Num
          name="WAIR"
          n={p.wair}
          max={fields.wair}
          set={(wair) => change({ ...p, wair })}
        />
        <Num
          name="Equipment slots"
          n={p.slots}
          min={1}
          max={4}
          set={(slots) => change({ ...p, slots })}
        />
        <div className="inventoryMode">
          {stock ? (
            <div className="toggle">
              <button
                className={owned ? "on" : ""}
                onClick={() => mode(true)}
                aria-pressed={owned}
              >
                Owned
              </button>
              <button
                aria-pressed={!owned}
                className={!owned ? "on" : ""}
                onClick={() => mode(false)}
              >
                Unrestricted
              </button>
            </div>
          ) : (
            <a href="/library/">Import a save to filter by inventory&nbsp;→</a>
          )}
        </div>
      </div>
      {stock && <GrantSteps plan={plan} stock={stock} />}
      {repair.removed.length > 0 && (
        <section className="inventoryReview">
          <h2>Check Raider Upgrades</h2>
          <ul>
            {conflicts(p).map((text, i) => (
              <li key={i}>{text}</li>
            ))}
          </ul>
          <button onClick={() => choose("Raider Upgrades")}>
            Review upgrades
          </button>{" "}
          <button onClick={() => change(repair.party)}>
            Unequip listed books
          </button>
        </section>
      )}
      {!!stockIssues.length && !repair.removed.length && (
        <details className="inventoryReview">
          <summary>
            {stockIssues.length === 1
              ? "1 inventory conflict"
              : stockIssues.length + " inventory conflicts"}{" "}
            with your imported inventory
          </summary>
          <ul>
            {stockIssues.map((issue, i) => (
              <li key={i}>{issue}</li>
            ))}
          </ul>
        </details>
      )}
      <div
        className="tabs"
        role="group"
        onKeyDown={moveFocus}
        aria-label="Party settings"
      >
        {[
          "Overview",
          "Equipment",
          "Skills",
          "Mercenaries",
          "Raider Upgrades",
          "Town & bonuses",
          "Loadouts",
        ].map((t) => (
          <button
            key={t}
            aria-pressed={current === t}
            className={current === t ? "active" : ""}
            onClick={() => {
              choose(t);
              target(0);
              filter("");
            }}
          >
            {t}
          </button>
        ))}
      </div>
      {["Equipment", "Skills", "Roster", towerTab].includes(tab) && (
        <div className="partyStrip">
          <div className="between">
            <strong>Raiders</strong>
            <button
              className="editRoster"
              onClick={() => choose(tab === "Roster" ? "Overview" : "Roster")}
            >
              {tab === "Roster" ? "Done editing" : "Edit roster"}
            </button>
          </div>
          <div
            className="roster"
            role="group"
            onKeyDown={moveFocus}
            aria-label="Select raider"
          >
            {p.roster.map((v, k) => (
              <button
                key={k}
                aria-pressed={k === i && tab !== towerTab}
                className={k === i && tab !== towerTab ? "picked" : ""}
                onClick={() => {
                  select(k);
                  if (!["Roster", "Skills", "Equipment"].includes(tab))
                    choose("Equipment");
                  target(0);
                  filter("");
                }}
              >
                <Icon id={"ui-" + icons[v.role]} />
                {label(p, k)}
              </button>
            ))}
            {current === "Equipment" && (
              <button
                aria-pressed={tab === towerTab}
                className={"towerTile" + (tab === towerTab ? " picked" : "")}
                onClick={() =>
                  focusEditor({
                    tab: towerTab,
                    slot: p.towerPieces?.length ?? 0,
                    term: "",
                  })
                }
              >
                <PageIcon page={get("Buildings", "GodsFingerTower")} />
                God’s Finger
              </button>
            )}
          </div>
        </div>
      )}
      {tab === "Overview" ? (
        <PartyOverview />
      ) : tab === towerTab ? (
        <TowerEditor />
      ) : tab === "Loadouts" ? (
        <GameWindow title="Tactics" className="wideWindow">
          <Loadouts key={encounter?.key} encounter={encounter} />
        </GameWindow>
      ) : tab === "Mercenaries" ? (
        <GameWindow title="Mercenary Guild" className="wideWindow">
          <Choices kind="mercs" />
        </GameWindow>
      ) : tab === "Raider Upgrades" ? (
        <GameWindow title="Ancient Wisdom" className="wideWindow">
          <Choices kind="ai" />
        </GameWindow>
      ) : tab === "Town & bonuses" ? (
        <GameWindow title="Town" className="wideWindow">
          <h2>Weapon and Armor Improvement Research</h2>
          {p.wair < fields.wair && (
            <WairImpact party={p} from={p.wair} to={p.wair + 1} town={town} />
          )}
          <p>
            <Link
              page={get("Mechanics", "WAIR")}
              label="Calculate costs and compare ranks"
            />
          </p>
          <UpgradeEditor />
        </GameWindow>
      ) : (
        <GameWindow
          title={<h2>{label(p, i)}</h2>}
          className="wideWindow"
          onMove={
            p.roster.length > 1
              ? (step) => {
                  select((i + step + p.roster.length) % p.roster.length);
                  target(0);
                  filter("");
                }
              : undefined
          }
        >
          <div className="editor">
            <section>
              <p className="raiderClass">
                <Link plain page={get("Classes", a.role)} /> level {p.level}
              </p>
              {tab === "Roster" ? (
                <RosterEditor key={i + "-" + p.roster.length} index={i} />
              ) : (
                <>
                  <RaiderKit
                    key={i + "-" + p.roster.length}
                    index={i}
                    skill={skill}
                  />
                  <h3>{skill ? "Skill priority" : "Equipped items"}</h3>
                  <LoadoutRules role={a.role} skill={skill} />
                  {Array.from({ length: size }, (_, k) => {
                    const id = row[k];
                    return (
                      <div
                        className={"slot " + (k === pos ? "picked" : "")}
                        key={k}
                      >
                        <button
                          id={pos === k ? "selected-slot" : undefined}
                          data-product={id || undefined}
                          aria-pressed={pos === k}
                          onClick={() => target(k)}
                        >
                          <span className="slotNumber">{k + 1}</span>
                          {id ? (
                            <>
                              <PageIcon page={product(id)} />
                              {product(id).name}
                            </>
                          ) : skill ? (
                            "Choose a skill"
                          ) : (
                            "Empty slot"
                          )}
                        </button>
                        {id && (
                          <>
                            <Link plain page={product(id)} label="Details" />
                            {skill && k > 0 && (
                              <button
                                aria-label="Move earlier"
                                onClick={() =>
                                  edit((q) => {
                                    const s = q.roster[i].skills;
                                    s.splice(k - 1, 0, ...s.splice(k, 1));
                                    const v = q.roster[i].variants;
                                    v.splice(k - 1, 0, ...v.splice(k, 1));
                                  })
                                }
                              >
                                ↑
                              </button>
                            )}
                            <button
                              aria-label={"Remove " + items[id].name}
                              onClick={() =>
                                edit((q) => {
                                  if (skill) {
                                    q.roster[i].skills.splice(k, 1);
                                    q.roster[i].variants.splice(k, 1);
                                  } else q.roster[i].gear[k] = "";
                                })
                              }
                            >
                              ×
                            </button>
                          </>
                        )}
                      </div>
                    );
                  })}
                  {row[pos] &&
                    stock &&
                    !owned &&
                    !stock.counts[row[pos]] &&
                    !draftCopies(p, stock, row[pos]) &&
                    !stock.reserved.includes(row[pos]) &&
                    !availabilityLabel(row[pos]) && (
                      <div className="row">
                        <MissingSource id={row[pos]} />
                        <TrackGoal page={product(row[pos])} />
                      </div>
                    )}
                  {skill && row[pos] && (
                    <div className="currentSkill">
                      <h3>Base skill</h3>
                      <BookCard id={row[pos]} />
                      <SkillPairing p={p} index={i} id={row[pos]} />
                      <VolleyHint p={p} index={i} id={row[pos]} />
                      {Object.entries(a.variants[pos]?.options ?? {})
                        .filter(
                          ([key, v]) => v !== items[row[pos]].options[key],
                        )
                        .map(([key, v]) => (
                          <div key={key} className="entry">
                            {parameterLabel(key)}
                            <strong>{parameterValue(key, v)}</strong>
                          </div>
                        ))}
                      {owned && (
                        <label>
                          Owned book variants
                          <select
                            value={a.variants[pos]?.enchants
                              .map(appliedEnchant)
                              .join("/")}
                            onChange={(e) =>
                              edit((q) => {
                                q.roster[i].variants[pos] = {
                                  options: {},
                                  enchants: e.target.value
                                    .split("/")
                                    .filter(Boolean),
                                };
                              })
                            }
                          >
                            {stockVariants(row[pos], stock, p).map((list) => (
                              <option
                                key={list.join("/")}
                                value={list.join("/")}
                              >
                                {list
                                  .map((id) => product(id).name)
                                  .join(" + ") || "Unenchanted"}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}
                      {!owned &&
                        data.enchants.some((e) =>
                          e.allowed.includes(row[pos]),
                        ) && (
                          <label>
                            Enchantment
                            <select
                              value={a.variants[pos]?.enchants[0] ?? ""}
                              onChange={(e) => {
                                const choice = e.currentTarget.value;
                                edit((q) => {
                                  q.roster[i].variants[pos].enchants = choice
                                    ? [choice]
                                    : [];
                                });
                              }}
                            >
                              <option value="">Unenchanted</option>
                              {data.enchants
                                .filter((e) => e.allowed.includes(row[pos]))
                                .map((e) => (
                                  <option key={e.id} value={e.id}>
                                    {product(e.id).name}
                                    {ritualUnavailable(e.id, stock) &&
                                    !stock?.counts[e.id]
                                      ? " · Recipe unconfirmed"
                                      : ""}
                                  </option>
                                ))}
                            </select>
                            <small>
                              Choosing a new enchantment replaces the current
                              one.
                            </small>
                          </label>
                        )}
                      {a.variants[pos]?.enchants.map((id) => (
                        <div key={id} className="entry">
                          <Link
                            page={product(id)}
                            label={
                              data.cards[id].find(
                                (r) =>
                                  r.part === "line" && /^[+-]/.test(r.text),
                              )?.text
                            }
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {!skill && row[pos] && (
                    <label>
                      Swap with
                      <select
                        value=""
                        onChange={(e) => {
                          if (!e.target.value) return;
                          const [k, j] = e.target.value.split("-").map(Number);
                          edit((q) => {
                            const r = q.roster[k].gear,
                              old = q.roster[i].gear;
                            [r[j], old[pos]] = [old[pos], r[j]];
                          });
                        }}
                      >
                        <option value="">Choose a slot</option>
                        {p.roster.flatMap((v, k) =>
                          v.gear.slice(0, p.slots).map((id, j) =>
                            (i === k && pos === j) ||
                            !items[row[pos]].allowed.includes(v.role) ||
                            (id &&
                              !items[id].allowed.includes(a.role)) ? null : (
                              <option key={k + "-" + j} value={k + "-" + j}>
                                {label(p, k)} · {j + 1} ·{" "}
                                {product(id)?.name ?? "Empty"}
                              </option>
                            ),
                          ),
                        )}
                      </select>
                    </label>
                  )}
                  {!skill && row[pos] && (
                    <RemovalEffects town={town} p={p} i={i} pos={pos} />
                  )}
                  <div className="pickerControls">
                    <div className="between">
                      <h3>
                        {skill ? "Skills" : "Equipment"} for slot {pos + 1}
                      </h3>
                      <small role="status" aria-atomic="true">
                        {available.length}{" "}
                        {available.length === 1 ? "match" : "matches"}
                      </small>
                    </div>
                    <input
                      className="wide"
                      ref={searchInput}
                      aria-label={"Search " + tab.toLowerCase()}
                      placeholder={
                        "Search " + tab.toLowerCase() + " or effects"
                      }
                      value={term}
                      onChange={(e) => filter(e.target.value)}
                    />
                    {skill && (
                      <EffectFilter
                        value={effectFilter}
                        change={setEffectFilter}
                      />
                    )}
                    {!skill && <StatFilters keys={keys} change={filterStats} />}
                    {!skill &&
                      row[pos] &&
                      available.some((id) => id !== row[pos]) && (
                        <small className="swapNote">
                          Replacing {product(row[pos]).name} · Current → after
                          swap
                        </small>
                      )}
                  </div>
                  <div
                    key={term + tab + i + pos + keys.join() + effectFilter}
                    className="picker"
                  >
                    {available.map((id) => {
                      const item = items[id],
                        next = structuredClone(p);
                      next.roster[i][skill ? "skills" : "gear"][pos] = id;
                      if (skill) {
                        next.roster[i].variants[pos] = blank();
                        if (owned)
                          for (const enchants of stockVariants(id, stock, p)) {
                            next.roster[i].variants[pos].enchants = enchants;
                            if (!conflicts(next, stock).length) break;
                          }
                      }
                      const issue = newConflicts(
                        p,
                        next,
                        owned ? stock : undefined,
                        {
                          edited: i,
                          slot: skill ? next.roster[i].gear.length + pos : pos,
                        },
                      )[0];
                      const compare =
                        !skill && !issue && row[pos] && row[pos] !== id
                          ? stats(next, next.roster[i], town)
                          : null;
                      const differences = compare
                        ? Object.keys(s).filter(
                            (k) =>
                              displayStat(k, s[k]) !==
                              displayStat(k, compare[k]),
                          )
                        : [];
                      return (
                        <div className="entry" key={id}>
                          <div>
                            <ItemLink id={id} />
                            <MissingSource id={id} />
                            {item.unique && !skill && (
                              <small>
                                Unique · One equipped across the party and God's
                                Finger
                              </small>
                            )}
                            {compare && differences.length > 0 ? (
                              <small className="swapStats">
                                {differences.map((k) => (
                                  <span key={k}>
                                    {statName(k)} {displayStat(k, s[k])} →{" "}
                                    <b
                                      className={comparisonTone(
                                        k,
                                        s[k],
                                        compare[k],
                                      )}
                                    >
                                      {displayStat(k, compare[k])}
                                    </b>
                                  </span>
                                ))}
                              </small>
                            ) : (
                              <small>
                                {!issue && !skill && keys.length > 0 ? (
                                  <>
                                    {keys.map((k) => (
                                      <span className="matched" key={k}>
                                        {effect(
                                          item.mods.find((m) => m[0] === k)!,
                                          p.wair,
                                        )}{" "}
                                      </span>
                                    ))}
                                    {item.mods
                                      .filter((m) => !keys.includes(m[0]))
                                      .map((m) => effect(m, p.wair))
                                      .join(" · ")}
                                  </>
                                ) : (
                                  (issue ??
                                  (item.mods
                                    .map((m) => effect(m, p.wair))
                                    .join(" · ") ||
                                    (skill
                                      ? skillSummary(item)
                                      : item.description || skillType(item))))
                                )}
                              </small>
                            )}
                            {!skill && !issue && row[pos] !== id && (
                              <SetChanges
                                old={p}
                                next={next}
                                compact
                                showImpact
                                town={town}
                              />
                            )}
                          </div>
                          {row[pos] === id ? (
                            <span className="currentChoice">Selected</span>
                          ) : (
                            <button
                              disabled={!!issue}
                              onClick={() => change(next)}
                            >
                              {skill ? "Learn" : "Equip"}
                            </button>
                          )}
                        </div>
                      );
                    })}
                    {!available.length && (
                      <div className="pickerEmpty">
                        {owned && filtered && matches.length === 1 ? (
                          <div>
                            <ItemLink id={matches[0]} />
                            <MissingSource id={matches[0]} />
                          </div>
                        ) : (
                          <p>
                            {matches.length ? (
                              <>
                                Your inventory has no{" "}
                                {filtered ? "matching" : "compatible"}{" "}
                                {skill ? "skillbooks" : "equipment"} for{" "}
                                {label(p, i)}.
                              </>
                            ) : (
                              <>
                                No matches for {label(p, i)} with these filters.
                              </>
                            )}
                          </p>
                        )}
                        <div className="row">
                          {filtered && (
                            <ClearFilters
                              input={searchInput}
                              clear={() => {
                                filter("");
                                if (skill) setEffectFilter("");
                                else filterStats([]);
                              }}
                            />
                          )}
                          {!!matches.length && (
                            <button
                              onClick={() => {
                                searchInput.current?.focus();
                                mode(false);
                              }}
                            >
                              Switch draft to Unrestricted
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </section>
            <section className="stats">
              <div className="between">
                <h3>Stats after reload</h3>
                <select
                  aria-label="Location"
                  value={town ? "Town" : "Raid"}
                  onChange={(e) => setTown(e.target.value === "Town")}
                >
                  <option>Raid</option>
                  <option>Town</option>
                </select>
              </div>
              <RotatingDamageNote party={p} />
              {statGroups.map(([title, keys]) => (
                <Fragment key={title}>
                  {title && <h4>{title}</h4>}
                  {keys.map((k) => (
                    <div className="entry" key={k}>
                      <StatLink stat={k} />
                      <strong>{displayStat(k, s[k])}</strong>
                    </div>
                  ))}
                </Fragment>
              ))}
              <p className="muted">
                Base attributes, town upgrades, equipment and supported set
                bonuses. Excludes conditional abilities and enchantments.
              </p>
              <details>
                <summary>Why can damage change after a reload?</summary>
                <p>
                  Your raider’s damage can change when you reload the game after
                  leveling up. For example, a level 50 Warrior in a test went
                  from 14 damage to 13. The planner shows the value after
                  reloading.
                </p>
              </details>
              {prev?.roster[i]?.role === a.role && (
                <details>
                  <summary>Compare with previous edit</summary>
                  <Compare old={prev} next={p} i={i} town={town} />
                </details>
              )}
              {Object.entries(sets)
                .filter(([, set]) => pieces(p, set) > 0)
                .map(([id, set]) => (
                  <p key={id}>
                    <Link page={get("Sets", id)} /> · {pieces(p, set)} /{" "}
                    {set.ids.length}
                  </p>
                ))}
            </section>
          </div>
        </GameWindow>
      )}
    </>
  );
}
