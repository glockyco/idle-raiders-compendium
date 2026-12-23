// Confirmed by target-switches.mjs and throne-room.mjs. These abilities
// change the enemy's target, unlike attacks that just hit other raiders.
export const switchesTarget = (title: string) =>
  ["Focus on the Weakest", "Devilish Rage", "Feral Rage"].includes(title);
