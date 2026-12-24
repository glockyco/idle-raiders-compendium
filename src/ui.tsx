import {
  value,
  type Party,
  type Stock,
  pretty,
  sets,
  pieces,
  fmt,
  type Mod,
} from "./rules.ts";
import type { Plan, Entry } from "./io.ts";
import { createContext, useContext } from "react";
import { type Page, product, get } from "./index.ts";
import type { Part } from "./raiderUpgrades.ts";
import { statName, gearKeys, equipmentUrl, lowerBetter } from "./equipment.ts";

export const initialEditor = {
  tab: "Overview",
  index: 0,
  slot: 0,
  term: "",
  town: false,
};
export type Context = {
  initialCard?: import("./ItemCard").CardRows;
  goals: import("./goalList").GoalList;
  track: (
    page: Page,
    action: import("./goalList").GoalAction,
  ) => { updated: import("./goalList").GoalList; run: () => void };
  docked: boolean;
  openGoals: () => void;
  temporary: boolean;
  hasDraft: boolean;
  draftStatus: string;
  dirty: boolean;
  // The draft survives closing the tab.
  kept: boolean;
  editor: typeof initialEditor;
  focusEditor: (value: Partial<typeof initialEditor>) => void;
  p: Party;
  plan: Plan;
  stock?: Stock;
  owned: boolean;
  change: (p: Party, loadouts?: Plan["loadouts"]) => void;
  go: (url: string, focusId?: string, returnId?: string) => void;
  save: () => void;
  undo: () => void;
  prev?: Party;
  share: () => void;
  load: (v: Entry) => void;
  mode: (owned: boolean) => void;
  notify: (s: string) => void;
};
export const Site = createContext<Context>(null!);
export const useSite = () => useContext(Site);

export function DraftStatus() {
  const { draftStatus, dirty, kept } = useSite();
  if (!draftStatus && !dirty) return null;
  return (
    <small className="draftStatus">
      {draftStatus}
      {draftStatus && dirty && " · "}
      {dirty &&
        (kept ? (
          "Draft kept in this browser"
        ) : (
          <strong>Unsaved changes</strong>
        ))}
    </small>
  );
}
export const Icon = ({
  id,
  eager = false,
  rarity,
}: {
  id: string;
  eager?: boolean;
  rarity?: string;
}) => (
  <img
    alt=""
    className="icon"
    data-rarity={rarity}
    loading={eager ? "eager" : "lazy"}
    src={"/art/" + id + (id.endsWith(".webp") ? "" : ".png")}
  />
);
// An item stands in a slot with the color of its rarity, like in the game.
export const PageIcon = ({ page, eager }: { page: Page; eager?: boolean }) => (
  <Icon id={page.icon} eager={eager} rarity={page.rarity} />
);
export function Link({
  page,
  label,
  plain = false,
}: {
  page?: Page;
  label?: string;
  plain?: boolean;
}) {
  return page ? (
    <a className={plain ? undefined : "entityLink"} href={page.path}>
      {!plain && <PageIcon page={page} />}
      {label ?? page.name}
    </a>
  ) : (
    <>{label}</>
  );
}
export const ItemLink = ({ id }: { id: string }) => (
  <Link page={product(id)} label={product(id)?.name ?? pretty(id)} />
);
export const LinkedText = ({ parts }: { parts: readonly Part[] }) =>
  parts.map((part) =>
    typeof part === "string" ? (
      part
    ) : (
      <Link
        key={part.id}
        plain
        page={product(part.id) ?? get("Mechanics", part.id)}
        label={part.label}
      />
    ),
  );
export const Wair = () => (
  <Link page={get("Mechanics", "WAIR")} plain label="WAIR" />
);
// The game's limit stands beside the choice. An older draft can exceed it.
export const RankSelect = ({
  name,
  info,
  n,
  min = 0,
  max,
  set,
}: {
  name: string;
  info?: string;
  n: number;
  min?: number;
  max: number;
  set: (n: number) => void;
}) => (
  <select
    className="rankChoice"
    aria-label={name}
    aria-describedby={info}
    value={n}
    onChange={(e) => set(Number(e.target.value))}
  >
    {n > max && (
      <option disabled value={n}>
        {n}
      </option>
    )}
    {Array.from({ length: max + 1 - min }, (_, i) => (
      <option key={i} value={min + i}>
        {min + i} / {max}
      </option>
    ))}
  </select>
);
export const Num = ({
  context,
  name,
  n,
  max = 100000,
  min = 0,
  set,
}: {
  context?: string;
  name: string;
  n: number;
  max?: number;
  min?: number;
  set: (n: number) => void;
}) => (
  <label className="numberField">
    {name}
    <input
      type="number"
      aria-label={context ? name + " for " + context : undefined}
      min={min}
      max={max}
      value={n}
      onFocus={(e) => e.target.select()}
      onChange={(e) => {
        const x = e.target.valueAsNumber;
        if (Number.isInteger(x) && x >= min && x <= max) set(x);
      }}
    />
  </label>
);

