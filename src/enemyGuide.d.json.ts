declare const data: Record<
  string,
  {
    title: string;
    icon?: string;
    passive: boolean;
    basic: boolean;
    cooldown: null | number;
    first: null | number;
    description: string;
    stats: { label: string; value: string }[];
    damage: null | { share: number; unit: string; amount: number };
    summons: {
      name: string;
      hp: number;
      damage: number;
      abilities: string[];
    }[];
    selectedAtCast?: string;
    ticks?: number;
    zone?: string;
    divisor?: number;
    drain?: number;
    secondPhase?: { cooldown: number; amount: number };
  }[]
>;
export default data;
