import { useLayoutEffect, useState } from "react";

// Restore the list before the router restores focus and scroll on Back.
// Keep only controls here, never a save, stock or a computed result list.
export function useReferenceView<T extends object>(key: string, initial: T) {
  const [view, setView] = useState(initial);
  useLayoutEffect(() => {
    const saved = history.state?.[key];
    if (saved) setView(saved);
  }, [key]);
  function change(patch: Partial<T>) {
    const next = { ...view, ...patch };
    history.replaceState({ ...history.state, [key]: next }, "");
    setView(next);
  }
  return [view, change] as const;
}

// Native toggle events can arrive after the next navigation. Save summary
// activation immediately, leaving onToggle for browser-driven changes such
// as Find in Page and restoring focus to a link inside a closed panel.
export function toggleReference(change: (patch: { open: boolean }) => void) {
  return (event: React.MouseEvent<HTMLElement>) => {
    const details = event.currentTarget.closest("details");
    if (!details || event.defaultPrevented) return;
    event.preventDefault();
    change({ open: !details.open });
  };
}
