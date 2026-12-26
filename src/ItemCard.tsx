import { useEffect, useState } from "react";
import { itemEffect, itemSummary } from "./ItemSummary.ts";
import { equipmentRows } from "./equipmentLayout.ts";
import { get, product } from "./index.ts";
import {
  data,
  items,
  sets,
  setEquipment,
  pieces,
  setBonuses,
  value,
} from "./rules.ts";
import { Icon, effect, useSite } from "./ui";

export type CardRows = (typeof data.cards)[string];
export async function gearRows(id: string) {
  const { default: previews } = await import("virtual:equipment-previews");
  return equipmentRows(previews, id, items[id].name, data.cards[id]);
}

// Direct entries hydrate with the same rows Astro used. In-app navigation
// shares the on-demand layout module with equipment link previews.
export function InlineItemCard({ id }: { id: string }) {
  const { initialCard } = useSite();
  const gear = items[id]?.kind === "Equipment";
  const [rows, setRows] = useState(initialCard ?? data.cards[id]);
  useEffect(() => {
    if (!gear || initialCard) return;
    let live = true;
    gearRows(id)
      .then((full) => {
        if (live) setRows(full);
      })
      .catch(() => {
        // Base stats and descriptions are still available in the catalog.
      });
    return () => {
      live = false;
    };
  }, [gear, id, initialCard]);
  return (
    <div className={"gameCard " + (gear ? "gearTip" : "plainTip")}>
      <ItemFrame id={id} rows={rows} />
    </div>
  );
}

function tone(color?: string) {
  return color === "#7d7dff"
    ? "#a8a8ff"
    : color === "#05c807"
      ? "#67df6b"
      : color;
}

export function ItemFrame({
  id,
  rows,
  rank,
  note,
}: {
  id: string;
  rows: CardRows;
  rank?: number;
  note?: string;
}) {
  const { p } = useSite();
  const item = items[id],
    gear = item?.kind === "Equipment",
    page = product(id);
  const title = rows.find((r) => r.part === "title");
  const stats = rows.filter((r) => r.part === "stat");
  const set = item?.set ? sets[item.set] : undefined;
  const setRow = rows.find((r) => r.part === "set");
  const count = set ? pieces(p, set) : 0;
  const equipped = set ? setEquipment(p) : new Set<string>();
  const mods =
    rank === undefined
      ? []
      : item?.mods.filter((m) => value(m, 0) !== value(m, rank));
  function line(row: CardRows[number], index: number) {
    const { part, color } = row;
    let text = row.text;
    if (part === "line" && color === "#05c807")
      text = itemEffect(id, text) ?? text;
    if (id === "EquipmentStatUpgrade" && text.startsWith("Current WAIR"))
      text = `WAIR rank ${p.wair} · +${p.wair * 10}%\nRank ${p.wair + 1} · +${(p.wair + 1) * 10}%\nApplies to most equipment bonuses and new enchantments.`;
    const price = part === "box" && text.match(/^(.*?)([0-9.,]+) Gold(.*)$/);
    return (
      <div
        key={index}
        className={"tip-" + (part === "head" ? "info" : part)}
        style={{ color: tone(color) }}
      >
        {price ? (
          <>
            {price[1]}
            <img src="/art/ui-coin.png" alt="Gold" />
            <span className="tip-price">
              {price[2]}
              {price[3]}
            </span>
          </>
        ) : (
          text
        )}
      </div>
    );
  }
  return (
    <div
      className="tip-frame"
      data-rarity={item?.rarity?.toLowerCase() ?? title?.plate ?? ""}
    >
      <div className="tip-title" style={{ color: title?.color }}>
        {title?.text || page.name}
      </div>
      {gear && (
        <div className="tip-head">
          <Icon id={page.icon} eager />
          <div className="tip-meta">
            {rows.filter((r) => r.part === "head").map(line)}
          </div>
        </div>
      )}
      {rows
        .filter((r) => ["line", "divider", "box"].includes(r.part))
        .map(line)}
      {!gear && rows.length === 1 && (
        <div className="tip-line">{itemSummary(id)}</div>
      )}
      {!!stats.length && (
        <div className="tip-sheet">
          <div className="tip-bar">
            {rank === undefined ? "Base stats" : "STATS"}
          </div>
          {stats.map((row, k) => {
            // The game uses German thousands and decimal separators.
            const n = row.value ?? "";
            return (
              <div key={k} className="tip-stat">
                {row.label}
                <span className="tip-value">
                  {/^[+-]?\d{1,3}(?:\.\d{3})*(?:,\d+)?%?$/.test(n)
                    ? n.replace(/[.,]/g, (c) => (c === "." ? "," : "."))
                    : n}
                </span>
              </div>
            );
          })}
        </div>
      )}
      {rows.filter((r) => r.part === "desc").map(line)}
      {set && setRow && (
        <div className="tip-sheet">
          <div className="tip-bar">
            {rank === undefined ? (
              <a className="tip-set" href={get("Sets", item!.set!).path}>
                Set: {set.name}
              </a>
            ) : (
              setRow.text.replace(/ \(0\/\d+\)$/, "")
            )}
            <div className="tip-meter">
              {set.ids.map((key, i) => (
                <div key={key} className={i < count ? "tip-on" : "tip-off"} />
              ))}
              {count}/{set.ids.length}
            </div>
          </div>
          <div className="tip-pieces">
            {set.ids.map((key) => {
              const piece = product(key);
              const image = (
                <img
                  src={"/art/" + piece.icon + ".png"}
                  alt={piece.name}
                  title={piece.name}
                  className={equipped.has(key) ? "worn" : undefined}
                  aria-current={key === id || undefined}
                />
              );
              return rank === undefined && key !== id ? (
                <a key={key} href={piece.path}>
                  {image}
                </a>
              ) : (
                <span key={key}>{image}</span>
              );
            })}
          </div>
          {setBonuses(set).map((b, k) => (
            <div
              key={k}
              className={count >= b.need ? "tip-bonus active" : "tip-bonus"}
            >
              {count >= b.need ? "Active" : "Inactive"}: ({b.need}) {b.text}
            </div>
          ))}
        </div>
      )}
      {rank !== undefined && !!mods?.length && (
        <div className="tip-context">
          WAIR {rank} · {mods.map((m) => effect(m, rank)).join(" · ")}
        </div>
      )}
      {note && <div className="tip-context">{note}</div>}
    </div>
  );
}
