import { RaidDropPreview } from "./RaidDropPreview";
import { GlobalSearch } from "./GlobalSearch";
import { SectionLinks } from "./SectionLinks";
import { bossTypes } from "./fightOrder.ts";
import { checklist } from "./checklist";
import { ChecklistPanel } from "./ChecklistPanel";
import { moveFocus } from "./keyboard";
import { useEffect, useState } from "react";
import { get, enemy } from "./index.ts";
import { orderedRaids as raids } from "./fightOrder.ts";
import { gameVersion, type Raid } from "./rules.ts";
import { Icon, Link, useSite } from "./ui";
import "./home.css";

const streets = [
  [
    "AncientOak",
    "Inn",
    "RedMaple",
    "RedChurchCathedral",
    "Cypress",
    "Market",
    "GoldenTree",
  ],
  [
    "BlossomTree",
    "TownHall",
    "Cypress",
    "ScholarsTower",
    "PlumTree",
    "MercenaryGuild",
    "AncientOak",
  ],
];
function Village({ side }: { side: number }) {
  return (
    <div className={"village village" + side}>
      {streets[side].map((id) => {
        const b = get("Buildings", id);
        return (
          <a key={id} href={b.path} aria-label={b.name}>
            <img src={"/art/" + b.icon + ".png"} alt="" />
          </a>
        );
      })}
    </div>
  );
}
function RaidPreview({ r }: { r: Raid }) {
  const bosses = bossTypes(r);
  const path = get("Raids", r.id).path;
  return (
    <article className="raidPreview">
      <a href={path} className="raidPicture" data-no-preview="">
        <img
          src={"/art/" + r.id + (r.id === "Crypt" ? ".png" : ".webp")}
          alt=""
        />
        <strong>{r.name}</strong>
      </a>
      <div className="raidFaces">
        {bosses.map((k) => (
          <Link key={k} page={enemy(r.id, k)} />
        ))}
      </div>
      <RaidDropPreview raid={r} />
    </article>
  );
}
const tiers = [...new Set(raids.map((r) => r.tier))].sort((a, b) => a - b);
function RaidBrowser() {
  const [tier, select] = useState(1);
  useEffect(() => {
    const n = history.state?.homeTier;
    if (tiers.includes(n)) select(n);
  }, []);
  return (
    <div className="tierExplorer">
      <div className="between">
        <h2>Raids by tier</h2>
        <a href="/raids/">All {raids.length} raids&nbsp;→</a>
      </div>
      <div
        className="tierSwitch"
        role="group"
        onKeyDown={moveFocus}
        aria-label="Raid tier"
      >
        {tiers.map((n) => (
          <button
            key={n}
            aria-label={"Tier " + n}
            aria-pressed={tier === n}
            onClick={() => {
              select(n);
              history.replaceState({ ...history.state, homeTier: n }, "");
            }}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="raidGallery" aria-live="polite">
        {raids
          .filter((r) => r.tier === tier)
          .map((r) => (
            <RaidPreview r={r} key={r.id} />
          ))}
      </div>
      <Link
        page={get("Loot", String(tier))}
        label={"Tier " + tier + " loot pool\u00a0→"}
      />
    </div>
  );
}
function PartyLinks({ groups }: { groups?: ReturnType<typeof checklist> }) {
  const { p, stock, focusEditor } = useSite();
  return (
    <aside className="partyLinks" id="party-progress" tabIndex={-1}>
      <h2>Party planner</h2>
      <small>
        {stock && (stock.progress?.raiderLevel ?? p.level) === p.level
          ? "Imported inventory"
          : "Draft"}{" "}
        · Level {p.level} · WAIR {p.wair}
      </small>
      <div className="homeRoster">
        {p.roster.map((r, i) => (
          <a
            key={i}
            href="/party/"
            aria-label={"Edit " + r.role + " in slot " + (i + 1)}
            onClick={() =>
              focusEditor({ index: i, slot: 0, tab: "Equipment", term: "" })
            }
          >
            <Icon id={get("Classes", r.role).icon} />
          </a>
        ))}
      </div>
      <div className="homeActions">
        <a className="primary" href="/party/">
          Edit party
        </a>
        <a href="/library/">{stock ? "My saves" : "Import save"}</a>
      </div>
      {groups && <ChecklistPanel groups={groups} />}
    </aside>
  );
}
export function Home({ hasDraft }: { hasDraft: boolean }) {
  const { p, stock, go } = useSite();
  const groups = stock ? checklist(p, stock) : undefined;

  return (
    <div className="wikiHome">
      <div className="townBanner">
        <Village side={0} />
        <div className="townTitle">
          <h1>
            <img
              src="/art/idle-raiders-logo.png"
              width={600}
              height={210}
              alt="Idle Raiders: Second Run"
            />
            New Adventures Compendium
          </h1>
          <a href="/about/">Game version {gameVersion} (Steam)</a>
        </div>
        <Village side={1} />
      </div>
      <div className="homeLookup">
        <GlobalSearch go={go} placeholder="Search items, bosses, skills…" />
      </div>
      <p className="homeStart">
        <Icon id="ui-party" />
        New to the game?{" "}
        <a href={get("Mechanics", "Start").path}>Beginner's guide</a>
      </p>
      <nav className="homeShortcuts" aria-label="Quick links">
        <a href="/party/">{hasDraft ? "Edit party" : "Party planner"}</a>
        {groups?.size ? (
          <a href="#party-progress">Progress</a>
        ) : (
          <a href="/library/">{stock ? "My saves" : "Import save"}</a>
        )}
      </nav>
      <nav
        className="topicIndex"
        aria-label="Compendium sections"
        id="guides"
        tabIndex={-1}
      >
        <SectionLinks />
      </nav>
      <div className="homeBody">
        <RaidBrowser />
        {hasDraft && <PartyLinks groups={groups} />}
      </div>
    </div>
  );
}
