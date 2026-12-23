import { useLayoutEffect, useRef } from "react";

// Only a trailing "show more" action moves the reading position. Restoring
// history or expanding above a table must leave focus with the caller.
export function useRevealRows<T extends HTMLElement>(selector: string) {
  const container = useRef<T>(null);
  const pending = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (pending.current === null) return;
    const index = pending.current;
    pending.current = null;
    const row =
      container.current?.querySelectorAll<HTMLElement>(selector)[index];
    if (!row) return;
    const target =
      row.querySelector<HTMLElement>("a[href], button:enabled") ?? row;
    if (target === row) row.tabIndex = -1;
    target.focus({ preventScroll: true });
    row.scrollIntoView({ block: "nearest" });
  });
  function reveal(index: number, expand: () => void) {
    pending.current = index;
    expand();
  }
  return { container, reveal };
}
