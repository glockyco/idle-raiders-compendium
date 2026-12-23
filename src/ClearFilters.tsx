import type { RefObject } from "react";

export function ClearFilters({
  input,
  clear,
}: {
  input: RefObject<HTMLInputElement | null>;
  clear: () => void;
}) {
  return (
    <button
      type="button"
      onClick={() => {
        input.current?.focus();
        clear();
      }}
    >
      Clear filters
    </button>
  );
}
