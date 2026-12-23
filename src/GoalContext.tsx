import { nextStep } from "./goals";
import { neededHere, recipePlan, type PlannedCost } from "./goalPlanning";
import { type Page } from "./index";
import { fmt } from "./rules";
import { useSite, Link } from "./ui";

// Use the same source decision as My goals. A different quest choice,
// a confirmed offer or enough copies can all make this trip unnecessary.
function useSourceGoals(place: Page) {
  const { goals, p, stock } = useSite();
  return goals.active.flatMap((page) => {
    if (
      !["Skills", "Equipment", "Items", "Mercenary books"].includes(
        page.section,
      )
    )
      return [];
    const step = nextStep(page, p, stock, goals.quantities?.[page.path]);
    return step?.page.path === place.path
      ? [{ page, source: step.source }]
      : [];
  });
}

export function GoalRoute({ place }: { place: Page }) {
  const routes = new Map<string, Page[]>();
  for (const { page, source } of useSourceGoals(place)) {
    if (source) routes.set(source, [...(routes.get(source) ?? []), page]);
  }
  return (
    <>
      {Array.from(routes, ([source, matches]) => (
        <GoalMatches
          key={source}
          title={"Clear this raid on the way to " + source}
          matches={matches}
        />
      ))}
    </>
  );
}

export function GoalLootLink({ place }: { place: Page }) {
  const matches = useSourceGoals(place);
  if (!matches.length) return null;
  return (
    <a href="#drops">
      {matches.length === 1
        ? matches[0].page.name + " drop"
        : "Drops for " + matches.length + " goals"}
      &nbsp;↓
    </a>
  );
}

export function GoalDrops({ place }: { place: Page }) {
  const { goals, stock } = useSite();
  if (!goals.active.length) return null;
  const matches = neededHere(place, goals, stock);
  return <GoalMatches title="Drops for your goals" matches={matches} />;
}

export function GoalMatches({
  title,
  matches,
}: {
  title: string;
  matches: Page[];
}) {
  if (!matches.length) return null;
  return (
    <div className="goalContext">
      <div className="goalContextTitle">
        <strong>{title}</strong>
        <a href="/goals/">My goals&nbsp;→</a>
      </div>
      <div className="goalMatches">
        {matches.map((item) => (
          <Link key={item.path} page={item} />
        ))}
      </div>
    </div>
  );
}

export function GoalIngredient({ item }: { item: string }) {
  const { goals, stock } = useSite();
  if (!goals.active.some((page) => page.section === "Recipes")) return null;
  const plan = recipePlan(goals, stock);
  const row = plan.rows.find((r) => r.item === item);
  if (!row) return null;
  return (
    <div className="goalContext">
      <div className="goalContextTitle">
        <strong>{fmt(row.total)} needed for planned crafting</strong>
        <a href="/goals/">My goals&nbsp;→</a>
      </div>
      {row.available !== undefined && (
        <span>
          {fmt(row.available)} available ·{" "}
          {row.missing ? fmt(row.missing) + " more needed" : "Enough in save"}
        </span>
      )}
      <MaterialTarget row={row} />
      <RecipeUses row={row} />
    </div>
  );
}

export function MaterialTarget({
  row: { target, total, available },
}: {
  row: PlannedCost;
}) {
  if (target === undefined) return null;
  const extra = target - total;
  return (
    <small className="materialTarget">
      {extra > 0 ? (
        <>
          Your goal is {fmt(target)} before crafting
          {available !== undefined &&
            (available < target
              ? " (" + fmt(target - available) + " more)"
              : " (reached)")}
          . Crafting uses {fmt(total)}, leaving at least {fmt(extra)} if you
          meet your goal.
        </>
      ) : (
        <>
          The {fmt(total)} needed for crafting also cover your goal of{" "}
          {fmt(target)} before you craft.
        </>
      )}
    </small>
  );
}

export function RecipeUses({ row }: { row: PlannedCost }) {
  return (
    <div className="recipeUses">
      {row.uses.map(({ recipe, quantity, missing }) => (
        <div key={recipe.path} className="goalUse">
          <Link page={recipe} />
          <span>
            ×&nbsp;{fmt(quantity)}
            {row.uses.length > 1 && missing !== undefined && (
              <small>{missing ? fmt(missing) + " short" : "Covered"}</small>
            )}
          </span>
        </div>
      ))}
    </div>
  );
}
