// One test run of a raid, for party-tests.mjs. Nobody gets help: the party
// starts at the entrance, and raiders and bosses can die.
import lz from "lz-string";
import { party as example, prepare } from "./staging.js";

const { compressToUint8Array } = lz;
export const encode = (save) =>
  Buffer.from(compressToUint8Array(JSON.stringify(save))).toString("base64");

/** A new game with these raiders at level 60 and nothing else. */
export async function newSave(page, roster) {
  const need = {};
  for (const [role] of roster) need[role] = (need[role] ?? 0) + 1;
  // The first raider of a new game is a Warrior.
  const roles = example
    .map(([role]) => role)
    .filter((role) => (need[role] = (need[role] ?? 0) - 1) >= 0);
  if (roles.length !== roster.length)
    throw Error("More raiders of a class than the game allows");
  return JSON.parse(
    await page.play(null, async (p) => {
      await p.evaluate(prepare);
      return p.evaluate((roles) => {
        recruit(roles.map((role) => [role, [], []]));
        return JSON.stringify(lab.scene.gameSystem.getSaveObject());
      }, roles);
    }),
  );
}

const tents = {
  "Warrior Tent": 3,
  "Priest Tent": 3,
  "Archer Tent": 2,
  "Mage Tent": 2,
};
const town = { Inn: 5, Well: 5, Obelisk: 1, "Warrior Monument": 1 };
/**
 * Gives that save the level, WAIR, town and Wisdom upgrades of a test. `now` is
 * the time the game will see. An older save would get XP for the time since.
 */
export function setUp(save, { level, wair, setup }, now) {
  const next = structuredClone(save),
    { meta, buildings, permUpgrades } = next.s_subsystems;
  let { placedBuildings } = next.s_subsystems;
  next.s_raiderLevel = level;
  next.s_subsystems.lastSeenTime = next.s_subsystems.maxSeenTime = now;
  const build = (name, count, x) => {
    // A new raider already brings a tent.
    next.s_subsystems.placedBuildings = placedBuildings =
      placedBuildings.filter((b) => b.name !== name);
    delete buildings[name];
    if (!count) return;
    buildings[name] = count;
    for (let i = 0; i < count; i++)
      placedBuildings.push({ name, x: x + i, y: 20 });
  };
  for (const [name, count] of Object.entries(tents)) build(name, count, 20);
  for (const [name, count] of Object.entries(town))
    build(name, setup.town ? count : 0, 20);
  for (const [kind, name] of [
    ["weapon", "Weapon Forge"],
    ["armor", "Armor Forge"],
  ]) {
    build(name, setup.smiths ? 1 : 0, 30);
    meta.smiths.levels[kind] = setup.smiths;
  }
  meta.crafting.unlockedEquipmentStatImprovements = wair;
  const wisdom = JSON.parse(permUpgrades);
  for (const [id, rank] of Object.entries(setup.wisdom))
    wisdom.s_unlockedUpgrades.find((u) => u.s_id === Number(id)).s_data = {
      isActive: true,
      unlockCount: rank,
      discovered: true,
    };
  next.s_subsystems.permUpgrades = JSON.stringify(wisdom);
  return next;
}

/**
 * Runs in the page before the game starts, so that the same seed gives the same
 * run every time.
 */
export function useSeed(seed) {
  let state = seed;
  const roll = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // The menu, the loading game and every drawn frame roll the dice too. How
  // often depends on the computer, so they all get the same number.
  let drawing = true;
  Math.random = () => (drawing ? 0.5 : roll());
  globalThis.nextFrame = async () => {
    drawing = true;
    await new Promise(requestAnimationFrame);
    drawing = false;
  };
  // Raiders walk around town until the test takes over. Hold them right away.
  const hold = () => {
    const s = lab.game.scene.getScenes(true).find((s) => s.simDriver);
    if (s) s.simDriver.tick = () => 0;
    else requestAnimationFrame(hold);
  };
  requestAnimationFrame(hold);
}

/**
 * Runs in the page and plays the raid until the boss's fight is won or lost.
 * With `realTime` the game runs by itself, at its own speed. Otherwise the
 * test moves it ahead in steps of a sixtieth of a second, as fast as it can.
 * After useSeed, `trace` holds a checksum of where everyone was and what they
 * had left, for each second.
 */
