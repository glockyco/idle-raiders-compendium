import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  achievement,
  achievements,
  almostThere,
  earned,
  type Achievement,
  type Near,
} from "./achievementProgress.ts";
import { readOn, shares } from "./achievementShare.ts";
import { ClearFilters } from "./ClearFilters";
import { GameWindow } from "./GameWindow";
import { get, product, type Page } from "./index.ts";
import { matcher, normalize } from "./matchText.ts";
import { achievementAnchor } from "./progression.ts";
import { ResultStatus } from "./ResultStatus";
import { fmt } from "./rules.ts";
import { Icon, Link, useSite } from "./ui";
import { useReferenceView } from "./useReferenceView";
import "./achievementGuide.css";

// What the game's own text leaves out.
const how: Record<string, ReactNode> = {
  TOWN_NAMED: "Click the name on your town's banner and choose a new one.",
  RAIDS_LOST_1: "Start a raid you can't win yet and let your whole party die.",
  ARCHIVE_RAID_SPEED_100: (
    <>
      Build the <Link plain page={get("Buildings", "EternalArchive")} />, clear
      the same raid 100 times and enter it again.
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
      Turn the Burned Out Seal into the Burning Seal.{" "}
      <Link plain page={get("Quests", "ReigniteTheSeal")} /> shows you how, but
      you don't need the quest.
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
  if (a.raid) return { page: get("Raids", a.raid) };
  if (a.merc) return { page: get("Mercenaries", a.merc) };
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
      return mechanic("Wisdom", "All upgrades");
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
const kinds = [
  "Raids",
  "Mercenaries",
  "Levels and farming",
  "Resets",
  "Town and gear",
] as const;
type Kind = (typeof kinds)[number] | "Hidden";
function kind(a: Achievement): Kind {
  if (a.hidden) return "Hidden";
  if (a.raid) return "Raids";
  if (a.merc) return "Mercenaries";
  switch (a.stat) {
    case "RAID_CLEARS_CRYPT":
      return "Raids";
    case "ADVENTURES_COMPLETE":
    case "EXPERTISE_LEVEL":
      return "Mercenaries";
    case "RAIDER_LEVEL":
    case "FARM_LEVEL":
    case "MONSTERS_DEFEATED":
      return "Levels and farming";
    case "RESETS":
    case "RESET_ARTIFACTS":
      return "Resets";
  }
  switch (a.id) {
    case "RAIDS_LOST_1":
    case "ARCHIVE_RAID_SPEED_100":
      return "Raids";
    case "RESETS_1":
    case "WISDOM_BOUGHT_1":
      return "Resets";
  }
  return "Town and gear";
}
const share = (a: Achievement) => {
  const n = shares[a.id] ?? 0;
  return (n < 1 ? fmt(n) : Math.round(n)) + "%";
};
const month = new Date(readOn + "T12:00:00Z").toLocaleDateString("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function Card({
  id,
  now,
  note,
  missing,
  anchor,
  reveal,
}: Near & { missing?: boolean; anchor?: string; reveal?: () => void }) {
  const a = achievement(id),
    page = reveal ? undefined : help(a);
  // The task already names the raid or the mercenary.
  const direct = a.raid || a.merc;
  return (
    <li
      id={anchor}
      tabIndex={anchor ? -1 : undefined}
      data-missing={missing || undefined}
    >
      <Icon id={reveal ? "ach-hidden" : a.icon} />
      <div>
        <strong>
          {reveal ? "Hidden achievement" : a.title}
          <small>{share(a)}</small>
        </strong>
        {reveal ? (
          <button onClick={reveal}>Show how to get it</button>
        ) : (
          <span>
            {page && direct ? (
              <HelpLink {...page} label={a.text} />
            ) : (
              (note ?? how[id] ?? a.text)
            )}
          </span>
        )}
        {now !== undefined && (
          <span className="achBar">
            <i style={{ width: (100 * now) / a.max! + "%" }} />
            <b>
              {fmt(now)} of {fmt(a.max!)}
            </b>
          </span>
        )}
        {page && !direct && <HelpLink {...page} />}
      </div>
    </li>
  );
}

export function AchievementGuide() {
  const { stock } = useSite();
  const saved = stock?.progress?.achievements;
  const got = saved ? earned(saved) : new Set<string>();
  const near = stock ? almostThere(stock) : [];
  const input = useRef<HTMLInputElement>(null);
  const [shown, show] = useState<string[]>([]);
  const [{ query, group, status }, change] = useReferenceView("achievements", {
    query: "",
    group: "",
    status: "",
  });
  // Mark the achievement a shared link leads to.
  useEffect(() => {
    if (location.hash.startsWith("#achievement-"))
      document
        .getElementById(location.hash.slice(1))
        ?.focus({ preventScroll: true });
  }, []);
  const secret = (a: Achievement) =>
    !!a.hidden && !got.has(a.id) && !shown.includes(a.id);
  const matches = matcher(query);
  const list = achievements.filter(
    (a) =>
      (!group || kind(a) === group) &&
      (!saved || !status || got.has(a.id) === (status === "done")) &&
      (secret(a)
        ? !query.trim() || normalize(query) === normalize(a.title)
        : matches(a.title + " " + a.text)),
  );
  const filtered = !!(query || group || status);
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
        {near.length > 0 && !filtered && (
          <>
            <h2>Almost there</h2>
            <ul className="achList achNear">
              {near.map((n) => (
                <Card key={n.id} {...n} />
              ))}
            </ul>
          </>
        )}
        <div className="achFilter">
          <input
            ref={input}
            type="search"
            aria-label="Search achievements"
            placeholder="Name or task"
            value={query}
            onChange={(e) => change({ query: e.target.value })}
          />
          <select
            aria-label="Kind"
            value={group}
            onChange={(e) => change({ group: e.target.value })}
          >
            <option value="">All achievements</option>
            {[...kinds, "Hidden"].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
          {saved && (
            <select
              aria-label="Imported save"
              value={status}
              onChange={(e) => change({ status: e.target.value })}
            >
              <option value="">Missing and done</option>
              <option value="missing">Missing</option>
              <option value="done">Done</option>
            </select>
          )}
          {filtered && (
            <ClearFilters
              input={input}
              clear={() => change({ query: "", group: "", status: "" })}
            />
          )}
        </div>
        <p className="achNote">
          The percentage shows how many Steam players have it ({month}).
        </p>
        <ResultStatus visible={!list.length}>
          {list.length
            ? list.length + (list.length === 1 ? " match" : " matches")
            : "No matching achievements."}
        </ResultStatus>
        {[...kinds, "Hidden" as const].map((name) => {
          const part = list.filter((a) => kind(a) === name);
          if (!part.length) return null;
          return (
            <div key={name}>
              <h2>
                {name}
                <small>
                  {saved && !status
                    ? part.filter((a) => got.has(a.id)).length +
                      " of " +
                      part.length
                    : part.length}
                </small>
              </h2>
              <ul className="achList">
                {part.map((a) => (
                  <Card
                    key={a.id}
                    id={a.id}
                    anchor={achievementAnchor(a.title)}
                    missing={!!saved && !got.has(a.id)}
                    reveal={
                      secret(a) ? () => show([...shown, a.id]) : undefined
                    }
                  />
                ))}
              </ul>
            </div>
          );
        })}
      </GameWindow>
    </>
  );
}
