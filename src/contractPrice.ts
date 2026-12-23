export function contractPrice(level: number, discount: number) {
  const hourly = Math.round(
    1000 * (1 + 0.1 * Math.min(99, Math.max(0, level - 1))),
  );
  return { hourly, fee: Math.round(hourly * 0.1 * (1 - discount / 100)) };
}
