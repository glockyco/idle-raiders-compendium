// Limit each claim to the enemy and ability replayed in the game.
export const counters = {
  SkillbookCleanse: {
    listTitle: "What Cleanse can and can't remove",
    upgrade: "SmartCleanseUpgrade",
    terms: "dispel debuff remove stun decreased healing infected wound",
    text: "Smart Cleanse saves Mana by skipping allies whose debuffs cannot be removed. When the Priest needs a new target, they choose the nearest eligible ally.",
  },
  SkillbookCalmingShot: {
    listTitle: "Effects Calming Shot removes",
    upgrade: "RemoveBuffsActive",
    terms: "dispel remove enemy buffs purge enrage",
    text: "With Remove Buffs active, the Archer waits until the target has a buff. The Archer can also remove buffs that make an enemy take more damage.",
  },
};
export type Book = keyof typeof counters;
type Response = {
  type: string;
  ability: string;
  book: Book;
  effect?: string;
  showNote?: boolean;
  note: string;
  result: "removed" | "partial" | "remains";
};
export const phaseResponses: (Response & { effect: string })[] = [
  {
    type: "druid",
    ability: "Transformation",
    book: "SkillbookCalmingShot",
    result: "removed",
    showNote: true,
    effect: "Bear damage buff",
    note: "Removes the damage bonus without ending bear form.",
  },
  {
    type: "vampireboss",
    ability: "Bat Transformation",
    book: "SkillbookCalmingShot",
    result: "removed",
    showNote: true,
    effect: "Suck Blood healing",
    note: "Stops the healing. Your party still takes damage. Remove Buffs helps save the shot for Suck Blood. If two Archers stop the first two heals, the bat can cast again before either shot is ready (30-second base cooldown).",
  },
  {
    type: "vampireboss",
    ability: "Bat Transformation",
    book: "SkillbookCleanse",
    result: "removed",
    showNote: true,
    effect: "Suck Blood damage",
    note: "Stops the drain on one ally per cast. The bat keeps healing.",
  },
];
export const responses: Response[] = [...phaseResponses];
function record(
  types: string,
  ability: string,
  book: Book,
  note: string,
  options: Pick<Response, "showNote" | "effect"> & {
    result?: Response["result"];
  } = {},
) {
  for (const type of types.split(" "))
    responses.push({
      type,
      ability,
      book,
      note,
      result: "removed",
      ...options,
    });
}
const cleanse = "SkillbookCleanse",
  shot = "SkillbookCalmingShot";
record(
  "witch",
  "Dwarfcast",
  cleanse,
  "Removes both the damage penalty and the speed bonus from one ally.",
);
record("oneMouth", "Bite", cleanse, "Removes the stun if Bite triggers it.");
record(
  "pharao",
  "Crowd Stun",
  cleanse,
  "A Priest outside the stun can free one stunned ally per cast.",
  { showNote: true },
);
record("machineDemon", "Weakened", cleanse, "Restores the ally's damage.");
record(
  "puppy",
  "Corrode Armor",
  cleanse,
  "One cast clears every stack from one ally.",
  { showNote: true },
);
record(
  "oldBerserker",
  "Disarm",
  cleanse,
  "Restores the ally's damage and clears Mark Enemy from that same ally.",
);
record(
  "oldArcher",
  "Mark Enemy",
  cleanse,
  "One cast clears both the mark and Disarm if the same raider has both.",
);
record(
  "blue_witch_copy1",
  "Chill",
  cleanse,
  "Restores attack speed. The extra damage has already landed.",
);
record(
  "little_white_wolf_copy1",
  "Infected Bite",
  cleanse,
  "Removes Decreased Healing. Infected Wound keeps dealing damage.",
  { result: "partial", showNote: true },
);
record(
  "raid_Izerous",
  "Blue Acid Cloak",
  cleanse,
  "The attack speed penalty lasts the full 10 seconds.",
  { result: "remains", showNote: true },
);
record(
  "shroom1Raid shroom2Raid",
  "Poison",
  cleanse,
  "The poison keeps dealing damage.",
  { result: "remains", showNote: true },
);
const calmRage =
  "Ends the attack speed bonus, but your party also loses the extra damage against this enemy.";
record("oneMouth", "EnrageBuff", shot, calmRage, {
  showNote: true,
  effect: "Enrage",
});
record("sarkophagus", "Enrage", shot, calmRage, { showNote: true });
record("oldBerserker", "Primal Rage", shot, calmRage, { showNote: true });
record("lavrador", "Enrage", shot, "Ends the attack speed bonus.");
record(
  "banishedCow banishedOrc1",
  "Primal Rage",
  shot,
  "Ends the attack speed bonus.",
);
record(
  "oldWarrior oldBerserker",
  "War Cry",
  shot,
  "Only the enemy hit loses the bonus. Its allies keep theirs.",
);
record("oldWarrior", "Bulwark", shot, "Removes Bulwark from the Warrior.");
record("oldWarrior", "Shield Block", shot, "Ends the Warrior’s block.");
record(
  "oldPriest",
  "Protective Shield",
  shot,
  "Removing this shield helps the enemy by ending the extra damage.",
  { showNote: true },
);
record(
  "oldPriest",
  "Rejuvenation",
  shot,
  "Stops the remaining healing if the shot hits the ally receiving it.",
  { showNote: true },
);
record(
  "blue_witch_copy1",
  "Cold Focus",
  shot,
  "Removes all stacks of Cold Focus with one shot.",
  { showNote: true },
);
record(
  "sawMonster",
  "Recharge",
  shot,
  "A shot during Recharge ends the vulnerability early. Saw Monster still gains Charged. A shot after Recharge removes the damage bonus instead.",
  { showNote: true },
);
export const conditions = [
  {
    gear: "AntiSporeCollar",
    requiresGear: true,
    raids: ["LastBotanicum", "GreenHouseOfTheBotanist"],
    name: "Spore Poisoning",
    text: "Equip the collar on one Priest to protect the whole party. Without it, spores hit everyone each second for 1% of the highest max HP among your raiders or 20,000 damage, whichever is higher. Cleanse cannot remove spores.",
  },
  {
    gear: "Tier14RareNidhoggItem",
    requiresGear: false,
    raids: ["TheManlyRaid", "TheManlyRaid2"],
    name: "Nidhogg's Blessing",
    text: "In Steam 2.1.2, your party gets +15% max HP and +15% damage even without the tooth. Flat bonuses such as the Warrior Tent's +50 HP are added afterward. Equipping the tooth only lights up the blessing icons.",
  },
];
