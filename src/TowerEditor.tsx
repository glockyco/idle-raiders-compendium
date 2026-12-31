import { matcher } from "./matchText.ts";
import { productSearch } from "./productSearch.ts";
import { GameWindow } from "./GameWindow";
import { SetChanges } from "./PartyPreview";
import { PartySets } from "./PartySets";
import { byTier } from "./SetCards";
import { get, product } from "./index.ts";
import {
  gearCopies,
  items,
  newConflicts,
  pieces,
  raiderLabel,
  sets,
  type Party,
} from "./rules.ts";
import { ItemLink, Link, PageIcon, useSite } from "./ui";

export const towerTab = "God’s Finger";
// God's Finger unlocks its slots together with the raiders.
export const towerSlots = (p: Party) =>
  Math.max(p.slots, p.towerPieces?.length ?? 0);

const setPages = Object.keys(sets)
  .map((id) => get("Sets", id))
  .sort(byTier);

export function TowerEditor() {
  const {
    p,
    change,
    stock,
    owned,
    focusEditor,
    editor: { slot, term, town },
  } = useSite();
  const placed = p.towerPieces ?? [];
  // The list has no gaps, so every free slot adds to its end.
  const pos = Math.min(slot, placed.length, towerSlots(p) - 1);
  const named = matcher(term);
  const groups = setPages.flatMap((page) => {
    const ids = sets[page.id].ids.filter(
      (id) =>
        (!owned || (stock && gearCopies(p, stock, id) > 0)) &&
        named(page.name + " " + productSearch(id).picker),
    );
    return ids.length ? [{ page, ids }] : [];
  });
  const matches = new Set(groups.flatMap((g) => g.ids)).size;
  return (
    <GameWindow title={<h2>{towerTab}</h2>} className="wideWindow">
      <div className="editor">
        <section>
          <p>
            Set pieces on God’s Finger count for your set bonuses. Your raiders
            don’t get the stats of the pieces themselves.
          </p>
          <h3>Equipped items</h3>
          {Array.from({ length: towerSlots(p) }, (_, k) => {
            const id = placed[k];
            return (
              <div className={"slot " + (k === pos ? "picked" : "")} key={k}>
                <button
                  id={k === pos ? "selected-slot" : undefined}
                  data-product={id}
                  aria-pressed={k === pos}
                  onClick={() => focusEditor({ slot: k })}
                >
                  <span className="slotNumber">{k + 1}</span>
                  {id ? (
                    <>
                      <PageIcon page={product(id)} />
                      {product(id).name}
                    </>
                  ) : (
                    "Empty slot"
                  )}
                </button>
                {id && (
                  <>
                    <Link plain page={product(id)} label="Details" />
                    <button
                      aria-label={"Remove " + items[id].name}
                      onClick={() =>
                        change({
                          ...p,
                          towerPieces: placed.filter((x) => x !== id),
                        })
                      }
                    >
                      ×
                    </button>
                  </>
                )}
              </div>
            );
          })}
          <div className="pickerControls">
            <div className="between">
              <h3>Set pieces for slot {pos + 1}</h3>
              <small role="status" aria-atomic="true">
                {matches} {matches === 1 ? "match" : "matches"}
              </small>
            </div>
            <input
              className="wide"
              aria-label="Search set pieces"
              placeholder="Search sets, set pieces or effects"
              value={term}
              onChange={(e) => focusEditor({ term: e.target.value })}
            />
          </div>
          <div className="picker" key={term + pos}>
            {groups.map(({ page, ids }) => (
              <div key={page.id} role="group" aria-label={page.name}>
                <h4>
                  <Link plain page={page} /> · {pieces(p, sets[page.id])} /{" "}
                  {sets[page.id].ids.length}
                </h4>
                {ids.map((id) => {
                  const next: Party = {
                    ...p,
                    towerPieces: placed.toSpliced(pos, 1, id),
                  };
                  const wearer = p.roster.findIndex((a) => a.gear.includes(id));
                  const issue =
                    wearer >= 0
                      ? "Equipped by " + raiderLabel(p, wearer)
                      : newConflicts(p, next, owned ? stock : undefined)[0];
                  const here = placed.includes(id);
                  return (
                    <div className="entry" key={id}>
                      <div>
                        <ItemLink id={id} />
                        <small>
                          {!here && issue
                            ? issue
                            : items[id].allowed.join(", ")}
                        </small>
                        {!here && !issue && (
                          <SetChanges
                            old={p}
                            next={next}
                            compact
                            showImpact
                            town={town}
                          />
                        )}
                      </div>
                      {here ? (
                        <span className="currentChoice">Selected</span>
                      ) : (
                        <button
                          disabled={!!issue}
                          onClick={() => {
                            change(next);
                            focusEditor({ slot: pos + 1 });
                          }}
                        >
                          Equip
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
            {!matches && (
              <div className="pickerEmpty">
                <p>
                  {owned
                    ? "Your inventory has no matching set pieces."
                    : "No set pieces match your search."}
                </p>
              </div>
            )}
          </div>
        </section>
        <PartySets />
      </div>
    </GameWindow>
  );
}
