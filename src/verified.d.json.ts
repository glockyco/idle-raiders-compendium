declare const data: {
  adventurePlans: { id: string; kind: string }[];
  pelts: {
    item: string;
    pelts: number;
    leather: number;
    events: {
      title: string;
      stage: number;
      local: boolean;
      chance: number;
      only: string;
      maps: string[];
    }[];
  }[];
  build: string;
  plans: { type: string; id: string; chance: number }[];
  extra: { type: string; id: string; chance: number; amount: number }[];
  summon: { id: string; weight: number }[];
  config: {
    ownPct: number;
    priceCommon: number;
    priceUncommon: number;
    priceRare: number;
    priceArtifact: number;
    tierCommon: number;
    tierUncommon: number;
    tierRare: number;
    tierPerLevelPct: number;
  };
  cooldown: number;
  milestones: Record<
    string,
    { level: number; title: string; text: string; kind: string }[]
  >;
  achievements: {
    id: string;
    title: string;
    text: string;
    icon: string;
    raid?: string;
    stat?: string;
    max?: number;
    hidden?: boolean;
    merc?: string;
  }[];
};
export default data;
