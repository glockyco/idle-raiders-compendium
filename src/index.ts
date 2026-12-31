import { topics } from "./topics.ts";
import { hotkeys } from "./hotkeyList.ts";
import { matcher } from "./matchText.ts";
import { upgradeEffects } from "./raiderUpgrades.ts";
import { createSearch } from "./search.ts";
import { productSearch } from "./productSearch.ts";
import { encounterTypes, orderedRaids as raids } from "./fightOrder.ts";
import { abilityTerms } from "./enemyGuide.ts";
import {
  data,
  mercs,
  items,
  sets,
  setBonuses,
  classes,
  enemyName,
  pretty,
} from "./rules.ts";
import { groups, directory } from "./directories.ts";
export { groups, directory };
export const icons: Record<string, string> = {
  Warrior: "Warrior",
  Mage: "mage",
  Archer: "archer",
  Priest: "priest",
};
export const cleaver = "Tier7UncommonWarriorSword",
  holy = "HolyOrderChurchWarriors",
  brian = "HolyWarrior";
export type Page = {
  id: string;
  name: string;
  section: string;
  path: string;
  icon: string;
  // Items only. The game colors their slots by rarity.
  rarity?: string;
  terms: string;
  context?: string;
};
export const pages: Page[] = [],
  byKey = new Map<string, Page>(),
  paths = new Map<string, Page>();
function add(
  section: string,
  id: string,
  name: string,
  icon = "ui-" + groups[section],
  extra: string | (() => string) = "",
) {
  const path = directory(section) + id + "/";
  let terms: string | undefined;
  const page: Page = {
    id,
    name,
    section,
    path,
    icon,
    get terms() {
      const base = (terms ??= [
        name,
        id,
        section,
        typeof extra === "string" ? extra : extra(),
      ]
        .join(" ")
        .toLowerCase());
      return this.context ? base + " " + this.context.toLowerCase() : base;
    },
  };
  if (paths.has(path)) throw Error("Repeated " + path);
  pages.push(page);
  paths.set(path, page);
  byKey.set(section + "/" + id, page);
}
export const get = (section: string, id: string) =>
  byKey.get(section + "/" + id)!;
export const product = (id: string) =>
  get(
    items[id]?.kind ??
      (id.startsWith("MercBook") ? "Mercenary books" : "Items"),
    id,
  );
export const enemy = (raid: string, type: string) =>
  get("Enemies", raid + "-" + type);
for (const r of raids) {
  add(
    "Raids",
    r.id,
    r.name,
    "raid-" + r.id,
    [
      "tier " + r.tier,
      ...r.spawns.map((s) => enemyName(s.type)),
      ...r.spawns.flatMap((s) =>
        s.loot.map((l) => items[l.id]?.name ?? data.resources[l.id]?.name),
      ),
    ].join(" "),
  );
  for (const type of encounterTypes(r))
    add(
      "Enemies",
      r.id + "-" + type,
      enemyName(type),
      data.sprites.includes(type) ? "enemy-" + type : "ui-shield",
      r.name + " " + abilityTerms(type),
    );
}
for (const [k, f] of data.farms.entries())
  add(
    "Farms",
    f.mapKey,
    f.name,
    "farm-" + f.mapKey + ".webp",
    [
      // Some maps have names such as "ruthlessClan1".
      pretty(f.name).replace(/([a-z])(\d)/g, "$1 $2"),
      "level " + (k + 1),
      ...f.monsterTypes.map(enemyName),
      data.workers.some((w) => w.key === f.mapKey) ? "mine worker" : "",
      ...[
        f.drop,
        f.rewardItem,
        ...data.farmLoot.filter((l) => l.level === k + 1).map((l) => l.id),
      ].map((id) => id && (items[id]?.name ?? data.resources[id]?.name)),
    ].join(" "),
  );
for (const [id, t] of Object.entries(items))
  add(t.kind, id, t.name, id, () => productSearch(id).directory);
