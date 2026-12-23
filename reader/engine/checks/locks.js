import { inspect, snapshot } from "../runtime.js";
import { restore } from "../archive.js";
import assert from "node:assert/strict";
import fs from "node:fs";
let prior;
for (const src of [snapshot]) {
  const { meta } = restore(src);
  const result = await inspect(
    (page) =>
      page.evaluate(() => {
        const s = lab.scene,
          r = new s.raidSystem.constructor(),
          a = s.raiderSkillSystem;
        const cast = [["one", "two"], null, [], ["three"]];
        a.setCastOrderSlots(cast);
        cast[0].reverse();
        const order = a.getCastOrderSlots();
        r.deserializeUnlockChain([1, 2], [1, 2], [3]);
        r.restoreTriedRaids();
        const tried = [r.hasTriedRaid(1), r.hasTriedRaid(2), r.hasTriedRaid(3)];
        r.restoreTriedRaids([2, 3, 3]);
        r.addSpecificUnlock(4);
        r.removeSpecificUnlock(3);
        r.unmarkChainFinished(2);
        r.deserializeBossBounties(["a", "a"]);
        r.deserializeBossKills(["b", "b"]);
        r.markBossGroupDead("crypt", 2);
        r.markCleared(1);
        r.markCleared(1);
        r.setCooldownLock(2, true);
        r.setCooldownLock(3, true);
        r.setCooldownLock(3, false);
        const read = () => ({
          cleared: r.hasRaidBeenClearedPreviously(1),
          done: [...r.getCompletedRaidsSinceLastCooldown()],
          tried: [...r.serializeTriedRaids()],
          finished: [...r.getFinishedRaids()],
          chain: [...r.getChainFinishedRaids()],
          specific: [3, 4].map((v) => r.hasSpecificUnlock(v)),
          kill: ["a", "b"].map((v) => r.hasBossKilled(v)),
          paid: ["a", "b"].map((v) => r.hasBossBountyAwarded(v)),
          dead: r.isBossGroupDead("crypt", 2),
          cycle: r.getCurrentCooldownCycle(),
        });
        const states = [read()];
        r.resetCooldownAndReopenAllRaids();
        states.push(read());
        r.markCleared(1);
        r.markBossGroupDead("crypt", 2);
        r.activateCooldown();
        r.reset();
        states.push(read());
        r.clearFinishedRaids();
        r.deserializeBossBounties(["b"]);
        r.deserializeBossKills(["a"]);
        states.push(read());
        const timer = () => [
          r.getRemainingStuckRaidTime(),
          r.isRaidStuck(),
          r.isCooldownActive(),
          r.getRemainingCooldown(),
        ];
        const duration = r.getCooldown();
        const times = [timer()];
        r.startStuckRaidHour();
        r.getStuckRaidTimer().changeTime(3600);
        times.push(timer());
        r.getStuckRaidTimer().changeTime(0.25);
        times.push(timer());
        for (const remaining of [duration + 1, 60, -1]) {
          r.setRemainingCooldown(remaining);
          times.push(timer());
        }
        r.deactivateCooldown();
        times.push(timer());
        r.restartStuckRaidHour();
        times.push(timer());
        r.stopStuckRaidHour();
        times.push(timer());
        return { duration, times, tried, order, states };
      }),
    src,
  );
  fs.writeFileSync(
    (process.env.IR_COVERAGE ?? process.env.IR_OBSERVATIONS) +
      "/" +
      meta.asar +
      "/locks.json",
    JSON.stringify(result),
  );
  console.log(JSON.stringify(result));
  assert.deepEqual(result.order, [["one", "two"], null, null, ["three"]]);
  assert.deepEqual(result.tried, [true, true, false]);
  const base = {
    cleared: true,
    done: [1, 2],
    tried: [2, 3],
    finished: [1, 2],
    chain: [1],
    specific: [false, true],
    kill: [false, true],
    paid: [true, false],
    dead: true,
    cycle: 0,
  };
  const reset = { ...base, cleared: false, done: [] };
  assert.deepEqual(result.states, [
    base,
    { ...base, done: [], dead: false, cycle: 1 },
    reset,
    { ...reset, finished: [], kill: [true, false], paid: [false, true] },
  ]);
  assert.equal(result.duration, 3600);
  assert.deepEqual(result.times, [
    [-1, false, false, -1],
    [0, false, false, -1],
    [-0.25, true, false, -1],
    [-0.25, false, true, 3600],
    [-0.25, false, true, 60],
    [-0.25, false, true, 0],
    [-0.25, true, false, -1],
    [3600, false, false, -1],
    [-1, false, false, -1],
  ]);
  if (prior) assert.deepEqual(result, prior);
  prior = result;
}
