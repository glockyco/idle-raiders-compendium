import { useReferenceView } from "./useReferenceView";
import { product } from "./index.ts";
import type { Raid } from "./rules.ts";
import { PageIcon, ItemLink } from "./ui";

// Show the same loot on the home page and in the raid directory. The map
// follows one encounter at a time, so it cannot serve as a full drop list.
export function RaidDropPreview({ raid }: { raid: Raid }) {
  const [{ open }, change] = useReferenceView("drops-" + raid.id, {
    open: false,
  });
  const ids = [...new Set(raid.spawns.flatMap((s) => s.loot.map((l) => l.id)))];
  if (!ids.length) return null;
  return (
    <>
      <div className="raidDrops">
        <div className="artRow">
          {ids.slice(0, 4).map((id) => {
            const item = product(id);
            return (
              <a key={id} href={item.path} aria-label={item.name}>
                <PageIcon page={item} />
              </a>
            );
          })}
        </div>
        <button
          type="button"
          aria-expanded={open}
          aria-label={
            ids.length +
            (ids.length === 1 ? " drop" : " drops") +
            " · " +
            raid.name
          }
          onClick={() => change({ open: !open })}
        >
          <span aria-hidden="true">{open ? "▾" : "▸"}</span> {ids.length}{" "}
          {ids.length === 1 ? "drop" : "drops"}
        </button>
      </div>
      {open && (
        <div className="raidDropList">
          {ids.map((id) => (
            <ItemLink key={id} id={id} />
          ))}
        </div>
      )}
    </>
  );
}
