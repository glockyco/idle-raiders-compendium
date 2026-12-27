import { catalogUrl } from "./catalogRoute";
import { useReferenceView } from "./useReferenceView";
import { moveFocus } from "./keyboard";
import { ResultStatus } from "./ResultStatus";
import { ClearFilters } from "./ClearFilters";
import { bookStatLabel, displayedBookValue } from "./skillComparison.ts";
import { useEffect, useRef } from "react";
import { bookStatValue, capitalized, data } from "./rules.ts";
import { matcher } from "./matchText.ts";
import { product, get } from "./index.ts";
import { adventureTalent, milestones, config } from "./progression.ts";
import { PageIcon, Link, useSite } from "./ui";
import "./expertise.css";

import { towerBook } from "./productSources";
import { ItemSource } from "./ItemSource";
import { rankOdds } from "./tower.ts";
export function TowerBooks({
  book,
  atTower = false,
}: {
  book?: string;
  atTower?: boolean;
}) {
  const { stock } = useSite();
  const offer = book ? towerBook(book, stock) : undefined;
  const owner = offer?.owner;
  return (
    <>
      {offer && (
        <ItemSource
          page={get("Traders", "ScholarsTower")}
          status={offer.status}
        />
      )}
      {book && !offer?.available && (
        <p>
          {owner ? (
            <>
              {offer?.readerStatus === "Hired" ? (
                <>
                  <Link page={get("Mercenaries", owner)} /> is hired. Wait until
                  the contract ends to send them on an adventure.
                </>
              ) : offer?.readerStatus === "On adventure" ? (
                <>
                  <Link page={get("Mercenaries", owner)} /> is already on an
                  adventure. Check the Tower when they return.
                </>
              ) : (
                <>
                  {" "}
                  <Link page={get("Mercenaries", owner)} /> can find this book
                  on adventures.
                  {offer?.readerStatus === "Locked" &&
                    " Unlock this mercenary first."}
                </>
              )}{" "}
              Other mercenaries can also find this book during a Forbidden
              knowledge event.
            </>
          ) : (
            "Any mercenary can find this shared book on an adventure."
          )}
        </p>
      )}
      {!offer?.available && (
        <p>
          {offer?.unlocked ? null : (
            <>
              Unlock{" "}
              {atTower || book ? (
                "the Tower"
              ) : (
                <Link page={get("Traders", "ScholarsTower")} />
              )}{" "}
              before the mercenary comes back.{" "}
            </>
          )}
          When a mercenary finds a book, it goes on sale at the Tower.{" "}
          {config.ownPct}% of them are mercenary books and {100 - config.ownPct}
          % are raider books.
        </p>
      )}
      {atTower ? (
        <MercenaryOffers />
      ) : (
        <p>
          <a href="/traders/ScholarsTower/#mercenary-books">
            Check which books can appear and the odds for each rank&nbsp;→
          </a>
        </p>
      )}
    </>
  );
}

