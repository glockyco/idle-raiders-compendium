import { bookStatLabel, displayedBookValue } from "./skillComparison.ts";
import { data } from "./rules.ts";
import { bookEffect } from "./ItemSummary";
import { Icon } from "./ui";
import { product } from "./index.ts";

// The same captured game rows drive static pages, planner and link previews.
export function BookCard({ id, note }: { id: string; note?: string }) {
  const rows = data.cards[id],
    title = rows.find((t) => t.part === "head" && t.text)!;
  const level = rows.find(
    (r) => r.part === "head" && /^Level [0-9]+$/.test(r.text),
  );
  const tone = (color?: string) =>
    color === "#7d7dff" ? "#a8a8ff" : color === "#05c807" ? "#67df6b" : color;
  return (
    <div className="gameCard bookTip">
      <div className="tip-frame" data-rarity={title.plate}>
        <div className="tip-title">
          {title.text}
          {level && !title.text.endsWith(level.text) && (
            <span> · {level.text}</span>
          )}
        </div>
        <div className="tip-head">
          <Icon id={product(id).icon} />
          <div className="tip-meta">
            {rows.map((r, j) =>
              r.part === "head" && r.text && r !== title && r !== level ? (
                <div
                  key={j}
                  className="tip-info"
                  style={{ color: tone(r.color) }}
                >
                  {r.text}
                </div>
              ) : null,
            )}
          </div>
        </div>
        {rows.map((r, j) =>
          r.part === "head" || !r.text ? null : r.part === "stat" &&
            r.label &&
            r.value ? (
            <div key={j} className="tip-stat">
              {bookStatLabel(id, r.label)}
              <div className="tip-value">
                {displayedBookValue(r.label, r.value)}
              </div>
            </div>
          ) : (
            <div
              key={j}
              className={"tip-" + r.part}
              style={{ color: tone(r.color) }}
            >
              {r.part === "desc" && !r.text.startsWith('"')
                ? bookEffect(id, r.text)
                : r.text}
            </div>
          ),
        )}
        {note && <div className="tip-context">{note}</div>}
      </div>
    </div>
  );
}
