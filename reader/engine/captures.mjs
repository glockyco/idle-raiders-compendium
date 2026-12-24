import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import sharp from "sharp";
import { inspect } from "./runtime.js";
import { party, prepare } from "./staging.js";

// Photographs the game for the guide pages. The parties are made up and the
// game runs off screen, so nobody's save appears in a picture.
//
// A picture of a window shows the whole window with its frame, or only a part
// inside the frame. A frame that is cut off looks like a mistake.
//
// Pass windows, efreet, bosses or quests as the second argument to take only those.
const out = resolve(process.argv[2]);
const only = process.argv[3];
const group = (name, take) =>
  !only || only === name
    ? inspect(take, undefined, null, null, view)
    : undefined;
mkdirSync(out, { recursive: true });
const view = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 };
const part = (name) => '[data-name="' + name + '"]';
const box = async (page, name) => {
  const found = await page
    .locator(part(name))
    .first()
    .boundingBox({ timeout: 5000 });
  if (!found) throw Error(name + " is not on screen");
  return found;
};

async function shoot(page, name, { x, y, width, height }) {
  // The pointer would highlight what is under it.
  await page.mouse.move(2, 890);
  await page.waitForTimeout(900);
  await save(page, name, { x, y, width, height });
}
async function save(page, name, area) {
  // Windows can stand on half pixels.
  const clip = Object.fromEntries(
    Object.entries(area).map(([key, n]) => [key, Math.round(n)]),
  );
  await sharp(await page.screenshot({ clip }))
    .webp({ lossless: true })
    .toFile(join(out, name + ".webp"));
  console.log(name, clip.width, clip.height);
}
const around = ({ x, y, width, height }, side, top = side, bottom = side) => ({
  x: x - side,
  y: y - top,
  width: width + 2 * side,
  height: height + top + bottom,
});

// Only the windows matter, so the map and the rest of the interface go dark.
const windowsOnly = (page, hidden = []) =>
  page.addStyleTag({
    content:
      ["mainHud", "quest-tracker", "hudFx", "toast:layer", "eventNotifications"]
        .concat(hidden)
        .map(part)
        .concat("#game > canvas", '[data-name^="achievementNotice"]')
        .join() +
      "{visibility:hidden!important}body{background:#14121f!important}",
  });

