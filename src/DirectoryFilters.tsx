import { useId, useRef, type ReactNode, type RefObject } from "react";
import { useReferenceView } from "./useReferenceView";
import { ClearFilters } from "./ClearFilters";

export type FilterChoice = {
  label: string;
  name?: string;
  shownInMain?: boolean;
  value: string;
  options: readonly (string | readonly [string, string])[];
  change: (v: string) => void;
};

export function FilterSelect({
  choice,
  empty = "Any",
}: {
  choice: FilterChoice;
  empty?: string;
}) {
  return (
    <select
      aria-label={choice.name ?? choice.label}
      value={choice.value}
      onChange={(event) => choice.change(event.target.value)}
    >
      <option value="">{empty}</option>
      {choice.options.map((o) =>
        typeof o === "string" ? (
          <option key={o}>{o}</option>
        ) : (
          <option key={o[0]} value={o[0]}>
            {o[1]}
          </option>
        ),
      )}
    </select>
  );
}

export function DirectoryFilters({
  ready,
  children,
  applied,
  extra,
  input,
  active,
  clear,
}: {
  ready: boolean;
  children: ReactNode;
  applied?: ReactNode;
  extra: FilterChoice[];
  input: RefObject<HTMLInputElement | null>;
  active: boolean;
  clear: () => void;
}) {
  const [{ open }, change] = useReferenceView("directoryFilters", {
    open: false,
  });
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  const selected = extra.filter((c) => c.value && !c.shownInMain);
  return (
    <fieldset
      className="filters catalogFilters"
      disabled={!ready}
      aria-label="Filters"
    >
      <div className="filterMain">
        {children}
        {extra.length > 0 && (
          <button
            ref={button}
            className="filterToggle"
            type="button"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => change({ open: !open })}
          >
            <svg
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              viewBox="0 0 20 20"
              aria-hidden="true"
            >
              <path d="M1 6h5m4 0h9M1 14h10m4 0h4" />
              <circle cx="8" cy="6" r="2" />
              <circle cx="13" cy="14" r="2" />
            </svg>
            Filters{selected.length ? " (" + selected.length + ")" : ""}
            <svg
              width="12"
              height="8"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M1 1l5 5 5-5" />
            </svg>
          </button>
        )}
      </div>
      {extra.length > 0 && (
        <div
          className="filterExtra"
          id={id}
          hidden={!open}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              change({ open: false });
              button.current?.focus();
            }
          }}
        >
          {extra.map((choice) => (
            <label key={choice.label}>
              {choice.label}
              <FilterSelect choice={choice} />
            </label>
          ))}
        </div>
      )}
      {active && (
        <div className="filterApplied">
          {applied}
          {!open &&
            selected.map((c) => {
              const option = c.options.find(
                (o) => (typeof o === "string" ? o : o[0]) === c.value,
              );
              const value =
                typeof option === "string" ? option : (option?.[1] ?? c.value);
              const text = value.startsWith(c.label + " ")
                ? value
                : c.label + " · " + value;
              return (
                <button
                  key={c.label}
                  type="button"
                  aria-label={"Remove filter " + text}
                  onClick={(e) => {
                    const sibling = e.currentTarget.nextElementSibling;
                    if (
                      sibling instanceof HTMLButtonElement &&
                      sibling.hasAttribute("aria-label")
                    )
                      sibling.focus();
                    else button.current?.focus();
                    c.change("");
                  }}
                >
                  {text} <span aria-hidden="true">×</span>
                </button>
              );
            })}
          <ClearFilters input={input} clear={clear} />
        </div>
      )}
    </fieldset>
  );
}
