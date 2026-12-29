import avatar from "./wow-much.webp?url";
import { SectionLinks } from "./SectionLinks";

import { moveFocus } from "./keyboard";
import { useEffect, useRef, useState } from "react";
import { paths, type Page } from "./index.ts";
import { Icon, Link } from "./ui";
import { data, gameVersion } from "./rules";
import "./navigation.css";

const sites = {
  afallon: "Afallon",
  "ancient-kingdoms": "Ancient Kingdoms",
  ardenfall: "Ardenfall",
  erenshor: "Erenshor",
  "the-bloodline": "The Bloodline",
};
const logos = import.meta.glob<string>("./partners/*.webp", {
  eager: true,
  import: "default",
  query: "?url",
});
const steam = "https://store.steampowered.com/app/5267090/";
const discord = "https://discord.gg/VMudhYUhMD";
const support = "https://ko-fi.com/wowmuch";
function Mug() {
  return (
    <svg
      className="mug"
      aria-hidden="true"
      width="21"
      height="17"
      viewBox="0 0 24 19"
    >
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M1 2h17a6 6 0 010 12h-1c-.6 2-2 3-4 3H5a4 4 0 01-4-4zm16 3v6h1a3 3 0 000-6z"
      />
      <path
        fill="#f34151"
        d="M9 14 4.7 9.6C2 6.4 6 3.2 9 6.2c3-3 7 .2 4.3 3.4Z"
      />
    </svg>
  );
}
function SupportLink() {
  return (
    <a className="support" href={support}>
      <Mug />
      Support on Ko-fi&nbsp;↗
    </a>
  );
}
const historyKey = "new-adventures.recent";
function recentPages(): Page[] {
  try {
    const list = JSON.parse(sessionStorage.getItem(historyKey) ?? "[]");
    return list
      .map((path: string) => paths.get(path))
      .filter(Boolean)
      .slice(0, 5);
  } catch {
    return [];
  }
}
export function rememberPage(page: Page) {
  try {
    sessionStorage.setItem(
      historyKey,
      JSON.stringify(
        [
          page.path,
          ...recentPages()
            .map((p) => p.path)
            .filter((path) => path !== page.path),
        ].slice(0, 5),
      ),
    );
  } catch {
    /* Browsing also works without storage. */
  }
}

