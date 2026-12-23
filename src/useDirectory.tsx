import { catalogUrl, catalogFilters } from "./catalogRoute";
import { useState, useRef } from "react";
import { selectedStats, equipmentUrl } from "./equipment.ts";
import { selectedTrigger } from "./triggers.ts";
import type { Page } from "./index.ts";
const defaults = {
  filter: "",
  role: "",
  ownership: "",
  skillType: "",
  tier: "",
  rarity: "",
  minTier: "",
  maxTier: "",
  previewRank: "",
  enchantment: "",
  setFilter: "",
  farmFilter: "",
  skillEffect: "",
  bookTier: "",
  access: "",
  source: "",
};
export function useDirectoryFilters(
  ready: boolean,
  section: string,
  hasStock: boolean,
) {
  const equipment = section === "Equipment";
  const linked =
    equipment ||
    section === "Farms" ||
    section === "Skills" ||
    section === "Mercenary books";
  const saved = ready ? history.state : null;
  const [state, setState] = useState(() => {
    const initial = {
      ...defaults,
      ...(ready ? catalogFilters(section, location.search) : {}),
    };
    for (const k of Object.keys(defaults) as (keyof typeof defaults)[]) {
      if (typeof saved?.[k] === "string") initial[k] = saved[k];
    }
    initial.ownership = !hasStock
      ? ""
      : saved?.ownership === "missing"
        ? "missing"
        : saved?.ownership === "owned" ||
            (saved?.ownership == null && saved?.ownedOnly === true)
          ? "owned"
          : "";
    return initial;
  });
  function href(next: typeof state, stats = keys, kind = trigger) {
    if (!linked) return;
    // Keep typed searches local unless following an explicit search link.
    const filter = new URLSearchParams(location.search).has("q")
      ? next.filter
      : "";
    return catalogUrl(
      section,
      { ...next, filter },
      equipment ? equipmentUrl(stats, kind) : undefined,
    );
  }
  function update(patch: Partial<typeof defaults>) {
    setState((prev) => ({ ...prev, ...patch }));
    history.replaceState(
      { ...history.state, ...patch },
      "",
      href({ ...state, ...patch }),
    );
  }
  const [keys, setKeys] = useState<string[]>(() =>
    equipment && ready ? selectedStats(location.search) : [],
  );
  const [pins, setPins] = useState<string[]>(() => saved?.compare ?? []);
  const [trigger, setTrigger] = useState(() =>
    equipment && ready ? selectedTrigger(location.search) : "",
  );
  function filters(stats: string[], compare: string[], next = trigger) {
    setTrigger(next);
    setKeys(stats);
    setPins(compare);
    history.replaceState(
      { ...history.state, stats, compare },
      "",
      href(state, stats, next),
    );
  }
  function toggle(k: string) {
    filters(
      keys,
      pins.includes(k) ? pins.filter((id) => id !== k) : [...pins, k],
    );
  }

  function clear() {
    update({ ...defaults, previewRank: state.previewRank });
    setKeys([]);
    setTrigger("");
    if (linked)
      history.replaceState(
        { ...history.state, stats: [] },
        "",
        catalogUrl(section, {}),
      );
  }
  return { state, update, clear, keys, pins, trigger, filters, toggle };
}
export function useDirectoryPages(
  ready: boolean,
  section: string,
  list: Page[],
  filterValues: (string | boolean)[],
) {
  const queryKey = JSON.stringify(filterValues);
  const [view, setView] = useState<{ key: string; start: number }>(
    () =>
      (ready && history.state?.listPage) || {
        key: queryKey,
        start: 0,
      },
  );
  const size = 25;
  const start =
    view.key === queryKey &&
    Number.isInteger(view.start) &&
    (view.start === -1 ||
      (view.start >= 0 && view.start % size === 0 && view.start < list.length))
      ? view.start
      : 0;
  const paged = list.length > size && section !== "Raids";
  const visible = paged && start >= 0 ? list.slice(start, start + size) : list;
  const filterInput = useRef<HTMLInputElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const range =
    start < 0
      ? "All " + list.length
      : start +
        1 +
        "–" +
        Math.min(start + size, list.length) +
        " of " +
        list.length;
  const resultStatus = paged
    ? section + ", " + range
    : list.length
      ? section +
        ", " +
        list.length +
        (list.length === 1 ? " match" : " matches")
      : "No matching " + section.toLowerCase() + ".";
  function pager(bottom = false) {
    function jump(n: number, atBoundary = false) {
      const next = { key: queryKey, start: n };
      setView(next);
      history.replaceState({ ...history.state, listPage: next }, "");
      if (bottom || atBoundary) {
        top.current?.focus({ preventScroll: true });
        top.current?.scrollIntoView({ block: "start" });
      }
    }
    return paged ? (
      <div
        className="pageTools"
        ref={bottom ? undefined : top}
        role="group"
        aria-label={bottom ? "More results" : "Results"}
        tabIndex={bottom ? undefined : -1}
      >
        {bottom && (
          <button
            className="returnFilters"
            onClick={() => {
              filterInput.current?.focus({ preventScroll: true });
              filterInput.current?.scrollIntoView({ block: "start" });
            }}
          >
            ↑ Filters
          </button>
        )}
        <span>{range}</span>
        <div className="pageActions">
          {bottom && start >= 0 && (
            <>
              <button
                disabled={start === 0}
                onClick={() => jump(start - size, start === size)}
              >
                Previous
              </button>
              <select
                aria-label="Results page"
                value={start}
                onChange={(e) => jump(Number(e.target.value))}
              >
                {Array.from(
                  { length: Math.ceil(list.length / size) },
                  (_, n) => (
                    <option key={n} value={n * size}>
                      Page {n + 1}
                    </option>
                  ),
                )}
              </select>
              <button
                disabled={start + size >= list.length}
                onClick={() =>
                  jump(start + size, start + 2 * size >= list.length)
                }
              >
                Next
              </button>
            </>
          )}
          <button onClick={() => jump(start < 0 ? 0 : -1)}>
            {start < 0 ? "Show 25 per page" : "Show all"}
          </button>
        </div>
      </div>
    ) : null;
  }
  return { pager, visible, filterInput, resultStatus };
}
