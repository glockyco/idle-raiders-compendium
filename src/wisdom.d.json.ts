declare const data: Record<
  string,
  {
    name: string;
    known: boolean;
    description: string;
    base?: number;
    step?: number;
    quadratic?: number;
    effects?: { prefix: string; values: string[]; suffix: string };
    prices?: number[];
  }
>;
export default data;
