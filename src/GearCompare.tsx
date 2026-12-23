import { revealDialogFocus } from "./useNavigation";
import { ValueTable } from "./ValueTable";
import { GearLink, WairPreview, type WairPreviewProps } from "./WairPreview";
import { statName, gearBonus, Link } from "./ui";
import { useRef } from "react";
import { items, value } from "./rules.ts";
import { lowerBetter } from "./equipment.ts";
import { get } from "./index.ts";

const letters = ["A", "B", "C"];

export function GearCompare({
  preview,
  ids,
  toggle,
  clear,
  onEmpty,
}: {
  preview: WairPreviewProps;
  ids: string[];
  toggle: (id: string) => void;
  clear: () => void;
  onEmpty: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const stats = [
    ...new Set(ids.flatMap((id) => items[id].mods.map((m) => m[0]))),
  ];
  return (
    <>
      <div className="compareBar">
        <button
          className="primary"
          aria-controls="gear-comparison"
          aria-haspopup="dialog"
          onClick={(event) => {
            // WebKit can leave the search field focused on pointer activation.
            event.currentTarget.focus({ preventScroll: true });
            dialog.current?.showModal();
          }}
        >
          Compare ({ids.length}/3)
        </button>
        <button
          onClick={() => {
            clear();
            onEmpty();
          }}
        >
          Clear
        </button>
      </div>
      <dialog
        onFocus={revealDialogFocus}
        className="gearCompare"
        id="gear-comparison"
        data-gear-rank={preview.rank}
        ref={dialog}
        aria-label="Equipment comparison"
      >
        <div className="dialogHeading">
          <div>
            <h2>Compare gear</h2>
          </div>
          <button onClick={() => dialog.current?.close()}>Close</button>
        </div>
        <WairPreview {...preview} />
        <div className="gearGrid">
          {ids.map((id, i) => {
            const item = items[id];
            return (
              <div className="gearChoice" key={id}>
                <strong aria-hidden="true">{letters[i]}</strong>
                <div>
                  <GearLink id={id} rank={preview.rank} />
                  <small>
                    {item.allowed.length === 4
                      ? "All classes"
                      : item.allowed.join(", ")}
                    {item.set && (
                      <>
                        {" "}
                        · <Link page={get("Sets", item.set)} plain />
                      </>
                    )}
                  </small>
                </div>
                <button
                  aria-label={"Remove " + item.name}
                  onClick={() => {
                    const buttons =
                      dialog.current?.querySelectorAll<HTMLButtonElement>(
                        ".gearChoice button",
                      );
                    if (ids.length === 1) {
                      dialog.current?.close();
                      onEmpty();
                    } else {
                      (buttons?.[i + 1] ?? buttons?.[i - 1])?.focus();
                    }
                    toggle(id);
                  }}
                >
                  ×
                </button>
              </div>
            );
          })}
          {stats.length > 0 && (
            <ValueTable className="gearStats" aria-label="Equipment bonuses">
              <thead role="rowgroup">
                <tr role="row">
                  <th scope="col">Stat</th>
                  {ids.map((id, i) => (
                    <th
                      key={id}
                      scope="col"
                      aria-label={letters[i] + " · " + items[id].name}
                    >
                      {letters[i]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody role="rowgroup">
                {stats.map((key) => {
                  const values = ids.map((id) => {
                    const mod = items[id].mods.find((m) => m[0] === key);
                    return mod ? value(mod, preview.rank) : undefined;
                  });
                  const totals = values.map(
                    (n) => n ?? (key === "ALL_DEFENSE_MODIFIER" ? 1 : 0),
                  );
                  const best = (lowerBetter(key) ? Math.min : Math.max)(
                    ...totals,
                  );
                  return (
                    <tr role="row" key={key}>
                      <th scope="row">{statName(key)}</th>
                      {values.map((n, j) => (
                        <td
                          key={j}
                          data-column={letters[j]}
                          className={
                            n === best && totals.some((v) => v !== best)
                              ? "statGain"
                              : ""
                          }
                        >
                          <span className="comparisonValue">
                            {n === undefined ? "—" : gearBonus(key, n)}
                          </span>
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </ValueTable>
          )}
        </div>
        {ids.length < 3 && (
          <small>
            Choose up to three items across searches to compare their stat
            bonuses.
          </small>
        )}
      </dialog>
    </>
  );
}
