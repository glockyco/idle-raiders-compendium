import { useState, type ReactNode } from "react";
import {
  achievement,
  achievements,
  almostThere,
  earned,
  type Achievement,
  type Near,
} from "./achievementProgress.ts";
import { readOn, shares } from "./achievementShare.ts";
import { GameWindow } from "./GameWindow";
import { get, product, type Page } from "./index.ts";
import { fmt } from "./rules.ts";
import { Icon, Link, useSite } from "./ui";
import "./achievementGuide.css";

// What the game's own text leaves out.
const how: Record<string, ReactNode> = {
  TOWN_NAMED: "Click the name on your town's banner and choose a new one.",
  RAIDS_LOST_1: "Start a raid you can't win yet and let your whole party die.",
  ARCHIVE_RAID_SPEED_100: (
    <>
      The <Link plain page={get("Buildings", "EternalArchive")} /> makes you 1%
      faster in a raid for each time you've cleared it. Clear the same raid 100
      times, then enter it again. If you pick the Crypt, you also get You
      Again?! Again.
    </>
  ),
  LIFE_STEAL_MISSILES_EQUIPPED: (
    <>
      Equip <Link plain page={product("SkillbookLifeStealMissile")} /> on a
      Priest.
    </>
  ),
  SEAL_REIGNITED: (
    <>
      Finish the quest <Link plain page={get("Quests", "ReigniteTheSeal")} />.
    </>
  ),
  FULL_BAG_SORTED: "Fill every slot of a bag, then sort it.",
};
const mechanic = (id: string, label: string) => ({
  page: get("Mechanics", id),
  label,
});
const building = (id: string) => ({ page: get("Buildings", id) });
// The page that helps with it.
type Help = { page?: Page; href?: string; label?: string };
function help(a: Achievement): Help | undefined {
  if (a.raid) return { page: get("Raids", a.raid), label: "Raid page" };
  if (a.merc)
    return { page: get("Mercenaries", a.merc), label: "How to unlock" };
  switch (a.stat) {
    case "RAIDER_LEVEL":
      return mechanic("RaiderLevels", "XP per level");
    case "FARM_LEVEL":
    case "MONSTERS_DEFEATED":
      return mechanic("Offline", "Where to farm");
    case "GOLD_OWNED":
      return mechanic("Offline", "What to farm");
    case "RESETS":
    case "RESET_ARTIFACTS":
      return mechanic("Reset", "When to reset");
    case "ADVENTURES_COMPLETE":
      return mechanic("Adventures", "Adventures");
    case "EXPERTISE_LEVEL":
      return mechanic("Expertise", "Expertise XP");
    case "RESEARCH_LEVEL":
      return mechanic("WAIR", "WAIR costs");
    case "ITEMS_EXTRACTED":
      return mechanic("SpareGear", "What you get");
    case "TAX_GOLD":
      return building("TownHall");
    case "RAID_CLEARS_CRYPT":
      return { page: get("Raids", "Crypt"), label: "Raid page" };
  }
  switch (a.id) {
    case "RAIDER_HOME_BUILT":
    case "RESETS_1":
      return mechanic("Start", "Beginner's guide");
    case "WISDOM_BOUGHT_1":
      return mechanic("Wisdom", "What to buy first");
    case "RUNESMITH_RECRUITED":
      return { page: get("Quests", "FindCrafterDwarf"), label: "Where he is" };
    case "ITEMS_CRAFTED_1":
    case "BOOKS_ENCHANTED_1":
      return building("CraftersShop");
    case "BEAST_SLAYER_BUILT":
      return { page: get("Recipes", "Beastslayer"), label: "Recipe" };
    case "ITEM_SET_COMPLETE":
      return { href: "/sets/", label: "All sets" };
    case "ARTIFACT_ITEM_EQUIPPED_1":
      return { href: "/equipment/?rarity=artifact", label: "All Artifacts" };
    case "ETERNAL_ARCHIVE_BUILT":
      return building("EternalArchive");
  }
}
const HelpLink = ({ href, page, label }: Help) =>
  href ? <a href={href}>{label}</a> : <Link plain page={page} label={label} />;
