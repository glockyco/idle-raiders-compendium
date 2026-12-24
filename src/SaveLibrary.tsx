import { leftOut } from "./keepKnown.ts";
import { useState } from "react";
import { get } from "./index.ts";
import { type Entry, supportsBuild } from "./io.ts";
import { fmt, type Party } from "./rules.ts";
import { Icon, useSite, DraftStatus } from "./ui";
import "./library.css";

export function Lineup({ party }: { party: Party }) {
  return (
    <div
      className="lineup"
      role="img"
      aria-label={
        party.roster.map((r) => get("Classes", r.role).name).join(", ") ||
        "Empty roster"
      }
    >
      {party.roster.map((r, j) => (
        <Icon key={j} id={get("Classes", r.role).icon} />
      ))}
    </div>
  );
}
type Props = {
  sourceId?: string;
  inventoryId?: string;
  entries: Entry[];
  problem: string | null;
  retryLibrary: () => void;
  ready: boolean;
  inspect: (input: string | File) => void;
  deleteEntry: (id: string) => void;
  onNew: () => void;
  onOpen: (e: Entry) => void;
  onCompare: (e: Entry) => void;
  onBackup: (e: Entry) => void;
};
function ImportPanel({ ready, inspect }: Pick<Props, "ready" | "inspect">) {
  const [paste, setPaste] = useState("");
  function review(value: File | string) {
    setPaste("");
    inspect(value);
  }
  return (
    <section className="libraryPanel">
      <h2>Import your party</h2>
      <p>
        In New Adventures, on Steam or in your browser, open{" "}
        <strong>Options → Savegame → Export</strong>.
      </p>
      <label>
        Choose Copy, then paste the text here
        <textarea
          rows={2}
          aria-label="Game export"
          disabled={!ready}
          value={paste}
          onChange={(e) => setPaste(e.target.value)}
        />
      </label>
      <button
        className="primary"
        disabled={!paste.trim()}
        onClick={() => review(paste)}
      >
        Review import
      </button>
      <div className="libraryFile">
        <strong>Or open a file</strong>
        <input
          type="file"
          aria-label="Choose file"
          disabled={!ready}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) review(file);
          }}
        />
        <small>
          Use Save as .txt in the game, or open a shared build or private
          backup.
        </small>
      </div>
      <p>
        The planner keeps a copy in this browser. Your game stays unchanged.
        Import a fresh save after playing to update your progress.
      </p>
      <details className="importScope">
        <summary>Which file do I need?</summary>
        <dl>
          <dt>Game save</dt>
          <dd>
            Start with your raiders, gear, skills, mercenaries and raid and boss
            loadouts. The planner uses your items, gold, Wisdom and progress to
            check what you can equip or afford.
          </dd>
          <dt>Shared build</dt>
          <dd>
            Try someone’s party setup. You get their equipment choices and any
            loadouts they included. You won’t get their spare items, gold or
            quest progress.
          </dd>
          <dt>Private backup</dt>
          <dd>
            Restore a party you downloaded from this library, including any
            inventory you imported. Only the compendium can open this backup.
            Keep your original game save.
          </dd>
        </dl>
        <p>
          The planner skips farm and training assignments, timers, fights in
          progress and offline rewards.
        </p>
      </details>
    </section>
  );
}

export function SaveLibrary({
  sourceId,
  inventoryId,
  entries,
  problem,
  retryLibrary,
  ready,
  inspect,
  deleteEntry,
  onNew,
  onOpen,
  onCompare,
  onBackup,
}: Props) {
  const { p, save, share, dirty, kept } = useSite();
  return (
    <>
      <div className="between libraryHeading">
        <h1>Save library</h1>
        {entries.length > 0 && (
          <a href="#saved-parties">Saved parties ({entries.length})&nbsp;↓</a>
        )}
      </div>
      <div className="split libraryPanels">
        <ImportPanel ready={ready} inspect={inspect} />
        <section className="libraryPanel">
          <h2>Current draft</h2>
          <div>
            <Lineup party={p} />
            Level {p.level} · {p.roster.length}{" "}
            {p.roster.length === 1 ? "raider" : "raiders"} · WAIR {p.wair}
          </div>
          <DraftStatus />
          <p>
            {dirty
              ? kept
                ? "It opens again on your next visit. Save a copy before you start another party."
                : "Save a copy to keep your changes after you close this tab."
              : "Saving creates a separate copy in this browser."}
          </p>
          <div className="actionGrid">
            <button className="primary" onClick={save}>
              Save a copy
            </button>
            <button onClick={onNew}>New party</button>
          </div>
          <div className="libraryShare">
            <p>
              Send someone your party setup without sharing your inventory or
              progress.
            </p>
            <button onClick={share}>Share build</button>
          </div>
        </section>
      </div>
      <h2 id="saved-parties" tabIndex={-1}>
        Saved in this browser
      </h2>
      {entries.length > 0 && (
        <p>
          Open a copy to edit it in the planner. Download a{" "}
          <strong>private backup</strong> before clearing browser data or
          switching devices. Safari can also delete them if you don’t visit for
          a week.
        </p>
      )}
      {problem === null ? (
        <p role="status">Loading saved parties…</p>
      ) : problem ? (
        <div role="alert">
          <p>{problem}</p>
          <button onClick={retryLibrary}>Retry library</button>
        </div>
      ) : (
        !entries.length && (
          <p>
            No saved parties yet. Choose Save a copy above to keep your current
            draft here.
          </p>
        )
      )}

      {entries.map((e) => {
        const supported = supportsBuild(e.version);
        return (
          <article aria-label={e.name} key={e.id} className="libraryEntry">
            <div>
              <strong>{e.name}</strong>
              {sourceId === e.id && <span> · Draft source</span>}
              {inventoryId === e.id && <span> · Inventory source</span>}
              <Lineup party={e.party} />
              <small>
                {e.stock ? "Party" : "Party only"} · Lv {e.party.level} · WAIR{" "}
                {e.party.wair} · {e.version}
              </small>
              {e.stock && (
                <div>
                  <small>
                    Inventory
                    {e.stock.progress?.raiderLevel != null && (
                      <> from Lv {e.stock.progress.raiderLevel}</>
                    )}{" "}
                    · {fmt(e.stock.gold)} gold · {fmt(e.stock.wisdom)} Wisdom
                  </small>
                </div>
              )}
              {!!e.skipped?.length && <p>{leftOut(e.skipped)}</p>}
              {!supported && (
                <p>This version can’t open or export this copy.</p>
              )}
            </div>
            <div className="actionGrid">
              <button disabled={!supported} onClick={() => onOpen(e)}>
                Open copy
              </button>
              <button disabled={!supported} onClick={() => onCompare(e)}>
                Compare
              </button>
              <button disabled={!supported} onClick={() => onBackup(e)}>
                Private backup
              </button>
              <button
                onClick={() => {
                  if (
                    confirm(
                      "Delete " +
                        e.name +
                        " from this browser? Export a backup first if needed.",
                    )
                  )
                    deleteEntry(e.id);
                }}
              >
                Delete
              </button>
            </div>
          </article>
        );
      })}
    </>
  );
}
