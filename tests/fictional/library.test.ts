import "fake-indexeddb/auto";
import test from "node:test";
import assert from "node:assert/strict";
import { fromSave, type Entry } from "../../src/io.ts";
import { library, LibraryBlocked } from "../../src/library.ts";
import { data } from "../../src/rules.ts";
import { save } from "./save.ts";

const entry = (id: string, savedAt: number): Entry => {
  const { party, stock, loadouts } = fromSave(save());
  return {
    party,
    stock,
    loadouts,
    id,
    name: "Save " + id,
    snapshot: true,
    version: data.version,
    savedAt,
  };
};
const store = (use: (s: IDBObjectStore) => IDBRequest) =>
  new Promise<any>((resolve, reject) => {
    const open = indexedDB.open("new-adventures", 1);
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const t = open.result.transaction("library", "readwrite"),
        r = use(t.objectStore("library"));
      t.oncomplete = () => {
        open.result.close();
        resolve(r.result);
      };
    };
  });

test("Copies are kept, listed newest first and deleted one by one", async () => {
  assert.deepEqual(await library(), { entries: [], skipped: 0 });
  await library(entry("1", 1));
  const { entries } = await library(entry("2", 2));
  assert.deepEqual(
    entries.map((e) => e.id),
    ["2", "1"],
  );
  assert.deepEqual(entries[1].party, entry("1", 1).party);
  assert.deepEqual(
    (await library(undefined, "2")).entries.map((e) => e.id),
    ["1"],
  );
});
test("A damaged copy hides itself but not the others", async () => {
  await store((s) => s.put({ id: "damaged", name: "x", version: "x" }));
  const { entries, skipped } = await library();
  assert.deepEqual(
    entries.map((e) => e.id),
    ["1"],
  );
  assert.equal(skipped, 1);
  assert.equal((await store((s) => s.get("damaged"))).name, "x");
});
test("A copy that can't be read back isn't stored", async () => {
  const broken = { ...entry("3", 3), loadouts: { Generic: {} } } as any;
  await assert.rejects(library(broken), /could not be read/);
  assert.equal(await store((s) => s.get("3")), undefined);
});
test("A copy from an older game loses only what is gone", async () => {
  const old = entry("4", 4);
  old.stock!.counts.GoneSword = 1;
  old.party.roster[0].gear[0] = "GoneSword";
  await store((s) => s.put(old));
  const [copy] = (await library()).entries;
  assert.equal(copy.party.roster[0].gear[0], "");
  assert.equal(copy.party.roster[0].gear[1], "MillersCharm");
  assert.deepEqual(copy.skipped, ["Gone Sword"]);
});
test("Another tab that blocks the library is reported", async () => {
  const real = indexedDB.open;
  indexedDB.open = () => {
    const request = {} as IDBOpenDBRequest;
    queueMicrotask(() => request.onblocked!({} as IDBVersionChangeEvent));
    return request;
  };
  try {
    await assert.rejects(library(), LibraryBlocked);
  } finally {
    indexedDB.open = real;
  }
});
