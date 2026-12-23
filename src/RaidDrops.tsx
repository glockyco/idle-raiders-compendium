import { rewardBlock } from "./rewardOdds.ts";
import { raidSources } from "./raidSources.ts";
import { ItemSource, SourceRow } from "./ItemSource";
import { Link, pct, useSite } from "./ui";

export function RaidDrops({ id }: { id: string }) {
  const { stock } = useSite();
  const blocked = rewardBlock(id, stock);
  const routes = raidSources(id, stock);
  if (!routes.length) return null;

  const multiple = routes.length > 1;
  const firstStep = routes[0].step;
  const sharedStep =
    multiple &&
    firstStep &&
    routes.every(
      (r) =>
        r.step?.page.path === firstStep.page.path &&
        r.step.label === firstStep.label,
    )
      ? firstStep
      : undefined;
  return (
    <>
      {!blocked && sharedStep && (
        <p className="sharedRequirement">
          <a href={sharedStep.page.path}>{sharedStep.label}&nbsp;→</a>
        </p>
      )}
      {routes.map(({ area, drops, step, open, seasonal, remaining }) => {
        return (
          <ItemSource
            key={area.id}
            className="raidDrop"
            page={area}
            status={
              seasonal
                ? "Halloween event"
                : open !== undefined && (
                    <>
                      {open ? "Raid unlocked" : "Raid locked"}
                      {remaining > 1 && ` · ${remaining} raids to clear`}
                    </>
                  )
            }
            note={
              !blocked &&
              step &&
              !sharedStep && <a href={step.page.path}>{step.label}&nbsp;→</a>
            }
          >
            {drops.map(({ boss, p }) => (
              <SourceRow
                key={boss.id}
                className="dropEnemy"
                value={pct(p)}
                unit={blocked ? "per roll when eligible" : "per loot roll"}
              >
                <Link page={boss} />
              </SourceRow>
            ))}
          </ItemSource>
        );
      })}
    </>
  );
}
