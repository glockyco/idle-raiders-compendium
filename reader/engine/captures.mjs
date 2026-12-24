import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import sharp from "sharp";
import { inspect } from "./runtime.js";

// Photographs the game's own windows for the guide pages. The party is made up
// and the game runs off screen, so nobody's save appears in a picture.
const out = resolve(process.argv[2]);
mkdirSync(out, { recursive: true });

const party = [
  [
    "Warrior",
    [
      "Tier4UncommonWarriorHelmet",
      "Tier2RareWarriorAxe",
      "Tier3ArtifactWarriorShield",
      "Tier2WarriorCloak",
    ],
    ["SkillbookTauntActive", "SkillbookBulwark", "SkillbookShieldBlockLevel2"],
  ],
  [
    "Warrior",
    ["Tier3RareWarriorHelmet", "AncientSword"],
    ["SkillbookMightyBlowLevel2", "SkillbookPrimalRage"],
  ],
  [
    "Warrior",
    ["Tier3UncommonWarriorHelmet", "Tier2WarriorCloak"],
    ["SkillbookMightyBlowLevel1", "SkillbookAttackAOEPassive"],
  ],
  [
    "Priest",
    ["Tier4RarePriestStaff", "Tier4RarePriestTorso"],
    [
      "SkillbookBasicHeal",
      "SkillbookFlashHealLevel2",
      "SkillbookProtectiveShield",
    ],
  ],
  [
    "Priest",
    ["Tier3RarePriestTorso", "Tier3RarePriestArmlet"],
    ["SkillbookBasicHeal", "SkillbookHealAOEActiveLevel1"],
  ],
  [
    "Priest",
    ["Tier2PriestHelmet", "Tier3UncommonPriestCloak"],
    ["SkillbookBasicHeal", "SkillbookRejuvenationLevel1"],
  ],
  [
    "Archer",
    ["Tier4RareArcherCrossbow", "Tier4UncommonArcherTorso"],
    ["SkillbookQuickShot", "SkillbookFocusedShotLevel2"],
  ],
  [
    "Archer",
    ["Tier2ArtifactArcherBow", "Tier3RareArcherHelmet"],
    ["SkillbookQuickShot", "SkillbookMarkEnemyLevel1"],
  ],
  [
    "Mage",
    ["Tier4RareMageBook", "Tier3RareMageTorso"],
    ["SkillbookFireballActiveLevel2", "SkillbookIgnite"],
  ],
  [
    "Mage",
    ["Tier2RareMageStaff", "Tier3UncommonMageCloak"],
    ["SkillbookFireballActiveLevel1", "SkillbookFrostShardActiveLevel1"],
  ],
];

