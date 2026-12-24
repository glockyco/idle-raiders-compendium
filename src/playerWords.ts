// Words players use for things the site names differently. Both sides are
// normalized: lower case without punctuation.
export const playerWords: Record<string, string> = {
  rebirth: "soft reset",
  rebirthing: "soft reset",
  shorten: "reset",
  oxen: "ox",
  extraction: "extract",
  dismantle: "extract",
  salvage: "extract",
  "destroy items": "extract",
  leveling: "compare farms",
  "party order": "party planner",
  "should i buy first": "ancient wisdom upgrades",
  bulls: "ox",
  bull: "ox",
  sell: "extract",
  selling: "extract",
  "old gear": "runesmith shop",
  "old equipment": "runesmith shop",
  "class limits": "recruiting raiders",
  "class limit": "recruiting raiders",
  "old saves": "import save",
  "old save": "import save",
  "equipment slots": "equipment bag",
  "equipment slot": "equipment bag",
  "reorder the party": "party planner",
  "red priests": "red church",
  "red priest": "red church",
  "red priestess": "red church",
  "casting speed": "inner combustion",
  consumables: "potion",
  consumable: "potion",
  tanking: "taunt",
  tank: "taunt",
  aggro: "taunt",
  salary: "wages",
  golem: "elemental",
  loadouts: "armory",
  loadout: "armory",
  "sealer scroll": "reignite seal",
  "mercenaries level": "expertise",
  "mercenary level": "expertise",
};
// Say nothing about the subject of a question.
export const fillerWords = new Set(
  (
    "hired real reason recommended terrible during slow slowly a an and any anyone are as at be been before being best beat beating better but by can cant cannot could " +
    "defeat depend depends did didnt do does doesnt doing done dont each even every explain fight fighting first for from get gets getting give gives go " +
    "good got had has have having help hey hi how i if in into is isnt it its just keep kill killing know last like low make " +
    "many me mean means more most much must my need needed needs never new no not now of off often on one only or other our out raise raises " +
    "over pass passing per please possible really same see should so some someone something start strategy strong stuck than that the their them " +
    "then there these they this those tip tips to too trick tricks try trying up use used using vs want was way ways we weak what " +
    "when where which who why will with without wont work working works worth would you your 1 100"
  ).split(" "),
);