await group("windows", async (page) => {
  await page.evaluate(prepare);

  // The portrait shows the raider on the map, so he stands there alone.
  await page.evaluate(async (party) => {
    recruit(party.slice(0, 1));
    floatingNumbers(false);
    await farm(1);
    const { loadout, raiders } = lab.scene;
    const looks = [
      [0, "Tier4UncommonWarriorHelmet"],
      [1, "GoldenSword"],
      [3, "Tier2RarePriestCloak"],
    ];
    for (const [slot, name] of looks) {
      const item = loadout.createItemByName(name);
      loadout.addItemToInventory(item);
      loadout.onCosmeticSlot(
        raiders[0].creature,
        slot,
        { shift: false, right: false },
        item,
      );
    }
    loadout.toggleEquipment();
  }, party);
  const dark = await windowsOnly(page, ["raiderSkillViewNode"]);
  await shoot(page, "cosmetic-slots", around(await box(page, "Layer"), 26));
  const sheet = await box(page, "stats-sheet");
  await shoot(page, "cosmetic-slots-phone", {
    x: sheet.x - 6,
    y: sheet.y - 88,
    width: 356,
    height: 86,
  });
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await dark.evaluate((style) => style.remove());

  await page.evaluate(async (party) => {
    recruit(party);
    floatingNumbers(true);
    lab.scene.gameSystem.setGold(48250);
    await farm(9);
    run(240);
  }, party);
  await windowsOnly(page);

  await page.keyboard.press("c");
  await page.waitForTimeout(300);
  const tabs = await box(page, "dragbar-tabs"),
    meter = await box(page, "damageMeter");
  // The close button sticks out of the window's corner.
  const meters = around(
    {
      x: meter.x,
      y: tabs.y,
      width: meter.width,
      height: meter.y + meter.height - tabs.y,
    },
    16,
    8,
  );
  await shoot(page, "combat-meter", meters);
  await page.locator(part("meter-tab-income")).click();
  await shoot(page, "income-meter", meters);
  await page.keyboard.press("Shift+KeyC");

  // The first book of every raider has an enchantment from before WAIR.
  await page.evaluate(() => {
    const { loadout, raiders, craftingSystem, raiderSkillSystem } = lab.scene;
    for (const { creature } of raiders) {
      const book = raiderSkillSystem.getLearned(creature)[0].item;
      for (const kind of ["Impact", "Grace", "Quckness"]) {
        const enchantment = loadout.createItemByName("Enchantment" + kind);
        if (!craftingSystem.isEnchantmentCompatible(enchantment, book))
          continue;
        const item = loadout.enchantedCopy(enchantment, book);
        loadout.addItemToInventory(item);
        loadout.learnSkillToSlot(creature, book.name, 0, item);
        break;
      }
    }
    for (const kind of ["Impact", "Grace", "Quckness"])
      craftingSystem.learnRecipe("Enchantment" + kind);
    loadout.runWairRescale(0, 3);
    for (let i = 0; i < 3; i++) craftingSystem.unlockEquipmentStatImprovement();
    for (const name of ["VariousMetals", "MagicDust", "MysteryStone"])
      for (let i = 0; i < 90; i++)
        loadout.addItemToInventory(loadout.createItemByName(name));
    loadout.toggleCrafting();
  });
  await page.waitForTimeout(800);
  await page.getByText("Renew", { exact: true }).first().click();
  const craft = await box(page, "craftingBackground"),
    raiders = await box(page, "raiderSkillViewNode");
  await shoot(page, "renew", {
    x: raiders.x - 26,
    y: raiders.y - 26,
    width: craft.x + craft.width - raiders.x + 52,
    height: raiders.height + 40,
  });
  await shoot(page, "renew-phone", {
    x: craft.x + 14,
    y: craft.y + 14,
    width: 275,
    height: 334,
  });
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");

  await windowsOnly(page, ["raiderSkillViewNode"]);
  await page.evaluate(() => {
    const { loadout } = lab.scene;
    const spare = [
      "LeatherArmor",
      "AncientSword",
      "Tier3RareMageTorso",
      "Tier2ArtifactArcherBow",
    ];
    for (const name of spare)
      for (let i = 0; i < 3; i++)
        loadout.addItemToInventory(loadout.createItemByName(name));
    loadout.toggleCrafting();
  });
  await page.waitForTimeout(800);
  for (const item of ["LeatherArmor", "AncientSword", "Tier3RareMageTorso"])
    await page
      .locator('[data-name^="slot-inv-"][data-item="' + item + '"]')
      .first()
      .click({ modifiers: ["Control"] });
  await shoot(page, "runesmith", {
    ...around(await box(page, "craftingBackground"), 26),
    height: 450,
  });
  await shoot(page, "runesmith-phone", {
    ...around(await box(page, "extract-scroll"), 65, 36),
    height: 356,
  });
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");

  await page.keyboard.press("o");
  await page.waitForTimeout(700);
  await page.getByText("Savegame", { exact: true }).first().click();
  await page.waitForTimeout(300);
  const saves = await box(page, "loginNode");
  await shoot(page, "save-export", { ...around(saves, 10), height: 290 });
  await shoot(page, "save-export-phone", {
    ...around(saves, 10),
    width: 322,
    height: 214,
  });

  // The title screen offers the import and the choice of mode.
  await page.reload();
  await page.getByText("Keep muted").click();
  await page.waitForTimeout(800);
  await shoot(page, "save-import", {
    ...around(await box(page, "boot-panel"), 43, 8),
    height: 290,
  });
  await page.locator(part("boot-new-game")).click();
  await page.waitForTimeout(300);
  const legacy = await box(page, "boot-pick-legacy"),
    adventures = await box(page, "boot-pick-adventures");
  await shoot(page, "game-modes", {
    ...legacy,
    width: adventures.x + adventures.width - legacy.x,
  });
});