await inspect(
  async (page) => {
    const problems = await page.evaluate(async (party) => {
      const s = lab.scene,
        g = s.gameSystem,
        l = s.loadout,
        problems = [];
      s.optionsUI.setShowTips(false);
      s.tips.system.setEnabled(false);
      // The welcome tour is already on screen.
      for (const tip of document.querySelectorAll('[data-name="tip-layer"]'))
        tip.style.display = "none";
      const at = s.raiders[0].creature.getPosition();
      for (const [type] of party.slice(1)) {
        s.raiders.push(
          s.spawnRaider(Math.floor(at.x / 24), Math.floor(at.y / 24), type),
        );
        s.partyClasses.push(type);
      }
      s.rebuildHudRoster();
      for (let i = 1; i < 60; i++) g.doLevelUp(true);
      g.setNumberOfUnlockedEquipmentSlots(4);
      party.forEach(([, gear, books], i) => {
        const { creature } = s.raiders[i];
        gear.forEach((name, slot) => {
          if (!g.equipItem(creature, l.createItemByName(name), slot, true))
            problems.push(name);
        });
        books.forEach((name, slot) => {
          l.addItemToInventory(l.createItemByName(name));
          l.learnSkillToSlot(creature, name, slot);
        });
      });
      g.setGold(48250);
      await new Promise((done) => setTimeout(done, 500));
      s.progressionSystem._maxFarmUnlocked = 9;
      s.farm.deployToFarmLevel(9);
      await new Promise((done) => setTimeout(done, 1500));
      for (let i = 0; i < 60 * 240; i++) s.sim.advance(1000 / 60);
      return problems;
    }, party);
    if (problems.length) throw Error("Could not equip " + problems.join(", "));
    await page.evaluate(() => lab.scene.viewPick(lab.scene.activeMapKey));

    // Only the windows matter, so the map and the rest of the interface go dark.
    await page.addStyleTag({
      content: `
      #game > canvas, [data-name="mainHud"], [data-name="quest-tracker"],
      [data-name="raiderSkillViewNode"], [data-name="hudFx"], [data-name="toast:layer"],
      [data-name="eventNotifications"], [data-name^="achievementNotice"] {
        visibility: hidden !important;
      }
      body { background: #14121f !important; }`,
    });

    // Crops to the named parts of a window, so a changed layout moves the crop.
    async function shoot(
      name,
      parts,
      { pad = 8, padTop = pad, width, height, same } = {},
    ) {
      await page.mouse.move(2, 890);
      await page.waitForTimeout(900);
      const boxes = [];
      for (const part of parts) {
        const box = await page.locator(part).first().boundingBox();
        if (!box) throw Error(name + ": " + part + " is not on screen");
        boxes.push(box);
      }
      const x = Math.min(...boxes.map((b) => b.x)) - pad,
        y = Math.min(...boxes.map((b) => b.y)) - padTop;
      const right = Math.max(...boxes.map((b) => b.x + b.width)) + pad,
        bottom = Math.max(...boxes.map((b) => b.y + b.height)) + pad;
      // Windows can stand on half pixels.
      const clip = same ?? {
        x: Math.max(0, Math.round(x)),
        y: Math.max(0, Math.round(y)),
        width: Math.round(width ?? right - x),
        height: Math.round(height ?? bottom - y),
      };
      await sharp(await page.screenshot({ clip }))
        .webp({ lossless: true })
        .toFile(join(out, name + ".webp"));
      console.log(name, clip.width, clip.height);
      return clip;
    }
    const part = (name) => '[data-name="' + name + '"]';

    await page.keyboard.press("c");
    const same = await shoot("combat-meter", [
      part("dragbar-tabs"),
      part("damageMeter"),
    ]);
    await page.locator(part("meter-tab-income")).click();
    await shoot("income-meter", [], { same });
    await page.keyboard.press("Shift+KeyC");

    await page.evaluate(() => {
      const { loadout, raiders } = lab.scene;
      const looks = [
        "Tier4UncommonWarriorHelmet",
        "GoldenSword",
        "Tier2RarePriestCloak",
      ];
      for (const [k, slot] of [
        [0, 0],
        [1, 1],
        [2, 3],
      ]) {
        const item = loadout.createItemByName(looks[k]);
        loadout.addItemToInventory(item);
        loadout.onCosmeticSlot(
          raiders[1].creature,
          slot,
          { shift: false, right: false },
          item,
        );
      }
      lab.scene.openRaiderStatsAt(1);
    });
    await page.waitForTimeout(600);
    const stats = part("Layer");
    await shoot("cosmetic-slots", [stats], { pad: 26 });
    await shoot("cosmetic-slots-phone", [part("stats-sheet")], {
      pad: 12,
      padTop: 82,
      width: 358,
      height: 82,
    });
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");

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
    await shoot("runesmith", [part("craftingBackground")], { pad: 26 });
    await shoot("renew", [part("craftingBackground")], {
      pad: 0,
      width: 300,
      height: 250,
    });
    await shoot("runesmith-phone", [part("extract-scroll")], {
      pad: 60,
      padTop: 40,
      width: 330,
      height: 360,
    });
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");

    await page.keyboard.press("o");
    await page.waitForTimeout(700);
    await page.getByText("Savegame", { exact: true }).first().click();
    await shoot("save-export", [part("loginNode")], { pad: 10, height: 290 });
    await shoot("save-export-phone", [part("loginNode")], {
      pad: 10,
      width: 322,
      height: 214,
    });

    // The title screen offers the import and the choice of mode.
    await page.reload();
    await page.getByText("Keep muted").click();
    await page.waitForTimeout(800);
    await shoot("save-import", [part("boot-panel")], {
      pad: 43,
      padTop: 8,
      height: 290,
    });
    await page.locator(part("boot-new-game")).click();
    await shoot(
      "game-modes",
      [part("boot-pick-legacy"), part("boot-pick-adventures")],
      { pad: 0 },
    );
  },
  undefined,
  null,
  null,
  { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 },
);
