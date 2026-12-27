import { finding } from "./acquisition.ts";
import { bookStatLabel, displayedBookValue } from "./skillComparison.ts";
import { data, items, skillSummary } from "./rules.ts";
import { wisdom } from "./wisdom.ts";

export function bookStats(id: string) {
  return (
    data.cards[id]
      ?.filter((t) => t.part === "stat" && t.label && t.value)
      .map((t) => ({
        ...t,
        label: bookStatLabel(id, t.label!),
        value: displayedBookValue(t.label!, t.value!),
      })) ?? []
  );
}
export function bookEffect(id: string, text?: string) {
  // The game describes all three ranks as reductions, but the first two
  // replace Explosion Arrow's cost with a higher or identical value.
  if (
    id.startsWith("MercBookQuickShot") ||
    id.startsWith("MercBookLightDraw")
  ) {
    const mana = id.startsWith("MercBookQuickShot");
    const resource = mana ? "mana" : "focus";
    const skill = mana ? "Explosion Arrow" : "Focused Shot";
    const base = mana ? 75 : 100;
    const value = data.mercBooks
      .find((b) => b.id === id)
      ?.effects.find((e) => e.key === "cost")?.value;
    if (value === undefined) return text;
    if (value === base)
      return (
        skill + " still costs " + base + " " + resource + " with this book."
      );
    return (
      (value > base ? "Raises" : "Lowers") +
      " the " +
      resource +
      " cost of " +
      skill +
      " from " +
      base +
      " to " +
      value +
      "."
    );
  }
  if (id === "SkillbookBasicHeal")
    return "Heals an ally for 50 plus 5 times the raider's damage.";
  // Use the same verified targeting and stacking rules as the planner.
  if (
    [
      "ArcaneBombardment",
      "WarCry",
      "StunCry",
      "SavingThrow",
      "CleanseActive",
      "RemoveBuffsActive",
      "TauntActive",
      "CharmingShot",
    ].includes(items[id]?.skill ?? "")
  )
    return skillSummary(items[id]) + ".";
  return text;
}
export function bookDescription(id: string) {
  return bookEffect(
    id,
    data.cards[id]?.find((t) => t.part === "desc" && !t.text.startsWith('"'))
      ?.text,
  );
}
// Keep card and catalog descriptions consistent with New Adventures.
export function itemEffect(id: string, text?: string) {
  if (id === "HalloweenSoulOfGirl")
    return "Starts one run of King of the Pumpkin Patch, even outside Halloween. If the raid is on cooldown, you keep the soul.";
  if (finding(id) === "defaultRecipe")
    return "The runesmith already knows this recipe in New Adventures.";
  if (finding(id) === "raidUnlock")
    return "You can recruit the Druid without this contract in New Adventures.";
  if (finding(id) === "hiddenContract")
    return "This contract does not add anyone to the New Adventures hiring list.";
  if (finding(id) === "exchange") {
    const amount = exchangeGold[id];
    if (amount) return `Trades ${amount} gold for ${amount} Ancient Artifacts.`;
  }
  return text;
}
const exchangeGold: Record<string, string> = {
  GoldExchangeToken1: "1,000",
  GoldExchangeToken2: "10,000",
  GoldExchangeToken3: "50,000",
};
export function itemSummary(id: string) {
  if (wisdom[id]) return wisdom[id].description;
  const text =
    data.resources[id]?.description ||
    data.cards[id]?.find((t) => t.color === "#05c807")?.text;
  if (text && id !== "EquipmentStatUpgrade") return itemEffect(id, text);
  switch (id) {
    case "EquipmentStatUpgrade":
      return "Each rank improves most bonuses on your gear by 10%. A sword with +20 damage has +22 at rank 1 and +24 at rank 2.";
    case "EssenceOfRage":
      return "Use three with the Burned Out Seal while viewing the Chamber of the Seal.";
    case "EquipmentSet":
      return "Saves the gear, skills and skill order of your whole party.";
    case "RaiderSnapshot":
      return "Saves the gear, skills and skill order of one raider.";
    default:
      return data.cards[id]?.[1]?.text;
  }
}