function useHeaderMenu(path: string) {
  const [open, toggle] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => toggle(false), [path]);
  useEffect(() => {
    if (!open) return;
    function away(e: Event) {
      if (!root.current?.contains(e.target as Node)) toggle(false);
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        toggle(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("focusin", away);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  function onKeyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    toggle(true);
    requestAnimationFrame(() =>
      Array.from(
        root.current?.querySelectorAll<HTMLElement>(
          ":scope > div a, :scope > div button",
        ) ?? [],
      )
        .filter((a) => a.offsetWidth)
        .at(e.key === "ArrowDown" ? 0 : -1)
        ?.focus(),
    );
  }
  return { root, trigger, open, toggle, onKeyDown };
}

export function HistoryButton({ open }: { open: () => void }) {
  return (
    <button
      className="historyButton"
      aria-haspopup="dialog"
      aria-label="Recently viewed"
      onClick={open}
    >
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 4v5h5M3.6 9a9 9 0 1 1 .6 7.5M12 7v5l3 2" />
      </svg>
    </button>
  );
}
export function RecentlyViewed({
  path,
  close,
}: {
  path: string;
  close: () => void;
}) {
  const recent = recentPages().filter((p) => p.path !== path);
  return (
    <div id="recent-pages" onKeyDown={moveFocus}>
      {recent.length ? (
        <>
          {recent.map((page) => (
            <Link key={page.path} page={page} />
          ))}
          <button
            onClick={() => {
              try {
                sessionStorage.removeItem(historyKey);
              } catch {}
              close();
            }}
          >
            Clear history
          </button>
        </>
      ) : (
        <p>Other pages you visit in this tab will appear here.</p>
      )}
    </div>
  );
}

export function Browse({ path, saved }: { path: string; saved: boolean }) {
  const { root, trigger, open, toggle, onKeyDown } = useHeaderMenu(path);
  return (
    <div ref={root} className="browseMenu">
      <button
        onKeyDown={onKeyDown}
        ref={trigger}
        aria-expanded={open}
        aria-controls="sections"
        onClick={() => toggle(!open)}
      >
        <span className="wideLabel">Browse</span>
        <span className="shortLabel">Menu</span>
        <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
          <path
            d={open ? "m3 10 5-5 5 5" : "m3 6 5 5 5-5"}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
      </button>
      <div
        onKeyDown={moveFocus}
        id="sections"
        hidden={!open}
        onClick={(e) => {
          if ((e.target as Element).closest("a")) toggle(false);
        }}
      >
        {open && (
          <div className="mobileLinks">
            {path !== "/goals/" && (
              <a className="editGoals" href="/goals/">
                Edit goals
              </a>
            )}
            <a href="/party/">
              <Icon id="ui-Warrior" />
              Party planner
            </a>
            <a href="/library/">
              <Icon id="ui-party" />
              {saved ? "My saves" : "Save library"}
            </a>
          </div>
        )}
        <SectionLinks path={path} />
        <div className="menuBase">
          <a href="/about/">About</a>
          <SupportLink />
        </div>
      </div>
    </div>
  );
}
export function Footer() {
  return (
    <footer className="siteFoot" aria-label="Idle Raiders Compendium">
      <div>
        <strong>Compendium</strong>
        <a href="/raids/">Raids</a>
        <a href="/equipment/">Equipment</a>
        <a href="/skills/">Skills</a>
        <a href="/party/">Party planner</a>
        <a href="/mechanics/">Mechanics</a>
        <a href="/about/">About</a>
        <a href="https://github.com/glockyco/idle-raiders-compendium">
          Code on GitHub&nbsp;↗
        </a>
      </div>
      <div>
        <strong>Game &amp; community</strong>
        <a href={steam}>Idle Raiders on Steam&nbsp;↗</a>
        <a href={discord}>Game Discord&nbsp;↗</a>
        <a href="https://steamcommunity.com/app/5267090/guides/">
          Steam guides&nbsp;↗
        </a>
        <SupportLink />
      </div>
      <div className="otherSites">
        <strong>
          <a href="https://compendiums.org/">Other compendiums</a>
        </strong>
        {Object.entries(sites).map(([id, name]) => (
          <a key={id} href={"https://" + id + ".compendiums.org/"}>
            <img
              width="21"
              height="21"
              loading="lazy"
              alt=""
              src={logos["./partners/" + id + ".webp"]}
            />
            {name}
          </a>
        ))}
      </div>
      <p>
        Idle Raiders: Second Run · New Adventures · Game version&nbsp;
        {gameVersion} (Steam)
        <span>
          Unofficial fan project. Steam edition by Snob&nbsp;Entertainment.
          Original game by Pit&nbsp;Forest.
        </span>
      </p>
    </footer>
  );
}
export function About() {
  return (
    <article className="aboutPage">
      <h1>About the compendium</h1>
      <div className="aboutIntro">
        <div className="aboutAuthor">
          <img src={avatar} alt="" width="96" height="96" />
          <div>
            <p>
              Hi, I'm <strong>WoW_Much</strong>. I made this wiki for{" "}
              <a href={steam}>Idle Raiders: Second Run</a>.
            </p>
            <p>I hope you enjoy using it as much as I enjoyed making it!</p>
          </div>
        </div>
        <div className="archiveScene" aria-hidden="true">
          {[
            "AncientOak",
            "ScholarsTower",
            "BlossomTree",
            "EternalArchive",
            "RedMaple",
            "Inn",
            "AncientOak",
          ].map((name, i) => (
            <img key={i} alt="" src={"/art/town-" + name + ".png"} />
          ))}
        </div>
      </div>
      <div className="aboutBody">
        <div>
          <h2>Where the numbers come from</h2>
          <p>
            I extract the maps, item stats and loot tables from the Steam game
            files. When a description leaves something out, I check the code and
            run test fights to see what actually happens.
          </p>
          <p>
            This wiki covers New Adventures on Steam, version&nbsp;{gameVersion}{" "}
            (build {data.build}). Legacy mode uses different rules.
          </p>
          <h2>What happens to my save?</h2>
          <p>
            You can browse without one. If you{" "}
            <a href="/library/">import a save</a>, your browser keeps a local
            copy. The file never leaves your device, and nothing you do here
            changes your game.
          </p>
        </div>
        <aside>
          <h2>Get in touch</h2>
          <p>
            Couldn't find an answer? I'd love to know what you were looking for
            so I can add it to the site.
          </p>
          <p>
            If you spot a mistake, please send me the page link and tell me what
            you saw in the game.
          </p>
          <a
            href="https://ancient-kingdoms.compendiums.org/contact"
            rel="noreferrer"
          >
            Message wow_much on Discord&nbsp;↗
          </a>
          <p>
            <a href="https://compendiums.org/">
              Explore my other compendiums&nbsp;↗
            </a>
          </p>
        </aside>
      </div>
      <div className="aboutCredits">
        <p>
          Unofficial fan project. Game artwork comes from the Steam edition by
          Snob&nbsp;Entertainment, based on the original game by
          Pit&nbsp;Forest.
        </p>
        <SupportLink />
      </div>
    </article>
  );
}
