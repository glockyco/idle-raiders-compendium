declare const data: {
  mapSprites: Record<string, { icon: string; w: number; h: number }>;
  mercNames: Record<string, string>;
  smiths: {
    id: string;
    name: string;
    description: string;
    cost: number;
    max: number;
  }[];
  abilities: Record<string, string[]>;
  enemyNames: Record<string, string>;
  mercBooks: {
    id: string;
    owner: string;
    first: null | number;
    family: string;
    effects: { key: string; value: number }[];
    skill?: string;
    requires?: string;
  }[];
  kits: {
    id: string;
    levels: {
      active: string[];
      passive: string[];
      auto: never[];
      maxHp: number;
      damage: number;
      maxEnergy: number;
    }[];
  }[];
  traders: { id: string; ids: string[] }[];
  buckets: {
    level: number;
    rarity: string;
    id: string;
    weight: number;
    total: number;
  }[];
  scoutTower: Record<
    string,
    { artifact: string[]; rare: string[]; uncommon: string[]; common: string[] }
  >;
  tierRoutes: {
    id: string;
    chainTier: null | number;
    lootTier: number;
    eligible: boolean;
  }[];
  sprites: string[];
  enchants: {
    id: string;
    allowed: string[];
    mods: { attribute: string; value: number; operation: number }[];
  }[];
  resources: Record<
    string,
    {
      name: string;
      tier: null | number;
      sources: { creature: string; farms: number[]; raids: string[] }[];
      icon: string;
      description?: string;
      price: number;
    }
  >;
  rarities: Record<string, string>;
  structures: {
    id: string;
    name: string;
    max: null | number;
    description?: string;
    cost?: number;
  }[];
  automation: {
    id: string;
    title: string;
    description: string;
    cost: number;
  }[];
  farmLoot: { id: string; level: number; creature: string; weight: number }[];
  workers: { key: string; level: number; x: number; y: number }[];
  chain: {
    raid: string;
    firstClearSlot: boolean;
    artifacts: number;
    unlocks: string[];
    quests: string[];
  }[];
  version: string;
  format: number;
  build: string;
  items: Record<
    string,
    {
      name: string;
      icon: string;
      kind: string;
      allowed: string[];
      unique?: boolean;
      rarity?: string;
      mods: [string, number, string, boolean?][];
      options: Record<string, number>;
      description?: string;
      price: number;
      procs?: {
        probability: number;
        side: string;
        kind: string;
        attribute?: string;
        duration?: number;
        value?: number;
        buff?: string;
        ratio?: number;
      }[];
      weapon?: string;
      set?: string;
      skill?: string;
      variantOf?: string;
    }
  >;
  raids: {
    id: string;
    name: string;
    tier: number;
    width: number;
    height: number;
    groups: string[][];
    spawns: {
      x: number;
      y: number;
      kind: string;
      type: string;
      maxHp: number;
      damage: number;
      draws: number;
      loot: { id: string; p: number }[];
      active: string[];
      passives: string[];
    }[];
  }[];
  sets: Record<
    string,
    {
      name: string;
      ids: string[];
      thresholds: number[];
      effects: {
        kind: string;
        need: number;
        who?: string;
        stat?: string;
        op?: string;
        value?: number;
        action?: string;
      }[];
    }
  >;
  farms: {
    width: number;
    height: number;
    spawns: number[][];
    entrances: number[][];
    cap: number;
    maxHp: number;
    damage: number;
    xpBounty: number;
    goldBounty: number;
    respawn: number;
    name: string;
    mapKey: string;
    monsterTypes: string[];
    rewardItem?: string;
    drop?: string;
    chance?: number;
  }[];
  quests: {
    id: string;
    title: string;
    description: string;
    previous: string[];
    next: string[];
    scroll?: boolean;
    pick?: string[];
    gold?: number;
    items?: string[];
    raid?: string;
    claimItems?: string[];
    raider?: boolean;
  }[];
  recipes: {
    id: string;
    once: boolean;
    gold: number;
    artifacts: number;
    items: { item: string; count: number }[];
  }[];
  buildings: {
    name: string;
    unlocks: { feature: string; tier: number }[];
    tiers: {
      tier: number;
      gold: number;
      items: { item: string; count: number }[];
    }[];
  }[];
  guild: {
    key: string;
    name: string;
    desc: string;
    levels: number;
    prices: { kind: string; amount: number; item?: string }[][];
  }[];
  cards: Record<
    string,
    {
      text: string;
      size: number;
      color: string;
      part: string;
      label?: string;
      value?: string;
      plate?: string;
    }[]
  >;
};
export default data;
