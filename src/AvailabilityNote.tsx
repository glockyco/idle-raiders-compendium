import { rankLimit } from "./bookRank.ts";
import { finding } from "./acquisition.ts";
import { get } from "./index.ts";
import { ItemLink, Link } from "./ui";
export function RitualAlternative() {
  return (
    <div className="availabilityNote">
      <p>
        No confirmed source for the Ritual recipe.{" "}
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
          <Link page={get("Recipes", "EnchantmentLuck")} /> recipe. You can
          craft it without finding this scroll.
        </p>
      ) : kind === "raidUnlock" ? (
        <p>
          Clear <Link page={get("Raids", "GreenHouseOfTheBotanist")} /> to
          unlock <Link page={get("Mercenaries", "Druid")} /> directly. You don't
          need this contract.
        </p>
      ) : (
        <p>
          No confirmed source in New Adventures.{" "}
          {rank && (
            <>
              {rank.bonusOnly
                ? "The Scholar's Tower only offers "
                : "The highest confirmed book is "}
              <ItemLink id={rank.confirmed} />
              {rank.bonusOnly ? " (level 1), even at higher raid tiers." : "."}
            </>
          )}
          {kind === "exchange" && (
            <>
              For a farmable alternative, <ItemLink id="Offering" /> exchanges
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
          {kind === "skill" && (
            <>You can still try this skill in an unrestricted draft.</>
          )}
        </p>
      )}
      {(owner || kind === "defaultRecipe" || kind === "raidUnlock") && (
        <small>
          No confirmed source for this{" "}
          {kind === "defaultRecipe" ? "scroll" : "contract"} in New Adventures.
        </small>
      )}
    </div>
  );
}
