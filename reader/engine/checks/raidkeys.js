import { restore } from "../archive.js";
import { parseExpressionAt } from "acorn";
import { inspect, snapshot } from "../runtime.js";
import { extract } from "../extract.js";
import assert from "node:assert/strict";
import fs from "node:fs";
for (const src of [snapshot]) {
  const {
    result: { build, data },
  } = extract(src);
  const { entries } = restore(src);
  const bundle = [...entries]
    .find(([k]) => /^web\/assets\/index-[^/]+\.js$/.test(k))[1]
    .toString();
  const matches = [...bundle.matchAll(/icy_caverns_r1:(?=\{active:)/g)];
  assert.equal(matches.length, 1);
  const node = parseExpressionAt(
    bundle,
    matches[0].index + matches[0][0].length,
    { ecmaVersion: "latest" },
  );
  const prop = (n, key) => n.properties.find((p) => p.key.name === key).value;
  const str = (n) => {
    assert.equal(n.expressions.length, 0);
    return n.quasis[0].value.cooked;
  };
  const reach = prop(node, "reach");
  const port = {
    id: "icy_caverns_r1",
    tier: prop(node, "tier").value,
    mode: str(prop(reach, "mode")),
    after: str(prop(reach, "after")),
  };
  assert.deepEqual(port, {
    id: "icy_caverns_r1",
    tier: 3,
    mode: "mainLine",
    after: "ChamberOfTheSeal",
  });
  const ids = data.raidList.map((v) => v.id);
  assert.equal(new Set(ids).size, 28);
  const result = await inspect(
    (page) =>
      page.evaluate(
        ({ ids, chain }) => {
          const r = new lab.scene.raidSystem.constructor();
          const defs = [];
          for (let i = 0; lab.raidDef(i); i++) {
            const d = lab.raidDef(i);
            defs.push({ map: d.mapKey, bosses: d.bossTypes });
          }
          const keys = [
            ...new Set([...ids, ...defs.map((v) => v.map), "unknown-map"]),
          ];
          const matrix = [];
          for (const boss of [
            null,
            ...new Set(defs.flatMap((v) => v.bosses)),
          ]) {
            r.clearBossKills();
            if (boss !== null) r.markBossKilled(boss);
            matrix.push({
              boss,
              tiers: Array.from({ length: 16 }, (_, i) => {
                r.clearChainProgress();
                for (const [id, tier] of chain)
                  if (tier <= i) r.markChainFinished(id);
                if (r.getCurrentProgressionTier() !== i + 1)
                  throw Error("tier " + (i + 1));
                return lab.scene.currentLootTier.call({ raidSystem: r });
              }),
              cleared: keys.filter((k) => r.atLeastOneBossCleared(k)),
            });
          }
          r.restartStuckRaidHour();
          r.deserializeCooldown(true, 0, [1]);
          const remaining = r.getRemainingCooldown();
          r.keepBossClocks("crypt", 0, [11]);
          r.keepBossClocks("crypt", 1, [22]);
          r.markBossGroupDead("crypt", 0);
          const saved = r.serializeRaidMapStates();
          const before = [r.bossClocks("crypt", 0), r.bossClocks("crypt", 1)];
          r.deserializeRaidMapStates(saved);
          const after = [
            r.bossClocks("crypt", 0) ?? null,
            r.isBossGroupDead("crypt", 0),
          ];
          r.deserializeRaidMapStates(null);
          return {
            keys,
            defs,
            matrix,
            remaining,
            before,
            after,
            empty: r.serializeRaidMapStates(),
          };
        },
        {
          ids,
          chain: data.raidList
            .filter(
              (v) =>
                v.tier &&
                ![
                  "HalloweenSpecial",
                  "DawnFortress",
                  "ForgottenSanctuary",
                ].includes(v.id),
            )
            .map((v) => [v.id, v.tier]),
        },
      ),
    src,
  );
  fs.writeFileSync(
    (process.env.IR_COVERAGE ?? process.env.IR_OBSERVATIONS) +
      "/" +
      build.asar +
      "/raidkeys.json",
    JSON.stringify({ ...result, port }),
  );
  const { keys, defs, matrix, remaining, before, after, empty } = result;
  assert.equal(remaining, 3600);
  assert.deepEqual(before, [[11], [22]]);
  assert.deepEqual(after, [null, true]);
  assert.deepEqual(empty, {});
  assert.equal(defs.length, ids.length);
  const lookup = new Map(
    defs.map((v) => [data.raidList.find((t) => t.map === v.map).id, v.bosses]),
  );
  assert.equal(matrix.length, 97);
  assert.equal(keys.length, 55);
  for (const { boss, tiers } of matrix) {
    const matches = data.raidList.filter(
      (v) => v.id !== "HalloweenSpecial" && lookup.get(v.id).includes(boss),
    );
    const gated = matches.map((v) => (v.id === port.id ? port.tier : v.tier));
    assert.deepEqual(
      tiers,
      Array.from({ length: 16 }, (_, i) =>
        gated.includes(i + 1) ? i + 1 : Math.max(1, i),
      ),
      boss ?? "no kills",
    );
  }
  for (const { boss, cleared } of matrix)
    assert.deepEqual(
      cleared,
      keys.filter(
        (k) => k !== "icy_caverns_r1" && lookup.get(k)?.includes(boss),
      ),
    );
  console.log(
    build.asar.slice(0, 8),
    keys.length,
    matrix.length,
    matrix.filter((v) => v.cleared.length > 1).length,
  );
}
