import { nextCopyName } from "./library.ts";
import { GoalDock, useGoalDock } from "./GoalDock";
import { LinkPreview } from "./LinkPreview";
import { GoalsButton, Goals, useGoals } from "./GoalControls";
import { GlobalSearch } from "./GlobalSearch";
import {
  focusFragment,
  useNavigation,
  revealDialogFocus,
} from "./useNavigation";
import { Comparison } from "./Comparison";
import {
  Browse,
  Footer,
  About,
  RecentlyViewed,
  HistoryButton,
  rememberPage,
} from "./Navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { InventoryChanges } from "./InventoryChanges";
import { data, fmt, conflicts, gameVersion, type Stock } from "./rules.ts";
import {
  type Plan,
  type Entry,
  encode,
  fragment,
  backup,
  syncTower,
} from "./io.ts";
import { initial, openEntry, usePartyDraft } from "./usePartyDraft";
import { revision, sharedBuild, useLibrary } from "./useLibrary";
import { usePartyImport } from "./usePartyImport";
import { paths, title, directory, groups } from "./index.ts";
import { Site, initialEditor } from "./ui.tsx";
import { SaveLibrary, Lineup } from "./SaveLibrary";
import { Home } from "./Home";
import { Directory } from "./Directory";
import { Reference } from "./Reference";
import { InventoryReview } from "./InventoryReview";
import { PartyEditor } from "./Party";
function download(name: string, text: string) {
  const url = URL.createObjectURL(
      new Blob([text], { type: "application/json" }),
    ),
    a = document.createElement("a");
  a.href = url;
  a.download = name + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
export default function App({
  route,
  initialCard,
}: {
  route: string;
  initialCard?: import("./ItemCard").CardRows;
}) {
  const [editor, setEditor] = useState(initialEditor);
  const [notice, notify] = useState(""),
    [modal, show] = useState(""),
    [name, rename] = useState("");

  const {
    session,
    hasDraft,
    prev,
    undo,
    change,
    mode,
    dirty,
    kept,
    allowReplacement,
    update,
    markClean,
    restoreSession,
  } = usePartyDraft(notify);
  const { party: p, stock, owned, loadouts } = session;
  const [include, includeSets] = useState(false);
  const [compare, setCompare] = useState<Entry | null>(null);
  const [saving, setSaving] = useState(false);
  const [failedSave, recover] = useState<Entry | null>(null);
  const { preview, inspect, cancelImport } = usePartyImport(
    show,
    notify,
    () => {
      rename("");
    },
  );
  const quickView = modal === "My goals" || modal === "Recently viewed";
  function close() {
    if (saving) return;
    recover(null);
    cancelImport();
    show("");
    notify("");
  }
  const dialog = useRef<HTMLDialogElement>(null);
  const startedOutside = useRef(false);
  function outsidePanel(e: React.MouseEvent<HTMLDialogElement>) {
    if (!quickView || e.target !== e.currentTarget) return false;
    const rect = e.currentTarget.getBoundingClientRect();
    return (
      e.clientX < rect.left ||
      e.clientX >= rect.right ||
      e.clientY < rect.top ||
      e.clientY >= rect.bottom
    );
  }
  // Close the dialog before the route tries to focus the new main content.
  // Until then the browser keeps the rest of the document inert.
  useLayoutEffect(() => {
    if (modal) dialog.current?.showModal();
    else dialog.current?.close();
  }, [modal]);
  const { path, routeQuery, achievement, go } = useNavigation(route, () => {
    notify("");
  });
  const page = paths.get(path),
    section = Object.keys(groups).find((s) => directory(s) === path);
  useEffect(() => {
    if (page) rememberPage(page);
  }, [page]);
  function load(v: Entry) {
    setEditor(initialEditor);
    const opened = openEntry(v);
    markClean(opened);
    update(opened);
    go("/party/");
  }
  async function persist(v: Plan & { stock?: Stock }, snapshot = false) {
    if (saving) return;
    if (v.party !== p && !allowReplacement("Save and open the imported party"))
      return;
    setSaving(true);
    recover(null);
    const e = {
      ...(v.stock
        ? syncTower(v, v.stock)
        : { party: v.party, loadouts: v.loadouts }),
      stock: v.stock,
      id: crypto.randomUUID(),
      savedAt: Date.now(),
      snapshot,
      version: data.version,
      name: name.trim() || nextCopyName(entries, snapshot),
    };
    try {
      await saveEntry(e);
      show("");
      rename("");

      cancelImport();
      load(e);
      notify("Saved a new copy in this browser’s library.");
    } catch (error) {
      recover(e);
      notify(
        error instanceof DOMException && error.name === "QuotaExceededError"
          ? "This browser is out of storage. Download a private backup now. Free up space before trying again."
          : "Could not save in this browser. Download a private backup or try again.",
      );
    } finally {
      setSaving(false);
    }
  }
  const {
    entries,
    problem,
    retryLibrary,
    saveEntry,
    deleteEntry,
    ready,
    restoring,
  } = useLibrary(restoreSession, notify);
  // Pasting a shared link into an open tab only changes its fragment.
  useEffect(() => {
    function open() {
      let message = "";
      const shared = sharedBuild((text) => (message = text));
      if (shared) {
        if (!allowReplacement("Open the shared build")) return;
        markClean(shared);
        update(shared);
      }
      if (message) notify(message);
    }
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  });
  const sharing = { party: p, loadouts: include ? loadouts : {} };
  const link =
    modal === "Share build"
      ? location.origin + "/party/" + fragment(sharing)
      : "";
  const goalState = useGoals();
  const dock = useGoalDock(path);
  const focusDock = () => document.getElementById("goalDock")?.focus();
  const selected = entries.find((e) => e.id === session.entryId);
  const draftSource = selected
    ? 'Draft from "' + selected.name + '"'
    : session.entryId
      ? "Copy no longer in library"
      : session.shared
        ? "Shared build"
        : "";
  const inventory = session.inventorySource;
  const draftStatus = [
    draftSource,
    inventory &&
      'Inventory from "' +
        inventory.name +
        '"' +
        (entries.some((e) => e.id === inventory.id) ? "" : " (copy removed)"),
    stock?.progress?.raiderLevel != null &&
      stock.progress.raiderLevel !== p.level &&
      "Inventory from level " +
        stock.progress.raiderLevel +
        " · Draft level " +
        p.level,
    session.shared ? "Only kept in this tab until you save a copy" : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const ctx = {
    initialCard: path === route ? initialCard : undefined,
    hasDraft,
    draftStatus,
    dirty,
    kept,
    ...goalState,
    openGoals: dock.visible ? focusDock : () => show("My goals"),
    docked: dock.visible,
    editor,
    focusEditor: (value: Partial<typeof initialEditor>) =>
      setEditor((last) => ({ ...last, ...value })),
    p,
    plan: session,
    stock,
    owned,
    change,
    go: (url: string, focusId?: string, returnId?: string) =>
      go(url, undefined, focusId, returnId),
    undo,
    prev,
    notify,
    load,
    save: () => {
      rename("");
      notify("");
      show("Save draft");
    },
    share: () => {
      includeSets(false);
      notify("");
      show("Share build");
    },
    mode,
  };
  return (
    <Site.Provider value={ctx}>
      <div
        onClick={(e) => {
          const a = (e.target as HTMLElement).closest("a");
          if (
            a &&
            !e.metaKey &&
            !e.ctrlKey &&
            !e.shiftKey &&
            a.origin === location.origin &&
            // Pages end with a slash. Pictures are files the browser opens.
            a.pathname.endsWith("/") &&
            (!a.hash || focusFragment(a.hash))
          ) {
            e.preventDefault();
            if (quickView) {
              dialog.current?.close();
              show("");
            }
            go(a.pathname + a.search + a.hash, a);
          }
        }}
      >
        <LinkPreview route={path} />
        <a className="skip" href="#content">
          Skip to content
        </a>
        <header>
          <nav>
            <a className="brand" href="/" aria-label="Idle Raiders Compendium">
              <img src="/dragon-book.png" alt="" width="40" height="40" />
              <span>
                Idle Raiders <small>Compendium</small>
              </span>
            </a>
            {["Raids", "Equipment", "Skills"].map((k) => (
              <a
                key={k}
                className={
                  "quick " +
                  (path.startsWith("/" + k.toLowerCase() + "/") ? "on" : "")
                }
                href={"/" + k.toLowerCase() + "/"}
              >
                {k}
              </a>
            ))}
            <Browse path={path} saved={!!stock} />
            <a className={path === "/party/" ? "on" : ""} href="/party/">
              Party planner
            </a>
            {path !== "/" && <GlobalSearch go={go} />}
            <div
              className="personalTools"
              role="group"
              aria-label="Personal tools"
            >
              <HistoryButton open={() => show("Recently viewed")} />
              {path !== "/goals/" && <GoalsButton />}
              <a
                href="/library/"
                aria-label={stock ? "My saves" : "Save library"}
                aria-current={path === "/library/" ? "page" : undefined}
                className="library"
              >
                <svg
                  width="21"
                  height="21"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M3 4h18v5H3zM5 9v11h14V9M10 13h4" />
                </svg>
              </a>
            </div>
          </nav>
        </header>
        <div className={dock.visible ? "withGoals" : undefined}>
          <main id="content" tabIndex={-1}>
            {notice && !modal && (
              <div className="notice" role="status">
                {notice}
                <button onClick={() => notify("")}>Dismiss</button>
              </div>
            )}
            {path !== "/" && (
              <div className="crumb">
                <nav aria-label="Breadcrumb">
                  <a href="/">Compendium</a>
                  {page && (
                    <>
                      {" "}
                      <span aria-hidden="true">›&nbsp;</span>
                      <a href={directory(page.section)}>{page.section}</a>
                    </>
                  )}{" "}
                  <span aria-hidden="true">›&nbsp;</span>
                  <span aria-current="page">{title(path)}</span>
                </nav>
                {path !== "/party/" && path !== "/about/" && (
                  <a
                    className={
                      path === "/goals/" ? "context" : "context partySummary"
                    }
                    href="/party/"
                  >
                    {path === "/goals/" ? (
                      "Party planner →"
                    ) : (
                      <>
                        {!hasDraft
                          ? "Example party"
                          : stock &&
                              (stock.progress?.raiderLevel ?? p.level) ===
                                p.level
                            ? "Imported inventory"
                            : "Draft"}{" "}
                        · Lv {p.level} · WAIR {p.wair}
                      </>
                    )}
                  </a>
                )}
              </div>
            )}
            {path === "/about/" ? (
              <About />
            ) : page ? (
              <Reference key={path + routeQuery + achievement} page={page} />
            ) : section ? (
              <Directory
                key={ready ? path : "static"}
                ready={ready}
                section={section}
              />
            ) : path === "/party/" ? (
              restoring ? (
                <>
                  <h1>Party planner</h1>
                  <p role="status">Opening your party…</p>
                </>
              ) : (
                <PartyEditor key={routeQuery} />
              )
            ) : path === "/goals/" ? (
              <div className="goalPage">
                <h1>
                  My goals <small>{goalState.goals.active.length}</small>
                </h1>
                {dock.wide && !dock.visible && (
                  <button
                    className="dockPreference"
                    aria-pressed={dock.pinned}
                    onClick={() => dock.pin(!dock.pinned)}
                  >
                    {dock.pinned ? "Unpin sidebar" : "Pin goals while browsing"}
                  </button>
                )}
                <Goals />
              </div>
            ) : path === "/library/" ? (
              <SaveLibrary
                sourceId={session.entryId}
                inventoryId={inventory?.id}
                {...{
                  entries,
                  problem,
                  retryLibrary,
                  ready,
                  inspect,
                  deleteEntry,
                }}
                onNew={() => {
                  if (!allowReplacement("Start a new party")) return;
                  const blank = initial();
                  markClean(blank);
                  update(blank);
                  go("/party/");
                }}
                onOpen={(e) => {
                  if (!allowReplacement("Open " + e.name)) return;
                  load(e);
                  notify(revision(e.version));
                }}
                onCompare={(e) => {
                  setCompare(e);
                  notify("");
                  show("Compare parties");
                }}
                onBackup={(e) => download("private-backup", backup(e))}
              />
            ) : (
              <Home hasDraft={hasDraft} />
            )}
          </main>
          {dock.visible && (
            <GoalDock
              path={path}
              unpin={() => {
                dock.pin(false);
                requestAnimationFrame(() =>
                  document
                    .querySelector<HTMLButtonElement>(
                      "header .goalsAccess button",
                    )
                    ?.focus(),
                );
              }}
            />
          )}
        </div>
        <Footer />
        <dialog
          onFocus={revealDialogFocus}
          onPointerDown={(e) => {
            startedOutside.current =
              e.isPrimary && e.button === 0 && outsidePanel(e);
          }}
          onClick={(e) => {
            if (startedOutside.current && outsidePanel(e)) close();
            startedOutside.current = false;
          }}
          className={
            modal === "Compare parties"
              ? "compareDialog"
              : quickView
                ? "goalsDialog"
                : undefined
          }
          aria-labelledby="modalHeading"
          ref={dialog}
          onCancel={(e) => {
            e.preventDefault();
            close();
          }}
        >
          <div className="dialogHeading">
            <h2 id="modalHeading">{modal}</h2>
            <button
              className="close"
              disabled={saving}
              onClick={close}
              aria-label="Close"
            >
              ×
            </button>
          </div>
          {modal === "Recently viewed" ? (
            <RecentlyViewed path={path} close={close} />
          ) : modal === "My goals" ? (
            <Goals
              currentPath={path}
              onPin={
                dock.wide && !dock.visible
                  ? () => {
                      close();
                      dock.pin(true);
                      requestAnimationFrame(focusDock);
                    }
                  : undefined
              }
            />
          ) : modal === "Compare parties" && compare ? (
            <>
              <p>
                Comparing your draft with <strong>{compare.name}</strong>.
              </p>
              {session.stock && (
                <InventoryReview
                  plan={compare}
                  stock={session.stock}
                  title="Can your current inventory equip the saved party?"
                />
              )}
              {compare.stock && (
                <InventoryChanges other={compare.stock} label="Saved" />
              )}
              <Comparison current={session} saved={compare} />
              {compare.stock && (
                <>
                  <InventoryReview
                    plan={session}
                    stock={compare.stock}
                    title="Can the saved inventory equip your current draft?"
                  />
                  <button
                    className="primary"
                    onClick={() => {
                      close();
                      update({
                        ...session,
                        ...syncTower(session, compare.stock!),
                        stock: compare.stock,
                        inventorySource: { name: compare.name, id: compare.id },
                        owned: !conflicts(p, compare.stock).length,
                      });
                      go("/party/");
                    }}
                  >
                    Keep my draft and use this inventory
                  </button>
                </>
              )}
            </>
          ) : modal === "Share build" ? (
            <>
              <p>
                {p.roster.length} {p.roster.length === 1 ? "raider" : "raiders"}{" "}
                · Level {p.level} · WAIR {p.wair}
                {include &&
                  " · Loadouts included: " +
                    Object.keys(sharing.loadouts).length}
              </p>
              {!!Object.keys(loadouts).length && (
                <label>
                  <input
                    type="checkbox"
                    checked={include}
                    onChange={() => includeSets(!include)}
                  />{" "}
                  Include raid and boss loadouts
                </label>
              )}
              <p>
                Anyone with the link or file can see your party settings,
                equipped gear, skills and mercenaries.{" "}
                {p.towerPieces?.length
                  ? "The build includes set pieces on God’s Finger. "
                  : ""}
                Your library names, spare items, gold and quest progress stay
                private.
              </p>
              {link.length <= 1900 ? (
                <>
                  <input
                    aria-label="Share link"
                    value={link}
                    readOnly
                    onFocus={(e) => e.target.select()}
                  />
                  <button
                    className="primary"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(link);
                        notify("Link copied.");
                      } catch {
                        notify("Select the link and copy it manually.");
                      }
                    }}
                  >
                    Copy link
                  </button>
                </>
              ) : (
                <p>
                  This party exceeds the link limit. Share the file instead.
                </p>
              )}
              <button
                onClick={() => download("idle-raiders-build", encode(sharing))}
              >
                Export build file
              </button>
            </>
          ) : modal === "Reading file" ? (
            <p>Checking version and party…</p>
          ) : (
            <>
              {modal === "Review import" && preview && (
                <>
                  <p>
                    <strong>{preview.source}</strong> ·{" "}
                    {preview.source !== "Game save" &&
                      revision(preview.originalVersion)}
                    Level {preview.party.level} · {preview.party.roster.length}{" "}
                    {preview.party.roster.length === 1 ? "raider" : "raiders"} ·
                    WAIR {preview.party.wair}
                  </p>
                  <Lineup party={preview.party} />
                  {preview.source === "Game save" &&
                    preview.originalVersion && (
                      <p>
                        This save is from game version {preview.originalVersion}
                        . The planner uses the numbers from {gameVersion}, so
                        some stats and prices can differ from your game.
                      </p>
                    )}
                  {!!preview.skipped?.length && (
                    <details>
                      <summary>
                        {preview.skipped.length === 1
                          ? "1 thing from your save was left out"
                          : preview.skipped.length +
                            " things from your save were left out"}
                      </summary>
                      <p>
                        The planner has no data or no room for these. Everything
                        else is imported.
                      </p>
                      <ul>
                        {preview.skipped.map((name) => (
                          <li key={name}>{name}</li>
                        ))}
                      </ul>
                    </details>
                  )}
                  {!preview.stock && (
                    <p>
                      This file contains a party setup without inventory or
                      progress. Saving opens a new copy in the planner.
                    </p>
                  )}
                  {preview.stock && (
                    <>
                      <p>
                        {fmt(preview.stock.gold)}&nbsp;gold ·{" "}
                        {fmt(preview.stock.wisdom)}&nbsp;Wisdom{" "}
                      </p>
                      <InventoryChanges
                        other={preview.stock}
                        label="Incoming"
                      />
                      <InventoryReview
                        title="Imported party"
                        plan={preview}
                        stock={preview.stock}
                      />
                      {hasDraft ? (
                        <>
                          <InventoryReview
                            title="Can these items equip your current draft?"
                            plan={session}
                            stock={preview.stock}
                          />
                          <p>
                            Choose <strong>Keep draft</strong> to keep your
                            party at level {p.level} with WAIR {p.wair},{" "}
                            {p.slots} equipment{" "}
                            {p.slots === 1 ? "slot" : "slots"} and its current
                            loadouts. Both options save a new copy with the
                            imported inventory and progress.
                          </p>
                        </>
                      ) : (
                        <p>
                          Save a copy in this browser to open your party in the
                          planner. This doesn't change your game.
                        </p>
                      )}
                    </>
                  )}
                </>
              )}
              <label>
                Name in your library
                <input
                  value={name}
                  onChange={(e) => rename(e.target.value)}
                  placeholder="Optional"
                />
              </label>
              <button
                className="primary"
                disabled={saving}
                onClick={() =>
                  modal === "Review import" && preview
                    ? persist(preview, preview.snapshot ?? !!preview.stock)
                    : persist({ party: p, stock, loadouts })
                }
              >
                {modal === "Review import"
                  ? "Save imported party"
                  : "Save separate copy"}
              </button>
              {modal === "Review import" && preview?.stock && hasDraft && (
                <button
                  disabled={saving}
                  onClick={() =>
                    persist({ party: p, stock: preview.stock, loadouts })
                  }
                >
                  Keep draft and import inventory
                </button>
              )}
            </>
          )}
          {notice && modal && !quickView && <p role="status">{notice}</p>}
          {failedSave && (
            <button
              onClick={() => download("private-backup", backup(failedSave))}
            >
              Download private backup
            </button>
          )}
        </dialog>
      </div>
    </Site.Provider>
  );
}
