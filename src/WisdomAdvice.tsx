import type { ReactNode } from "react";
import { Cite } from "./Cite";
import { product } from "./index.ts";
import { fmt } from "./rules.ts";
import type { SourceId } from "./sources.ts";
import { Table } from "./Table";
import { Link } from "./ui";
import { costBetween, wisdom } from "./wisdom.ts";
import "./wisdomAdvice.css";

const advice: { ids: number[]; when: ReactNode; from: SourceId[] }[] = [
  {
    ids: [0, 1],
    when: "First. Every run after a reset goes faster. Later, spend about as much on More Gold as on WAIRs.",
    from: ["resetGuide", "moreGold"],
  },
  {
    ids: [11],
    when: "Soon, but not first. It pays for itself after about 20,000 kills.",
    from: ["forbiddenKnowledge"],
  },
  {
    ids: [9],
    when: "When you need more gear from raids and reset often.",
    from: ["firstKillLoot"],
  },
  {
    ids: [2],
    when: "Before you farm for rare items.",
    from: ["nightlyDrops"],
  },
  {
    ids: [8],
    when: "One player calls it a must, but doesn't say when.",
    from: ["mercenarySlot"],
  },
  {
    ids: [14, 17, 18, 19],
    when: "One rank of each once More XP and More Gold are around rank 30. One player said this to someone in tier 5 with WAIR 7.",
    from: ["classUpgrades"],
  },
];

export function WisdomAdvice() {
  return (
    <>
      <h2 id="when-to-buy" tabIndex={-1}>
        When do players buy which upgrade?
      </h2>
      <Table cols={["Upgrade", "When"]}>
        {advice.map(({ ids, when, from }) => {
          const rows = ids.map((n) => "PermanentUpgradeItem" + n);
          return (
            <tr key={ids[0]}>
              <td>
                {rows.map((id) => (
                  <div className="adviceUpgrade" key={id}>
                    <Link page={product(id)} label={wisdom[id].name} />
                    <small>{fmt(costBetween(wisdom[id], 0, 1)!)} Wisdom</small>
                  </div>
                ))}
              </td>
              <td>
                {when} <Cite from={from} />
              </td>
            </tr>
          );
        })}
      </Table>
      <p>
        After that, the same player buys all ranks of upgrades that have a
        highest rank and don't cost much. You have to discover some upgrades
        before you can buy them.
      </p>
    </>
  );
}
