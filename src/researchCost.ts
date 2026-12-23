export function cost(rank: number) {
  const g = rank ** 1.5;
  return {
    Gold: 10000 + Math.floor((10000 * g) / 100) * 100,
    Wisdom: 9000 + Math.floor((2000 * g) / 100) * 100,
    "Various Metals": 20 * (1 + Math.floor(g)),
    Obsidian: 5 * (1 + Math.floor(g)),
  };
}
