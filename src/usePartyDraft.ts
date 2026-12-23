import { useEffect, useRef, useState } from "react";
import { fresh, fillRoster, conflicts, project, type Stock } from "./rules.ts";
import type { Plan, Entry } from "./io.ts";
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
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const edited = useRef(false);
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
      return previous.clean;
    }
  }
  function change(party: Plan["party"], plans = loadouts) {
    try {
      const clean = project(party),
        issues = conflicts(clean, owned ? stock : undefined);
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
  function restoreSession(value: Session) {
    if (edited.current) return;
    markClean(value);
    setSession(value);
  }
  return {
    session,
    hasDraft: !session.starter || dirty,
    prev: past.at(-1)?.session.party,
    undo,
    change,
    mode,
    dirty,
    allowReplacement,
    update,
    markClean,
    restoreSession,
  };
}
