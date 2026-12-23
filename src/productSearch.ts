import { data, items } from "./rules.ts";
import { statTerms } from "./equipment.ts";
import { skillTerms } from "./skillEffects.ts";
import { counters, type Book } from "./counters.ts";

// Keep phrase order for both the global directory and the narrower slot picker.
const records = new Map<string, { directory: string; picker: string }>();
export function productSearch(id: string) {
  const cached = records.get(id);
  if (cached) return cached;
  const item = items[id];
  const text = (data.cards[id] ?? [])
    .filter((row) => row.part === "stat" || row.part === "desc")
    .map((row) => row.text);
  const stats = item && statTerms(item),
    skills = item && skillTerms(item);
  const directory = item
    ? [
        item.name,
        item.allowed.join(" "),
        item.rarity,
        item.description,
        ...text,
        item.mods.map((m) => m[0]).join(" "),
        stats,
        skills,
        counters[id as Book]?.terms,
      ]
    : [data.resources[id].description, ...text];
  const record = {
    directory: directory.join(" "),
    picker: item
      ? [item.name, item.description, stats, skills, ...text]
          .join(" ")
          .toLowerCase()
      : "",
  };
  records.set(id, record);
  return record;
}
