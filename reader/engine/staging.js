// A made-up party and the helpers that stage raids and farms with it. Used for
// the pictures and for recording boss fights.

// Runs in the page. The first raider exists already.
export function prepare() {
  const s = lab.scene,
    g = s.gameSystem,
    l = s.loadout;
  s.optionsUI.setShowTips(false);
  s.tips.system.setEnabled(false);
  // The welcome tour is already on screen.
  for (const tip of document.querySelectorAll('[data-name="tip-layer"]'))
    tip.style.display = "none";
  for (let i = 1; i < 60; i++) g.doLevelUp(true);
  g.setNumberOfUnlockedEquipmentSlots(4);
  globalThis.run = (seconds) => {
    for (let i = 0; i < 60 * seconds; i++) s.sim.advance(1000 / 60);
  };
  globalThis.recruit = (party) => {
    const at = s.raiders[0].creature.getPosition();
    for (const [type] of party.slice(s.raiders.length)) {
      s.raiders.push(
        s.spawnRaider(Math.floor(at.x / 24), Math.floor(at.y / 24), type),
      );
      s.partyClasses.push(type);
    }
    s.rebuildHudRoster();
    party.forEach(([, gear, books], i) => {
      const { creature } = s.raiders[i];
      gear.forEach((name, slot) => {
        if (!g.equipItem(creature, l.createItemByName(name), slot, true))
          throw Error("Could not equip " + name);
      });
      books.forEach((name, slot) => {
        l.addItemToInventory(l.createItemByName(name));
        l.learnSkillToSlot(creature, name, slot);
      });
    });
  };
  // The game's own option for the numbers that rise from a fight.
  globalThis.floatingNumbers = (enabled) => {
    for (const kind of Object.values(s.combat.combatTexts.kinds))
      kind.enabled = enabled;
  };
  // The game's own clock keeps running at normal speed. Effects fade by that
  // clock, so marks and hearts pile up while run() pushes the game ahead. Let
  // it settle before a picture, until every effect is from the last moments.
  globalThis.settle = (seconds = 3) =>
    new Promise((done) => setTimeout(done, seconds * 1000));
  // Shows the middle of these points and this many tiles from side to side,
  // in a picture of 600 by 312 pixels from the middle of the screen.
  globalThis.centre = (points, tiles) => {
    const camera = s.cameras.main,
      size = s.activeInstance.built().tilemap.totalPixelSize;
    camera.stopFollow();
    s.camera.cameraFollow = false;
    camera.setZoom((camera.width * 600) / 1440 / (tiles * 24));
    // Stay inside the map, because everything around it is black.
    const middle = (key, size, seen) => {
      const values = points.map((p) => p[key]);
      const at = (Math.min(...values) + Math.max(...values)) / 2;
      return Math.max(seen / 2, Math.min(size - seen / 2, at));
    };
    const seen = tiles * 24;
    camera.centerOn(
      middle("x", size.x, seen),
      middle("y", size.y, (seen * 312) / 600),
    );
  };
  globalThis.farm = async (level) => {
    s.progressionSystem._maxFarmUnlocked = level;
    s.farm.deployToFarmLevel(level);
    await new Promise((done) => setTimeout(done, 1500));
    s.viewPick(s.activeMapKey);
  };
}

export const party = [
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
