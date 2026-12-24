import { useEffect, useRef, useState } from "react";
import {
  fresh,
  fillRoster,
  conflicts,
  newConflicts,
  project,
  type Stock,
} from "./rules.ts";
import type { Plan, Entry } from "./io.ts";
import { browserStores, writeDraft, type Draft } from "./draftStorage.ts";
export type Session = Plan & {
  stock?: Stock;
  owned: boolean;
  entryId?: string;
  inventorySource?: Pick<Entry, "name" | "id">;
  shared?: boolean;
  starter?: boolean;
};
export const initial = (): Session => ({
  starter: true,
  party: { ...fresh(), roster: fillRoster([]) },
  loadouts: {},
  owned: false,
});
export function openEntry(v: Entry): Session {
  return {
    entryId: v.id,
    party: v.party,
    loadouts: v.loadouts,
    stock: v.stock,
    owned: !!v.stock && !conflicts(v.party, v.stock).length,
  };
}
export function usePartyDraft(notify: (text: string) => void) {
  const [session, setSession] = useState<Session>(initial),
    [past, setPast] = useState<{ session: Session; clean: Session }[]>([]);
  const { party: p, stock, owned, loadouts } = session;
  const [clean, markClean] = useState(session);
  const dirty =
    clean.party !== p || clean.loadouts !== loadouts || clean.stock !== stock;
  const hasDraft = !session.starter || dirty;
  const edited = useRef(false);
  // Don't write before the stored draft has been read.
  const [restored, setRestored] = useState(false);
  const [kept, setKept] = useState(true);
  useEffect(() => {
    if (!restored) return;
    let waiting = true;
    function write() {
      if (!waiting || (!hasDraft && !edited.current)) return;
      waiting = false;
      try {
        const stores = browserStores();
        setKept(
          !!stores &&
            writeDraft(stores, hasDraft ? { session, dirty } : undefined),
        );
      } catch {
        // Storage is full or blocked. The page warns before it closes instead.
        setKept(false);
      }
    }
    const timer = setTimeout(write, 250);
    // A phone can discard a hidden tab without another event.
    const hide = () => document.visibilityState === "hidden" && write();
    window.addEventListener("pagehide", write);
    document.addEventListener("visibilitychange", hide);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pagehide", write);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [session, dirty, hasDraft, restored]);
  useEffect(() => {
    if (!dirty || kept) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, kept]);
  function update(next: Session) {
    edited.current = true;
    setPast((h) => [...h.slice(-49), { session, clean }]);
    setSession(next);
    notify("");
  }
  function undo() {
    if (past.length) {
      const previous = past.at(-1)!;
      setSession(previous.session);
      markClean(previous.clean);
      setPast(past.slice(0, -1));
      notify("Change undone.");
    }
  }
  function change(party: Plan["party"], plans = loadouts) {
    try {
      const clean = project(party),
        issues = newConflicts(p, clean, owned ? stock : undefined);
      if (issues.length) throw Error(issues[0]);
      update({ ...session, party: clean, loadouts: plans });
    } catch (e) {
      notify(String(e));
    }
  }
  function allowReplacement(action: string) {
    return (
      !dirty ||
      confirm(
        action +
          "? Your current draft has unsaved changes. Cancel to save a copy first.",
      )
    );
  }
  const mode = (x: boolean) => {
    const issues = x ? conflicts(p, stock) : [];
    if (issues.length)
      notify(
        issues.length === 1
          ? issues[0]
          : "Resolve the inventory conflicts before switching to Owned mode.",
      );
    else update({ ...session, owned: x });
  };
  function restoreSession(draft?: Draft) {
    setRestored(true);
    if (!draft || edited.current) return;
    const { session, dirty } = draft;
    // An older version of the party keeps the draft marked as changed.
    markClean(dirty ? { ...session, party: { ...session.party } } : session);
    setSession(session);
  }
  return {
    session,
    hasDraft,
    prev: past.at(-1)?.session.party,
    undo,
    change,
    mode,
    dirty,
    kept,
    allowReplacement,
    update,
    markClean,
    restoreSession,
  };
}
