import { grants } from "./upgradeBooks.ts";

// What a tested party had besides its gear, books, level and WAIR. Every party
// had all tents. The raid pages describe these setups and the fight test
// builds them, so change both together.
export type TestSetup = {
  // Five Inns, five Wells, the Obelisk and the Warrior Monument.
  town: boolean;
  // Level of both smiths.
  smiths: number;
  // Ranks of Wisdom upgrades, by the number in their item ID.
  wisdom: Record<string, number>;
  // Raider Upgrades it had besides those that its books need.
  upgrades: string[];
};
const useful = [
  "RemoveBuffsActive",
  "AvoidAOEUpgrade",
  "AvoidEnemyContactUpgrade",
  "ChallengingCryUpgrade",
  "TankAheadUpgrade",
];
const late = { town: true, smiths: 10, upgrades: useful };
export const testSetups = {
  tents: { town: false, smiths: 0, wisdom: {}, upgrades: [] },
  smiths: { town: true, smiths: 5, wisdom: {}, upgrades: [] },
  refuge: { ...late, wisdom: { 3: 10, 7: 10 } },
  wisdom: { ...late, wisdom: { 3: 10, 5: 2, 7: 10 } },
  shield: { ...late, wisdom: { 3: 10, 5: 2, 7: 10, 14: 5 } },
} satisfies Record<string, TestSetup>;
export type Setup = keyof typeof testSetups;

/** The Raider Upgrades that a party had active in its test runs. */
export function upgradesFor(
  setup: Setup,
  roster: [role: string, gear: string[], skills: string[]][],
  without: string[] = [],
) {
  // Skillbooks that players only get from a Raider Upgrade.
  const needed = roster.flatMap(([, , skills]) =>
    skills.map((id) => grants[id]).filter(Boolean),
  );
  return [...new Set([...needed, ...testSetups[setup].upgrades])].filter(
    (id) => !without.includes(id),
  );
}