for (const [id, s] of Object.entries(sets))
  add(
    "Sets",
    id,
    s.name,
    s.ids[0],
    [
      ...s.ids.map((k) => items[k].name),
      ...setBonuses(s).map((b) => b.text),
    ].join(" "),
  );
for (const [id, t] of Object.entries(data.resources))
  if (id !== "QuestionMark")
    add(
      id.startsWith("MercBook") ? "Mercenary books" : "Items",
      id,
      t.name,
      id,
      () => productSearch(id).directory,
    );
for (const { id, section } of pages)
  if (product(id)?.section === section)
    product(id).rarity =
      (section === "Equipment" && items[id].rarity?.toLowerCase()) ||
      data.rarities[id] ||
      "normal";
for (const r of data.recipes) {
  add("Recipes", r.id, product(r.id).name, r.id);
  get("Recipes", r.id).rarity = product(r.id).rarity;
}
export const recruitmentKills = [10, 20, 35, 50, 65, 80, 95, 110, 125];
const objectives: Record<string, string> = {
  RallyYourRaiders:
    "Recruit 10 raiders. New ones join when you have an empty tent and enough farm kills.",
  ToArms: "Equip one item on any raider.",
  AquireKnowledge:
    "Equip a skillbook on any raider. The skills raiders start with don't count.",
  ClaimTheBurnedOutSeal:
    "Get the Burned Out Seal from Magadom in Chamber of the Sealer. If you already have a Burning Seal, that counts too.",
  FindDawnFortress:
    "Get the map from Skeletor in the Crypt and double-click it to unlock Dawn Fortress.",
  CommunionWithTheAncients:
    "Build the Temple of the Ancients and do a soft reset.",
  FindStrangeDeviceSchematics:
    "Clear Castle of the Undying, with all three bosses, in under 60 seconds.",
};
export function questObjective(q: (typeof data.quests)[number]) {
  if (q.raider) {
    const kills = recruitmentKills[Number(q.id.slice("HireRaider".length)) - 2];
    if (kills)
      return "Reach " + kills + " kills on farms and have an empty tent.";
  }
  return objectives[q.id] ?? q.description;
}
for (const q of data.quests)
  add(
    "Quests",
    q.id,
    q.title || pretty(q.id),
    q.scroll
      ? "ProphecyScroll" + q.id
      : q.raid
        ? get("Raids", q.raid)?.icon
        : "ui-book",
    questObjective(q),
  );
for (const c of classes) add("Classes", c, c, "ui-" + icons[c]);
for (const id of mercs)
  add(
    "Mercenaries",
    id,
    (data.mercNames as Record<string, string>)[id],
    "merc-" + id,
    pretty(id),
  );
for (const b of data.buildings)
  add(
    "Buildings",
    b.name.replaceAll(" ", ""),
    b.name,
    "town-" +
      (data.structures.find((s) => s.name === b.name)?.id.slice(12) ??
        b.name.replaceAll(" ", "")),
  );
for (const b of data.structures)
  if (!data.buildings.some((x) => x.name === b.name))
    add("Buildings", b.id.slice(12), b.name, "town-" + b.id.slice(12));
for (const b of data.smiths)
  add("Buildings", b.id, b.name, "town-" + b.id, b.description);
for (const g of data.guild)
  add(
    "Guild",
    g.key,
    g.name,
    (
      {
        fieldTraining: "ui-xp",
        shortcuts: "ui-raid",
        luckyCharms: "ui-ring",
        secondParty: "ui-party",
        guildDiscount: "ui-coin",
        cartographer: "ui-maps",
        haggling: "ui-merc",
        guildArmor: "ui-shield",
      } as Record<string, string>
    )[g.key],
  );
for (const a of data.automation)
  add(
    "Raider Upgrades",
    a.id,
    a.title,
    "ai-" + a.id,
    "automation AI upgrade " + upgradeEffects[a.id] + " " + a.description,
  );
