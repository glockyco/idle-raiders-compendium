import { useReferenceView } from "./useReferenceView";
import {
  baseOdds,
  tierAccess,
  rewardBlock,
  oneIn,
  rewardRaids,
  rewardRates,
  dropRequirement,
} from "./rewardOdds.ts";
import { data, rewardListName } from "./rules.ts";
import { Link, ItemLink, useSite } from "./ui";
import { get } from "./index.ts";
import { Table } from "./Table";

export function Loot({ level }: { level: number }) {
  const rows = data.buckets.filter((b) => b.level === level);
  const { stock } = useSite();
  const access = tierAccess(level, stock?.progress);
  const [selected, select] = useReferenceView("lootOdds", {
    level: -1,
    earlier: false,
  });
  const earlier =
    selected?.level === level
      ? selected.earlier
      : !!access?.extra && !access.ordinary;
  const rates = rewardRates(level, earlier);
  const hasLaterTier = data.tierRoutes.some((r) => r.lootTier > level);
  const route = rewardRaids(level, earlier ? "extra" : "unlock");
  return (
    <>
      {level ? (
        <>
          {access && (
            <p>
              <strong>In your save</strong> · {access.note}
            </p>
          )}
          {!access && !earlier && (
            <p>
              {level === 1 ? (
                "Tier 1 rewards are available from the start."
              ) : (
                <>
                  When you reach tier {level}, you still get{" "}
                  <Link
                    page={get("Loot", String(level - 1))}
                    label={"tier " + (level - 1) + " rewards"}
                  />{" "}
                  until you defeat a boss in one of the raids below.
                </>
              )}
            </p>
          )}
          <div className="row">
            {route.map((r) => (
              <Link page={get("Raids", r.id)} key={r.id} />
            ))}
          </div>
        </>
      ) : (
        <p>
          Only non-boss enemies drop global rewards. Changing farm maps does not
          change this list. <a href="/loot/">Tier rewards</a> depend on raid
          progress and can drop on the same kill.
        </p>
      )}
      {!!level && hasLaterTier && (
        <div className="toggle" role="group" aria-label="Show odds for">
          <button
            className={!earlier ? "on" : ""}
            aria-pressed={!earlier}
            onClick={() => select({ level, earlier: false })}
          >
            Current tier
          </button>
          <button
            className={earlier ? "on" : ""}
            aria-pressed={earlier}
            onClick={() => select({ level, earlier: true })}
          >
            Revisiting bosses
          </button>
        </div>
      )}
      <p aria-live="polite">
        {!level ? (
          "Every non-boss kill gets a chance at rare rewards and rare recipes. Enemies with their own loot list only roll for ordinary rewards and recipes if their own drops and both rare rolls miss."
        ) : earlier && access?.extra ? (
          "The table shows only the extra roll for each boss you defeat in the raids above."
        ) : !earlier && access?.ordinary ? (
          "These odds are separate from each enemy’s own drops."
        ) : earlier ? (
          <>
            Once you reach tier {level + 1}, each boss in the raids above gets
            an extra chance to drop a tier {level} item. The tables show just
            that extra roll.
          </>
        ) : (
          <>
            While tier {level} is your current reward tier, every kill can give
            you an item below, even outside these raids. This is separate from
            the enemy’s own drops.
          </>
        )}
      </p>
      <p className="muted">
        Base chances assume no bonuses and all items available.
      </p>
      <details>
        <summary>What changes my odds?</summary>
        {earlier ? (
          <p>
            Enable the boss’s drop bonus in the{" "}
            <Link page={get("Buildings", "EternalArchive")} />. Every 50 defeats
            add 5% of the original chance for a boss that appears once per raid.
            If two copies appear, it takes 100 defeats per step. The bonus stops
            at +100%. The Wisdom drop upgrade has no effect on bosses.
          </p>
        ) : (
          <p>
            Each rank of <ItemLink id="PermanentUpgradeItem2" /> adds 50% of the
            original chance for non-boss kills. Rank 1 gives 1.5 times the base
            chance and rank 2 doubles it. Active drop bonuses from the{" "}
            <Link page={get("Buildings", "EternalArchive")} /> add to that
            increase.{" "}
            {level
              ? "Bosses keep the base chance for your current tier."
              : "These bonuses apply to the four lists below. Old Cane’s separate roll and Prophecy scrolls have fixed odds."}
          </p>
        )}
        {rows.some((r) => dropRequirement(r.id)) && (
          <p>
            If an item can’t drop, the remaining items on its list share its
            chance in proportion to their original odds. If the entire list is
            blocked, the roll gives nothing.
          </p>
        )}
        {level === 1 && (
          <p>
            For example, the artifact roll succeeds once in 500,000 kills on
            average. Each of the three artifacts is equally likely, so the base
            chance for a specific one is 1 in 1,500,000.
          </p>
        )}
      </details>
      {!level && (
        <p>
          Before you unlock <Link page={get("Raids", "ForgottenSanctuary")} />,
          each non-boss kill also has a separate 1 in 50,000 chance to give you
          an <ItemLink id="OldCane" /> if you don’t have one.
        </p>
      )}
      {[...new Set(rows.map((r) => r.rarity))].map((group) => (
        <div key={group}>
          <h2>{rewardListName(group)}</h2>
          {group === "artifact" && (
            <a
              href={
                "/equipment/?rarity=artifact&minTier=" +
                level +
                "&maxTier=" +
                level
              }
            >
              Compare all tier {level} Artifact gear →
            </a>
          )}
          <p className="muted">
            Chance of any item on this list · {oneIn(rates[group])}{" "}
            {earlier ? "boss kills" : level ? "kills" : "checks"}
          </p>
          <Table
            numeric
            cols={[
              "Reward",
              earlier ? "Per boss kill" : level ? "Per kill" : "Per check",
            ]}
          >
            {rows
              .filter((r) => r.rarity === group)
              .map((r) => (
                <tr key={r.id}>
                  <td>
                    <ItemLink id={r.id} />
                    {dropRequirement(r.id) && (
                      <small>
                        {rewardBlock(r.id, stock) ??
                          dropRequirement(r.id, stock)}
                      </small>
                    )}
                  </td>
                  <td className="rewardOdds">{baseOdds(r, earlier)}</td>
                </tr>
              ))}
          </Table>
        </div>
      ))}
      {level === 0 && (
        <>
          <h2>Prophecy scrolls</h2>
          <p>
            Each non-boss kill has a 1 in 100,000 chance to drop a Prophecy
            scroll if you meet the requirements for at least one. Each scroll
            you qualify for has an equal chance.
          </p>
          {data.quests
            .filter((q) => q.scroll)
            .map((q) => (
              <div key={q.id} className="entry">
                <ItemLink id={"ProphecyScroll" + q.id} />
                <Link
                  plain
                  page={get("Quests", q.id)}
                  label="Requirements&nbsp;→"
                />
              </div>
            ))}
        </>
      )}
    </>
  );
}
