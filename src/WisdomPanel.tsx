import { matcher } from "./matchText.ts";

import { numericColumn, Table } from "./Table";
import { useReferenceView } from "./useReferenceView";
import { ResultStatus } from "./ResultStatus";
import { wisdomClass, wisdom, costBetween, rankEffect } from "./wisdom.ts";
import { Icon, Link, Num, useSite } from "./ui";
import { bookFamilies, bookLevel, fmt } from "./rules.ts";
import { product, get } from "./index.ts";
export function WisdomPanel({ id }: { id: string }) {
  const { stock } = useSite();
  const rule = wisdom[id],
    saved = stock?.discoveries?.[id],
    rank = saved?.rank ?? 0;
  const limit = "prices" in rule ? rule.prices.length : undefined;
  const [preview, edit] = useReferenceView<{ from?: number; to?: number }>(
    "wisdom-" + id,
    {},
  );
  const from = preview.from ?? rank;
  const to = preview.to ?? Math.min(from + 1, limit ?? Number.MAX_SAFE_INTEGER);
  const amount = costBetween(rule, from, to);
  const role = wisdomClass.get(id);
  const related =
    id === "PermanentUpgradeItem14"
      ? "ShieldBlock"
      : id === "PermanentUpgradeItem22"
        ? "BasicHeal"
        : null;
  const books = related ? bookFamilies.get(related)! : [];
  const ranks = [...new Set([from, to])].filter((n) => n > 0);
  return (
    <div className="wisdomDetail">
      <div className="row">
        {role && <Link page={get("Classes", role)} />}
        <Link page={get("Mechanics", "Wisdom")} label="All Wisdom upgrades" />
        <span>{limit ? "Max rank " + limit : "No rank limit"}</span>
      </div>
      <section>
        <h2>Upgrade effect</h2>
        <div className="wisdomEffects">
          {(ranks.length ? ranks : [1]).map((n) => (
            <p key={n}>
              <strong>Rank {n}</strong>
              {rankEffect(rule, n)?.replace(/(\d),(?=\d{1,2}%)/g, "$1.") ??
                "Effect text is available through rank 101."}
            </p>
          ))}
        </div>
        {id === "PermanentUpgradeItem9" && (
          <p>
            The first time you kill a boss after a reset, it rolls for loot
            once, plus once for each rank. With rank 2, that’s three rolls.
          </p>
        )}
        {id === "PermanentUpgradeItem1" && (
          <p>
            It doesn't increase the gold from{" "}
            <Link
              plain
              page={get("Mechanics", "Adventures")}
              label="mercenary adventures"
            />
            .
          </p>
        )}
        {id === "PermanentUpgradeItem20" && (
          <p>
            The bonus goes up when you reach raider level 51, 101, 151 and so
            on.
          </p>
        )}
        {id === "PermanentUpgradeItem2" && (
          <p>
            For example, a 1% drop becomes 1.5% at rank 1 and 2% at rank 2. This
            also works for <a href="/loot/">world drops</a>, but not for boss
            drops, Prophecy scrolls or the Old Cane.
          </p>
        )}
        {id === "PermanentUpgradeItem2" && (
          <>
            <h3>What else brings more drops?</h3>
            <ul>
              <li>
                Boss kills in the{" "}
                <Link plain page={get("Buildings", "EternalArchive")} />. Each
                boss makes enemies that aren't bosses drop items more often, up
                to 1% after 1,000 kills.
              </li>
              <li>
                The Eternal Archive also improves the extra world drops from
                bosses below your current tier, up to twice the chance.
              </li>
              <li>
                More kills. <a href="/farms/">Compare farms</a> to see where you
                kill the most enemies.
              </li>
            </ul>
          </>
        )}
        {books.length > 0 && (
          <div className="relatedBooks">
            <Link page={product(books[0])} />
            {books.length > 1 && (
              <span>
                {books.slice(1).map((k) => (
                  <Link
                    key={k}
                    plain
                    page={product(k)}
                    label={"Level " + bookLevel(k)}
                  />
                ))}
              </span>
            )}
          </div>
        )}
      </section>
      <h2>Wisdom cost</h2>
      {saved && (
        <p>
          Saved rank {rank} ·{" "}
          {saved.active
            ? "Active"
            : saved.discovered
              ? "Discovered"
              : "Undiscovered"}{" "}
          · {fmt(stock!.wisdom)} Wisdom available
        </p>
      )}
      {limit === undefined || limit > 1 ? (
        <div className="calculatorRow">
          <Num
            name="Current rank"
            max={limit ?? Number.MAX_SAFE_INTEGER}
            n={from}
            set={(n) => {
              edit({
                from: n,
                to:
                  n >= to
                    ? Math.min(n + 1, limit ?? Number.MAX_SAFE_INTEGER)
                    : to,
              });
            }}
          />
          <Num
            name="Target rank"
            max={limit ?? Number.MAX_SAFE_INTEGER}
            n={to}
            set={(n) => edit({ to: n })}
          />
          <strong className="wisdomTotal" aria-live="polite">
            <Icon id="ui-wisdom" />
            {from === limit
              ? "Max rank"
              : to <= from
                ? "Choose a higher target"
                : amount === undefined
                  ? "Cost exceeds calculator range"
                  : fmt(amount) + " Wisdom"}
          </strong>
        </div>
      ) : (
        <strong>
          {rank >= 1 ? "Purchased" : fmt(costBetween(rule, 0, 1)!) + " Wisdom"}
        </strong>
      )}
      {stock &&
        amount !== undefined &&
        amount > stock.wisdom &&
        from === rank && (
          <p>{fmt(amount - stock.wisdom)} more Wisdom needed.</p>
        )}
    </div>
  );
}
export function WisdomDirectory() {
  const { stock } = useSite();
  const [{ query, mode: requested }, change] = useReferenceView(
    "wisdomFilter",
    { query: "", mode: "" },
  );
  const mode = requested === "buy" && !stock?.discoveries ? "" : requested;
  const matches = matcher(query);
  const rows = Object.entries(wisdom).flatMap(([id, rule]) => {
    const saved = stock?.discoveries?.[id],
      rank = saved?.rank ?? 0;
    const known = saved?.discovered ?? rule.known;
    const cost = costBetween(rule, rank, rank + 1);
    if (
      !matches(rule.name + " " + rule.description) ||
      (mode === "known" && !known) ||
      (mode === "missing" && known) ||
      (mode === "buy" &&
        (!saved || !known || cost === undefined || cost > stock!.wisdom))
    )
      return [];
    return [
      <tr key={id}>
        <td>
          <Link page={product(id)} label={rule.name} />
          <small style={{ display: "block" }}>
            {saved
              ? "Rank " + rank + " · " + (known ? "Discovered" : "Undiscovered")
              : rule.known
                ? "Discovered at start"
                : "Requires discovery"}
          </small>
        </td>
        <td>{rule.description}</td>
        <td className="numericCell" data-label="Wisdom">
          {cost === undefined ? "Max rank" : fmt(cost)}
        </td>
      </tr>,
    ];
  });
  return (
    <>
      <p>
        Spend Wisdom after a{" "}
        <Link page={get("Mechanics", "Reset")} label="soft reset" />. Select an
        upgrade to see its discovery source and calculate the cost of several
        ranks. Costs are in Wisdom.
      </p>
      {stock && (
        <p>
          {fmt(stock.wisdom)} Wisdom available
          {!stock.discoveries && " · This backup has no rank data."}
        </p>
      )}
      <div className="refine">
        <input
          type="search"
          aria-label="Filter Wisdom upgrades"
          placeholder="Name or effect"
          value={query}
          onChange={(e) => change({ query: e.target.value })}
        />
        <select
          aria-label="Discovery status"
          value={mode}
          onChange={(e) => change({ mode: e.target.value })}
        >
          <option value="">All upgrades</option>
          <option value="known">
            {stock?.discoveries ? "Discovered" : "Discovered at start"}
          </option>
          <option value="missing">Requires discovery</option>
          {stock?.discoveries && <option value="buy">Affordable now</option>}
        </select>
      </div>
      <ResultStatus visible={!rows.length}>
        {rows.length
          ? rows.length +
            (rows.length === 1 ? " matching upgrade" : " matching upgrades")
          : "No upgrades match these filters."}
      </ResultStatus>
      {rows.length > 0 && (
        <div className="wisdomTable">
          {" "}
          <Table
            cols={[
              "Upgrade",
              "Rank 1 effect",
              numericColumn(stock?.discoveries ? "Next cost" : "First cost"),
            ]}
          >
            {rows}
          </Table>
        </div>
      )}
    </>
  );
}