// Trick an Efreet, with a small party so that the map stays readable.
const charm = "SkillbookCharmingShot";
const tricksters = [
  party[0],
  ["Priest", party[3][1], ["SkillbookBasicHeal", "SkillbookFlashHealLevel2"]],
  ["Archer", party[6][1], [charm, charm, charm]],
  ["Archer", party[7][1], [charm, charm, charm]],
  ["Mage", party[8][1], ["SkillbookFireballActiveLevel1"]],
];
await group("efreet", async (page) => {
  await page.evaluate(prepare);
  await page.evaluate(async (party) => {
    recruit(party);
    lab.scene.prophecySystem.unlockProphecy("TrickAnEfreet");
    floatingNumbers(false);
    await farm(9);
    lab.scene.camera.setMapZoom(150);
  }, tricksters);
  const map = { x: 420, y: 294, width: 600, height: 312 };
  await page.addStyleTag({
    content: part("hudFx") + "," + part("toast:layer") + "{visibility:hidden}",
  });

  await page.keyboard.press("j");
  await page.waitForTimeout(700);
  await page.getByText("Trick an Efreet").first().click();
  const dark = await windowsOnly(page);
  await page.waitForTimeout(400);
  await shoot(page, "efreet-quest", {
    x: 642,
    y: 249,
    width: 508,
    height: 264,
  });
  await page.keyboard.press("Escape");

  await page.evaluate(() => lab.scene.loadout.toggleEquipment());
  await page.waitForTimeout(600);
  const books = await box(page, "raiderSkillViewNode");
  await shoot(page, "efreet-books", {
    x: books.x + 8,
    y: books.y + 26,
    width: 436,
    height: 227,
  });
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await dark.evaluate((style) => style.remove());

  // Archers without the charm for the first picture.
  const equip = (book) =>
    page.evaluate((book) => {
      const { loadout, raiders } = lab.scene;
      for (const { creature } of raiders.slice(2, 4))
        for (let slot = 0; slot < 3; slot++) {
          loadout.addItemToInventory(loadout.createItemByName(book));
          loadout.learnSkillToSlot(creature, book, slot);
        }
    }, book);
  await equip("SkillbookQuickShot");

  // Call Efreet until one stands beside the raiders in every picture.
  await page.evaluate(() => {
    const { gameEvents, raiders } = lab.scene;
    const event = gameEvents.system.events.find(
      (e) => e.name === "SpawnEfreetBuffEvent",
    );
    globalThis.near = () => {
      const { x, y } = efreet.getPosition();
      return raiders
        .map((r) => r.creature.getPosition())
        .filter((p) => Math.abs(p.x - x) < 55 && Math.abs(p.y - y) < 26);
    };
    const frame = () => new Promise(requestAnimationFrame);
    // Enough raiders stand near the Efreet and none covers it.
    globalThis.clear = (raiders = 2) => {
      const { x, y } = efreet.getPosition();
      return (
        near().length >= raiders && near().every((p) => Math.abs(p.x - x) > 24)
      );
    };
    // Waits at normal speed until the condition holds.
    globalThis.until = async (condition, seconds) => {
      const end = performance.now() + 1000 * seconds;
      while (performance.now() < end) {
        if (condition()) return true;
        // Other monsters would cover the raiders.
        for (const m of [...lab.scene.activeInstance.monsters])
          if (m.creature !== globalThis.efreet)
            lab.scene.removeMonsterSprite(m);
        await frame();
      }
      return false;
    };
    globalThis.call = async () => {
      if (globalThis.efreet) event.onEnd();
      run(30);
      await until(() => false, 3);
      event.onBegin();
      globalThis.efreet = event.efreet.creature();
      efreet.maxHp = efreet.hp = 50000;
    };
  });
  const picture = async (name, moment) => {
    const found = await page.evaluate(moment);
    if (!found) throw Error("No good moment for " + name);
    await page.evaluate(() => {
      const all = [efreet.getPosition(), ...near()];
      centre(all, 9);
    });
    await page.waitForTimeout(60);
    await save(page, name, map);
  };
  await picture("efreet-appears", async () => {
    for (let tries = 0; tries < 60; tries++) {
      await call();
      if (await until(clear, 25)) return true;
    }
  });
  await equip(charm);
  await picture("efreet-charmed", async () => {
    for (let tries = 0; tries < 60; tries++) {
      await call();
      await until(() => efreet.family !== "monsters", 40);
      await until(() => false, 0.2);
      if (await until(clear, 0.6)) return true;
    }
  });
  await picture("efreet-strengthens", async () => {
    for (let tries = 0; tries < 60; tries++) {
      await call();
      for (const { creature } of lab.scene.raiders)
        for (const buff of [...creature.activeBuffs])
          if (buff.name === "EfreetBuff") lab.scene.buffSystem.endBuff(buff);
      await until(() => efreet.family !== "monsters", 40);
      // The hearts fade first, then the next raider gets the bonus.
      await until(() => false, 1.4);
      const strengthened = () =>
        lab.scene.raiders.filter(({ creature }) =>
          creature.activeBuffs.some((buff) => buff.name === "EfreetBuff"),
        ).length;
      const before = strengthened();
      await until(() => strengthened() > before, 8);
      await until(() => false, 0.25);
      if (strengthened() > before && clear(1)) return true;
    }
  });
});

