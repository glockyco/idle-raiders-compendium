import { ItemFrame, gearRows } from "./ItemCard";
import { availabilityLabel } from "./acquisition.ts";
import { ownedCopies } from "./inventory.ts";

import { upgradeEffects } from "./raiderUpgrades.ts";
import { questObjective, type Page, product, paths, get } from "./index.ts";
import {
  type Party,
  type Stock,
  data,
  items,
  sets,
  pieces,
  raids,
  fmt,
  enemyName,
} from "./rules.ts";
import { useSite } from "./ui";
import { useState, useEffect } from "react";
import { flushSync, createPortal } from "react-dom";
import { abilityDetails } from "./abilityPresentation.ts";
import { bossTypes } from "./fightOrder.ts";
import { BookCard } from "./BookCard";

function previewRow(host: HTMLElement, kind: string, text = "", color = "") {
  const row = document.createElement("div");
  row.className = "tip-" + kind;
  row.textContent = text;
  if (color) row.style.color = color;
  host.append(row);
  return row;
}
function previewIcon(host: HTMLElement, page: Page) {
  const img = document.createElement("img");
  img.alt = "";
  img.src = "/art/" + page.icon + (page.icon.endsWith(".webp") ? "" : ".png");
  host.append(img);
  return img;
}
function cardContext(id: string, p: Party, stock?: Stock) {
  const users = p.roster.flatMap((a, k) =>
    [...a.gear, ...a.skills].includes(id)
      ? [
          a.role +
            " " +
            p.roster.slice(0, k + 1).filter((r) => r.role === a.role).length,
        ]
      : [],
  );
  const note = [
    availabilityLabel(id),
    stock ? "Owned " + ownedCopies(stock, id) : "",
    stock?.reserved.includes(id) ? "Equipped by God’s Finger" : "",
    users.length ? "Equipped by " + users.join(", ") : "",
  ].filter(Boolean);
  return note.join(" · ");
}
export function LinkPreview({ route }: { route: string }) {
  const [card, setCard] = useState<{
    host: HTMLElement;
    content: React.ReactNode;
  }>();
  const { p, stock } = useSite();
  useEffect(() => {
    let request = 0;
    let delay = 0,
      timer = 0,
      active: HTMLElement | null = null;
    const tip = document.createElement("div");
    tip.id = "previewTip";
    tip.setAttribute("role", "tooltip");
    function hide() {
      request++;
      clearTimeout(timer);
      clearTimeout(delay);
      tip.remove();
      if (tip.classList.contains("gameCard")) setCard(undefined);
      active?.removeAttribute("aria-describedby");
      active = null;
    }
    function show(e: Event) {
      if (tip.contains(e.target as Node)) {
        clearTimeout(delay);
        return;
      }
      const a =
        e.target instanceof Element
          ? e.target.closest<HTMLElement>("a,[data-product]")
          : null;
      if (a?.closest("[data-no-preview]")) return hide();
      if (a === active && a) clearTimeout(delay);
      if (
        !a ||
        a === active ||
        (a instanceof HTMLAnchorElement && a.origin !== location.origin) ||
        a.closest("dialog,header,footer,nav,.crumb,.homeActions")
      )
        return;
      if (e instanceof PointerEvent && e.pointerType === "touch") return;
      if (e.type === "focusin" && !a.matches(":focus-visible")) return;
      hide();
      active = a;
      const current = request;
      timer = window.setTimeout(async () => {
        if (!a.isConnected) return hide();
        const path = a instanceof HTMLAnchorElement ? a.pathname : "";
        const page = a.dataset.product
            ? product(a.dataset.product)
            : paths.get(path),
          id = page?.id ?? "";
        if (!page || page.section === "Mechanics") return hide();
        tip.className = "";
        tip.replaceChildren();
        if (page === product(id) && data.cards[id]) {
          const gear = page.section === "Equipment";
          const book =
            page.section === "Skills" || page.section === "Mercenary books";
          let rows = data.cards[id];
          if (gear) {
            try {
              rows = await gearRows(id);
            } catch {
              if (current === request) hide();
              return;
            }
            if (current !== request || !a.isConnected) return;
          }
          const rank = Number(
            a.closest<HTMLElement>("[data-gear-rank]")?.dataset.gearRank ??
              p.wair,
          );
          const note = cardContext(id, p, stock);
          const host = document.createElement("div");
          tip.className = book
            ? "gameCard"
            : "gameCard " + (gear ? "gearTip" : "plainTip");
          tip.append(host);
          const content = book ? (
            <BookCard id={id} note={note} />
          ) : (
            <ItemFrame id={id} rows={rows} rank={rank} note={note} />
          );
          flushSync(() => setCard({ host, content }));
        } else {
          let name = page.name,
            icon = page.icon;
          let text: string = page.section;
          let previews: Page[] = [],
            detail = "";
          if (page?.section === "Enemies") {
            const raid = raids.find((r) => id.startsWith(r.id + "-"))!;
            const s = raid.spawns.find((s) => id === raid.id + "-" + s.type)!;
            const fragment =
              a instanceof HTMLAnchorElement ? a.hash.slice(1) : "";
            const move =
              fragment &&
              abilityDetails(s).find(
                (m) => m.fragment === fragment || m.alias === fragment,
              );
            if (move) {
              name = move.label;
              icon = move.icon ?? page.icon;
              text = [page.name, move.timing].filter(Boolean).join(" · ");
              detail = [
                move.description,
                move.avoidanceLimit &&
                  "Avoid Area of Effect Damage " + move.avoidanceLimit,
                move.damageText,
                move.avoidance &&
                  "Avoid Area of Effect Damage · " + move.avoidance,
                ...move.stats.slice(0, 3).map((s) => s.label + " " + s.value),
              ]
                .filter(Boolean)
                .join(" · ");
            } else {
              previews = [...new Set(s.loot.map((l) => product(l.id)))];
              detail =
                (data.abilities as Record<string, string[]>)[s.type]?.join(
                  " · ",
                ) ?? "";
              text =
                (s.kind === "boss" ? "Boss" : "Guard") +
                " · " +
                raid.name +
                " · " +
                fmt(s.maxHp) +
                " HP · " +
                fmt(s.damage) +
                " damage";
            }
          } else if (page?.section === "Raids") {
            const raid = raids.find((r) => r.id === id)!;
            previews = bossTypes(raid).map((type) =>
              get("Enemies", id + "-" + type),
            );
            text =
              "Tier " +
              raid.tier +
              " · " +
              previews.map((page) => page.name).join(" · ");
          } else if (page) {
            switch (page.section) {
              case "Sets":
                previews = sets[id].ids.map(product);
                text =
                  pieces(p, sets[id]) +
                  " / " +
                  sets[id].ids.length +
                  " equipped · " +
                  sets[id].ids.map((x) => product(x).name).join(" · ");
                break;
              case "Farms": {
                const k = data.farms.findIndex((f) => f.mapKey === id),
                  f = data.farms[k];
                text =
                  "Level " +
                  (k + 1) +
                  " · " +
                  f.monsterTypes.map(enemyName).join(" · ");
                break;
              }
              case "Recipes": {
                const r = data.recipes.find((t) => t.id === id)!;
                text = [
                  ...r.items.map((x) => x.count + " × " + product(x.item).name),
                  r.gold ? fmt(r.gold) + " gold" : "",
                  r.artifacts ? r.artifacts + " artifacts" : "",
                ]
                  .filter(Boolean)
                  .join(" · ");
                break;
              }
              case "Buildings": {
                const b = [...data.structures, ...data.smiths].find(
                  (t) => t.name === name,
                );
                text = b
                  ? [b.description, b.cost != null ? fmt(b.cost) + " gold" : ""]
                      .filter(Boolean)
                      .join(" · ")
                  : "Upgrade requirements and bonuses";
                break;
              }
              case "Guild":
                text = data.guild.find((t) => t.key === id)!.desc;
                break;
              case "Quests":
                text =
                  questObjective(data.quests.find((t) => t.id === id)!) ||
                  "Quest rewards and prerequisites";
                break;
              case "Traders":
                text =
                  data.traders.find((t) => t.id === id)!.ids.length +
                  " possible offers";
                break;
              case "Raider Upgrades":
                text = upgradeEffects[id];
                break;
              case "Mercenaries": {
                const level =
                    p.kits?.[id]?.level ?? stock?.kits?.[id]?.level ?? 1,
                  k = data.kits.find((k) => k.id === id)?.levels[level - 1];
                if (k)
                  text =
                    "Level " +
                    level +
                    " · " +
                    fmt(k.maxHp) +
                    " HP · " +
                    fmt(k.damage) +
                    " damage";
                break;
              }
              case "Classes": {
                const list = Object.values(items).filter((i) =>
                  i.allowed.includes(id),
                );
                text = ["Equipment", "Skills"]
                  .map(
                    (kind) =>
                      list.filter((t) => t.kind === kind).length +
                      " " +
                      (kind === "Skills" ? "skills" : "equipment options"),
                  )
                  .join(" · ");
                break;
              }
              case "Loot":
                previews = [
                  ...new Set(
                    data.buckets
                      .filter((t) => t.level === Number(id))
                      .map((t) => product(t.id)),
                  ),
                ];
                text =
                  raids
                    .filter((r) => r.tier === Number(id))
                    .map((r) => r.name)
                    .join(" · ") || "Reward chances across raids";
                break;
            }
          }
          const head = previewRow(tip, "head");
          if (page) previewIcon(head, { ...page, icon });
          const content = previewRow(head, "meta");
          previewRow(content, "name", name);
          previewRow(content, "details", text);
          if (detail) previewRow(tip, "ability", detail);
          if (previews.length) {
            const tray = previewRow(tip, "tray");
            for (const t of previews.filter(Boolean).slice(0, 7)) {
              const img = previewIcon(tray, t);
              img.alt = t.name;
            }
            if (previews.length > 7) tray.append("+" + (previews.length - 7));
          }
        }
        tip.style.removeProperty("max-height");
        tip.style.removeProperty("width");
        tip.scrollTop = 0;
        tip.style.left = tip.style.top = "0px";
        document.body.append(tip);
        // A balanced, wrapped name can leave empty space inside its grid cell.
        // Anchor to the rendered lines, keeping the pointer outside the card.
        let b = a.getBoundingClientRect();
        if (a.matches("a.entityLink")) {
          const range = document.createRange();
          range.selectNodeContents(a);
          const ink = range.getBoundingClientRect();
          if (
            ink.width &&
            (!(e instanceof MouseEvent) ||
              (e.clientX >= ink.left && e.clientX <= ink.right))
          )
            b = ink;
        }
        const note = a.nextElementSibling;
        const caption = note?.matches("small")
          ? note.getBoundingClientRect()
          : null;
        const hasCaption =
          caption && caption.top >= b.bottom && caption.height > 0;
        const bottom = hasCaption ? caption.bottom : b.bottom;
        const edge = 10,
          gap = 12,
          vw = document.documentElement.clientWidth,
          vh = document.documentElement.clientHeight;

        const right = vw - edge - b.right - gap,
          left = b.left - gap - edge;
        const above = b.top - gap - edge,
          below = vh - bottom - edge - gap;
        // Preserve the vertical path through lists when a narrower card fits.
        const lateral = Math.floor(Math.max(left, right));
        if (
          lateral >= 240 &&
          lateral < tip.offsetWidth &&
          tip.classList.contains("gearTip")
        ) {
          tip.style.width = lateral + "px";
          if (tip.scrollWidth > tip.clientWidth)
            tip.style.removeProperty("width");
        }
        const w = tip.offsetWidth;
        const side = lateral >= w;
        // A preview must never cover its trigger. On narrow screens reserve
        // space for the whole link and let long cards scroll within one side.
        const room = side ? vh - edge * 2 : Math.max(above, below);
        if (room < 90) return hide();
        const limit = Math.floor(Math.min(room, vh * 0.62));
        if (tip.offsetHeight > limit && tip.classList.contains("gearTip"))
          tip.classList.add("compactGear");
        tip.style.maxHeight = limit + "px";
        const h = tip.offsetHeight;
        const x = side
          ? right >= w
            ? b.right + gap
            : b.left - w - gap
          : Math.max(edge, Math.min(vw - w - edge, b.left));
        const y = side
          ? Math.max(
              edge,
              Math.min(vh - edge - h, hasCaption ? b.bottom - h : b.top - 8),
            )
          : above < h && below >= above
            ? bottom + gap
            : b.top - gap - h;
        tip.style.left = x + "px";
        tip.style.top = y + "px";
        a.setAttribute("aria-describedby", tip.id);
      }, 220);
    }
    function leave(e: Event) {
      if (!active) return;
      const next = (e as MouseEvent).relatedTarget;
      if (next instanceof Node && (active.contains(next) || tip.contains(next)))
        return;
      if (e.type === "focusout" || !tip.isConnected) return hide();
      clearTimeout(delay);
      delay = window.setTimeout(hide, 160);
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") hide();
    }
    const events = {
      pointerover: show,
      focusin: show,
      pointerout: leave,
      focusout: leave,
      click: hide,
      scroll: (e: Event) => {
        if (e.target !== tip) hide();
      },
      keydown: key,
    };
    for (const [k, f] of Object.entries(events))
      document.addEventListener(k, f as EventListener, true);
    return () => {
      hide();
      for (const [k, f] of Object.entries(events))
        document.removeEventListener(k, f as EventListener, true);
    };
  }, [route, p, stock]);
  return card ? createPortal(card.content, card.host) : null;
}
