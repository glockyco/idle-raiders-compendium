import { availabilityLabel } from "./acquisition.ts";
import { ResultStatus } from "./ResultStatus";
import { useEffect, useRef, useState } from "react";
import { warmSearch, findPages, fullLists } from "./index.ts";
import { PageIcon } from "./ui";

function SearchIcon() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <circle cx="10" cy="10" r="7" />
      <path d="m15 15 6 6" />
    </svg>
  );
}

export function GlobalSearch({
  go,
  placeholder = "Search…",
}: {
  go: (url: string) => void;
  placeholder?: string;
}) {
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(""),
    [cursor, highlight] = useState(-1);
  const returnTo = useRef<HTMLElement | null>(null);
  function search(text: string) {
    if (list.current) list.current.scrollTop = 0;
    setQuery(text);
    highlight(-1);
  }

  useEffect(warmSearch, []);
  // Keep what somebody typed before this script was loaded.
  useEffect(() => {
    if (input.current?.value) search(input.current.value);
  }, []);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !document.querySelector("dialog[open]") &&
        !/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)
      ) {
        e.preventDefault();
        returnTo.current = document.activeElement as HTMLElement;
        input.current?.focus();
      }
      if (e.key === "Escape") {
        search("");
        if (document.activeElement === input.current) {
          const target = returnTo.current;
          if (
            target?.isConnected &&
            target !== document.body &&
            target.getClientRects().length
          )
            target.focus();
          else {
            const trigger =
              document.querySelector<HTMLButtonElement>(".openSearch");
            if (trigger?.getClientRects().length) trigger.focus();
            else input.current?.blur();
          }
        }
      }
    }

    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const { results, exact } = findPages(query);
  // The search shows nine pages. The lists have the rest.
  const lists = exact && results.length === 9 ? fullLists(query, results) : [];
  const targets = [...results, ...lists].map((r) => r.path);
  return (
    <>
      <button
        type="button"
        className="openSearch"
        aria-label="Open search"
        onClick={(e) => {
          returnTo.current = e.currentTarget;
          input.current?.focus();
        }}
      >
        <SearchIcon />
      </button>
      <div className="search">
        <SearchIcon />
        <input
          aria-label="Search compendium"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={!!query}
          aria-controls={query ? "matches" : undefined}
          aria-activedescendant={cursor >= 0 ? "match-" + cursor : undefined}
          onFocus={(e) => {
            if (e.relatedTarget instanceof HTMLElement)
              returnTo.current = e.relatedTarget;
          }}
          onBlur={() => {
            search("");
            returnTo.current = null;
          }}
          ref={input}
          placeholder={placeholder}
          value={query}
          onChange={(e) => search(e.target.value)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || !results.length) return;
            if (e.key === "Enter") go(targets[Math.max(cursor, 0)]);
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              const next =
                e.key === "ArrowDown"
                  ? (cursor + 1) % targets.length
                  : cursor <= 0
                    ? targets.length - 1
                    : cursor - 1;
              highlight(next);
              document
                .getElementById("match-" + next)
                ?.scrollIntoView({ block: "nearest" });
            }
          }}
        />
        <ResultStatus>
          {!query
            ? ""
            : results.length
              ? results.length === 1
                ? "1 " + (exact ? "suggestion" : "close match")
                : results.length + (exact ? " suggestions" : " close matches")
              : "No search results."}
        </ResultStatus>
        {!query && <kbd>/</kbd>}
        {query && (
          <div
            ref={list}
            className="results"
            role="listbox"
            id="matches"
            aria-label="Search results"
            onMouseDown={(e) => e.preventDefault()}
          >
            {!exact && results.length > 0 && (
              <div className="closeMatches" role="presentation">
                No exact match. These pages come closest.
              </div>
            )}
            {results.length ? (
              results.map((r, i) => (
                <a
                  href={r.path}
                  tabIndex={-1}
                  key={r.path}
                  role="option"
                  aria-selected={cursor === i}
                  id={"match-" + i}
                  onMouseMove={() => highlight(i)}
                >
                  <PageIcon eager page={r} />
                  <span className="suggestionName">
                    {r.name}
                    {r.context && " · " + r.context}
                    {(r.section === "Skills" || r.section === "Items") &&
                      availabilityLabel(r.id) && (
                        <small className="searchAvailability">
                          {availabilityLabel(r.id)}
                        </small>
                      )}
                  </span>
                  <small>{r.section}</small>
                </a>
              ))
            ) : (
              <div role="option" aria-disabled="true">
                No matches. Try a shorter name, an ability or a stat.
              </div>
            )}
            {lists.map((list, i) => {
              const n = results.length + i;
              return (
                <a
                  className="fullList"
                  href={list.path}
                  tabIndex={-1}
                  key={list.path}
                  role="option"
                  aria-selected={cursor === n}
                  id={"match-" + n}
                  onMouseMove={() => highlight(n)}
                >
                  <span className="suggestionName">
                    All {list.count} in {list.section}&nbsp;→
                  </span>
                </a>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