// Sets up raids and farms for pictures of fights and returns a function that
// takes one picture.
async function fights(page) {
  await page.evaluate(prepare);
  await page.evaluate((party) => {
    recruit(party);
    floatingNumbers(false);
    const s = lab.scene;
    // Nobody in the party gets hurt, or they would run back from town.
    const { combatSystem } = s;
    const hit = combatSystem.applyDamage.bind(combatSystem);
    combatSystem.applyDamage = (from, to, amount, ...rest) =>
      hit(
        from,
        to,
        amount > 0 && s.raiders.some((r) => r.creature === to) ? 0 : amount,
        ...rest,
      );
    globalThis.enter = async (raid) => {
      if (!s.deployRaidFromActivity(lab.raidIndex(raid))) throw Error(raid);
      for (let n = 0; n < 360 && !s.activeInstance.raidPopulated; n++)
        await new Promise(requestAnimationFrame);
      s.viewPick(s.activeMapKey);
    };
    // Plays until raiders fight one of these, then centres on the fight.
    // Helpers are monsters that stay alive too, and the picture waits for a
    // crowd of them.
    globalThis.fight = async (
      types,
      { tiles = 16, all = false, helpers = [], crowd = 0 } = {},
    ) => {
      // New monsters appear on farms, so look again every time.
      const targets = () =>
        s.activeInstance.monsters
          .map((m) => m.creature)
          .filter((c) => types.includes(c.type));
      // The target survives and everything else dies quickly. Otherwise a boss
      // would summon dozens of helpers on the way to the picture.
      const spare = () => {
        for (const { creature } of s.activeInstance.monsters)
          if (types.includes(creature.type)) {
            creature.maxHp = 1e9;
            creature.hp = 5e8;
          } else if (!helpers.includes(creature.type))
            creature.hp = Math.min(creature.hp, 1);
      };
      const near = (target) => {
        const { x, y } = target.getPosition();
        return s.raiders
          .map((r) => r.creature.getPosition())
          .filter((p) => Math.abs(p.x - x) < 60 && Math.abs(p.y - y) < 30);
      };
      const reached = () =>
        targets().find((t) => near(t).length > (all ? 0 : 1));
      for (let i = 0; i < 4 * 600 && !reached(); i++) {
        spare();
        run(1 / 4);
        if (i % 8 === 0) await new Promise(requestAnimationFrame);
      }
      const target = reached();
      if (!target) throw Error("Nobody reached " + types);
      const sparing = setInterval(spare, 50);
      await settle();
      const crowded = () =>
        s.activeInstance.monsters.filter((m) =>
          helpers.includes(m.creature.type),
        ).length >= crowd;
      for (let i = 0; i < 60 && !crowded(); i++) await settle(1);
      if (crowd) await settle(4);
      clearInterval(sparing);
      const seen = all ? targets() : [target];
      centre([...seen.map((c) => c.getPosition()), ...near(target)], tiles);
    };
  }, party);
  await page.addStyleTag({
    content: part("hudFx") + "," + part("toast:layer") + "{visibility:hidden}",
  });
  const map = { x: 420, y: 294, width: 600, height: 312 };
  return async (name, action, ...args) => {
    // One failed scene shouldn't hide what the others look like.
    try {
      await page.evaluate(action, ...args);
      await page.waitForTimeout(80);
      await save(page, name, map);
    } catch (error) {
      console.error(name, error.message.split("\n")[0]);
      process.exitCode = 1;
    }
  };
}

// The bosses whose pages explain the fight.
await group("bosses", async (page) => {
  const scene = await fights(page);
  const trio = (kind) => [1, 2, 3].map((n) => kind + n);
  for (const [name, raid, types, options] of [
    ["boss-lizards", "winterRaid", trio("lizard"), { all: true }],
    ["boss-wolfmen", "winterRaid", trio("wolfman"), { all: true }],
    ["boss-oxen", "winterRaid", trio("ox"), { all: true }],
    [
      "boss-zombie",
      "castleOfTheUndying",
      ["zombieboss"],
      { helpers: ["zombieboss_add"], crowd: 4 },
    ],
    ["boss-bat", "castleOfTheUndying", ["vampireboss"], {}],
    ["boss-werewolf", "castleOfTheUndying", ["werewolfboss"], {}],
    ["boss-anubis", "tombofthepharao", ["anubis"], {}],
  ])
    await scene(
      name,
      async ([raid, types, options]) => {
        await enter(raid);
        await fight(types, options);
      },
      [raid, types, options],
    );
});

