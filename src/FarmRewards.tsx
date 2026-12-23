import { clearRewards } from "./farms.ts";
import { farmReward } from "./productSources.ts";
import { fmt } from "./rules.ts";
import { ItemLink, useSite } from "./ui";

export function FirstClear({ level }: { level: number }) {
  const { stock } = useSite();
  const { item, gold, spendable } = clearRewards(level);
  const progress = stock?.progress;
  const collected = item
    ? farmReward(level, progress) === false
    : progress && level < progress.highest;
  return (
    <>
      {item ? (
        <ItemLink id={item} />
      ) : spendable ? (
        fmt(spendable) + " Ancient Artifacts to spend now"
      ) : (
        fmt(gold) + " gold"
      )}
      {collected && <small> · Already cleared in this save</small>}
    </>
  );
}
