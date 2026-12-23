import { isolatedRaid } from "./raid-fixtures.mjs";
import assert from "node:assert/strict";
const out = await isolatedRaid((page) =>
  page.evaluate(async () => {
    const s = lab.scene;
    const party = ["Warrior", "Priest", "Mage", "Archer", "Warrior"].map(
        (k) => s.spawnRaider(2, 2, k).creature,
      ),
      [r, t, , , e] = party,
      c = s.combatSystem,
      world = s.raiders[0].creature.currentMap,
      queue = [],
      scheduler = s.abilityBuilder.scheduler;
    scheduler.schedule = (delay, fn) => queue.push({ delay, fn });
    const place = (v, x = 0, y = 0) => {
      v.currentMap = world;
      v.getPosition = () => ({ x: 300 + x, y: 300 + y });
      v.hp = v.maxHp = 1e9;
      v.dead = v.combatHold = false;
      v.critChance = 0;
      v.energyPoints = 1000;
      return v;
    };
    const make = (k) => place(lab.raidActor(k));
    const setup = (actor, extras = []) => {
      party.forEach((v, i) => place(v, [0, 40, 40.01, 1000, 1][i]));
      e.dead = true;
      world.entitiesOnMap = [actor, ...extras, ...party];
      c.activeDots.length = c.activeAOEDots.length = queue.length = 0;
    };
    const skill = (v, k) =>
      [...v.activeAbilities, ...v.passivesList].find((x) => x.name === k);
    const cast = (v, k, target = r, roll = 0.75) => {
      const a = skill(v, k),
        random = Math.random,
        delays = [];
      try {
        Math.random = () => roll;
        a.execute(v, target);
        for (let n = 0; queue.length && n < 60; n++) {
          const { delay, fn } = queue.shift();
          delays.push(delay);
          fn();
        }
      } finally {
        Math.random = random;
      }
      return delays;
    };

    const ai = s.aiUpgradeSystem,
      u = s.permanentUpgradeSystem,
      m = s.movementSystem;
    const id = "AvoidAOEUpgrade";
    u.setPoints(100);
    const unlocked = ai.unlockUpgrade(id);
    const points = u.getPoints();
    const tests = [];
    for (const enabled of [false, true]) {
      if (enabled) ai.activateUpgrade(id);
      s.sim.advance(100);
      for (const [k, key] of [
        ["harpy", "PharaoLaser"],
        ["pharao", "PharaoLaser"],
        ["iceElemental", "IceShardAOE"],
        ["metalElemental", "IceShardAOE"],
        ["lavaElemental", "MagmaAOE"],
        ["metalElemental", "MagmaAOE"],
        ["fireal", "FireBomb"],
      ]) {
        const boss = make(k);
        setup(boss);
        world.activeAOEs.length = 0;
        cast(boss, key);
        const z = world.activeAOEs[0];
        if (!z) throw Error(k + key);

        party.forEach((v) => (v.getPosition = () => ({ x: 800, y: 800 })));
        z.options.update?.(z);
        const follows = z.boundingVolume.position.x === 800;

        const zone = world.activeAOEs[0].boundingVolume;
        const pos = {
          x: zone.position.x,
          y: zone.position.y + zone.radius / 2,
        };
        t.getPosition = () => pos;
        const vel = t.physicsObject.velocity;
        vel.x = vel.y = 0;
        t.isStunned = true;
        m.updateRaiderSteering(1 / 60, [t]);
        const stunnedSpeed = Math.hypot(vel.x, vel.y);
        t.isStunned = false;
        m.updateRaiderSteering(1 / 60, [t]);
        const move = Math.hypot(t.vectorAvoidAOE.x, t.vectorAvoidAOE.y);
        const speed = Math.hypot(vel.x, vel.y);
        t.getPosition = () => ({ x: 1500, y: 1500 });
        m.updateRaiderSteering(1 / 60, [t]);
        const outside = Math.hypot(t.vectorAvoidAOE.x, t.vectorAvoidAOE.y);
        const hits = [];
        for (const defense of [1, 0.8]) {
          t.defenseModifier = defense;
          t.hp = 100000;
          t.shieldHp = 0;
          z.tick(t);
          hits.push(100000 - t.hp);
        }
        const ticks = z.numTicks;
        const interval = z.interval;
        const inside = party[2];
        inside.getPosition = () => ({ ...zone.position });
        inside.hp = t.hp = 100000;
        inside.defenseModifier = 1;
        inside.shieldHp = 0;
        const returning = party[0];
        returning.hp = 100000;
        returning.defenseModifier = 1;
        returning.shieldHp = 0;
        world.entitiesOnMap = [boss, t, inside, returning];
        z.timer.getElapsedTime = () => Infinity;
        let count = 0;
        while (c.activeAOEDots.includes(z) && count < 80) {
          returning.getPosition = () =>
            count === 0 || count === Math.ceil(ticks) - 1
              ? { ...zone.position }
              : { x: 1800, y: 1800 };
          c.update(1 / 60);
          count++;
        }
        tests.push({
          count,
          total: 100000 - inside.hp,
          reentry: 100000 - returning.hp,
          stunnedSpeed,
          miss: 100000 - t.hp,
          interval,
          key,
          move,
          speed,
          outside,
          hits,
          ticks,
          radius: zone.radius,
          follows,
          damage: boss.damage,
          k,
          enabled,
          flag: m.avoidAOEEnabled,
        });
      }
    }
    const attached = [];
    for (const [k, key] of [
      ["highpriest", "HighPriestAOE"],
      ["yeti", "HighPriestAOE"],
      ["dragonling", "FireBreath"],
      ["brother1", "EarthShatterAOE"],
      ["brother2", "EarthShatterAOE"],
      ["metalElemental", "GroundSlam"],
    ]) {
      const boss = make(k);
      setup(boss);
      world.activeAOEs.length = 0;
      const far = party[3];
      r.defenseModifier = far.defenseModifier = 1;
      r.shieldHp = far.shieldHp = 0;
      r.hp = far.hp = 100000;
      cast(boss, key);
      const dots = c.activeDots.filter((dot) => dot.victim === r);
      const ticks = dots[0]?.numTicks;
      r.getPosition = () => ({ x: 2000, y: 2000 });
      far.getPosition = () => ({ x: 300, y: 300 });
      for (const dot of c.activeDots) dot.timer.getElapsedTime = () => Infinity;
      let count = 0;
      while (c.activeDots.length && count < 30) {
        c.update(1 / 60);
        count++;
      }
      boss.hp = 0;
      boss.dead = true;
      attached.push({
        k,
        key,
        zones: world.activeAOEs.length,
        ticks,
        count,
        damage: 100000 - r.hp,
        late: 100000 - far.hp,
      });
    }
    const interrupts = [],
      starts = [];
    for (const { k, key } of [
      ...tests.filter((t) => t.enabled),
      ...attached.filter((t) => t.count),
    ]) {
      for (const mode of ["control", "stun", "death"]) {
        const boss = make(k);
        setup(boss);
        world.activeAOEs.length = 0;
        const ability = skill(boss, key),
          random = Math.random;
        const registered = () => c.activeAOEDots.length + c.activeDots.length;
        try {
          Math.random = () => 0.75;
          ability.execute(boss, r);
          const before = registered(),
            delays = queue.map((q) => q.delay);
          if (mode === "stun")
            s.abilityBuilder.deps.buffSystem.targetBuff(
              ability,
              r,
              boss,
              "StunBuff",
              { duration: 60 },
            );
          if (mode === "death")
            c.applyDamageInternal(
              r,
              boss,
              1e12,
              0,
              false,
              "Basic Melee Attack",
            );
          for (let n = 0; queue.length && n < 60; n++) queue.shift().fn();
          const count = registered();
          const effect = c.activeAOEDots[0];
          if (effect)
            r.getPosition = () => ({ ...effect.boundingVolume.position });
          const hp = r.hp;
          let ready = false;
          for (const dot of [...c.activeAOEDots, ...c.activeDots])
            dot.timer.getElapsedTime = () => (ready ? Infinity : 0);
          c.update(1 / 60);
          ready = true;
          for (let i = 0; i < 30; i++) c.update(1 / 60);
          starts.push([
            k,
            key,
            mode,
            before,
            delays,
            count,
            boss.isStunned,
            boss.isDead(),
            hp - r.hp,
          ]);
        } finally {
          Math.random = random;
        }
        boss.dead = true;
        boss.hp = 0;
      }
      for (const mode of ["control", "stun", "death", "due"]) {
        const boss = make(k);
        setup(boss);
        world.activeAOEs.length = 0;
        cast(boss, key);
        const effect =
          c.activeAOEDots[0] ?? c.activeDots.find((x) => x.victim === r);
        if (!effect) throw Error(k + key);
        if (effect.boundingVolume)
          r.getPosition = () => ({ ...effect.boundingVolume.position });
        const timers = [...c.activeAOEDots, ...c.activeDots];
        let ready = true;
        for (const dot of timers)
          dot.timer.getElapsedTime = () => (ready ? Infinity : 0);
        const before = r.hp;
        c.update(1 / 60);
        const first = before - r.hp;
        ready = false;
        if (mode === "stun")
          s.abilityBuilder.deps.buffSystem.targetBuff(
            skill(boss, key),
            r,
            boss,
            "StunBuff",
            { duration: 60 },
          );
        if (mode === "death" || mode === "due")
          c.applyDamageInternal(r, boss, 1e12, 0, false, "Basic Melee Attack");
        const hp = r.hp;
        ready = mode === "due";
        c.update(1 / 60);
        ready = true;
        for (let i = 0; i < 30; i++) c.update(1 / 60);
        interrupts.push([
          k,
          key,
          mode,
          first,
          hp - r.hp,
          boss.isDead(),
          boss.isStunned,
        ]);
        boss.dead = true;
        boss.hp = 0;
      }
    }
    return { unlocked, points, tests, attached, interrupts, starts };
  }),
);
// Six delayed hazards and three delayed targeted attacks. Firebomb and
// the two HighPriestAOE casts register their damage effects immediately.
assert.equal(out.starts.length, 36);
let delayed = 0;
for (const [
  k,
  key,
  mode,
  before,
  delays,
  count,
  stunned,
  dead,
  damage,
] of out.starts) {
  const id = [k, key, mode].join("/");
  const baseline = out.starts.find(
    (row) => row[0] === k && row[1] === key && row[2] === "control",
  );
  assert.equal(stunned, mode === "stun", id);
  assert.equal(dead, mode === "death", id);
  assert.equal(before, baseline[3], id);
  assert.deepEqual(delays, baseline[4], id);
  if (!before) {
    assert.ok(
      delays.some((d) => d > 0),
      id,
    );
    if (mode === "control") delayed++;
  }
  assert.ok(baseline[8] > 0, id);
  if (dead) assert.equal(damage, 0, id);
  else {
    assert.equal(count, baseline[5], id);
    assert.equal(damage, baseline[8], id);
  }
}
assert.equal(delayed, 9);
console.log(
  "Checked stun and death before the first hit of 9 delayed and 3 immediate attacks",
);
assert.ok(out.unlocked);
assert.equal(out.points, 20);
// Keep guide values and measured tick behavior separate. The moving
// pool divides damage by 9.9, then runs until the counter reaches zero.
assert.equal(out.tests.length, 14);
export const hazards = new Map();
for (const row of out.tests) {
  const {
    key,
    k,
    enabled,
    flag,
    move,
    speed,
    hits,
    damage,
    count,
    total,
    miss,
    outside,
    ticks,
    follows,
  } = row;
  assert.equal(row.stunnedSpeed, 0);
  assert.ok(Math.abs(row.reentry - 2 * hits[0]) < 1e-6, key);
  assert.equal(flag, enabled);
  assert.equal(move > 0, enabled);
  assert.ok(speed > 0);
  assert.equal(outside, 0);
  assert.equal(miss, 0);
  assert.equal(count, Math.ceil(ticks));
  assert.equal(follows, key === "FireBomb");
  assert.ok(Math.abs(hits[1] - hits[0] * 0.8) < 1e-6);
  assert.ok(Math.abs(total - count * hits[0]) < 1e-6);
  const info = {
    ticks: count,
    zone: follows ? "tracking" : key === "PharaoLaser" ? "beam" : "pool",
    ...(ticks !== count ? { divisor: ticks } : {}),
    ...(key === "PharaoLaser" ? { drain: 15 } : {}),
  };
  const id = k + "/" + key;
  if (enabled) assert.deepEqual(hazards.get(id).info, info);
  hazards.set(id, { info, share: (hits[0] * ticks) / damage });
}
console.log(
  "Verified inside/outside steering, tick counts, damage and tracking for",
  hazards.size,
  "enemy hazards",
);

