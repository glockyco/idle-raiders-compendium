import { TrackGoal } from "./GoalControls";
import { MaterialOptions } from "./MaterialOptions";
import { ResourceCost } from "./ResourceCost";
import { get } from "./index.ts";
import { useReferenceView } from "./useReferenceView";
import {
  sacredRite,
  recipeNeeds,
  type Recipe,
  batchLimit,
  craftBudget,
} from "./crafting.ts";
import { fmt } from "./rules.ts";
import { Link, useSite } from "./ui";
export function CraftCost({ recipe }: { recipe: Recipe }) {
  const { stock, goals } = useSite();
  const page = get("Recipes", recipe.id);
  const tracked = goals.active.includes(page);
  const amount = tracked ? (goals.quantities?.[page.path] ?? 1) : 1;
  // Keep the preview on this history entry. A changed goal takes precedence.
  const goal = tracked ? amount : 0;
  const [preview, edit] = useReferenceView("craftPreview", {
    goal: -1,
    input: "",
  });
  const input = preview.goal === goal ? preview.input : String(amount);
  const change = (input: string) => edit({ goal, input });
  const qty = Number(input),
    cap = batchLimit(recipe);
  const valid = Number.isInteger(qty) && qty >= 1 && qty <= cap;
  const { rows, maximum } = craftBudget(recipe, valid ? qty : 1, stock);
  const { known, held, left } = recipeNeeds(recipe, stock);
  return (
    <>
      {recipe.id === sacredRite && (
        <div className="referenceAction">
          <strong>Learn Sacred Rite through extraction</strong>
          <p>
            Extract 100 items at the{" "}
            <Link page={get("Buildings", "CraftersShop")} />. A stack of 10
            counts as 10 items. The Ancient Runes above also teach this recipe.
          </p>
          {left !== undefined && left > 0 && !known && (
            <strong>
              {fmt(left)} more {left === 1 ? "item" : "items"} to extract
            </strong>
          )}
          <p>
            Crafting consumes the recipe. Once you’ve extracted 100 items,
            extracting one more or loading your save in the game teaches it
            again.
          </p>
        </div>
      )}
      <h2>Crafting cost</h2>
      <section className="costPanel craftBudget">
        {recipe.once ? (
          <>
            {recipe.id !== sacredRite && (
              <p>The runesmith forgets this recipe after one craft.</p>
            )}
            <TrackGoal page={page} />
          </>
        ) : (
          <div className="craftAmount">
            <label>
              Quantity
              <input
                type="number"
                min={1}
                max={cap}
                value={input}
                onChange={(e) => change(e.currentTarget.value)}
                onFocus={(e) => e.currentTarget.select()}
                aria-invalid={!valid}
              />
            </label>
            <TrackGoal
              page={page}
              batch={valid ? qty : null}
              onCommit={() => edit({ goal: -1, input: "" })}
            />
            {maximum !== undefined && maximum > 0 && (
              <button onClick={() => change(String(maximum))}>
                Use max ({fmt(maximum)})
              </button>
            )}
          </div>
        )}
        {known === false && held && (
          <p>Use the recipe item in your inventory to learn it.</p>
        )}
        <div aria-live="polite">
          {!valid ? (
            <p>Enter a whole number from 1 to {fmt(cap)}.</p>
          ) : (
            <>
              {maximum !== undefined && maximum > 0 && (
                <p>
                  {recipe.once ? (
                    "You have all the required resources."
                  ) : (
                    <>
                      You have enough resources for{" "}
                      <strong>{fmt(maximum)}</strong>{" "}
                      {maximum === 1 ? "copy" : "copies"}.
                    </>
                  )}
                </p>
              )}
              {rows.map((row) => (
                <ResourceCost key={row.item} {...row}>
                  <MaterialOptions
                    id={row.item}
                    need={row.missing ?? row.total}
                  />
                </ResourceCost>
              ))}
            </>
          )}
        </div>
      </section>
    </>
  );
}
