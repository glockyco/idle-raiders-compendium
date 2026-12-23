import { useRevealRows } from "./useRevealRows";
import type { checklist } from "./checklist.ts";
import { Link } from "./ui";
import { useReferenceView } from "./useReferenceView";

export function ChecklistPanel({
  groups,
}: {
  groups: ReturnType<typeof checklist>;
}) {
  const [{ active, limit }, change] = useReferenceView("checklist", {
    active: "",
    limit: 5,
  });
  const { container, reveal } = useRevealRows<HTMLDivElement>(":scope > div");
  if (!groups.size) return null;
  return (
    <div className="saveChecklist">
      <h2>Progress checklist</h2>
      {[...groups].map(([title, rows]) => (
        <div key={title} ref={title === active ? container : undefined}>
          <button
            aria-expanded={title === active}
            onClick={() =>
              change({ active: active === title ? "" : title, limit: 5 })
            }
          >
            {title}
            <span>
              {rows.length} {active === title ? "−" : "+"}
            </span>
          </button>
          {title === active && (
            <>
              {title === "One piece from a bonus" ? (
                <small>Based on your draft and saved inventory.</small>
              ) : title.startsWith("Affordable") ||
                title === "Available mercenaries" ? (
                <small>
                  You can afford each option separately. Buying one may leave
                  too little for the others.
                </small>
              ) : null}
              {rows.slice(0, limit).map(({ page, note }) => (
                <div key={page.path}>
                  <Link page={page} />
                  <small>{note}</small>
                </div>
              ))}
              {rows.length > limit && (
                <button
                  onClick={() =>
                    reveal(limit, () => change({ limit: limit + 5 }))
                  }
                >
                  Show {Math.min(rows.length - limit, 5)} more
                </button>
              )}
            </>
          )}
        </div>
      ))}
    </div>
  );
}