// These casts select victims once. Move one raider out and another in
// before the first tick. Kill the caster between tests to clear shared flags.
export const targeted = new Map();
for (const { k, key, zones, ticks, count, damage, late } of out.attached) {
  assert.equal(zones, 0);
  assert.ok(damage > 0);
  const global = key === "HighPriestAOE" || key === "FireBreath";
  assert.equal(late, global ? damage : 0);
  if (key === "GroundSlam") {
    assert.equal(count, 0);
    continue;
  }
  assert.equal(count, ticks);
  assert.equal(count, k === "yeti" ? 15 : 5);
  targeted.set(k + "/" + key, {
    selectedAtCast: global ? "map" : "area",
    ticks: count,
  });
}
assert.equal(targeted.size, 5);

assert.equal(out.interrupts.length, 48);
for (const [k, key, mode, first, remaining, dead, stunned] of out.interrupts) {
  const id = k + "/" + key;
  const count = hazards.get(id)?.info.ticks ?? targeted.get(id).ticks;
  assert.ok(first > 0, id);
  assert.equal(dead, mode === "death" || mode === "due", id);
  assert.equal(stunned, mode === "stun", id);
  assert.ok(
    Math.abs(remaining - (dead ? 0 : first * (count - 1))) < 1e-5,
    id + " " + mode,
  );
}
console.log(
  "Checked control, stun and two death timings for 12 repeated attacks",
);
