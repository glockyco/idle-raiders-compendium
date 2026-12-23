import { inspect } from "../runtime.js";
import assert from "node:assert/strict";

const result = await inspect((page) =>
  page.evaluate(() => {
    const scene = lab.scene;
    const r = new scene.raidSystem.constructor();
    const events = [];
    const tick = () =>
      scene.raid.tickRaidCooldown.call({
        deps: {
          systems: () => ({ raidSystem: r }),
          restartRunningRaidAtCooldownExpiry: () => events.push("restart"),
        },
        reopenAllRaids: () => r.resetCooldownAndReopenAllRaids(),
        refreshRaidSelect: () => events.push("refresh"),
        tickStuckRaid: () => {},
      });
    const state = () => [
      r.getRemainingCooldown(),
      r.isRaidOnCooldown(1),
      r.isRaidOnCooldown(2),
    ];
    r.activateCooldown();
    const timer = [state()];
    r.markCleared(1);
    r.getTimer().changeTime(3300);
    r.activateCooldown();
    r.markCleared(2);
    timer.push(state());
    r.getTimer().changeTime(300);
    tick();
    timer.push(state());
    r.getTimer().changeTime(0.1);
    tick();
    timer.push(state());
    return { timer, events };
  }),
);
assert.deepEqual(result.timer, [
  [3600, false, false],
  [300, true, true],
  [0, true, true],
  [-1, false, false],
]);
assert.deepEqual(result.events, ["refresh", "restart"]);
