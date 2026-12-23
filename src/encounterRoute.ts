import { enemy, get, type Page } from "./index.ts";
import { raids } from "./rules.ts";
import { armoryTier } from "./assignmentRules.ts";
import type { Plan } from "./io.ts";

export function encounterRoute(id: string) {
  const raid = raids.find((r) => id.startsWith(r.id + "-"));
  if (!raid) return;
  const type = id.slice(raid.id.length + 1);
  if (!raid.spawns.some((s) => s.type === type)) return;
  const groups = raid.groups.filter((g) => g.includes(type));
  const map = get("Raids", raid.id);
  return {
    map,
    guide: enemy(raid.id, type),
    mapUrl: map.path + "?enemy=" + encodeURIComponent(type),
    // A repeated type can belong to several encounters. Never guess its group.
    key: groups.length === 1 ? raid.id + "/" + groups[0][0] : undefined,
  };
}
export function plannerUrl(guide: Page) {
  return "/party/?encounter=" + encodeURIComponent(guide.id);
}
export function encounterFromSearch(search: string) {
  const id = new URLSearchParams(search).get("encounter");
  const route = id && encounterRoute(id);
  return route && route.key ? { ...route, key: route.key } : undefined;
}
export function activeAssignment(key: string, plan: Plan) {
  const raid = key.split("/")[0];
  return [key, raid, "Generic"].find(
    (k) => plan.party.armory >= armoryTier(k) && plan.loadouts[k],
  );
}