export function RotatingDamageNote({
  party,
  preview,
}: {
  party: Party;
  preview?: Party;
}) {
  const set = sets.SetOfTheBotanist;
  const active = (p: Party) => pieces(p, set) >= 4;
  if (!active(party) && !(preview && active(preview))) return null;
  return (
    <p className="muted">
      <Link page={get("Sets", "SetOfTheBotanist")} /> picks one living raider
      every minute. The temporary damage boost is excluded from these totals.
    </p>
  );
}

export function StatLink({ stat }: { stat: string }) {
  const label = statName(stat);
  return gearKeys.includes(stat) ? (
    <a
      href={equipmentUrl([stat])}
      data-no-preview=""
      aria-label={label + " equipment"}
    >
      {label}
    </a>
  ) : (
    <span>{label}</span>
  );
}
export { statName };
type StatFilterProps = {
  keys: string[];
  change: (keys: string[]) => void;
};
export function StatPicker({ keys, change }: StatFilterProps) {
  return (
    <select
      aria-label="Filter by stat"
      value=""
      onChange={(e) => change([...keys, e.target.value])}
    >
      <option value="" disabled>
        {keys.length ? "Add stat" : "Filter by stat"}
      </option>
      {gearKeys
        .filter((k) => !keys.includes(k))
        .map((k) => (
          <option key={k} value={k}>
            {statName(k)}
          </option>
        ))}
    </select>
  );
}
export function SelectedStats({ keys, change }: StatFilterProps) {
  return (
    keys.length > 0 && (
      <div className="selectedStats">
        {keys.map((k) => (
          <button
            type="button"
            key={k}
            aria-label={"Remove filter " + statName(k)}
            onClick={() => change(keys.filter((v) => v !== k))}
          >
            {statName(k)} ×
          </button>
        ))}
        {keys.length > 1 && (
          <select
            aria-label="Sort by stat"
            value={keys[0]}
            onChange={(e) =>
              change([
                e.target.value,
                ...keys.filter((k) => k !== e.target.value),
              ])
            }
          >
            {keys.map((k) => (
              <option key={k} value={k}>
                Sort by {statName(k)}
              </option>
            ))}
          </select>
        )}
        <small>
          {keys.length > 1 ? "Matches all · " : ""}
          {lowerBetter(keys[0]) ? "Lowest" : "Highest"} first
        </small>
      </div>
    )
  );
}
export function StatFilters(props: StatFilterProps) {
  return (
    <div className="statFilters">
      <StatPicker {...props} />
      <SelectedStats {...props} />
    </div>
  );
}

const ratios = [
  "SELF_HEAL",
  "CRITICAL_HIT_CHANCE",
  "CRITICAL_HIT_DAMAGE_BONUS",
  "ATTACK_SPEED",
  "HEALING_MODIFIER",
  "RECEIVE_HEALING_MODIFIER",
  "ENERGY_GAIN",
  "COOLDOWN_MODIFIER",
];
export function displayStat(key: string, n: number) {
  return ratios.includes(key)
    ? pct(n)
    : key === "ALL_DEFENSE_MODIFIER"
      ? "×" + fmt(n)
      : fmt(n);
}
// An item changes incoming damage by a percentage. A party total is
// the multiplier after equipment, upgrades and the damage floor.
export function gearBonus(key: string, n: number) {
  if (key !== "ALL_DEFENSE_MODIFIER") return displayStat(key, n);
  return (n > 1 ? "+" : "") + pct(n - 1);
}
export function effect(m: Mod, wair: number) {
  const n = value(m, wair);
  return (
    (m[2] === "EXP" ? "" : n >= 0 ? "+" : "") +
    gearBonus(m[0], n) +
    " " +
    (m[0] === "MAX_HP" ? "max HP" : statName(m[0]).toLowerCase())
  );
}
export const pct = (n: number) => fmt(Math.round(n * 10000) / 100) + "%";
