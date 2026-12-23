import { items, data, bookStatValue, fmt } from "./rules.ts";

// Check changes to actual ability options even when the tooltip omits them.
const fields: Record<string, [string, string]> = {
  damageModifier: ["Damage modifier of triggered effect", "Damage"],
  healModifier: ["Healing modifier of triggered effect", "Healing"],
  probability: ["Chance to trigger", "Trigger chance"],
  generatedEnergySelf: ["Generated energy for self", "Energy for you"],
  generatedEnergyAllies: ["Generated energy for allies", "Energy for allies"],
  buffDuration: ["Duration of triggered buff", "Duration"],
  maxStacks: ["Maximum stacks of triggered buff", "Max stacks"],
  cooldown: ["Cooldown", "Cooldown"],
  cost: ["Cost to execute", "Cost"],
};

// Match the original game labels before translating them for readers.
const labels = new Map(Object.values(fields));
labels.set("Dice rolls rolled again per adventure", "Rerolls per adventure");
labels.set("Second Smite after", "Delay at normal speed");

export function displayedBookValue(label: string, value: string) {
  // The card lists the raw action delay. Smite scales it by cast time and speed.
  if (label === "Second Smite after") return "4 s · 3 s at Expertise 35";
  return bookStatValue(value);
}
labels.set("Maximum stacks", "Max stacks");
labels.set("Damage modifier", "Damage");
labels.set("Healing modifier", "Healing");
labels.set("Healing to himself", "Self-healing");
labels.set("Damage of allies", "Ally damage");
labels.set("Health of allies in his aura", "Ally health within the aura");

export function bookStatLabel(id: string, label: string) {
  if (label === "Cost to execute" && items[id]?.skill === "ArcaneBombardment")
    return "Extra cost";
  return labels.get(label) ?? label;
}

export function comparisonRows(ids: string[]) {
  const keys = new Set(ids.flatMap((id) => Object.keys(items[id].options)));
  return [...keys]
    .filter((key) => new Set(ids.map((id) => items[id].options[key])).size > 1)
    .map((key) => {
      if (
        key === "value" &&
        ids.every((id) => items[id].skill === "ShieldBlock")
      )
        return {
          key,
          label: "Damage reduction",
          values: ids.map(
            (id) => fmt(100 * (1 - items[id].options.value)) + "%",
          ),
        };
      const field = fields[key];
      if (!field)
        throw Error("Unreviewed skill option " + key + " in " + ids[0]);
      const [label] = field;
      return {
        key,
        label: bookStatLabel(ids[0], label),
        values: ids.map((id) => {
          const value = data.cards[id].find(
            (r) => r.part === "stat" && r.label === label,
          )?.value;
          if (!value) throw Error("Missing " + key + " for " + id);
          return bookStatValue(value)
            .replace(/ seconds?$/, " s")
            .replace(/(\.\d)0\b/, "$1");
        }),
      };
    });
}
