import { conflicts, data } from "./rules.ts";
import { backup, restore } from "./io.ts";
import type { Session } from "./usePartyDraft.ts";

const key = "raiders.draft";
type Stored = Pick<
  Session,
  "owned" | "entryId" | "inventorySource" | "shared"
> & { dirty: boolean; backup: string };
export type Draft = {
  session: Session;
  dirty: boolean;
  skipped?: string[];
};

export function packDraft({ session, dirty }: Draft) {
  const { party, loadouts, stock, owned, entryId, inventorySource, shared } =
    session;
  const text = backup({
    party,
    loadouts,
    stock,
    id: "",
    name: "",
    snapshot: false,
    version: data.version,
  });
  return JSON.stringify({
    owned,
    entryId,
    inventorySource,
    shared,
    dirty,
    backup: text,
  } satisfies Stored);
}
// A backup is checked like an imported file, so a damaged draft can't break
// the page on every visit.
export function unpackDraft(text: string): Draft {
  const { backup, dirty, owned, ...source } = JSON.parse(text) as Stored;
  const { party, loadouts, stock, originalVersion, skipped } = restore(backup);
  return {
    skipped,
    dirty: !!dirty,
    session: {
      ...source,
      party,
      loadouts,
      stock,
      originalVersion,
      owned: !!owned && !!stock && !conflicts(party, stock).length,
    },
  };
}

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export type Stores = { tab: Store; browser: Store };
// A browser can refuse storage as soon as a page asks for it.
export function browserStores(): Stores | undefined {
  try {
    return { tab: sessionStorage, browser: localStorage };
  } catch {
    return;
  }
}
// Each tab reopens its own draft. A new tab starts with the latest one.
export function readDraft({ tab, browser }: Stores) {
  const text = tab.getItem(key) ?? browser.getItem(key);
  return text ? unpackDraft(text) : undefined;
}
// Say whether the draft survives closing the tab. A shared build stays in its
// tab, so that opening a link never replaces the player's own draft.
export function writeDraft({ tab, browser }: Stores, draft?: Draft) {
  // An empty party has nothing to keep. Leave the last draft for other tabs
  // until this one has something to put in its place.
  if (!draft) {
    tab.setItem(key, "");
    return true;
  }
  const text = packDraft(draft);
  tab.setItem(key, text);
  if (draft.session.shared) return false;
  browser.setItem(key, text);
  return true;
}
export function hasOwnDraft({ browser }: Stores) {
  return !!browser.getItem(key);
}
