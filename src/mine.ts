import type { Part } from "./raiderUpgrades.ts";
import { cost } from "./rules.ts";

export const mineUpgrades = [
  {
    key: "veins",
    icon: "Obsidian",
    name: "Deeper Veins",
    levels: 10,
    effect: ["+10% ", { label: "Obsidian", id: "Obsidian" }, " and +10% wages"],
  },
  {
    key: "shafts",
    icon: "ui-mine",
    name: "More Shafts",
    levels: 5,
    effect: ["+1 ", { label: "worker slot", id: "Workers" }],
  },
  {
    key: "prospect",
    icon: "VariousMetals",
    name: "Prospecting",
    levels: 10,
    effect: [
      "+10 ",
      { label: "Various metals", id: "VariousMetals" },
      " per hour from each worker",
    ],
  },
  {
    key: "lucky",
    icon: "MysteryStone",
    name: "Lucky Strike",
    levels: 5,
    effect: [
      "+1% chance to find ",
      { label: "Mysterious Stones", id: "MysteryStone" },
      ", and up to one more per find",
    ],
  },
  {
    key: "union",
    icon: "ui-coin",
    name: "Union Contract",
    levels: 5,
    effect: ["-5% wages"],
  },
] as const satisfies readonly {
  key: string;
  icon: string;
  name: string;
  levels: number;
  effect: readonly Part[];
}[];
export type MineLevels = Record<(typeof mineUpgrades)[number]["key"], number>;
export type Mine = MineLevels & { workers: number };

const freeSlots = 5,
  farmWorkers = 4;
// The most workers you can hire once you've found the one on each farm.
export const workerLimit = (shafts: number) => freeSlots + farmWorkers + shafts;
export const newMine: Mine = {
  workers: freeSlots,
  veins: 0,
  shafts: 0,
  prospect: 0,
  lucky: 0,
  union: 0,
};
export function mineLevels(rows: Partial<Record<string, unknown>>): MineLevels {
  return Object.fromEntries(
    mineUpgrades.map(({ key, levels }) => {
      const n = Number(rows[key]);
      return [key, Number.isInteger(n) && n > 0 ? Math.min(n, levels) : 0];
    }),
  ) as MineLevels;
}
// Twenty workers without upgrades dig up the next rank's Obsidian in ten days.
const workerHoursPerRank = 20 * 10 * 24;

// Amounts per hour. The game settles wages for each worker separately.
export function mineOutput(rank: number, mine: Mine) {
  const { workers, veins, prospect, lucky, union } = mine;
  const need = cost(rank).Obsidian;
  const obsidian = (workers * need * (10 + veins)) / (10 * workerHoursPerRank);
  return {
    need,
    obsidian,
    metals: 10 * prospect * workers,
    stones: (workers * lucky * (1 + lucky)) / 200,
    wages: workers * Math.round((10000 * (10 + veins) * (20 - union)) / 200),
    hours: need / obsidian,
  };
}
