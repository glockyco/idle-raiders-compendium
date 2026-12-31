import { rewardBlock } from "./rewardOdds.ts";
import { raidSources } from "./raidSources.ts";
import { ItemSource, SourceRow } from "./ItemSource";
import { Link, pct, useSite } from "./ui";

export function RaidDrops({ id }: { id: string }) {
  const { stock } = useSite();
  const blocked = rewardBlock(id, stock);
  const routes = raidSources(id, stock);
  if (!routes.length) return null;
  return (
    <>
      {routes.map(({ area, drops, step, open, seasonal, remaining }) => {
        return (
          <ItemSource
            key={area.id}
            className="raidDrop"
            page={area}
            status={
              <>
                Raid drop
                {seasonal && " · Halloween event"}
                {open !== undefined &&
                  (open ? " · Raid unlocked" : " · Raid locked")}
                {remaining > 1 && ` · ${remaining} raids to clear`}
              </>
            }
            note={
              !blocked &&
              step && (
                <span>
                  To unlock this raid,{" "}
                  {step.page.section === "Raids"
                    ? "clear"
                    : step.label.startsWith("Use")
                      ? "use"
                      : "find"}{" "}
                  <Link plain page={step.page} />
                  {remaining > 1 && " first"}.
                </span>
              )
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
