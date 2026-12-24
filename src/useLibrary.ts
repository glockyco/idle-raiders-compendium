import { useState, useEffect, useRef } from "react";
import { data } from "./rules.ts";
import { decode, type Entry } from "./io.ts";
import {
  browserStores,
  hasOwnDraft,
  readDraft,
  type Draft,
} from "./draftStorage.ts";
import { leftOut } from "./keepKnown.ts";
import { library, LibraryBlocked, type LibraryRead } from "./library.ts";
export function revision(v?: string) {
  return v && v !== data.version
    ? "Built for " + v + ". Stats use " + data.version + ". "
    : "";
}

// Read a build from the address and remove it, so that a reload keeps edits.
export function sharedBuild(notify: (message: string) => void) {
  if (!location.hash.startsWith("#build=")) return;
  const { hash } = location;
  history.replaceState(history.state, "", location.pathname + location.search);
  try {
    const plan = decode(hash);
    const stores = browserStores();
    notify(
      revision(plan.originalVersion) +
        leftOut(plan.skipped ?? []) +
        "Shared build opened as a temporary copy." +
        (stores && hasOwnDraft(stores)
          ? " Your own draft is still there when you open the planner in a new tab."
          : ""),
    );
    return { ...plan, shared: true, owned: false };
  } catch (err) {
    notify(
      "Unable to open this build. " +
        (err instanceof Error && err.name === "Error"
          ? err.message
          : "Check that you copied the whole link."),
    );
  }
}

export function useLibrary(
  restoreSession: (draft?: Draft) => void,
  notify: (message: string) => void,
) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [problem, setProblem] = useState<string | null>(null);
  function showCopies({ entries, skipped }: LibraryRead) {
    setEntries(entries);
    setProblem(
      skipped
        ? (skipped === 1
            ? "One saved copy couldn’t be read."
            : skipped + " saved copies couldn’t be read.") +
            " Unreadable copies are still stored in this browser. You can back up the other copies below."
        : "",
    );
  }
  // Refresh only the list. An open draft, including a borrowed inventory,
  // must survive writes in another tab without being restored or reset.
  const changes = useRef<BroadcastChannel | null>(null);
  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    let channel: BroadcastChannel;
    try {
      channel = new BroadcastChannel("new-adventures-library");
    } catch {
      return;
    }
    changes.current = channel;
    channel.onmessage = async () => {
      try {
        const result = await library();
        if (changes.current === channel) showCopies(result);
      } catch {
        if (changes.current === channel)
          setProblem(
            "Couldn’t refresh saved parties. Your open draft is unchanged.",
          );
      }
    };
    return () => {
      changes.current = null;
      channel.close();
    };
  }, []);
  const [attempt, retry] = useState(0);
  const [restoring, setRestoring] = useState(true);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
    setProblem(null);
    let cancelled = false;
    if (!attempt) {
      const shared = sharedBuild(notify);
      let draft: Draft | undefined;
      if (shared) draft = { session: shared, dirty: false };
      else
        try {
          const stores = browserStores();
          draft = stores && readDraft(stores);
          if (draft)
            notify(
              revision(draft.session.originalVersion) +
                leftOut(draft.skipped ?? []),
            );
        } catch {
          notify("Couldn’t reopen your last draft, so this is a new party.");
        }
      restoreSession(draft);
      setRestoring(false);
    }
    library()
      .then((result) => {
        if (!cancelled) showCopies(result);
      })
      .catch((err) => {
        if (cancelled) return;
        const reason =
          err instanceof LibraryBlocked
            ? err.message
            : "Couldn’t read this browser’s save library. You can still export your draft as a file.";
        setProblem(reason);
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  async function saveEntry(entry: Entry) {
    showCopies(await library(entry));
    // Ask the browser not to clear the library when it runs out of space.
    navigator.storage?.persist?.().catch(() => {});
    changes.current?.postMessage("changed");
  }
  async function deleteEntry(id: string) {
    try {
      showCopies(await library(undefined, id));
      changes.current?.postMessage("changed");
    } catch (err) {
      notify(
        err instanceof LibraryBlocked
          ? err.message
          : "Couldn’t delete this copy. Try again.",
      );
    }
  }
  return {
    entries,
    problem,
    retryLibrary: () => retry((n) => n + 1),
    ready,
    restoring,
    saveEntry,
    deleteEntry,
  };
}
