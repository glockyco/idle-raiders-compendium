import test from "node:test";
import assert from "node:assert/strict";
import {
  fresh,
  conflicts,
  blank,
  items,
  bookPool,
  type Stock,
} from "../src/rules.ts";
import { grants, grantCounts, reconcileGrants } from "../src/upgradeBooks.ts";
import { encode, decode, previewAssignment } from "../src/io.ts";
for (const [id, upgrade] of Object.entries(grants)) {
  test(
    id +
      " follows activation, capacity, deactivation, assignment and legacy reads",
    () => {
      const p = fresh(),
        a = p.roster.find((a) => items[id].allowed.includes(a.role))!;
      const n = grantCounts[id];
      a.skills = Array(n).fill(id);
      a.variants = a.skills.map(() => blank());
      assert.equal(conflicts(p).length, n);
      const old = decode(encode({ party: p, loadouts: {} }));
      assert.equal(conflicts(old.party).length, n);
      p.ai = [upgrade];
      const stock: Stock = {
        slots: 4,
        armory: 0,
        mercSlots: 1,
        aiSlots: 3,
        counts: {},
        enchanted: {},
        reserved: [],
        mercs: [],
        ai: [upgrade],
        gold: 0,
        wisdom: 0,
      };
      assert.deepEqual(conflicts(p, stock), []);
      assert.equal(bookPool(stock, p).get(id), n);
      assert.deepEqual(previewAssignment(p, p, stock).issues, []);
      assert.match(
        previewAssignment(fresh(), p, stock).issues.join(" "),
        /Activate/,
      );
      assert.deepEqual(stock.counts, {});
      a.skills.push(id);
      a.variants.push(blank());
      assert.match(conflicts(p).join(" "), /grants only/);
      assert.equal(reconcileGrants(p).removed.length, 1);
      a.skills.pop();
      a.variants.pop();
      stock.counts[id] = n;
      stock.enchanted[id] = n - 1;
      stock.enchanted[id + "/EnchantmentGrace"] = 1;
      assert.equal(conflicts(p, stock).length, 1);
      a.variants[0].enchants = ["EnchantmentGrace"];
      assert.deepEqual(conflicts(p, stock), []);
      const keep = blank();
      a.skills.push("SkillbookBasicMelee");
      a.variants.push(keep);
      const clean = reconcileGrants({ ...p, ai: [] });
      const actor = clean.party.roster[p.roster.indexOf(a)];
      assert.deepEqual(actor.skills, ["SkillbookBasicMelee"]);
      assert.equal(actor.variants[0], keep);
      assert.equal(a.skills.length, n + 1);
    },
  );
}
