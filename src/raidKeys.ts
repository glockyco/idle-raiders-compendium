// Consumables with an unlockRaid effect. Old Cane is also equippable.
export const raidKeys: Readonly<Record<string, string | undefined>> = {
  Crypt: "KeyToCrypt",
  DawnFortress: "MapToDawnFortress",
  ForgottenSanctuary: "OldCane",
};
export function raidForKey(id: string) {
  return Object.keys(raidKeys).find((raid) => raidKeys[raid] === id);
}

// Separate global check, independent of the rare global reward list.
export const caneDrop =
  "While the raid is locked and you have no cane, each non-boss kill has a 1 in 50,000 chance to drop one.";
