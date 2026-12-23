// Strict radius in world pixels. Ground Slam and Cleave center on the target.
export const areas: Record<string, Record<string, number>> = {
  Cleave: {
    oneMouth: 200,
    sawMonster: 200,
    sarkophagus: 50,
    werewolfboss: 50,
    banishedOrc2: 200,
    lizard1: 75,
    wolfman1: 75,
    wolfman2: 50,
    ox1: 75,
    oldBerserker: 50,
  },
  "Ground Slam": {
    earthElemental: 150,
    sawMonster: 100,
    metalElemental: 100,
    Rank1Raid: 100,
    Rank2Raid: 100,
  },
  "Ground Blast": { machineDemon: 200 },
  "Blast Ring": { blue_witch: 300 },
  "Fire Burst": { magadom: 300 },
  "Leaf Explosion": { witch: 300 },
  Eruption: { lavarock: 200 },
};
