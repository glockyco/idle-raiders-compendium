import test from "node:test";
import assert from "node:assert/strict";
import { hasOwnDraft, readDraft, writeDraft } from "../src/draftStorage.ts";
import { fromSave } from "../src/io.ts";
import { fresh } from "../src/rules.ts";
import { fixture } from "./save-fixture.ts";

function store(limit = Infinity) {
  const rows = new Map<string, string>();
  return {
    rows,
    getItem: (key: string) => rows.get(key) ?? null,
    setItem(key: string, value: string) {
      if (value.length > limit)
        throw new DOMException("", "QuotaExceededError");
      rows.set(key, value);
    },
    removeItem: (key: string) => void rows.delete(key),
  };
}
const own = () => {
  const { party, loadouts, stock } = fromSave(fixture());
  return {
    party,
    loadouts,
    stock,
    owned: false,
    entryId: "a",
    inventorySource: { id: "b", name: "Save 2" },
  };
};
const plan = (level: number) => ({
  party: { ...fresh(), level },
  loadouts: {},
  owned: false,
});

test("A draft reopens with its inventory, sources and unsaved edits", () => {
  const browser = store();
  const session = own();
  session.party.level = 77;
  assert(writeDraft({ tab: store(), browser }, { session, dirty: true }));
  const draft = readDraft({ tab: store(), browser })!;
  assert.equal(draft.dirty, true);
  assert.deepEqual(draft.session.party, session.party);
  // JSON drops the fields a save doesn't have.
  assert.deepEqual(
    JSON.parse(JSON.stringify(draft.session.stock)),
    JSON.parse(JSON.stringify(session.stock)),
  );
  assert.equal(draft.session.entryId, "a");
  assert.deepEqual(draft.session.inventorySource, session.inventorySource);
});
test("Each tab keeps its draft and a new tab opens the latest", () => {
  const browser = store(),
    first = { tab: store(), browser },
    second = { tab: store(), browser };
  writeDraft(first, { session: plan(10), dirty: true });
  writeDraft(second, { session: plan(20), dirty: true });
  assert.equal(readDraft(first)!.session.party.level, 10);
  assert.equal(readDraft({ tab: store(), browser })!.session.party.level, 20);
});
test("Shared builds and empty parties leave the player's own draft alone", () => {
  const stores = { tab: store(), browser: store() };
  assert.equal(hasOwnDraft(stores), false);
  writeDraft(stores, { session: plan(10), dirty: true });
  const shared = { ...plan(30), shared: true };
  assert.equal(writeDraft(stores, { session: shared, dirty: true }), false);
  assert.equal(readDraft(stores)!.session.party.level, 30);
  writeDraft(stores, undefined);
  assert.equal(readDraft(stores), undefined);
  assert.equal(hasOwnDraft(stores), true);
  const later = { tab: store(), browser: stores.browser };
  assert.equal(readDraft(later)!.session.party.level, 10);
});
test("Damaged drafts and full storage raise an error for the page to handle", () => {
  const browser = store();
  browser.setItem("raiders.draft", "{");
  assert.throws(() => readDraft({ tab: store(), browser }));
  assert.throws(() =>
    writeDraft(
      { tab: store(), browser: store(10) },
      { session: own(), dirty: true },
    ),
  );
});