for (let n = 0; n <= 16; n++)
  add(
    "Loot",
    String(n),
    n ? "Tier " + n + " world drops" : "World drops without a tier",
    "ui-coin",
  );
for (const t of data.traders)
  add(
    "Traders",
    t.id,
    t.id === "ScholarsTower" ? "Scholar's Tower" : t.id,
    t.id === "Merchant" ? "SummonMerchant" : "town-" + t.id,
  );
for (const t of topics)
  add(
    "Mechanics",
    t.id,
    t.title,
    t.icon,
    [
      t.summary,
      t.group,
      t.keywords ?? "",
      ...t.aliases,
      ...(t.id === "Hotkeys" ? hotkeys.flat(3) : []),
    ].join(" "),
  );
export function title(path: string) {
  if (path === "/goals/") return "My goals";
  if (path === "/about/") return "About";
  return (
    paths.get(path)?.name ??
    Object.keys(groups).find((s) => directory(s) === path) ??
    (path === "/party/"
      ? "Party planner"
      : path === "/library/"
        ? "Save library"
        : "Compendium")
  );
}
export const routes = [
  "/about/",
  "/",
  "/party/",
  "/library/",
  "/goals/",
  ...Object.keys(groups).map(directory),
  ...paths.keys(),
];
export type RaidDrop = { boss: Page; p: number; area: Page };
export const sources = new Map<string, RaidDrop[]>();
for (const r of raids)
  for (const type of encounterTypes(r))
    for (const l of r.spawns.find((s) => s.type === type)!.loot) {
      const rows = sources.get(l.id) ?? [];
      rows.push({ boss: enemy(r.id, type), p: l.p, area: get("Raids", r.id) });
      sources.set(l.id, rows);
    }

// Keep the game name intact. Qualify collisions where players choose a result.
const names = new Map<string, Page[]>();
for (const page of pages) {
  const key = page.section + "/" + page.name;
  const group = names.get(key) ?? [];
  group.push(page);
  names.set(key, group);
}
for (const group of names.values()) {
  if (group.length < 2) continue;
  for (const page of group) {
    const { id, section } = page;
    if (section === "Enemies") {
      const area = raids.find((r) => id.startsWith(r.id + "-"))!;
      const spawn = area.spawns.find((s) => id === area.id + "-" + s.type)!;
      const sameArea =
        group.filter((p) => p.id.startsWith(area.id + "-")).length > 1;
      page.context =
        area.name +
        (sameArea
          ? " · " + spawn.damage.toLocaleString("en-US") + " base damage"
          : "");
    } else if (section === "Mercenary books") {
      page.context = data.mercBooks
        .filter((b) => b.id === id)
        .map((b) => (data.mercNames as Record<string, string>)[b.owner])
        .join(", ");
    } else if (section === "Equipment") {
      page.context =
        new Set(group.map((p) => items[p.id].rarity)).size > 1
          ? items[id].rarity.toLowerCase()
          : sources.get(id)?.[0]?.area.name;
    }
  }
}
const index = createSearch(pages, get);
export const { searchPages, findPages } = index;
/** Lists that hold more matches than the search shows. */
export function fullLists(query: string, shown: Page[]) {
  const matches = matcher(query);
  return Object.keys(groups).flatMap((section) => {
    const listed = shown.filter((p) => p.section === section).length;
    if (!listed) return [];
    const count = pages.filter(
      (p) => p.section === section && matches(p.terms),
    ).length;
    return count > listed
      ? [
          {
            section,
            count,
            path: directory(section) + "?q=" + encodeURIComponent(query.trim()),
          },
        ]
      : [];
  });
}
const pending = index.prepare();
export function warmSearch() {
  const { port1, port2 } = new MessageChannel();
  function stop() {
    port1.close();
    port2.close();
  }
  port1.onmessage = () => {
    const start = performance.now();
    do {
      if (pending.next().done) return stop();
    } while (performance.now() - start < 5);
    port2.postMessage(null);
  };
  port2.postMessage(null);
  return stop;
}
