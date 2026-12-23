import { catalogUrl } from "./catalogRoute";
import { useReferenceView } from "./useReferenceView";
import { useSite, Link, Num } from "./ui";
import { Table } from "./Table";
import { get } from "./index.ts";
import { fmt, data } from "./rules.ts";
import { cooldown, resetCost } from "./progression.ts";
import {
  buildingRaids,
  templeId,
  templeBudget,
} from "./buildingRequirements.ts";
import { templeStep } from "./goals.ts";
export function ResetGuide() {
  const { stock } = useSite();
  const [{ claim }, edit] = useReferenceView("resetPreview", {
    claim: undefined as number | undefined,
  });
  const setEarned = (claim: number | undefined) => edit({ claim });
  const earned = claim ?? stock?.pendingArtifacts ?? 0;
  const { built, unlocked, price, buildCost } = templeBudget(stock);
  const total = resetCost(earned) + buildCost;
  const step = templeStep(stock);
  const action =
    step &&
    step.page.id !== buildingRaids[templeId] &&
    step.page.id !== templeId
      ? step
      : undefined;
  return (
    <>
      <div className="split guideColumns">
        <section>
          <h2>Gain Wisdom</h2>
          <div className="referenceAction">
            <div>
              <Link page={get("Buildings", templeId)} />
              <strong>
                {built
                  ? "Built in your save"
                  : unlocked && built === false
                    ? "Build for " + fmt(price) + " gold"
                    : "Construction · " + fmt(price) + " gold"}
              </strong>
            </div>
            {!built && !unlocked && (
              <p>
                Clear <Link page={get("Raids", buildingRaids[templeId])} /> to
                unlock the Temple.
              </p>
            )}
            {action && <Link page={action.page} label={action.label + " →"} />}
          </div>
          <p>
            A soft reset converts all your unclaimed Ancient Artifacts into
            Wisdom. You need at least one Artifact and 10 gold per Artifact.
            Each gives you 1 Wisdom. Wait {cooldown} seconds between resets.
          </p>
          <div className="calculatorRow">
            <Num
              name="Unclaimed Ancient Artifacts"
              n={earned}
              set={setEarned}
              max={Math.max(1000000000, stock?.pendingArtifacts ?? 0)}
            />
            <strong aria-live="polite">
              {earned
                ? fmt(resetCost(earned)) +
                  " gold to claim " +
                  fmt(earned) +
                  " Wisdom"
                : stock?.pendingArtifacts === 0 && claim === undefined
                  ? "No Artifacts to claim yet"
                  : "Enter the amount shown in the Temple"}
            </strong>
          </div>
          {stock && (
            <p>
              {buildCost > 0 && earned > 0 && (
                <>
                  Total with Temple construction ·{" "}
                  <strong>{fmt(total)} gold</strong>.{" "}
                </>
              )}
              {built === undefined && "This assumes you’ve built the Temple. "}
              {earned > 0 && stock.gold < total
                ? fmt(total - stock.gold) + " more gold needed. "
                : ""}
              {earned > 0 ? (
                <>
                  You’d have{" "}
                  <strong>{fmt(stock.wisdom + earned)} Wisdom</strong> after the
                  reset.
                </>
              ) : (
                <>You have {fmt(stock.wisdom)} Wisdom.</>
              )}{" "}
              {stock.pendingArtifacts !== undefined &&
              earned !== stock.pendingArtifacts ? (
                <button onClick={() => setEarned(undefined)}>
                  Use saved amount ({fmt(stock.pendingArtifacts)})
                </button>
              ) : (
                <Link
                  page={get("Mechanics", "WAIR")}
                  plain
                  label="Check WAIR costs →"
                />
              )}
            </p>
          )}
          <Link
            page={get("Mechanics", "Wisdom")}
            label="Compare Ancient Wisdom upgrades"
          />
        </section>
        <section>
          <h2>What changes?</h2>
          <p>
            Raiders and farms <strong>return to level 1</strong>. Raider XP,
            farm kill progress and boss bounties reset.
          </p>
          <p>
            <strong>You keep</strong> your gear, inventory, buildings, remaining
            gold, first-clear credit, completed quests, Raider Upgrade slots and{" "}
            <a href="/mercenaries/">mercenary Expertise</a>.
          </p>
          <h2>Where to earn Artifacts</h2>
          <p>
            Each boss pays once per reset. Bosses you fight together share one
            bounty. You can also earn Artifacts on{" "}
            <Link
              page={get("Mechanics", "Adventures")}
              label="mercenary adventures"
            />
            .
          </p>
          <p>
            Unlock farm level 10 for 100 Artifacts, level 20 for 200, and so on.
            These rewards return after every reset.
          </p>
          <a href={catalogUrl("Farms", { farmFilter: "artifacts" })}>
            Farms that award Ancient Artifacts
          </a>
        </section>
      </div>
      <h2>Raid unlocks</h2>
      <p>
        Clear each raid again to unlock the next. If you've opened the Crypt
        before, you won't need another key. For repeat runs without a soft
        reset, see <Link page={get("Mechanics", "RaidCooldown")} />.
      </p>
      <Table cols={["Clear this raid", "Unlocks"]}>
        {data.chain
          .filter((c) => c.unlocks.length > 0)
          .map((c) => (
            <tr key={c.raid}>
              <td>
                <Link page={get("Raids", c.raid)} />
              </td>
              <td>
                <span className="linkList">
                  {c.unlocks.map((k) => (
                    <Link key={k} page={get("Raids", k)} />
                  ))}
                </span>
              </td>
            </tr>
          ))}
      </Table>
    </>
  );
}
