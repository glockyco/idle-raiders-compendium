import { matcher } from "./matchText.ts";
import { extractionBudget, type BagEstimate } from "./extractionStock.ts";
import { ownedCopies } from "./inventory.ts";
import { useRef } from "react";
import { ClearFilters } from "./ClearFilters";
import { useRevealRows } from "./useRevealRows";
import { toggleReference, useReferenceView } from "./useReferenceView";
import {
  extraction,
  extractionSources,
  extractionStack,
} from "./extraction.ts";
import { MaterialOptions } from "./MaterialOptions";
import { recipePlan } from "./goalPlanning";
import { product } from "./index.ts";
import { acquisition } from "./acquisition.ts";
import { fmt } from "./rules.ts";
import { ItemLink, pct, useSite } from "./ui";

function amount({
  count,
  probability,
}: {
  count: number;
  probability: number;
}) {
  if (!probability) return fmt(count);
  return count
    ? fmt(count) + " + " + pct(probability) + " chance of 1 more"
    : pct(probability) + " chance of 1";
}

function BagNote({ row }: { row: BagEstimate }) {
  return (
    <small className="bagNote">
      {row.bag ? (
        <>
          {fmt(row.bag)} in bag · <strong>{fmt(row.spare)} spare</strong>
          {row.reason && <> · {row.reason}</>}
        </>
      ) : (
        "None in bag"
      )}
    </small>
  );
}

function KeepOptions({
  keepOne,
  onChange,
}: {
  keepOne: boolean;
  onChange: (value: boolean) => void;
}) {
  const { stock } = useSite();
  return (
    <details className="keepOptions">
      <summary>
        What to keep
        {stock?.extractionStock && keepOne && " · Keeping 1 of each"}
      </summary>
      {stock &&
        (stock.extractionStock ? (
          <>
            <label className="extractionOwned">
              <input
                type="checkbox"
                checked={!!keepOne}
                onChange={(e) => onChange(e.target.checked)}
              />
              <span>Keep 1 of each</span>
            </label>
            <p>
              Spare copies are the ones you don't need for your loadouts, your
              draft or your goals. Check the amount in the game before you
              extract.
            </p>
          </>
        ) : (
          <p>Import a new save to see your spare copies.</p>
        ))}
      <p>
        These options don't look at enchantments, so take enchanted skillbooks
        you want to keep out of the Extract grid.
      </p>
      <p>
        "Keep 1 of each" keeps one copy of every stack. "Keep loadout items"
        keeps as many as your loadouts need.
      </p>
    </details>
  );
}

export function Extraction({ id }: { id: string }) {
  const [{ input, open, keepOne }, change] = useReferenceView("yieldView", {
    input: "1",
    keepOne: false,
    open: false,
  });
  const { stock, plan, goals } = useSite();
  const budget =
    open && stock
      ? extractionBudget(
          stock,
          plan,
          goals,
          recipePlan(goals, stock).rows,
          keepOne,
        )
      : undefined;
  const bag = budget?.(id);
  const single = extraction(id);
  if (!single.length || !acquisition.has(id)) return null;
  const rows = extraction(id, Number(input));
  const rare = single.find((r) => r.probability > 0);
  const batch = rare && (rare.probability === 0.1 ? 10 : 5);
  return (
    <details
      className="extractPanel"
      open={open}
      onToggle={(e) => {
        if (open !== e.currentTarget.open)
          change({ open: e.currentTarget.open });
      }}
    >
      <summary onClick={toggleReference(change)}>Runesmith extraction</summary>
      <p>You lose the items you extract.</p>
      {bag && <BagNote row={bag} />}

      <label>
        Copies to extract
        <input
          type="number"
          min="1"
          step="1"
          value={input}
          onChange={(e) => change({ input: e.target.value })}
        />
      </label>
      <div aria-live="polite">
        {bag && rows.length > 0 && Number(input) > bag.spare && (
          <p>
            <strong>Preview only</strong> · You need{" "}
            {fmt(Number(input) - bag.spare)} more spare{" "}
            {Number(input) - bag.spare === 1 ? "copy" : "copies"}.
          </p>
        )}
        {rows.length ? (
          rows.map((row) => (
            <div className="entry" key={row.item}>
              <ItemLink id={row.item} />
              <strong>{amount(row)}</strong>
            </div>
          ))
        ) : (
          <p>Enter a positive whole number.</p>
        )}
      </div>
      {rare && batch && (
        <p>
          Each copy has a {pct(rare.probability)} chance to give you{" "}
          {product(rare.item).name}. If you extract {batch} from the same stack
          at once, you always get {Math.round(batch * rare.probability)}.
        </p>
      )}
      <KeepOptions
        keepOne={keepOne}
        onChange={(keepOne) => change({ keepOne })}
      />
    </details>
  );
}

