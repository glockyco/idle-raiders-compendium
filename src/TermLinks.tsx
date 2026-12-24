import { get, product } from "./index.ts";
import { statUrl } from "./statGuide.ts";

// Some texts also serve search and previews, so they stay plain text. This
// links the first mention of everything in them that has a page.
const terms: Record<string, string> = {
  "Boss Enrage": get("Mechanics", "BossEnrage").path,
  "Stun Cry": product("SkillbookStunCry").path,
  Taunt: product("SkillbookTauntActive").path,
  "Remove Buffs": get("Raider Upgrades", "RemoveBuffsActive").path,
  "damage reduction": statUrl("ALL_DEFENSE_MODIFIER"),
  "energy regeneration": statUrl("ENERGY_REGENERATION"),
  "movement speed": statUrl("MOVEMENT_SPEED"),
  Inn: get("Buildings", "Inn").path,
  Well: get("Buildings", "Well").path,
  Obelisk: get("Buildings", "Obelisk").path,
  "Weapon Smith": get("Buildings", "WeaponForge").path,
  "Warrior Tent": get("Buildings", "WarriorTent").path,
  "Priest Tent": get("Buildings", "PriestTent").path,
  "Archer Tent": get("Buildings", "ArcherTent").path,
  "Mage Tent": get("Buildings", "MageTent").path,
  "Warrior Monument": get("Buildings", "WarriorMonument").path,
  "Increased energy points": product("PermanentUpgradeItem5").path,
  "Increased movement speed": product("PermanentUpgradeItem3").path,
  "Might of the Sealer": get("Sets", "SetOfTheSealer").path,
  "Brutal Axe": product("Tier2RareWarriorAxe").path,
};
const names = Object.keys(terms).sort((a, b) => b.length - a.length);
// Only stats can start a sentence with a capital letter or stand without one.
const pattern = new RegExp(
  "\\b(" +
    names
      .map((name) =>
        name.replace(/^[a-z]/, (c) => "[" + c + c.toUpperCase() + "]"),
      )
      .join("|") +
    ")\\b",
);

export function TermLinks({ text, here }: { text: string; here?: string }) {
  const seen = new Set([here]);
  return text.split(pattern).map((part, i) => {
    const path = terms[part] ?? terms[part[0]?.toLowerCase() + part.slice(1)];
    if (i % 2 === 0 || seen.has(path)) return part;
    seen.add(path);
    return (
      <a key={i} href={path}>
        {part}
      </a>
    );
  });
}