export async function playRaid({ test, realTime }) {
  const s = lab.scene,
    g = s.gameSystem,
    l = s.loadout,
    trace = globalThis.nextFrame && [];
  const frame = () => (globalThis.nextFrame ?? newFrame)();
  const newFrame = () => new Promise(requestAnimationFrame);

  s.optionsUI.setShowTips(false);
  s.tips.system.setEnabled(false);
  g.setNumberOfUnlockedEquipmentSlots(4);
  const refuse = (what) => {
    throw Error("The game refused " + what);
  };
  if (g.raiderLevel !== test.level)
    throw Error(`The party has level ${g.raiderLevel}, not ${test.level}`);
  const left = [...s.raiders];
  const party = test.roster.map(([role, gear, books]) => {
    const i = left.findIndex((r) => r.creature.type === role);
    const { creature } = left.splice(i, 1)[0];
    gear.forEach((id, slot) => {
      if (!g.equipItem(creature, l.createItemByName(id), slot, true))
        refuse(id);
    });
    books.forEach((id, slot) => {
      const stone = test.enchants[id];
      const item = stone
        ? l.enchantedCopy(l.createItemByName(stone), l.createItemByName(id))
        : l.createItemByName(id);
      l.addItemToInventory(item);
      l.learnSkillToSlot(creature, id, slot, item);
    });
    const worn = s.raiderSkillSystem
      .getLearned(creature)
      .filter((x) => x?.item?.name).length;
    if (worn !== books.length) refuse("a skillbook of the " + role);
    return creature;
  });
  const ai = s.aiUpgradeSystem;
  ai.maxActiveUpgrades = test.upgrades.length;
  for (const id of test.upgrades) {
    const upgrade = ai.getUpgrade(id);
    if (upgrade.isLocked()) upgrade.unlock();
    if (!upgrade.isActivated() && !ai.activateUpgrade(id)) refuse(id);
  }
  const hired = test.mercenaries.map((id) => {
    const { x, y } = party[0].getPosition();
    const { creature } = s.spawnMercenary(
      s.mercenarySystem.getMercenary(id).def,
      Math.floor(x / 24),
      Math.floor(y / 24),
    );
    s.mercExpertise().setLevel(id, test.expertise);
    s.rebuildMercFromRows(creature, { expertiseLevel: test.expertise });
    return creature;
  });
  const mine = [...party, ...hired];
  const skills = mine.flatMap((c) => [
    ...c.activeAbilities,
    ...c.passivesList,
    ...c.autohitAbilities,
  ]);

  // Moves the game ahead by this many seconds.
  let run;
  if (realTime) {
    const clock = skills.find((a) => a.cooldownTimer).cooldownTimer.constructor;
    let due = clock.getSecondsSinceStart();
    run = async (seconds) => {
      due += seconds;
      while (clock.getSecondsSinceStart() < due)
        await new Promise((done) => setTimeout(done, 4));
    };
  } else {
    // Nobody watches, so don't draw, and don't let the game run by itself.
    for (const scene of lab.game.scene.getScenes(true))
      scene.sys.setVisible(false);
    s.simDriver.tick = () => 0;
    // A few skills aim where the enemy's picture looks, such as the harpy's
    // beam. Pictures only turn in drawn frames, by the scene's clock. Turn them
    // after every step instead, so the computer's speed doesn't matter.
    let clock = 1e6;
    Object.defineProperty(s.time, "now", {
      get: () => clock,
      set() {},
      configurable: true,
    });
    let steps = 0;
    run = async (seconds) => {
      for (let i = 0; i < Math.round(60 * seconds); i++) {
        s.sim.advance(1000 / 60);
        clock += 1000 / 60;
        s.sprite.syncView();
        if (++steps % 300 === 0) await frame();
      }
    };
  }

  // A book starts on cooldown when it is learned, and players have worn theirs
  // for hours. Out of combat, rage runs down and everything else fills up.
  for (const { cooldownTimer } of skills)
    if (cooldownTimer) {
      cooldownTimer.reset();
      cooldownTimer.changeTime(190);
    }
  const angry = ["Warrior", "HolyWarrior", "BlackKnight"];
  for (const c of mine) {
    c.energyPoints = angry.includes(c.type) ? 0 : c.maxEnergyPoints;
    c.hp = c.maxHp;
  }
  await run(10);

  const raid = Array.from({ length: 28 }, (_, i) => i).find(
    (i) => lab.raidDef(i).name === test.raidName,
  );
  if (!s.deployRaidFromActivity(raid)) refuse(test.raidName);
  for (let n = 0; n < 600 && !s.activeInstance.raidPopulated; n++)
    await frame();
  const bosses = new Set();
  const look = () => {
    for (const { creature } of s.activeInstance.monsters)
      if (test.bosses.includes(creature.type)) bosses.add(creature);
  };
  look();
  if (!bosses.size) throw Error("No " + test.bosses + " in this raid");
  const ids = new Map();
  const state = (c) => {
    if (!ids.has(c)) ids.set(c, ids.size);
    const { x, y } = c.getPosition();
    return [ids.get(c), c.type, x, y, c.hp, c.energyPoints];
  };

  const step = 1 / 20,
    died = new Map(),
    slain = new Set();
  let start,
    sum = 0;
  // The game has no time limit, and some fights never end. A party that hasn't
  // won after an hour counts as lost.
  for (let n = 1; n <= 3600 / step; n++) {
    await run(step);
    const time = n * step;
    look();
    if (trace) {
      // One checksum per second, over everyone in every step.
      const all = [
        ...party,
        ...s.activeInstance.monsters.map((m) => m.creature),
      ];
      for (const c of all.map(state).flat().join())
        sum = (Math.imul(sum, 31) + c.charCodeAt(0)) | 0;
      if (n % (1 / step) === 0) trace.push(sum);
    }
    if (start === undefined && [...bosses].some((c) => c.hp < c.maxHp))
      start = time;
    for (const c of party) if (c.isDead() && !died.has(c)) died.set(c, time);
    const lost = died.size === party.length || s.currentMode !== "RAID";
    if (!lost) for (const c of bosses) if (c.isDead()) slain.add(c);
    let won = !lost && slain.size === bosses.size;
    if (won) {
      // A boss can be replaced when it dies, such as the wood log. The
      // replacement appears a moment later and has to die too.
      await run(1);
      look();
      won = slain.size === bosses.size;
    }
    if (won || lost || time >= 3600)
      return {
        won,
        seconds: Math.round(time - (start ?? time)),
        way: Math.round(start ?? time),
        reached: start !== undefined,
        died: party.map((c) =>
          died.has(c) ? Math.round(died.get(c) - (start ?? 0)) : null,
        ),
        trace,
      };
  }
}
