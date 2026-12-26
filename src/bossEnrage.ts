// Every raid boss follows this timer from the first damage it takes. The short
// bursts last ten seconds. From 5:00, bonuses stay and add up.
const bursts = [180, 210, 240];
export function bossEnrage(seconds: number) {
  if (seconds >= 300) {
    const stacks = 1 + Math.floor((seconds - 300) / 30);
    return { damage: 0.5 * stacks, speed: Math.min(1, 0.2 * stacks) };
  }
  const active = bursts.some((t) => seconds >= t && seconds < t + 10);
  return { damage: active ? 0.5 : 0, speed: active ? 0.2 : 0 };
}