// The places and fights of the other quests that take several steps.
await group("quests", async (page) => {
  const scene = await fights(page);

  await scene("quest-key", async () => {
    await farm(3);
    const living = () => lab.scene.activeInstance.monsters;
    for (let i = 0; i < 600 && living().length < 3; i++) {
      run(1 / 10);
      await new Promise(requestAnimationFrame);
    }

    await fight([...new Set(living().map((m) => m.creature.type))]);
  });
  await scene("quest-runesmith", async () => {
    await farm(23);
    const { townNpcs, npcSystem } = lab.scene;
    if (!townNpcs.blacksmithCount()) townNpcs.spawnBlacksmith();
    const smith = npcSystem.getNPCs("Blacksmith")[0];
    const { x, y } = smith.getEntity().getPosition();
    // Play until some of the raiders are close to him.
    const close = () =>
      lab.scene.raiders
        .map((r) => r.creature.getPosition())
        .filter((p) => Math.abs(p.x - x) < 260 && p.y < 300).length;
    // Raiders walk to monsters, so only those near him stay.
    const tidy = () => {
      for (const m of [...lab.scene.activeInstance.monsters]) {
        const at = m.creature.getPosition();
        if (Math.abs(at.x - x) < 170 && at.y > y + 40 && at.y < y + 150)
          m.creature.maxHp = m.creature.hp = 1e9;
        else lab.scene.removeMonsterSprite(m);
      }
    };
    for (let i = 0; i < 4 * 900 && close() < 7; i++) {
      tidy();
      run(1 / 4);
      if (i % 8 === 0) await new Promise(requestAnimationFrame);
    }
    if (close() < 7) throw Error("The raiders never reached the Runesmith");
    const tidying = setInterval(tidy, 50);
    await settle();
    clearInterval(tidying);
    centre([{ x, y: y + 75 }], 26);
  });
  for (const [name, raid, boss] of [
    ["quest-skeletor", "crypt", ["skeletor"]],
    ["quest-magadom", "core2", ["magadom"]],
    ["quest-essence", "core", ["raidmob_ele"]],
    ["quest-ox", "winterRaid", ["ox1", "ox2", "wolfman3", "lizard1"]],
    ["quest-undying", "castleOfTheUndying", ["zombieboss"]],
  ])
    await scene(
      name,
      async ([raid, boss]) => {
        await enter(raid);
        await fight(boss);
      },
      [raid, boss],
    );

  // The seal and the essences in the bag, and the recipe at the Runesmith.
  await page.evaluate(() => {
    const { loadout, craftingSystem, gameSystem, inventorySystem } = lab.scene;
    gameSystem.setGold(48250);
    inventorySystem.clear();
    globalThis.give = (name, count) => {
      for (let i = 0; i < count; i++)
        loadout.addItemToInventory(loadout.createItemByName(name));
    };
    give("BurnedOutSeal", 1);
    give("EssenceOfRage", 3);
    craftingSystem.learnRecipe("Beastslayer");
  });
  await windowsOnly(page);
  await page.keyboard.press("i");
  await page.waitForTimeout(600);
  const bag = await box(page, "inventoryNode");
  await page.mouse.move(2, 890);
  await page.waitForTimeout(600);
  // Three times as large, so it's as sharp as the other pictures.
  const slots = await page.screenshot({
    clip: {
      x: Math.round(bag.x) + 60,
      y: Math.round(bag.y) + 4,
      width: 200,
      height: 104,
    },
  });
  await sharp(slots)
    .resize({ width: 1200, kernel: "nearest" })
    .webp({ lossless: true })
    .toFile(join(out, "quest-seal.webp"));
  await page.keyboard.press("Escape");
  await page.evaluate(() => {
    for (const name of ["WolfBones", "OxHide", "LizardSinew"]) give(name, 1);
    give("VariousMetals", 100);
    give("Obsidian", 10);
    lab.scene.loadout.toggleCrafting();
  });
  await page.waitForTimeout(800);
  const recipe = page.locator('[data-item="Beastslayer"]').first();
  await recipe.click();
  await recipe.hover();
  await page.waitForTimeout(900);
  // Only the recipe's card. It covers half of the window behind it, so it
  // stands on a plain background.
  const card = await page.screenshot({
    clip: { x: 814, y: 228, width: 331, height: 346 },
  });
  // The window also shows above the card, to both sides of its title.
  const background = "#14121f";
  const beside = (left, width) => ({
    input: { create: { width, height: 34, channels: 3, background } },
    left,
    top: 0,
  });
  const trimmed = await sharp(card)
    .composite([beside(0, 194), beside(468, 194)])
    .toBuffer();
  await sharp(trimmed)
    .extend({ left: 335, right: 335, background })
    .webp({ lossless: true })
    .toFile(join(out, "quest-craft.webp"));
});
