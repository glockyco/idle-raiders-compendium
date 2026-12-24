import { sectionIcon } from "./SectionLinks";
import { MaterialOptions } from "./MaterialOptions";
import { MaterialTarget, RecipeUses } from "./GoalContext";
import { raidKeys } from "./raidKeys";
import { recipePlan, sharedPlaces } from "./goalPlanning.ts";
import { ResourceCost } from "./ResourceCost";
import { useEffect, useState, useRef } from "react";
import {
  canPreviewGoal,
  nextStep,
  brianPath,
  goalProgress,
  goalLabel,
} from "./goals.ts";
import {
  readList,
  writeList,
  changeGoal,
  listKey,
  legacyKey,
  targetLimit,
  type GoalAction,
} from "./goalList.ts";
import { useSite, Icon, PageIcon, DraftStatus } from "./ui";
import { statusFor } from "./ReferenceStatus";
import { data, fmt } from "./rules.ts";
import { get, directory, type Page } from "./index.ts";
import { productSources, unconfirmedChoices } from "./productSources.ts";

export function useGoals() {
  const [goals, set] = useState(() => readList(null));
  const [temporary, warn] = useState(false);
  useEffect(() => {
    let legacy = null;
    try {
      legacy = sessionStorage.getItem(legacyKey);
    } catch {
      /* Optional migration. */
    }
    let current = readList(null, legacy);
    try {
      current = readList(localStorage.getItem(listKey), legacy);
      set(current);
      if (legacy) {
        localStorage.setItem(listKey, writeList(current));
        sessionStorage.removeItem(legacyKey);
      }
    } catch {
      warn(true);
      set(current);
    }
  }, []);
  useEffect(() => {
    if (temporary) return;
    const sync = (e: StorageEvent) => {
      if (e.key === listKey || e.key === null) {
        try {
          set(readList(localStorage.getItem(listKey)));
        } catch {
          warn(true);
        }
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [temporary]);
  function store(update: (list: typeof goals) => typeof goals) {
    let current = goals;

    try {
      if (!temporary) current = readList(localStorage.getItem(listKey));
    } catch {
      warn(true);
    }
    const updated = update(current);
    if (!temporary)
      try {
        localStorage.setItem(listKey, writeList(updated));
      } catch {
        warn(true);
      }
    set(updated);
    return { current, updated };
  }
  function track(page: Page, action: GoalAction) {
    const { current, updated } = store((list) =>
      changeGoal(list, page, action),
    );
    // A later edit (including one in another tab) takes precedence.
    return {
      updated,
      run: () =>
        store((list) =>
          writeList(list) === writeList(updated) ? current : list,
        ),
    };
  }
  return { goals, track, temporary };
}
function destination(page: Page) {
  return page.path + (page.path === brianPath ? "#recruit-brian" : "");
}
export function GoalsButton() {
  const {
    goals: { active },
    openGoals,
    docked,
  } = useSite();
  return (
    <div className="goalsAccess">
      <button
        aria-controls={docked ? "goalDock" : undefined}
        aria-haspopup={docked ? undefined : "dialog"}
        onClick={openGoals}
        aria-label={active.length ? "My goals " + active.length : "My goals"}
      >
        <svg
          aria-hidden="true"
          width="21"
          height="21"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <path d="M5 21V4c5-4 9 4 15 0v11c-6 4-10-4-15 0" />
        </svg>
        {active.length > 0 && <strong>{active.length}</strong>}
      </button>
    </div>
  );
}
function PreviewGoal({ page }: { page: Page }) {
  const { goals, p, stock, focusEditor } = useSite();
  if (
    page.section === "Mercenary books" &&
    stock?.counts[page.id] &&
    !p.mercs.some((id) => p.kits?.[id]?.books.includes(page.id)) &&
    data.mercBooks.some(
      (b) => b.id === page.id && stock.mercs.includes(b.owner),
    )
  )
    return (
      <a
        className="goalStep"
        href="/party/#mercenaries"
        onClick={() => focusEditor({ tab: "Mercenaries" })}
      >
        Manage mercenary books&nbsp;→
      </a>
    );
  return canPreviewGoal(page, p, stock, goals.quantities?.[page.path]) ? (
    <a className="goalStep" href={page.path + "#in-party"}>
      Preview in party&nbsp;→
    </a>
  ) : null;
}
export function GoalStep({ path }: { path: string }) {
  const { goals, p, stock } = useSite();
  const page = goals.active.find((g) => g.path === path);
  const budget =
    page?.section === "Recipes"
      ? recipePlan(goals, stock).before.get(path)
      : undefined;
  const step =
    page && nextStep(page, p, budget ?? stock, goals.quantities?.[page.path]);
  if (page && !step) return <PreviewGoal page={page} />;
  // The encounter facts and raid entry already link to these exact targets.
  if (page?.section === "Enemies" && step?.href) return null;
  if (page?.section === "Raids" && step && raidKeys[page.id] === step.page.id)
    return null;
  return step && step.page.path !== path ? (
    <a className="goalStep" href={step.href ?? step.page.path}>
      {step.label}&nbsp;→
    </a>
  ) : null;
}
function GoalAmount({ page, quantity }: { page: Page; quantity: number }) {
  const { track } = useSite();
  const [value, setValue] = useState(String(quantity));
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => setValue(String(quantity)), [quantity]);
  const n = Number(value),
    max = targetLimit(page);
  const valid = Number.isInteger(n) && n > 0 && n <= max;
  const label = page.section === "Recipes" ? "Craft" : "Own";
  return (
    <form
      className="goalAmount"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) {
          track(page, { quantity: n });
          input.current?.focus();
        }
      }}
    >
      <label>
        Quantity
        <input
          ref={input}
          type="number"
          aria-label={label + " quantity for " + page.name}
          min={1}
          max={max}
          required
          value={value}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => setValue(e.target.value)}
        />
      </label>
      {n !== quantity && (
        <>
          <button disabled={!valid}>Apply</button>
          <small role="status">
            Totals still use {fmt(quantity)}. Apply to save this change.
          </small>
        </>
      )}
    </form>
  );
}
export function Goals({
  currentPath,
  onPin,
}: {
  currentPath?: string;
  onPin?: () => void;
}) {
  const quick = currentPath !== undefined;
  const { goals, track, p, stock, temporary } = useSite();
  const { active, done, quantities } = goals;
  const list = useRef<HTMLDivElement>(null);
  const [message, say] = useState("");
  const [removed, setRemoved] = useState<{
    page: Page;
    undo: ReturnType<typeof track>;
  } | null>(null);
  const undoButton = useRef<HTMLButtonElement>(null);
  function removeQuick(page: Page) {
    setRemoved({ page, undo: track(page, "remove") });
    requestAnimationFrame(() => undoButton.current?.focus());
  }
  function restoreQuick() {
    if (!removed) return;
    removed.undo.run();
    setRemoved(null);
    requestAnimationFrame(() => {
      const links = Array.from(
        list.current?.querySelectorAll<HTMLAnchorElement>(".goalName") ?? [],
      );
      (
        links.find(
          (link) => link.getAttribute("href") === destination(removed.page),
        ) ?? list.current
      )?.focus();
    });
  }
  const plan = recipePlan(goals, stock);
  const places = quick ? [] : sharedPlaces(goals, stock, plan);
  const rows = active.map((page) => {
    const budget = plan.before.get(page.path) ?? stock;
    const step = nextStep(page, p, budget, goals.quantities?.[page.path]);
    return {
      page,
      status:
        goalProgress(page, p, budget, quantities?.[page.path]) ??
        statusFor(page, budget, quantities?.[page.path]),
      step: step?.page.path !== page.path ? step : undefined,
    };
  });
  const [showCosts, setShowCosts] = useState(false);
  const [byStep, group] = useState(false);
  const grouped = !quick && byStep && rows.length > 1;
  const groups = new Map<string, typeof rows>();
  for (const row of rows) {
    const key = row.step?.href ?? row.step?.page.path ?? "";
    const matches = groups.get(key);
    if (matches) matches.push(row);
    else groups.set(key, [row]);
  }
  const choiceWarning = "You can choose only one book from this quest.";
  function alternatives(page: Page, destination: Page) {
    const traders =
      destination.section === "Loot"
        ? productSources(page.id, stock).traders
        : [];
    return (
      <>
        {traders.length > 0 && (
          <small>
            Trader requirements ·{" "}
            {traders.map((t, i) => (
              <span key={t.id}>
                {i > 0 && " · "}
                <a href={t.page.path}>{t.page.name}</a>
              </span>
            ))}
          </small>
        )}
        {page.section === "Skills" &&
          unconfirmedChoices(page.id, stock).map((q) => (
            <a className="goalStep" key={q.id} href={get("Quests", q.id).path}>
              {q.title} · if you haven't claimed the reward&nbsp;→
            </a>
          ))}
      </>
    );
  }
  function competing(matches: typeof rows) {
    const target = matches[0].step?.page;
    if (target?.section !== "Quests") return false;
    const choices = data.quests.find((q) => q.id === target.id)?.pick;
    return (
      choices &&
      matches.filter((row) => choices.includes(row.page.id)).length > 1
    );
  }
  function act(page: Page, action: Extract<GoalAction, string>) {
    track(page, action);
    say(
      page.name +
        " " +
        {
          first: "moved to the top",
          finish: "marked done",
          add: "restored",
          remove: "removed",
        }[action] +
        ".",
    );
    requestAnimationFrame(() => {
      const root = list.current;
      const links = Array.from(
        root?.querySelectorAll<HTMLAnchorElement>(".goalName") ?? [],
      );
      const target =
        links.find(
          (a) => a.getAttribute("href") === destination(page) && a.offsetHeight,
        ) ?? links.find((a) => a.offsetHeight);
      (target ?? root)?.focus();
    });
  }
  function name(page: Page) {
    return (
      <a
        className="goalName entityLink"
        aria-current={page.path === currentPath ? "page" : undefined}
        href={destination(page)}
      >
        <PageIcon eager page={page} />
        {goalLabel(page)}
        {quantities?.[page.path] ? " × " + fmt(quantities[page.path]) : ""}
      </a>
    );
  }
  return (
    <div
      className={quick ? "goalList quickGoals" : "goalList"}
      ref={list}
      tabIndex={-1}
    >
      {quick && (
        <div className="quickActions">
          <a className="manageGoals" href="/goals/">
            Manage all goals&nbsp;→
          </a>
          {onPin && (
            <button className="pinGoals" onClick={onPin}>
              Pin sidebar
            </button>
          )}
        </div>
      )}
      <DraftStatus />
      {(!quick || temporary) && (
        <small>
          {temporary
            ? "Browser storage is unavailable. Goals last until reload."
            : "Goals stay in this browser across saves."}{" "}
          {stock ? (
            "Progress follows the open party."
          ) : (
            <>
              <a href="/library/">Import a save</a> to check your inventory and
              unlocks.
            </>
          )}
        </small>
      )}
      <span role="status" className="srOnly">
        {message}
      </span>
      {quick && removed?.undo.updated === goals && (
        <div className="removedGoal">
          <span role="status">{removed.page.name} removed</span>
          <button ref={undoButton} onClick={restoreQuick}>
            Undo
          </button>
        </div>
      )}
      {!active.length && (
        <div className="goalStart">
          <p>
            Open a page and choose <strong>+ Goal</strong> to track it here. On
            a raid page, you can also select a boss to track that fight.
          </p>
          <div className="linkList">
            {["Equipment", "Recipes", "Raids", "Quests"].map((section) => (
              <a key={section} className="entityLink" href={directory(section)}>
                <Icon id={sectionIcon(section)} />
                {section}
              </a>
            ))}
          </div>
        </div>
      )}
      {!quick && plan.count > 0 && (
        <details className="goalBudget">
          <summary>
            Crafting costs · {plan.count}{" "}
            {plan.count === 1 ? "recipe" : "recipes"}
          </summary>
          <small>
            Includes recipes you still need to learn.{" "}
            {stock &&
              "After crafting, import a new save to update your supplies."}
          </small>
          {plan.count > 1 && (
            <label className="recipeSplit">
              <input
                type="checkbox"
                checked={showCosts}
                onChange={(event) => setShowCosts(event.target.checked)}
              />
              Show costs by recipe
            </label>
          )}
          <div>
            {plan.rows.map((row) => (
              <ResourceCost key={row.item} {...row}>
                <MaterialTarget row={row} />
                <MaterialOptions
                  id={row.item}
                  need={Math.max(
                    row.missing ?? row.total,
                    (row.target ?? 0) - (row.available ?? 0),
                  )}
                />
                {showCosts && plan.count > 1 && <RecipeUses row={row} />}
              </ResourceCost>
            ))}
          </div>
        </details>
      )}
      {!quick && stock && plan.count > 1 && (
        <small className="goalAllocation">
          Recipes use your saved supplies in goal order. Move a recipe to the
          top to budget for it first.
        </small>
      )}
      {places.length > 0 && (
        <details className="goalPlaces">
          <summary>Shared farming locations ({places.length})</summary>
          <small>
            {stock?.progress ? "Open in your save. " : "Check access in game. "}
            Each location can drop at least two items on your list.
          </small>
          {places.map(({ place, items }) => (
            <div key={place.path} className="goalGroup">
              <a className="entityLink" href={place.path}>
                <Icon id={place.icon} />
                {place.name}
              </a>
              <div>
                {items.map((item) => (
                  <a
                    key={item.path}
                    className="entityLink goalName"
                    href={item.path}
                  >
                    <PageIcon page={item} />
                    {item.name}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </details>
      )}
      {!quick && rows.length > 1 && (
        <div className="toggle" role="group" aria-label="Group goals">
          {["My order", "By next step"].map((label, i) => (
            <button
              key={label}
              className={grouped === !!i ? "on" : ""}
              aria-pressed={grouped === !!i}
              onClick={() => group(!!i)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {grouped
        ? Array.from(groups, ([key, matches]) => {
            const step = matches[0].step;
            const prerequisite =
              step?.prerequisite &&
              matches.every(
                (row) => row.step?.prerequisite === step.prerequisite,
              )
                ? step.prerequisite
                : undefined;
            const actions = new Map<string, typeof rows>();
            for (const row of matches) {
              const label = prerequisite
                ? "Drops in " + row.step?.source
                : (row.step?.label ?? "");
              const existing = actions.get(label);
              if (existing) existing.push(row);
              else actions.set(label, [row]);
            }
            return (
              <div key={key} className="goalGroup">
                {step ? (
                  <a className="entityLink" href={key}>
                    <PageIcon eager page={step.page} />
                    {prerequisite ??
                      (actions.size === 1 ? step.label : step.page.name)}
                    &nbsp;→
                  </a>
                ) : (
                  <strong>Review individually</strong>
                )}
                {competing(matches) && <small>{choiceWarning}</small>}
                {Array.from(actions, ([label, items]) => (
                  <div key={label}>
                    {(prerequisite || actions.size > 1) && (
                      <small>{label}</small>
                    )}
                    {items.map((row) => (
                      <div key={row.page.path}>
                        {name(row.page)}
                        {row.step && alternatives(row.page, row.step.page)}
                        {(!step || row.page.section === "Raider Upgrades") &&
                          row.status && <small>{row.status}</small>}
                        {!step && <PreviewGoal page={row.page} />}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            );
          })
        : rows.map(({ page, status, step }, i) => {
            const matches = groups.get(step?.href ?? step?.page.path ?? "")!;
            return (
              <div className="goalRow" key={page.path}>
                <div>
                  {name(page)}
                  {!quick && targetLimit(page) > 1 && (
                    <GoalAmount
                      page={page}
                      quantity={quantities?.[page.path] ?? 1}
                    />
                  )}
                  {status && <small>{status}</small>}
                  {step && (
                    <a className="goalStep" href={step.href ?? step.page.path}>
                      {step.label}&nbsp;→
                    </a>
                  )}
                  {step && alternatives(page, step.page)}
                  {!step && <PreviewGoal page={page} />}
                  {step && competing(matches) && <small>{choiceWarning}</small>}
                </div>
                {quick ? (
                  <button
                    className="removeGoal"
                    aria-label={"Remove " + page.name + " from goals"}
                    onClick={() => removeQuick(page)}
                  >
                    Remove
                  </button>
                ) : (
                  <div role="group" aria-label={goalLabel(page)}>
                    {i > 0 && (
                      <button onClick={() => act(page, "first")}>
                        Move to top
                      </button>
                    )}
                    <button onClick={() => act(page, "finish")}>Done</button>
                    <button onClick={() => act(page, "remove")}>Remove</button>
                  </div>
                )}
              </div>
            );
          })}
      {!quick && done.length > 0 && (
        <details>
          <summary>Completed ({done.length})</summary>
          {done.map((page) => (
            <div className="goalRow" key={page.path}>
              {name(page)}
              <div role="group" aria-label={goalLabel(page)}>
                <button onClick={() => act(page, "add")}>Restore</button>
                <button onClick={() => act(page, "remove")}>Remove</button>
              </div>
            </div>
          ))}
        </details>
      )}
    </div>
  );
}
export function TrackGoal({
  page,
  embedded,
  encounter,
  batch,
  onCommit,
}: {
  page: Page;
  batch?: number | null;
  onCommit?: () => void;
  encounter?: "Boss" | "Guard";
  embedded?: boolean;
}) {
  const { goals, track, temporary } = useSite();
  const [undo, setUndo] = useState<null | ReturnType<typeof track>>(null);
  const control = useRef<HTMLButtonElement>(null);
  const [focused, focus] = useState(false);
  useEffect(() => {
    if (!undo || focused) return;
    const timer = setTimeout(() => setUndo(null), 6000);
    return () => clearTimeout(timer);
  }, [undo, focused]);
  if (!goalLabel(page)) return null;
  const active = goals.active.includes(page);
  const subject = page.section === "Raids" ? "Raid" : encounter;
  const label = subject ? subject + " goal" : "Goal";
  const updating =
    batch != null && active && batch !== (goals.quantities?.[page.path] ?? 1);
  const action =
    batch !== undefined
      ? batch === null
        ? "Enter a valid quantity"
        : updating
          ? "Update goal · " + fmt(batch)
          : active
            ? "Remove from goals"
            : "Add to goals · " + fmt(batch)
      : subject
        ? label + " · " + page.name
        : active
          ? "Remove from goals"
          : embedded
            ? "Add recruiting Brian to goals"
            : "Add to goals";
  return (
    <div className="goalControl">
      <button
        ref={control}
        aria-label={
          embedded || batch !== undefined
            ? action
            : (active ? "✓ " : "+ ") + label + " · " + page.name
        }
        aria-description={
          batch === undefined && !embedded
            ? active
              ? "Remove from goals"
              : "Add to goals"
            : undefined
        }
        aria-pressed={batch === undefined ? active : undefined}
        disabled={batch === null}
        onClick={() => {
          setUndo(
            track(
              page,
              batch != null && (!active || updating)
                ? { quantity: batch }
                : active
                  ? "remove"
                  : "add",
            ),
          );
          onCommit?.();
        }}
      >
        {embedded || batch !== undefined
          ? action
          : (active ? "✓ " : "+ ") + label}
      </button>
      {temporary && active && <small>Temporary until reload</small>}
      {undo && undo.updated === goals && (
        <div
          className="goalFeedback"
          onFocus={() => focus(true)}
          onBlur={() => focus(false)}
        >
          <span role="status">
            {active
              ? batch !== undefined
                ? "Goal saved · " + fmt(goals.quantities?.[page.path] ?? 1)
                : "Added to goals"
              : "Goal removed"}
          </span>
          <button
            onClick={() => {
              undo.run();
              setUndo(null);
              focus(false);
              control.current?.focus();
            }}
          >
            Undo
          </button>
        </div>
      )}
    </div>
  );
}
