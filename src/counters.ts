// Limit each claim to the enemy and ability replayed in the game.
export const counters = {
  SkillbookCleanse: {
    listTitle: "What Cleanse can and can't remove",
    upgrade: "SmartCleanseUpgrade",
    terms: "dispel debuff remove stun decreased healing infected wound",
    text: "With Smart Cleanse, Priests don't waste Mana on debuffs that Cleanse can't remove.",
  },
  SkillbookCalmingShot: {
    listTitle: "Effects Calming Shot removes",
    upgrade: "RemoveBuffsActive",
    terms: "dispel remove enemy buffs purge enrage",
    text: "With Remove Buffs, Archers save the shot until an enemy has a buff. They also remove buffs that make the enemy take more damage.",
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
    note: "Removes the damage buff. The Druid stays a bear.",
  },
  {
    type: "vampireboss",
    ability: "Bat Transformation",
    book: "SkillbookCalmingShot",
    result: "removed",
    showNote: true,
    effect: "Suck Blood healing",
    note: "Stops the healing, but your party still takes damage. Activate Remove Buffs so that Archers save the shot for Suck Blood. With one shot each, two Archers can't stop every heal. Give each of them two.",
  },
  {
    type: "vampireboss",
    ability: "Bat Transformation",
    book: "SkillbookCleanse",
    result: "removed",
    showNote: true,
    effect: "Suck Blood damage",
    note: "Each cast protects one ally from the damage. The bat still heals.",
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
  "Makes one ally big again. They lose the speed bonus too.",
);
record("oneMouth", "Bite", cleanse, "Removes the stun.");
record(
  "pharao",
  "Crowd Stun",
  cleanse,
  "A Priest who isn't stunned can free one ally with each cast.",
  { showNote: true },
);
record(
  "machineDemon",
  "Weakened",
  cleanse,
  "The ally deals full damage again.",
);
record(
  "puppy",
  "Corrode Armor",
  cleanse,
  "One cast removes all stacks from one ally.",
  { showNote: true },
);
record(
  "oldBerserker",
  "Disarm",
  cleanse,
  "The ally deals full damage again. The same cast also removes Mark Enemy.",
);
record(
  "oldArcher",
  "Mark Enemy",
  cleanse,
  "Removes the mark. The same cast also removes Disarm.",
);
record(
  "blue_witch_copy1",
  "Chill",
  cleanse,
  "The ally attacks at full speed again.",
);
record(
  "little_white_wolf_copy1",
  "Infected Bite",
  cleanse,
  "Removes Decreased Healing but not Infected Wound.",
  { result: "partial", showNote: true },
);
record(
  "raid_Izerous",
  "Blue Acid Cloak",
  cleanse,
  "Cleanse can't remove the slow. It lasts 10 seconds.",
  { result: "remains", showNote: true },
);
record(
  "shroom1Raid shroom2Raid",
  "Poison",
  cleanse,
  "Cleanse can't remove the poison.",
  { result: "remains", showNote: true },
);
const calmRage =
  "Ends the enrage. The enemy attacks at normal speed again, but no longer takes extra damage.";
record("oneMouth", "EnrageBuff", shot, calmRage, {
  showNote: true,
  effect: "Enrage",
});
record("sarkophagus", "Enrage", shot, calmRage, { showNote: true });
record("oldBerserker", "Primal Rage", shot, calmRage, { showNote: true });
record("lavrador", "Enrage", shot, "The enemy attacks at normal speed again.");
record(
  "banishedCow banishedOrc1",
  "Primal Rage",
  shot,
  "The enemy attacks at normal speed again.",
);
record(
  "oldWarrior oldBerserker",
  "War Cry",
  shot,
  "Only the enemy you hit loses the buff.",
);
record("oldWarrior", "Bulwark", shot, "Removes Bulwark from the Warrior.");
record("oldWarrior", "Shield Block", shot, "Ends the Warrior’s block.");
record(
  "oldPriest",
  "Protective Shield",
  shot,
  "Your party loses damage if an Archer removes this shield, because the enemy takes more damage while it has it.",
  { showNote: true },
);
record(
  "oldPriest",
  "Rejuvenation",
  shot,
  "Ends the heal if you hit the enemy who has it.",
  { showNote: true },
);
record("blue_witch_copy1", "Cold Focus", shot, "One shot removes all stacks.", {
  showNote: true,
});
record(
  "sawMonster",
  "Recharge",
  shot,
  "The shot removes the damage bonus if Saw Monster is Charged. During Recharge, it only costs you the extra damage. Archers don't wait for the right moment.",
  { showNote: true },
);
export const conditions = [
  {
    gear: "AntiSporeCollar",
    requiresGear: true,
    raids: ["LastBotanicum", "GreenHouseOfTheBotanist"],
    name: "Spore Poisoning",
    text: "If one Priest wears the collar, your whole party is safe. Without it, spores hit everyone each second for 20,000 damage, or for 1% of your highest raider's max HP if that's more. Cleanse can't remove them.",
  },
  {
    gear: "Tier14RareNidhoggItem",
    requiresGear: false,
    raids: ["TheManlyRaid", "TheManlyRaid2"],
    name: "Nidhogg's Blessing",
    text: "Your party gets +15% max HP and +15% damage here, even if nobody wears the tooth. Wearing it only lights up the icons.",
  },
];