function MercenaryOffers() {
  const [{ id, knowledge }, change] = useReferenceView("towerOffers", {
    id: "HolyWarrior",
    knowledge: 0,
  });
  const odds = rankOdds(knowledge);
  return (
    <>
      <p>
        Normally, the book is either for the mercenary you sent or a shared book
        anyone can use. <strong>Forbidden knowledge events</strong> such as "A
        burnt library" can also give you books for other mercenaries you’ve
        unlocked. You can find books before you meet their requirements.
      </p>
      <details>
        <summary>What are the odds for each rank?</summary>
        <p>
          For a mercenary book, the adventurer’s Forbidden knowledge talent
          improves the chances of ranks II and III.
        </p>
        <div className="refine">
          <label>
            Forbidden knowledge level{" "}
            <select
              value={knowledge}
              onChange={(e) => change({ knowledge: Number(e.target.value) })}
            >
              {Array.from({ length: 11 }, (_, n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <output className="bookOdds">
            {["I", "II", "III"].map((rank, i) => (
              <span key={rank}>
                Rank {rank} <strong>{odds[i]}%</strong>
              </span>
            ))}
          </output>
        </div>
        <p>
          You're more likely to get skills you have fewer books of. All three
          ranks, equipped books and books for sale count.
        </p>
      </details>
      <details>
        <summary>Which books can each mercenary find?</summary>
        <div className="refine">
          <label>
            Mercenary{" "}
            <select
              aria-label="Mercenary"
              value={id}
              onChange={(e) => change({ id: e.target.value })}
            >
              {Object.entries(data.mercNames).map(([key, name]) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p>
          For a Forbidden knowledge event, check each unlocked mercenary’s list.
          Shared books appear on every list.
        </p>
        <a href={catalogUrl("Mercenary books", { role: id })}>
          Browse books for {get("Mercenaries", id).name}&nbsp;→
        </a>
        <Books id={id} key={id} />
      </details>
    </>
  );
}
function bookName(id: string) {
  return data.cards[id]?.[0].text ?? product(id).name;
}
function effects(id: string) {
  const rows = data.cards[id] ?? [];
  return (
    rows
      .filter((r) => r.part === "stat")
      .map((r) =>
        r.label && r.value
          ? bookStatLabel(id, r.label) +
            " " +
            displayedBookValue(r.label, r.value)
          : bookStatValue(r.text),
      )
      .join(" · ") ||
    rows.find((r) => r.part === "desc")?.text ||
    "See book"
  );
}
function Books({ id, level }: { id: string; level?: number }) {
  const { stock } = useSite();
  const input = useRef<HTMLInputElement>(null);
  const [{ q, mode: requested }, change] = useReferenceView("books-" + id, {
    q: "",
    mode: "",
  });
  const mode =
    (requested === "owned" && !stock) ||
    ((requested === "ready" || requested === "later") && level === undefined)
      ? ""
      : requested;
  const matches = matcher(q);
  const all = data.mercBooks.filter((b) => b.owner === id);
  const families = [...new Set(all.map((b) => b.family))]
    .map((f) =>
      all
        .filter((b) => b.family === f)
        .sort((a, b) => bookName(a.id).localeCompare(bookName(b.id))),
    )
    .filter((group) =>
      group.some(
        (b) =>
          matches(bookName(b.id) + " " + effects(b.id)) &&
          (!mode ||
            (mode === "owned"
              ? stock?.counts[b.id]
              : mode === "later"
                ? b.first && level !== undefined && b.first > level
                : mode === "requires"
                  ? b.requires
                  : b.first && level !== undefined && b.first <= level)),
      ),
    )
    .sort((a, b) => bookName(a[0].id).localeCompare(bookName(b[0].id)));
  return (
    <>
      <div className="refine">
        <input
          ref={input}
          type="search"
          aria-label="Search book names and effects"
          value={q}
          placeholder="Book name or effect"
          onChange={(e) => change({ q: e.target.value })}
        />
        <select
          aria-label="Book requirements"
          value={mode}
          onChange={(e) => change({ mode: e.target.value })}
        >
          <option value="">All books</option>
          {level !== undefined && (
            <>
              <option value="ready">Expertise met</option>
              <option value="later">Higher Expertise</option>
            </>
          )}
          <option value="requires">Requires a book</option>
          {stock && <option value="owned">Skills in your save</option>}
        </select>
      </div>
      <div className="filterFeedback">
        <span role="status" aria-atomic="true">
          {families.length
            ? families.length + (families.length === 1 ? " skill" : " skills")
            : "No matching books."}
        </span>
        {!families.length && (
          <ClearFilters
            input={input}
            clear={() => {
              change({ q: "", mode: "" });
            }}
          />
        )}
      </div>
      <div className="families">
        {families.map((group) => {
          const first = group[0];
          return (
            <article key={first.family}>
              <div className="familyHeader">
                <PageIcon page={product(first.id)} />
                <strong>
                  {bookName(first.id).replace(/ I$/, "")}
                  {level === undefined &&
                  data.mercBooks.some(
                    (b) => b.id === first.id && b.owner !== id,
                  )
                    ? " · Shared"
                    : ""}
                </strong>
                <small>
                  {first.first ? (
                    "Expertise " + first.first
                  ) : first.requires ? (
                    <>
                      Requires{" "}
                      <Link
                        page={product(first.requires)}
                        label={bookName(first.requires).replace(/ I{1,3}$/, "")}
                      />{" "}
                      (any rank)
                    </>
                  ) : null}
                </small>
              </div>
              {group.map((b, i) => (
                <a
                  key={b.id}
                  href={product(b.id).path}
                  aria-label={product(b.id).name}
                >
                  <span>
                    {bookName(b.id).match(/ (I{1,3})$/)?.[1] ?? i + 1}
                  </span>
                  <span>{effects(b.id)}</span>
                  {stock && <small>×{stock.counts[b.id] ?? 0}</small>}
                </a>
              ))}
            </article>
          );
        })}
      </div>
    </>
  );
}
function Levels({ id, level }: { id: string; level: number }) {
  const input = useRef<HTMLInputElement>(null);
  const [{ q, kind, block }, change] = useReferenceView("levels-" + id, {
    q: "",
    kind: "",
    block: null as number | null,
  });
  useEffect(() => {
    const milestone = new URLSearchParams(location.search).get("milestone");
    if (milestone && !history.state?.["levels-" + id])
      change({ q: milestone, block: null });
  }, [id]);
  const matches = matcher(q);
  const list = milestones[id].filter(
    (m) => (!kind || m.kind === kind) && matches(m.title + " " + m.text),
  );
  const current = block ?? (q || kind ? -1 : Math.floor((level - 1) / 10));
  const levels = [...new Set(list.map((m) => m.level))].filter(
    (l) => current === -1 || Math.floor((l - 1) / 10) === current,
  );
  return (
    <>
      <div className="refine">
        <input
          ref={input}
          type="search"
          aria-label="Search milestones"
          value={q}
          placeholder="Milestone or effect"
          onChange={(e) => {
            change({ q: e.target.value, block: null });
          }}
        />
        <select
          aria-label="Milestone type"
          value={kind}
          onChange={(e) => {
            change({ kind: e.target.value, block: null });
          }}
        >
          <option value="">All effects</option>
          {[...new Set(milestones[id].map((m) => m.kind))].map((k) => (
            <option key={k} value={k}>
              {k === "self" ? "Personal stats" : capitalized(k)}
            </option>
          ))}
        </select>
        <select
          aria-label="Expertise range"
          value={current}
          onChange={(e) => change({ block: Number(e.target.value) })}
        >
          <option value={-1}>All levels</option>
          {Array.from({ length: 10 }, (_, i) => (
            <option key={i} value={i}>
              Levels {i * 10 + 1}–{i * 10 + 10}
            </option>
          ))}
        </select>
      </div>
      <div className="filterFeedback">
        <ResultStatus visible={!levels.length}>
          {levels.length
            ? levels.length +
              (levels.length === 1 ? " matching level" : " matching levels")
            : "No matching milestones."}
        </ResultStatus>
        {!levels.length && (
          <ClearFilters
            input={input}
            clear={() => {
              change({ q: "", kind: "", block: null });
            }}
          />
        )}
      </div>
      {levels.map((l) => (
        <div key={l} className={"milestone" + (l === level ? " here" : "")}>
          <strong>Lv {l}</strong>
          <MilestoneEffects rows={list.filter((m) => m.level === l)} />
        </div>
      ))}
    </>
  );
}
export function MilestoneEffects({
  rows,
}: {
  rows: (typeof milestones)[string];
}) {
  return (
    <div className="milestoneEffects">
      {rows.map((m, i) => (
        <div key={i}>
          <b>{m.title}</b>
          <span>{m.text}</span>
        </div>
      ))}
    </div>
  );
}

export function Expertise({ id, level }: { id: string; level: number }) {
  const talent = adventureTalent(id, level);
  const [{ tab }, change] = useReferenceView("expertise-" + id, {
    tab: "levels",
  });
  return (
    <section className="expertise" id="milestones" tabIndex={-1}>
      <div
        className="tabs"
        role="group"
        aria-label="Mercenary details"
        onKeyDown={moveFocus}
      >
        {[
          ["levels", "Expertise milestones"],
          ["books", "Compatible books"],
          ["adventure", "Adventures"],
        ].map(([key, title]) => (
          <button
            key={key}
            aria-pressed={tab === key}
            className={tab === key ? "active" : ""}
            onClick={() => change({ tab: key })}
          >
            {title}
          </button>
        ))}
      </div>
      <div hidden={tab !== "levels"}>
        <Levels id={id} level={level} />
      </div>
      <div hidden={tab !== "books"}>
        <Books id={id} level={level} />
      </div>
      {tab === "adventure" && (
        <>
          <h3>
            {talent.name} · Rank {talent.rank}
          </h3>
          <p>
            +{talent.gold}% gold from {talent.name} events.
            {["Heist", "Infiltration"].includes(talent.name) &&
              " +1 on adventure dice rolls, up to 20."}
            {talent.next && " Next rank at Expertise " + talent.next + "."}
          </p>
          <p>
            You pay when they leave. If you run out of gold, they still finish
            the trip.{" "}
            <a href="/mechanics/Adventures/">Gold reserve and rewards&nbsp;→</a>
          </p>
          <h3>Finding books</h3>
          <TowerBooks />
          <p>
            A mercenary can equip up to two books. Expertise survives a{" "}
            <Link page={get("Mechanics", "Reset")} label="soft reset" />.
          </p>
        </>
      )}
    </section>
  );
}
