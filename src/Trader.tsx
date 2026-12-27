import { matcher } from "./matchText.ts";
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
  const matches = matcher(query);
  const ids = books
    ? t.ids.filter(
        (key) =>
          (!tier || offers.get(key)!.tiers.includes(tier)) &&
          matches(product(key).name),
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
            The Tower gets one regular book with each restock. There’s also a
            15% chance that it gets one of the seven bonus books.{" "}
            <a href="#mercenary-books">Mercenary books</a> come from adventures.
          </p>
          <p>
            {stock?.progress && (
              <strong>
                Current tier in your save · {progressionTier(stock.progress)}
                .{" "}
              </strong>
            )}
            Your tier is the lowest one where you haven't cleared all required
            raids since your last reset. If you’ve cleared them all, it's tier
            16.
          </p>
          <details>
            <summary>How does the Tower choose a book?</summary>
            <p>
              The Tower first picks a book level based on your tier. Skills that
              don't have that level use their highest one. Skills with only one
              level can appear at any tier.
            </p>
            <p>
              You're more likely to get books you have fewer copies of. Equipped
              books and books for sale count too.
            </p>
            <p>
              Bonus books don't depend on your tier or on what you have. Mark
              Enemy and Rallying Cry are always level 1.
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
                {tier >= 13 &&
                  tier <= 15 &&
                  " Until you've been past this tier once, they are 30% for level 1 and 70% for level 3."}
              </p>
            </>
          )}
        </>
      ) : id === "Market" ? (
        <>
          <p>
            Every 45 minutes the Market adds one of its nine regular items at
            random. There's also a 15% chance that it adds a{" "}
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
              . Every 45 minutes, there's a 2.5% chance for an uncommon item for
              250 gold.
            </p>
            <p>
              At tiers 1, 2, 13 and 15, there's also a 2.5% chance for a common
              item for 125 gold. At tier 16, you only get regular items.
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
              <p>He may have left since you exported this save.</p>
            </section>
          )}
          <h2>Possible offers</h2>
          <p>
            The Merchant brings one random item each time he visits. Each rank
            of <ItemLink id="PermanentUpgradeItem30" /> gives him a 50% chance
            to bring one more.
          </p>
          <p>
            Clear <Link page={get("Raids", "GardensOfEternity")} /> to unlock
            resets and start finding Ancient Wisdom scrolls. He stops offering a
            scroll once you've discovered its upgrade, and a building plan once
            you've unlocked the building.
          </p>
          <details>
            <summary>When does the Merchant visit?</summary>
            <p>
              He first visits after 15 minutes of play, once you can build and
              have killed 101 monsters on farms. He stays for about 5 minutes
              and comes back after 10 minutes or more. After a soft reset, you
              need another 101 kills.
            </p>
            <p>
              He doesn't offer unique items you already have. All other items
              are equally likely.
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
