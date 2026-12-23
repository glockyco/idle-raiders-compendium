import { catalogUrl } from "./catalogRoute";
import { ResultStatus } from "./ResultStatus";
import { useRef } from "react";
import { ClearFilters } from "./ClearFilters";
import { recruitment } from "./progression.ts";
import { Link, ItemLink, useSite, effect } from "./ui";
import { get, product } from "./index.ts";
import { useReferenceView } from "./useReferenceView";
import { items, fmt, skillSummary, skillType } from "./rules.ts";
import {
  classWisdom,
  wisdom,
  classUpgradeSummary,
  costBetween,
} from "./wisdom.ts";

export function Recruitment({
  id,
  detail = false,
}: {
  id: string;
  detail?: boolean;
}) {
  const r = recruitment[id];
  if (!r) return null;
  return (
    <>
      <p>
        {r.raid ? (
          <>
            {r.action === "Clear" ? "Clear" : "Manually start"}{" "}
            <Link page={get("Raids", r.raid)} />
          </>
        ) : r.item ? (
          <>
            {r.action} <ItemLink id={r.item} />
          </>
        ) : r.topic ? (
          <Link page={get("Mechanics", r.topic)} label={r.action} />
        ) : (
          r.action
        )}
      </p>
      {detail && r.note && <p>{r.note}</p>}
    </>
  );
}
export function ClassDetail({ id }: { id: string }) {
  const input = useRef<HTMLInputElement>(null);
  const { p, stock } = useSite();
  const [{ query }, change] = useReferenceView("classView", {
    query: "",
  });
  const term = query.trim().toLowerCase();
  const allowed = Object.keys(items).filter(
    (k) =>
      items[k].allowed.includes(id) &&
      (!term || product(k).terms.includes(term)),
  );
  const upgrades = classWisdom[id].filter((k) =>
    [wisdom[k].name, wisdom[k].description, classUpgradeSummary[k]]
      .join(" ")
      .toLowerCase()
      .includes(term),
  );
  const count = allowed.length + upgrades.length;
  return (
    <>
      <div className="row">
        <Link page={get("Mechanics", "Roster")} />
        <Link page={get("Buildings", id + "Tent")} />
      </div>
      <input
        ref={input}
        type="search"
        aria-label="Filter class items"
        className="classSearch"
        placeholder="Find skills, gear or upgrades"
        value={query}
        onChange={(e) => change({ query: e.target.value })}
      />
      <div className="filterFeedback">
        <ResultStatus visible={!count}>
          {count
            ? count + (count === 1 ? " match" : " matches")
            : "No matching skills, equipment or Wisdom upgrades."}
        </ResultStatus>
        {!count && (
          <ClearFilters input={input} clear={() => change({ query: "" })} />
        )}
      </div>
      {!!upgrades.length && (
        <>
          <h2>Class upgrades</h2>
          <div className="classKit classUpgrades">
            {upgrades.map((k) => {
              const rule = wisdom[k],
                saved = stock?.discoveries?.[k],
                rank = saved?.rank ?? 0;
              const cost = costBetween(rule, rank, rank + 1);
              return (
                <div key={k}>
                  <Link page={product(k)} label={rule.name} />
                  <small>{classUpgradeSummary[k]}</small>
                  <small>
                    {saved &&
                      (saved.discovered
                        ? "Rank " + rank + " · "
                        : "Undiscovered · ")}
                    {cost === undefined
                      ? "Max rank"
                      : fmt(cost) + " Wisdom for rank " + (rank + 1)}
                  </small>
                </div>
              );
            })}
          </div>
        </>
      )}
      {["Skills", "Equipment"].map((kind) => {
        const list = allowed.filter((k) => items[k].kind === kind);
        return list.length ? (
          <ClassItems
            key={kind + term}
            kind={kind}
            href={catalogUrl(kind, { role: id, filter: query.trim() })}
            list={list}
            wair={p.wair}
          />
        ) : null;
      })}
    </>
  );
}

function ClassItems({
  kind,
  list,
  wair,
  href,
}: {
  href: string;
  kind: string;
  list: string[];
  wair: number;
}) {
  const preview = 4;
  return (
    <>
      <div className="classHeading">
        <h2>
          {kind} <span className="countLabel">{list.length}</span>
        </h2>
        <a href={href}>Browse {kind.toLowerCase()}&nbsp;→</a>
      </div>
      <div className="classKit">
        {list.slice(0, preview).map((k) => (
          <div key={k}>
            <ItemLink id={k} />
            <small>
              {kind === "Skills"
                ? skillSummary(items[k])
                : items[k].mods.map((m) => effect(m, wair)).join(" · ") ||
                  items[k].description ||
                  skillType(items[k])}
            </small>
          </div>
        ))}
      </div>
    </>
  );
}
