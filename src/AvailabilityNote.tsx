import { rankLimit } from "./bookRank.ts";
import { finding } from "./acquisition.ts";
import { get } from "./index.ts";
import { ItemLink, Link } from "./ui";
export function RitualAlternative() {
  return (
    <div className="availabilityNote">
      <p>
        There's no known way to get the Ritual recipe.{" "}
        <Link
          page={get("Recipes", "EnchantmentBlessing")}
          plain
          label="Craft Blessing"
        />{" "}
        for the same +50% buff duration at a lower cost.
      </p>
    </div>
  );
}
export function AvailabilityNote({ id }: { id: string }) {
  const kind = finding(id);
  if (!kind) return null;
  const rank = kind === "higherRank" ? rankLimit(id) : undefined;
  const owner =
    kind === "hiddenContract"
      ? id.slice("MercenaryContract".length, -"Level2".length)
      : undefined;
  return (
    <div className="availabilityNote">
      {owner ? (
        <p>
          You can't hire this Experienced mercenary in New Adventures. See{" "}
          <Link page={get("Mercenaries", owner)} /> for recruitment and
          Expertise.
        </p>
      ) : kind === "defaultRecipe" ? (
        <p>
          You start New Adventures with the{" "}
          <Link page={get("Recipes", "EnchantmentLuck")} /> recipe, so you don't
          need this scroll.
        </p>
      ) : kind === "raidUnlock" ? (
        <p>
          Clear <Link page={get("Raids", "GreenHouseOfTheBotanist")} /> to
          unlock <Link page={get("Mercenaries", "Druid")} /> directly. You don't
          need this contract.
        </p>
      ) : (
        <p>
          There's no known way to get this in New Adventures.{" "}
          {rank && (
            <>
              {rank.bonusOnly
                ? "The Scholar's Tower only offers "
                : "The highest one you can get is "}
              <ItemLink id={rank.confirmed} />
              {rank.bonusOnly ? " (level 1), even at higher raid tiers." : "."}
            </>
          )}
          {kind === "exchange" && (
            <>
              With <ItemLink id="Offering" />, which you can farm, you can trade
              25,000 gold for 1,000 Ancient Artifacts.
            </>
          )}
          {kind === "ritual" && (
            <>
              <Link
                page={get("Recipes", "EnchantmentBlessing")}
                label="Craft Blessing"
              />{" "}
              for the same +50% buff duration at a lower cost. See{" "}
              <ItemLink id="RecipeEnchantmentBlessing" /> for the scroll.
            </>
          )}
          {kind === "skill" && <>You can still try it in the party planner.</>}
        </p>
      )}
      {(owner || kind === "defaultRecipe" || kind === "raidUnlock") && (
        <small>
          There's no known way to get this{" "}
          {kind === "defaultRecipe" ? "scroll" : "contract"} in New Adventures.
        </small>
      )}
    </div>
  );
}
