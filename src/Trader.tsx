import { marketOffers, rewardProgress, progressionTier } from "./rewardOdds.ts";
import { useRef, useLayoutEffect } from "react";
import { ClearFilters } from "./ClearFilters";
import { merchantRequirement } from "./traderStock.ts";
import { useReferenceView } from "./useReferenceView";
import { skillName } from "./skillName.ts";
import { get, product } from "./index.ts";
import { data, items, fmt } from "./rules.ts";
import { books as mercBooks } from "./progression";
import { construction } from "./buildingRequirements";
import { offerStatus } from "./productSources.ts";
import { ItemLink, Link, useSite } from "./ui";
import { TowerBooks } from "./Expertise";
import { Table } from "./Table";
import { tiers, requiredRaids, offers, levelOdds } from "./tower.ts";

function SavedStock({ market = false }: { market?: boolean }) {
  const { stock, goals } = useSite();
  const trader = market ? "Market" : "ScholarsTower";
  const ids = stock?.progress?.offers?.[trader];
  if (!ids || construction(trader, stock).unlocked === false) return null;
  const tracked = new Set(goals.active.map((g) => g.id));
  const known = ids
    .filter((id) =>
      market
        ? marketOffers(id).length > 0
        : mercBooks.has(id) || offers.has(id),
    )
    .sort((a, b) => Number(tracked.has(b)) - Number(tracked.has(a)));
  if (!known.length && (market || ids.length)) return null;
  return (
    <section className="towerStock">
      <h2>{market ? "Tier rewards in stock" : "In stock in your save"}</h2>
      {known.length ? (
        <Table numeric cols={[market ? "Item" : "Book", "Price"]}>
          {known.map((id) => (
            <tr key={id}>
              <td>
                <ItemLink id={id} />
                {tracked.has(id) && <small>On your list</small>}
              </td>
              <td>
                {market
                  ? marketOffers(id)
                      .map((r) => r.price)
                      .sort((a, b) => a - b)
                      .join(" or ")
                  : fmt((items[id] ?? data.resources[id]).price!)}{" "}
                gold
              </td>
            </tr>
          ))}
        </Table>
      ) : (
        <p>No books for sale when you exported this save.</p>
      )}
    </section>
  );
}
export function Trader({ id }: { id: string }) {
  const { stock } = useSite();
  const t = data.traders.find((t) => t.id === id)!;
  const input = useRef<HTMLInputElement>(null);
  const books = id === "ScholarsTower";
  const rewardTier =
    id === "Market" && stock?.progress
      ? rewardProgress(stock.progress).current
      : undefined;
  const [{ tier, query, expanded }, change] = useReferenceView("traderView", {
    tier: 0,
    query: "",
    expanded: false,
  });
  useLayoutEffect(() => {
    if (!books || history.state?.traderView) return;
    const book = new URLSearchParams(location.search).get("book");
    if (book && t.ids.includes(book))
      change({ query: skillName(product(book).name) });
  }, [books, id]);
  const ids = books
    ? t.ids.filter(
        (key) =>
          (!tier || offers.get(key)!.tiers.includes(tier)) &&
          product(key).name.toLowerCase().includes(query.trim().toLowerCase()),
      )
    : t.ids;
  return (
    <>
      {get("Buildings", id) && (
        <p>
          <Link page={get("Buildings", id)} label="Building requirements" />
        </p>
      )}
      {books ? (
        <>
          <SavedStock />
          <h2 id="raider-books" tabIndex={-1}>
            Raider skillbooks
          </h2>
          <p>
            Each restock adds one regular book. There’s also a 15% chance of a
            second book, chosen equally from the seven bonus offers.{" "}
            <a href="#mercenary-books">Mercenary books</a> come from adventures.
          </p>
          <p>
            {stock?.progress && (
              <strong>
                Current tier in your save · {progressionTier(stock.progress)}
                .{" "}
              </strong>
            )}
            Choose the first tier where you still have a required raid to clear
            since your last reset. If you’ve cleared them all, use tier 16.
          </p>
          <details>
            <summary>How does the Tower choose a book?</summary>
            <p>
              For a regular offer, the Tower picks a level first. If a skill
              stops at a lower level, the Tower uses its highest level instead.
              A skill with just one book can appear at any tier.
            </p>
            <p>
              It then favors books with fewer copies in your bags, on your
              raiders and for sale at the Tower.
            </p>
            <p>
              Bonus offers ignore tier and copy counts. Mark Enemy and Rallying
              Cry are always level 1.
            </p>
          </details>
          <div className="refine">
            <select
              aria-label="Raid tier"
              value={tier}
              onChange={(e) =>
                change({ tier: Number(e.target.value), expanded: false })
              }
            >
              <option value={0}>All tiers</option>
              {tiers.map((n) => (
                <option value={n} key={n}>
                  Tier {n}
                </option>
              ))}
            </select>
            <input
              ref={input}
              type="search"
              aria-label="Find a raider skillbook"
              placeholder="Skillbook name"
              value={query}
              onChange={(e) =>
                change({ query: e.target.value, expanded: false })
              }
            />
            {(tier !== 0 || query) && (
              <ClearFilters
                input={input}
                clear={() => change({ tier: 0, query: "", expanded: false })}
              />
            )}
          </div>
          {!!tier && (
            <>
              <div className="row">
                <strong>Required raids</strong>
                {requiredRaids
                  .filter(([, n]) => n === tier)
                  .map(([k]) => (
                    <Link key={k} page={get("Raids", k)} />
                  ))}
              </div>
              <p>
                For skills with three levels, the odds are{" "}
                {levelOdds(tier)
                  .flatMap((pct, i) =>
                    pct ? [pct + "% for level " + (i + 1)] : [],
                  )
                  .join(" and ")}
                .
              </p>
            </>
          )}
        </>
      ) : id === "Market" ? (
        <>
          <p>
            Every 45 minutes the Market adds one of its nine regular items at
            random. Each shipment also has a separate 15% chance to add a{" "}
            <ItemLink id="ScrollOfHealing" />.
          </p>
          <p>
            You can also buy an <ItemLink id="EquipmentBag" /> until you have
            all four equipment slots.
          </p>
          <SavedStock market />
          <details>
            <summary>Which tier rewards can appear?</summary>
            <p>
              The Market can also add one item from your{" "}
              {rewardTier ? (
                <Link
                  page={get("Loot", String(rewardTier))}
                  label={"current reward tier (" + rewardTier + ")"}
                />
              ) : (
                <a href="/loot/">current reward tier</a>
              )}
              . Each shipment has a 2.5% chance to add an uncommon item for 250
              gold.
            </p>
            <p>
              Tiers 1, 2, 13 and 15 also have a 2.5% chance for a common item at
              125 gold instead. Tier 16 has neither kind of item, so shipments
              there only contain regular stock.
            </p>
          </details>
          <h2>Regular stock</h2>
        </>
      ) : (
        <>
          {!!stock?.progress?.offers?.Merchant?.length && (
            <section>
              <h2>Offers in your save</h2>
              <div className="linkList">
                {stock.progress.offers.Merchant.map((key) => (
                  <ItemLink key={key} id={key} />
                ))}
              </div>
              <p>
                These offers stay in your save after the Merchant leaves. Check
                for him in town.
              </p>
            </section>
          )}
          <h2>Possible offers</h2>
          <p>
            On each visit the Merchant picks one item at random from the offers
            you qualify for. Each rank of{" "}
            <ItemLink id="PermanentUpgradeItem30" /> gives him another 50%
            chance to bring an extra item.
          </p>
          <p>
            Clear <Link page={get("Raids", "GardensOfEternity")} /> to unlock
            resets and start finding Ancient Wisdom scrolls. Each scroll stops
            appearing when you discover its upgrade. The Merchant also stops
            offering a building plan once you unlock that building.
          </p>
          <details>
            <summary>When does the Merchant visit?</summary>
            <p>
              The first regular visit requires construction unlocked, at least
              101 farm monster kills and more than 15 minutes of play. The
              Merchant stays for about 5 minutes. After he leaves, the next
              visit takes at least 10 minutes.
            </p>
            <p>
              He skips unique items already in stock, in your bag or equipped.
              Each remaining item has the same chance per pick.
            </p>
          </details>
        </>
      )}
      <Table
        emptyMessage="No matching books. Try another tier or clear the search."
        expansion={{ expanded, set: (expanded) => change({ expanded }) }}
        rowName={books ? "book" : undefined}
        numeric
        cols={[books ? "Skillbook" : "Item", "Base price"]}
      >
        {ids.map((key) => {
          const price = (items[key] ?? data.resources[key]).price;
          return (
            <tr key={key}>
              <td>
                {books ? (
                  <>
                    <Link
                      page={product(key)}
                      label={skillName(product(key).name)}
                    />
                    <div>
                      <small>{offers.get(key)!.condition}</small>
                    </div>
                  </>
                ) : (
                  <>
                    <ItemLink id={key} />
                    {id === "Merchant" &&
                      !key.startsWith("BuildingPlan") &&
                      merchantRequirement(key) && (
                        <small>{merchantRequirement(key)}</small>
                      )}
                  </>
                )}
                {!books &&
                  id !== "Merchant" &&
                  stock?.progress?.offers?.[id]?.includes(key) && (
                    <small>{offerStatus(id, key, stock.progress)}</small>
                  )}
              </td>
              <td>{price == null ? "—" : fmt(price)}</td>
            </tr>
          );
        })}
      </Table>
      {books && (
        <>
          <h2 id="mercenary-books">Mercenary skillbooks</h2>
          <TowerBooks atTower />
          <p>
            <a href="/mercenary-books/">Browse all mercenary books&nbsp;→</a>
          </p>
        </>
      )}
    </>
  );
}
