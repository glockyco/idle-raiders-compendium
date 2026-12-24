import { get, product } from "./index.ts";
import type { data } from "./rules.ts";

type Quest = (typeof data.quests)[number];
export function rewardTarget(id: string) {
  if (id === "MaxActiveRaiderUpgrades")
    return {
      path: "/automation/",
      name: "+1 Raider Upgrade slot",
      icon: undefined,
      rarity: undefined,
    };
  const page =
    id === "AncientArtifacts"
      ? get("Mechanics", "Reset")
      : id === "TempleOfTheAncientsUnlock"
        ? get("Buildings", "TempleoftheAncients")
        : id === "MercenaryGuildUnlock"
          ? get("Buildings", "MercenaryGuild")
          : (get("Buildings", id) ?? get("Raids", id) ?? product(id));
  if (!page) throw new Error("Unmapped quest reward " + id);
  return {
    path: page.path,
    name: id === "AncientArtifacts" ? "Ancient Artifacts" : page.name,
    icon: page.icon,
    rarity: page.rarity,
  };
}

export function questRewards(q: Quest) {
  // These quest icons show the objective or an automatic unlock.
  const items = [
    "FindKeyToTheCrypt",
    "BuildTheBeastSlayer",
    "ExtractMaterials",
  ].includes(q.id)
    ? []
    : (q.items ?? []);
  const fixed = [...new Set([...items, ...(q.claimItems ?? [])])];
  return { fixed, choice: q.pick ?? [], gold: q.gold, raider: q.raider };
}
