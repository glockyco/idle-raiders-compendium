import { classes, pretty } from "./rules.ts";
import { syncTower, targets, type Entry } from "./io.ts";
import { keepKnownParty, keepKnownStock } from "./keepKnown.ts";

export class LibraryBlocked extends Error {
  constructor() {
    super(
      "Close other compendium tabs, then try again. Another tab is blocking the save library.",
    );
  }
}

function open() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open("new-adventures", 1);
    let blocked = false;
    req.onblocked = () => {
      blocked = true;
      reject(new LibraryBlocked());
    };
    req.onupgradeneeded = () => {
      if (blocked) return req.transaction?.abort();
      req.result.createObjectStore("library", { keyPath: "id" });
    };
    req.onsuccess = () => {
      const db = req.result;
      if (blocked) return db.close();
      db.onversionchange = () => db.close();
      resolve(db);
    };
    req.onerror = () => reject(req.error);
  });
}

// IndexedDB returns clones. Repairs stay in memory until a player saves a new copy.
function repairDraft(entry: Entry) {
  if (
    typeof entry.id !== "string" ||
    typeof entry.version !== "string" ||
    typeof entry.name !== "string"
  )
    return false;
  for (const party of [entry.party, ...Object.values(entry.loadouts ?? {})]) {
    if (
      !Array.isArray(party?.roster) ||
      !Number.isFinite(party.level) ||
      !Number.isFinite(party.wair)
    )
      return false;
    for (const actor of party.roster) {
      if (
        !classes.includes(actor.role) ||
        !Array.isArray(actor.gear) ||
        !Array.isArray(actor.skills)
      )
        return false;
      for (const book of actor.variants ?? [])
        if (book.enchants?.length > 1) book.enchants = book.enchants.slice(-1);
    }
  }
  const removed = new Set<string>();
  entry.party = keepKnownParty(entry.party, removed);
  entry.loadouts = Object.fromEntries(
    Object.entries(entry.loadouts ?? {})
      .filter(([target]) => {
        if (targets.includes(target)) return true;
        removed.add("Loadout for " + pretty(target.slice(0, 80)));
        return false;
      })
      .map(([target, party]) => [target, keepKnownParty(party, removed)]),
  );
  if (entry.stock) {
    entry.stock = keepKnownStock(entry.stock, removed);
    Object.assign(entry, syncTower(entry, entry.stock));
  }
  if (removed.size) entry.skipped = [...removed];
  return true;
}
// IndexedDB returns random UUID order. Keep older copies without timestamps
// in a predictable order too.
const names = new Intl.Collator("en", { numeric: true });
export function orderCopies(
  a: Pick<Entry, "name" | "savedAt">,
  b: Pick<Entry, "name" | "savedAt">,
) {
  return (b.savedAt ?? 0) - (a.savedAt ?? 0) || names.compare(a.name, b.name);
}
export function nextCopyName(
  entries: Pick<Entry, "name">[],
  snapshot: boolean,
) {
  const used = new Set(entries.map((e) => e.name));
  const prefix = snapshot ? "Save " : "Draft ";
  let n = entries.length + 1;
  while (used.has(prefix + n)) n++;
  return prefix + n;
}
export type LibraryRead = { entries: Entry[]; skipped: number };
function readCopies(records: Entry[], added?: Entry): LibraryRead {
  const entries = records.filter((record) => {
    try {
      return repairDraft(record);
    } catch {
      // A damaged record stays intact in the store. Other copies remain accessible.
      return false;
    }
  });
  if (added && !entries.some((e) => e.id === added.id))
    throw Error("The new copy could not be read.");
  return {
    entries: entries.sort(orderCopies),
    skipped: records.length - entries.length,
  };
}

export async function library(entry?: Entry, remove?: string) {
  const db = await open();
  try {
    return await new Promise<LibraryRead>((resolve, reject) => {
      const t = db.transaction(
        "library",
        entry || remove ? "readwrite" : "readonly",
      );
      const store = t.objectStore("library");
      t.onabort = () =>
        reject(
          t.error ??
            Error(
              "Browser storage unavailable. Export a file to keep your changes.",
            ),
        );
      if (entry) store.add(entry);
      if (remove) store.delete(remove);
      const r = store.getAll();
      // Validate before committing so a failed read cannot leave a hidden write.
      r.onsuccess = () => {
        try {
          const list = readCopies(r.result, entry);
          t.oncomplete = () => resolve(list);
        } catch (error) {
          t.abort();
          reject(error);
        }
      };
    });
  } finally {
    db.close();
  }
}