const bands: [string, number][] = [
  ["More than half of all players", 50],
  ["A quarter to a half", 25],
  ["One in ten to one in four", 10],
  ["Fewer than one in ten", 3],
  ["Almost nobody", 0],
];
const share = (a: Achievement) => {
  const n = shares[a.id] ?? 0;
  return (n < 1 ? fmt(n) : Math.round(n)) + "%";
};
const month = new Date(readOn + "T12:00:00Z").toLocaleDateString("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function NearRow({ id, now, note }: Near) {
  const a = achievement(id),
    page = help(a);
  return (
    <li>
      <Icon id={a.icon} />
      <div>
        <strong>{a.title}</strong>
        <span>{note ?? how[id] ?? a.text}</span>
        {now !== undefined && (
          <span className="achBar">
            <i style={{ width: (100 * now) / a.max! + "%" }} />
            <b>
              {fmt(now)} of {fmt(a.max!)}
            </b>
          </span>
        )}
        <small>
          {share(a)} have it
          {page && <HelpLink {...page} />}
        </small>
      </div>
    </li>
  );
}

export function AchievementGuide() {
  const { stock } = useSite();
  const saved = stock?.progress?.achievements;
  const got = saved ? earned(saved) : new Set<string>();
  const near = stock ? almostThere(stock) : [];
  const [chosen, choose] = useState("");
  const [shown, show] = useState<string[]>([]);
  // Start with one the player doesn't have yet.
  const pick = chosen
    ? achievement(chosen)
    : (achievements.find((a) => !got.has(a.id) && !a.hidden) ??
      achievements[0]);
  const secret = (a: Achievement) =>
    !!a.hidden && !got.has(a.id) && !shown.includes(a.id);
  const page = secret(pick) ? undefined : help(pick);
  return (
    <>
      {!saved && (
        <p>
          <a href="/library/">Import your save</a> to see which ones you have
          and which are almost done.
        </p>
      )}
      <GameWindow title="Achievements" className="achWindow">
        {saved && (
          <p className="achCount">
            <strong>{got.size}</strong> of {achievements.length}
            {got.size === achievements.length && " You have them all!"}
          </p>
        )}
        {near.length > 0 && (
          <>
            <h2>Almost there</h2>
            <ul className="achNext">
              {near.map((n) => (
                <NearRow key={n.id} {...n} />
              ))}
            </ul>
          </>
        )}
        <div className="achPick" role="status">
          <Icon id={secret(pick) ? "ach-hidden" : pick.icon} eager />
          <div>
            <strong>{secret(pick) ? "Hidden achievement" : pick.title}</strong>
            {secret(pick) ? (
              <button onClick={() => show([...shown, pick.id])}>
                Show how to get it
              </button>
            ) : (
              <span>{how[pick.id] ?? pick.text}</span>
            )}
          </div>
          <div className="achShare">
            <b>{share(pick)}</b>
            <small>of Steam players have it</small>
            {page && <HelpLink {...page} />}
          </div>
        </div>
        {bands.map(([name, least], i) => {
          const list = achievements.filter((a) => {
            const n = shares[a.id] ?? 0;
            return n >= least && (i === 0 || n < bands[i - 1][1]);
          });
          return (
            <div key={name}>
              <h2>
                {name}
                {saved && (
                  <small>
                    {list.filter((a) => got.has(a.id)).length} of {list.length}
                  </small>
                )}
              </h2>
              <div className="achGrid">
                {list.map((a) => {
                  const label = secret(a) ? "Hidden achievement" : a.title;
                  return (
                    <button
                      key={a.id}
                      title={label}
                      aria-label={
                        label + (saved && !got.has(a.id) ? ", missing" : "")
                      }
                      aria-pressed={a === pick}
                      data-missing={(saved && !got.has(a.id)) || undefined}
                      onClick={() => choose(a.id)}
                    >
                      <Icon id={secret(a) ? "ach-hidden" : a.icon} />
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </GameWindow>
      <p className="muted">Percentages from Steam, {month}.</p>
    </>
  );
}
