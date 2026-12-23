import { inspect, snapshot } from "../runtime.js";
import { restore } from "../archive.js";
import assert from "node:assert/strict";
import fs from "node:fs";
import { parseExpressionAt } from "acorn";
for (const src of [snapshot]) {
  const { meta, entries } = restore(src);
  const s = [...entries]
    .find(([k]) => /^web\/assets\/index-[^/]+\.js$/.test(k))[1]
    .toString();
  const begin = s.lastIndexOf("function ", s.indexOf("startBlizzard?.")),
    end = s.indexOf(";for(let e of ", begin) + 1;
  const seq = parseExpressionAt(s, s.indexOf(";", begin) + 1, {
    ecmaVersion: "latest",
  });
  assert.equal(seq.end, end - 1);
  const defs = {};
  for (let call of seq.expressions) {
    assert.equal(call.callee.property.name, "build");
    const [key, title] = call.arguments.map((v) => v.quasis[0].value.cooked);
    const bonuses = [];
    while ((call = call.callee.object).type === "CallExpression") {
      const [n, ...args] = call.arguments;
      bonuses.unshift({
        kind: call.callee.property.name,
        need: n.value,
        action:
          args
            .flatMap((v) =>
              v.type === "ArrowFunctionExpression"
                ? [s.slice(v.start, v.end).match(/=>\w+\.(\w+)/)?.[1]]
                : [],
            )
            .filter(Boolean)[0] ?? null,
        start: call.callee.property.start,
        params: args
          .filter(
            (v) =>
              !["ArrowFunctionExpression", "ConditionalExpression"].includes(
                v.type,
              ),
          )
          .map((v) =>
            v.type === "TemplateLiteral" && v.end - v.start > 60
              ? null
              : s.slice(v.start, v.end),
          ),
      });
    }
    defs[key] = { title, bonuses };
  }
  const result = await inspect(
    (page) =>
      page.evaluate(() => {
        const s = lab.scene,
          r = s.raiders[0].creature,
          l = s.loadout,
          m = s.setEffectSystem;
        const sets = {};
        for (const [id, t] of lab.items)
          if (t.itemSet) (sets[t.itemSet] ??= []).push(id);
        const rows = [];
        m.deps = {
          ...m.deps,
          spawnMinion: () => null,
          killMinion: () => {},
          raiders: () => [],
          rng: () => 0.1,
        };
        for (const [key, ids] of Object.entries(sets)) {
          const parts = ids.map((k) => lab.makeItem(lab.item(k)));
          const count = () =>
            l
              .equipSetCounts(r, { name: "TestMissing", itemSet: key }, 9999)
              .find((v) => v.set === key)?.before;
          const state = () => ({
            count: count(),
            flags: [m.blizzardOn, m.golemOn, m.zombieOn, m.penguinOn, m.logOn],
            damage: r.damage,
            max: r.maxHp,
          });
          const check = (fn) => {
            const before = state();
            fn();
            return { before, after: state() };
          };
          const apply = (t) => l.applyItemModifiers(r, t),
            remove = (t) => l.removeItemModifiers(r, t);
          for (const x of parts) x.modifiers = [];
          const add = parts.map((t) => check(() => apply(t)));
          const dupe = lab.makeItem(lab.item(ids[0]));
          dupe.modifiers = [];
          const duplicate = check(() => apply(dupe));
          const removeCopy = check(() => remove(dupe));
          const take = parts
            .slice()
            .reverse()
            .map((t) => check(() => remove(t)));
          apply(parts[0]);
          apply(dupe);
          const removeOriginal = check(() => remove(parts[0]));
          remove(dupe);
          rows.push({
            key,
            ids,
            add,
            duplicate,
            removeCopy,
            take,
            removeOriginal,
          });
        }
        return rows;
      }),
    src,
  );
  fs.writeFileSync(
    (process.env.IR_COVERAGE ?? process.env.IR_OBSERVATIONS) +
      "/" +
      meta.asar +
      "/sets.json",
    JSON.stringify({ result, defs }),
  );
  assert.deepEqual(Object.keys(defs).sort(), result.map((v) => v.key).sort());
  assert.equal(result.flatMap((v) => v.ids).length, 61);
  assert.equal(Object.values(defs).flatMap((d) => d.bonuses).length, 40);
  const actions = [
    "startBlizzard",
    "startElementalGolem",
    "startUndyingZombie",
    "startPenguinEmperor",
    "startMightyLog",
  ];
  for (const row of result) {
    const set = defs[row.key];
    for (const [i, a] of row.add.entries()) {
      const n = i + 1;
      assert.equal(a.before.count, i);
      assert.equal(a.after.count, n);
      assert.deepEqual(
        a.after.flags,
        actions.map((k) =>
          set.bonuses.some((b) => b.action === k && b.need <= n),
        ),
        row.key,
      );
      const take = row.take[row.take.length - 1 - i];
      assert.deepEqual(take.before, a.after);
      assert.deepEqual(take.after, a.before);
    }
    for (const v of [row.duplicate, row.removeCopy])
      assert.deepEqual(v.before, v.after);
    assert.equal(row.removeOriginal.before.count, 1);
    assert.equal(row.removeOriginal.after.count, 0);
  }
  console.log(
    meta.asar.slice(0, 8),
    result.map((v) => [
      v.key,
      v.ids.length,
      v.add.at(-1).after.count,
      v.add.at(-1).after.flags.indexOf(true),
    ]),
  );
}
