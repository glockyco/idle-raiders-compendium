import { useState, useEffect, useRef } from "react";
import { data } from "./rules.ts";
import { decode, type Entry } from "./io.ts";
import { library, LibraryBlocked, type LibraryRead } from "./library.ts";
import { openEntry, type Session } from "./usePartyDraft";
const selectedKey = "raiders.activeEntry";
export function rememberEntry(id?: string) {
  try {
    if (id) sessionStorage.setItem(selectedKey, id);
    else sessionStorage.removeItem(selectedKey);
  } catch {
    /* The library still works without per-tab storage. */
  }
}
function selectedEntry() {
  try {
    return sessionStorage.getItem(selectedKey);
  } catch {
    return null;
  }
}
export function revision(v?: string) {
  return v && v !== data.version
    ? "Built for " + v + ". Stats use " + data.version + ". "
    : "";
}

export function useLibrary(
  restoreSession: (s: Session) => void,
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
    let id = selectedEntry();
    if (location.hash.startsWith("#build=")) {
      try {
        const plan = decode(location.hash);
        id = null;
        rememberEntry();
        const shared = { ...plan, shared: true, owned: false };
        restoreSession(shared);
        notify(
          revision(plan.originalVersion) +
            "Shared build opened as a temporary copy. Your library is unchanged.",
        );
      } catch (err) {
        notify(
          "Unable to open this build. " +
            (err instanceof Error && err.name === "Error"
              ? err.message
              : "Check that you copied the whole link."),
        );
      }
      history.replaceState({}, "", location.pathname);
    }
    setRestoring(!!id && !attempt);
    library()
      .then((result) => {
        if (cancelled) return;
        showCopies(result);
        if (attempt || !id) return;
        const entry = result.entries.find((e) => e.id === id);
        if (!entry || entry.version !== data.version) {
          if (!entry && result.skipped)
            notify(
              "Couldn’t reopen the selected party. Check the save library before editing.",
            );
          rememberEntry();
          return;
        }
        const opened = openEntry(entry);
        restoreSession(opened);
      })
      .catch((err) => {
        if (cancelled) return;
        const reason =
          err instanceof LibraryBlocked
            ? err.message
            : "Couldn’t read this browser’s save library. You can still export your draft as a file.";
        setProblem(reason);
        if (id && !attempt)
          notify(
            "Couldn’t reopen your saved party. Check the save library before editing.",
          );
      })
      .finally(() => {
        if (!cancelled) setRestoring(false);
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  async function saveEntry(entry: Entry) {
    showCopies(await library(entry));
    changes.current?.postMessage("changed");
  }
  async function deleteEntry(id: string) {
    try {
      showCopies(await library(undefined, id));
      changes.current?.postMessage("changed");
      if (selectedEntry() === id) rememberEntry();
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
