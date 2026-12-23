import { cost } from "../../../src/researchCost.ts";
import { inspect } from "../runtime.js";
import assert from "node:assert/strict";
import { contractPrice } from "../../../src/contractPrice.ts";

const result = await inspect((page) =>
  page.evaluate(() => {
    const { Wy, oYe, bae, Zie, vae, Jr } = lab.interaction;
    const rarity = Jr.at(-1);
    const sale = (skill) =>
      bae([{ rarity }], { ...vae(() => skill), gold: 10000 }, 6, () => 0).price;
    function costs(id, level, family, skill) {
      const s = lab.scene,
        x = s.mercExpertise();
      const body = s.spawnMercenary(
        s.mercenarySystem.getMercenary(id).def,
        2,
        2,
      ).creature;
      x.setLevel(id, level);
      s.rebuildMercFromRows(body, { expertiseLevel: level });
      const read = () =>
        body.activeAbilities.find((a) => a.name === skill).cost.cost;
      const rows = [read()];
      for (const suffix of ["", "Uncommon", "Rare"]) {
        const book = s.loadout.createItemByName(family + suffix);
        s.inventorySystem.add(book);
        if (!s.mercBookPut(id, book, 0)) throw Error(family);
        rows.push(read());
        if (!s.mercBookTakeOut(id, 0) || read() !== rows[0])
          throw Error("Remove " + family);
        s.inventorySystem.removeOneOf(book);
      }
      return rows;
    }
    const caster = lab.scene.raiders[0].creature;
    const fire = Wy.createActive("FireballProjectile", caster, {});
    const shots = [1, 2].map((speed) => {
      caster.attackSpeed = speed;
      caster.passivesList.push({ name: "InnerCombustion" });
      lab.startCooldown(fire, caster);
      const before = fire.cooldownTimer.getElapsedTime();
      fire.executeOnCrits(caster, caster, null, 0);
      const after = fire.cooldownTimer.getElapsedTime();
      const row = [
        Math.round(-before),
        after - before,
        fire.isFree(),
        fire.getDuration(),
        fire.getSpeed(),
      ];
      fire.setNotFree();
      caster.passivesList.pop();
      fire.executeOnCrits(caster, caster, null, 0);
      return [...row, fire.isFree()];
    });
    const contract = (auto, training, reserve) => {
      let gold = 1000;
      const c = new oYe(
        {
          expertise: () => ({ level: () => 12 }),
          gold: () => gold,
          changeGold: (v) => (gold += v),
          hiredMercs: () => [],
          guildBuilt: () => true,
          mercName: (id) => id,
          flash: () => {},
        },
        () => ({ rehireDiscountPct: 20 }),
      );
      const id = "Bandit";
      c.grant(id);
      c.setReserve(true, reserve);
      c.setRehire(id, auto);
      c.advance(600_000);
      const status = c.onDeath(id, training);
      const kept = c.paidLeft(id);
      const paid = 1000 - gold;
      if (c.waits(id)) c.advance(3_000_001);
      return {
        status,
        kept,
        paid,
        remaining: c.has(id),
        hourly: c.hourly(id),
        fee: c.fee(id),
      };
    };
    return {
      prices: [0, 1, 2, 12].map((rank) => [
        rank,
        lab.scene.craftingSystem.getEquipmentStatImprovementPrice(rank),
      ]),
      mana: costs(
        "ExperiencedBandit",
        25,
        "MercBookQuickShot",
        "ExplosionArrow",
      ),
      focus: costs("Ranger", 1, "MercBookLightDraw", "FocusedShot"),
      barter: [Zie(rarity, 0), Zie(rarity, 6), sale(0), sale(1)],
      shots,
      contracts: [
        contract(false, false, 0),
        contract(true, false, 0),
        contract(true, false, 999),
        contract(false, true, 999),
      ],
    };
  }),
);
assert.deepEqual(result.shots, [
  [30, 30, true, 2, 1, false],
  [15, 30, true, 2, 2, false],
]);
const rates = contractPrice(12, 20);
const waits = {
  ...rates,
  status: "waits",
  kept: 3_000_000,
  paid: 0,
  remaining: false,
};
const auto = { ...waits, status: "rejoined", paid: rates.fee, remaining: true };
assert.deepEqual(result.contracts, [waits, auto, waits, { ...auto, paid: 0 }]);

for (const [rank, price] of result.prices) {
  const c = cost(rank);
  assert.deepEqual(price, {
    gold: c.Gold,
    artifacts: c.Wisdom,
    items: [
      { item: "VariousMetals", count: c["Various Metals"] },
      { item: "Obsidian", count: c.Obsidian },
    ],
  });
}

assert.deepEqual(result.mana, [75, 85, 75, 60]);
assert.deepEqual(result.focus, [100, 80, 65, 50]);

assert.deepEqual(result.barter, [[5000, 7500], [6500, 9750], 5200, 7800]);