export function ExtractionSources({ id }: { id: string }) {
  const { stock, goals, plan } = useSite();
  const [{ query, owned, limit, open, target, keepOne }, change] =
    useReferenceView("sourceView", {
      query: "",
      owned: false,
      limit: 6,
      open: false,
      target: "",
      keepOne: false,
    });
  const { container, reveal } =
    useRevealRows<HTMLDetailsElement>(":scope > .entry");
  const input = useRef<HTMLInputElement>(null);
  const sources = extractionSources.get(id);
  if (!sources) return null;
  const needed = Number(target);
  const valid = Number.isSafeInteger(needed) && needed > 0 && needed <= 999999;
  const costs = open ? recipePlan(goals, stock).rows : [];
  const budget =
    stock && open
      ? extractionBudget(stock, plan, goals, costs, keepOne)
      : undefined;
  const cost = costs.find((row) => row.item === id);
  const shortage = cost && (cost.missing ?? cost.total);
  const matches = matcher(query);
  const results = sources
    .filter(
      (k) =>
        acquisition.has(k) &&
        (!stock ||
          !owned ||
          (budget ? budget(k).bag : ownedCopies(stock, k)) > 0) &&
        matches(product(k).name),
    )
    .map((k) => ({ key: k, ...extraction(k).find((r) => r.item === id)! }))
    .sort(
      (a, b) =>
        b.count - a.count ||
        b.probability - a.probability ||
        product(a.key).name.localeCompare(product(b.key).name, "en"),
    );
  return (
    <details
      className="extractPanel"
      ref={container}
      open={open}
      onToggle={(e) => {
        if (open !== e.currentTarget.open)
          change({ open: e.currentTarget.open });
      }}
    >
      <summary onClick={toggleReference(change)}>
        Extract {product(id).name} at the Runesmith
      </summary>
      <p>
        You lose the items you extract. Enter an amount to see how many copies
        you need for it.
      </p>
      <div className="row extractionTarget">
        <label>
          Amount needed
          <input
            type="number"
            placeholder="Optional"
            min="1"
            max="999999"
            step="1"
            value={target}
            onChange={(event) => change({ target: event.target.value })}
          />
        </label>
        {shortage && shortage <= 999999 ? (
          <button onClick={() => change({ target: String(shortage) })}>
            {stock ? "Use crafting shortage" : "Use recipe total"} ·{" "}
            {fmt(shortage)}
          </button>
        ) : null}
      </div>
      {valid && <MaterialOptions id={id} need={needed} keepOne={keepOne} />}
      <input
        ref={input}
        type="search"
        aria-label="Filter extraction sources"
        placeholder="Find an item or book"
        value={query}
        onChange={(e) => {
          change({ query: e.target.value, limit: 6 });
        }}
      />
      {stock && (
        <label className="extractionOwned">
          <input
            type="checkbox"
            checked={owned}
            onChange={(e) => {
              change({ owned: e.target.checked, limit: 6 });
            }}
          />
          <span>{stock.extractionStock ? "In my bag" : "Owned only"}</span>
        </label>
      )}

      <p role="status">
        {target && !valid ? (
          "Enter a whole number from 1 to 999,999."
        ) : !results.length ? (
          "No matching sources."
        ) : (
          <>
            {results.length > limit && limit + " of "}
            {results.length} {results.length === 1 ? "source" : "sources"}
            {" · "}
            {valid ? "Copies to extract" : "Yield per copy"}
          </>
        )}
      </p>
      {!results.length && (query || owned) && (
        <ClearFilters
          input={input}
          clear={() => change({ query: "", owned: false, limit: 6 })}
        />
      )}
      {(!target || valid) &&
        results.slice(0, limit).map((r) => (
          <div className="entry" key={r.key}>
            <ItemLink id={r.key} />
            <strong>
              {valid
                ? "× " + fmt(extractionStack(r.key, id, needed)!)
                : amount(r)}
              {stock && !budget && valid && (
                <small>{fmt(ownedCopies(stock, r.key))} owned</small>
              )}
            </strong>
            {budget && stock && (valid || ownedCopies(stock, r.key) > 0) && (
              <BagNote row={budget(r.key)} />
            )}
          </div>
        ))}
      {(!target || valid) && results.length > limit && (
        <button
          onClick={() => reveal(limit, () => change({ limit: limit + 12 }))}
        >
          Show more
        </button>
      )}
      <KeepOptions
        keepOne={keepOne}
        onChange={(keepOne) => change({ keepOne })}
      />
    </details>
  );
}
