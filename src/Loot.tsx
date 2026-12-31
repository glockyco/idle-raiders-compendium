import { useReferenceView } from "./useReferenceView";
import {
  baseOdds,
  tierAccess,
  rewardBlock,
  oneIn,
  rewardProgress,
  rewardRaids,
  rewardRates,
  dropRequirement,
} from "./rewardOdds.ts";
import { data, rewardListName } from "./rules.ts";
import { Link, ItemLink, useSite } from "./ui";
import { get } from "./index.ts";
import { Table } from "./Table";

// When world drops of each tier drop, for the top of the list of tiers.
export function LootTiers() {
  const { stock } = useSite();
  const current = stock?.progress && rewardProgress(stock.progress).current;
  return (
    <section>
      <h2>How do you get world drops?</h2>
      <p>
        World drops are also called global drops. Every enemy on every farm and
        in every raid can drop the ones of your loot tier, on top of its own
        drops. The farm doesn't matter, so farm where you kill the most enemies.
        You start at loot tier 1.
      </p>
      {!!current && (
        <p>
          <strong>In your save</strong> · You get{" "}
          <Link
            page={get("Loot", String(current))}
            label={"tier " + current + " world drops"}
          />
          .
        </p>
      )}
      <Table cols={["What you want", "What to do"]}>
        <tr>
          <td>Next tier</td>
          <td>
            Win one boss fight in a raid of that tier. If there are several
            bosses, kill all of them. The new tier then replaces the old one. In
            tier 12, <Link plain page={get("Raids", "HalloweenSpecial")} />{" "}
            doesn't count.
          </td>
        </tr>
        <tr>
          <td>Older tier</td>
          <td>
            Kill bosses in raids of that tier. Other enemies no longer drop
            these items. A{" "}
            <Link plain page={get("Mechanics", "Reset")} label="soft reset" />{" "}
            puts you back to loot tier 1.
          </td>
        </tr>
        <tr>
          <td>
            <Link plain page={get("Loot", "0")} label="No tier" />
          </td>
          <td>
            Kill any enemies that aren't bosses. Your loot tier doesn't matter.
          </td>
        </tr>
      </Table>
    </section>
  );
}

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
                "You get tier 1 world drops from the start."
              ) : (
                <>
                  You get{" "}
                  <Link
                    page={get("Loot", String(level - 1))}
                    label={"tier " + (level - 1) + " world drops"}
                  />{" "}
                  until you win a boss fight in one of these raids. If there are
                  several bosses, kill all of them.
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
          Every enemy that isn't a boss can drop these, on all farms and in all
          raids. Enemies can also drop{" "}
          <a href="/loot/">world drops of your loot tier</a>, which depend on
          your raid progress.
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
          "If an enemy has its own drops, it can only drop something from the ordinary lists when it drops nothing else. If you can't get any of its own drops right now, such as the Crypt key once the Crypt is open, it never drops anything from the ordinary lists."
        ) : earlier && access?.extra ? (
          "These are the chances for each boss you kill in the raids above."
        ) : !earlier && access?.ordinary ? (
          "Enemies can drop these on top of their own drops."
        ) : earlier ? (
          <>
            Once you reach tier {level + 1}, each boss in the raids above still
            has a chance to drop a tier {level} item. These are the chances for
            that.
          </>
        ) : (
          <>
            While you're at tier {level}, every enemy anywhere can drop these
            items on top of its own drops.
          </>
        )}
      </p>
      <p className="muted">These chances don't include bonuses.</p>
      <details>
        <summary>What changes your odds?</summary>
        {earlier ? (
          <p>
            Build the <Link page={get("Buildings", "EternalArchive")} /> and
            leave the boss’s drop bonus on. The chance improves by 5% for every
            50 kills, or every 100 if the raid has two of the boss. At most, it
            doubles. The Ancient Wisdom upgrade for drops doesn't work on
            bosses.
          </p>
        ) : (
          <p>
            With each rank of <ItemLink id="PermanentUpgradeItem2" />, enemies
            that aren't bosses drop items 50% more often. A 1% chance becomes
            1.5% at rank 1 and 2% at rank 2. Drop bonuses from the{" "}
            <Link page={get("Buildings", "EternalArchive")} /> add to that.{" "}
            {level
              ? "Neither helps with bosses at your current tier."
              : "The chance for Prophecy scrolls never changes."}
          </p>
        )}
        {rows.some((r) => dropRequirement(r.id)) && (
          <p>
            If an item on a list can't drop for you, the others on that list
            become more likely.
          </p>
        )}
        {level === 1 && (
          <p>
            For example, you get an artifact once in 500,000 kills on average.
            There are three, so a specific one takes 1,500,000 kills on average.
          </p>
        )}
      </details>
      {!level && (
        <p>
          Before you unlock <Link page={get("Raids", "ForgottenSanctuary")} />,
          every enemy that isn't a boss also has a 1 in 50,000 chance to drop an{" "}
          <ItemLink id="OldCane" /> if you don’t have one.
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
            Every enemy that isn't a boss has a 1 in 100,000 chance to drop a
            Prophecy scroll. You get a random one whose requirements you meet.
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
