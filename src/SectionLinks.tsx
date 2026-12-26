import { brian, directory, get, groups, pages } from "./index";
import { Icon } from "./ui";

const counts = new Map(
  Object.keys(groups).map((k) => [
    k,
    pages.filter((t) => t.section === k).length,
  ]),
);
export const symbols: Record<string, string> = {
  Raids: "raid-Crypt",
  Enemies: "enemy-skeletor",
  Farms: "enemy-slimey",
  Loot: "ui-coin",
  Equipment: "AncientSword",
  Sets: "Tier9WarriorSetItem1",
  Skills: "SkillbookGreatHeal",
  Mercenaries: "merc-" + brian,
  "Mercenary books": "MercBookBloodLust",
  Buildings: "town-TownHall",
  Guild: "town-MercenaryGuild",
  Traders: "town-Market",
  Recipes: "town-WeaponSmith",
  Classes: "ui-Warrior",
};

export function sectionIcon(section: string) {
  return symbols[section] ?? "ui-" + groups[section];
}

function mechanic(id: string, label?: string) {
  const page = get("Mechanics", id);
  return { href: page.path, label: label ?? page.name, icon: page.icon };
}
const sections = [
  {
    label: "Raids & farming",
    theme: "cave",
    art: ["enemy-dragonling"],
    primary: ["Raids", "Enemies", "Farms", "Loot"],
    details: [mechanic("Workers", "Mine workers"), mechanic("Offline")],
  },
  {
    label: "Gear & crafting",
    theme: "forge",
    art: ["FrozenCoastWarriorFrozenShield", "FireTingedSword"],
    primary: ["Equipment", "Sets", "Items", "Recipes"],
    details: ["Traders", mechanic("WAIR", "WAIR costs")],
  },
  {
    label: "Party",
    theme: "party",
    art: ["merc-Ranger", "merc-HolyWarrior", "merc-Necromancer"],
    primary: ["Classes", "Skills", "Mercenaries", "Mercenary books"],
    details: [
      mechanic("Adventures", "Adventures"),
      "Raider Upgrades",
      mechanic("Stats"),
    ],
  },
  {
    label: "Progression",
    theme: "town",
    art: ["town-TempleoftheAncients", "town-ScholarsTower"],
    primary: [
      "Quests",
      "Buildings",
      "Guild",
      mechanic("Wisdom", "Ancient Wisdom"),
    ],
    details: [
      mechanic("Achievements", "Achievements"),
      mechanic("Reset", "Soft reset"),
      "Mechanics",
    ],
  },
];
const navigation = sections.map(({ label, theme, art, primary, details }) => ({
  label,
  theme,
  art,
  links: [...primary, ...details].map((entry, index) => ({
    detail: index >= primary.length,
    ...(typeof entry === "string"
      ? {
          href: directory(entry),
          label: entry,
          icon: sectionIcon(entry),
          count: counts.get(entry),
        }
      : { ...entry, count: undefined }),
  })),
}));
const destinations = new Set(
  navigation.flatMap((s) => s.links.map((link) => link.href)),
);
export function SectionLinks({ path }: { path?: string }) {
  const Heading = path === undefined ? "h2" : "strong";
  const active =
    path && destinations.has(path) ? path : path?.match(/^\/[^/]+\//)?.[0];
  return navigation.map(({ label, links, art, theme }) => (
    <div key={label}>
      <Heading>
        {path === undefined && (
          <span className="topicArt" data-theme={theme} aria-hidden="true">
            {art.map((id) => (
              <img key={id} src={"/art/" + id + ".png"} alt="" />
            ))}
          </span>
        )}
        <span>{label}</span>
      </Heading>
      {links.map((link) => (
        <a
          key={link.href}
          href={link.href}
          className={
            path === undefined && link.detail
              ? "topicDetail"
              : active === link.href
                ? "current"
                : undefined
          }
        >
          {(path !== undefined || !link.detail) && <Icon id={link.icon} />}
          <span>{link.label}</span>
          {path === undefined && link.count !== undefined && (
            <small>{link.count}</small>
          )}
        </a>
      ))}
    </div>
  ));
}
