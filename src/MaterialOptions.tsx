import { toggleReference, useReferenceView } from "./useReferenceView";
import { get, product } from "./index.ts";
import { fmt } from "./rules.ts";
import { farmLevels } from "./farms.ts";
import { materialRoutes } from "./materialRoutes.ts";
import { shopMaterials } from "./traderStock.ts";
import { extractionBudget } from "./extractionStock.ts";
import { recipePlan } from "./goalPlanning.ts";
import { extraction, extractionStack } from "./extraction.ts";
import { ItemLink, Link, pct, useSite } from "./ui";

function amount(id: string, count: number) {
  const name =
    id === "MysteryStone" && count !== 1
      ? "Mysterious Stones"
      : product(id).name;
  return fmt(count) + " " + name;
}

export function MaterialOptions({
  id,
  need,
  keepOne,
}: {
  id: string;
  need: number;
  keepOne?: boolean;
}) {
  const [{ open }, change] = useReferenceView("material-" + id, {
    open: false,
  });
  if (!shopMaterials.has(id) || !need) return null;
  return (
    <details
      className="materialOptions"
      open={open}
      onToggle={(e) => {
        if (open !== e.currentTarget.open)
          change({ open: e.currentTarget.open });
      }}
    >
      <summary
        onClick={toggleReference(change)}
        aria-label={"Compare sources for " + amount(id, need)}
      >
        Compare sources for {fmt(need)}
      </summary>
      {open && <MaterialComparison id={id} need={need} keepOne={keepOne} />}
    </details>
  );
}

function MaterialComparison({
  id,
  need,
  keepOne = false,
}: {
  id: string;
  need: number;
  keepOne?: boolean;
}) {
  const { stock, plan, goals } = useSite();
  const budget = stock?.extractionStock
    ? extractionBudget(
        stock,
        plan,
        goals,
        recipePlan(goals, stock).rows,
        keepOne,
      )
    : undefined;
  const route = materialRoutes(id, need, stock, budget);
  if (!route) return null;
  const { farms, built, frontier, price, saved, spare } = route;
  const example =
    id === "MagicDust" || id === "MysteryStone"
      ? "HealingPotion"
      : "AncientSword";
  const key = spare?.key ?? example;
  const copies = spare?.copies ?? extractionStack(example, id, need)!;
  const yields = extraction(key, copies);
  const primary = yields.find((r) => r.item === id)!;
  const other = yields.filter((r) => r.item !== id && r.count > 0);
  const left = need - primary.count;
  return (
    <div className="materialComparison">
      {!built && (
        <div>
          {built === false
            ? "You need to build the "
            : "All three methods require the "}
          <Link page={get("Buildings", "CraftersShop")} plain />.
        </div>
      )}
      <div>
        <b>Farm</b>
        <div>
          {farms.map((f) => (
            <Link
              key={f.level}
              page={get("Farms", f.mapKey)}
              label={"Level " + f.level}
              plain
            />
          ))}
          <span>
            {pct(farms[0].chance!)} base chance per loot roll. These maps repeat
            every {farmLevels.length} levels.
          </span>
          {frontier !== undefined && frontier < farms.at(-1)!.level && (
            <span>
              {frontier < farms[0].level
                ? "Reach level " + farms[0].level + " first."
                : "Unlocked through level " + frontier + "."}
            </span>
          )}
        </div>
      </div>
      <div>
        <b>Buy</b>
        <div>
          <Link page={get("Traders", "Merchant")} plain />
          <span>
            {fmt(price)} gold each
            {need > 1 && " · " + fmt(price * need) + " gold for " + fmt(need)}
          </span>
          <span>
            {saved
              ? "Listed in your save. Check whether the Merchant is still in town."
              : "Stock varies. Each offer adds one unit."}
          </span>
        </div>
      </div>
      <div>
        <b>Extract</b>
        <div>
          {budget && !spare ? (
            <span>No spare stack guarantees this material.</span>
          ) : (
            <>
              <ItemLink id={key} />
              <span>
                {spare ? "" : "Example · "}Destroying {fmt(copies)}
                {spare ? " spare" : ""} {copies === 1 ? "copy" : "copies"} in
                one stack gives {primary.probability ? "at least " : ""}
                {amount(id, primary.count)}
                {other.map((r) => (
                  <span key={r.item}>
                    {" "}
                    and {r.probability ? "at least " : ""}
                    {amount(r.item, r.count)}
                  </span>
                ))}
                .
              </span>
              {left > 0 && (
                <span>
                  {primary.probability ? "Up to " : ""}
                  {amount(id, left)} still needed.
                </span>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
