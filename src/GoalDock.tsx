import { useEffect, useState } from "react";
import { Goals } from "./GoalControls";

const key = "idle-raiders:pin-goals";
export function useGoalDock(path: string) {
  const [wide, size] = useState(false);
  const [pinned, setPinned] = useState(false);
  useEffect(() => {
    const media = matchMedia("(min-width: 90em)");
    const check = () => size(media.matches);
    check();
    try {
      setPinned(localStorage.getItem(key) === "yes");
    } catch {
      /* Optional preference. */
    }
    media.addEventListener("change", check);
    return () => media.removeEventListener("change", check);
  }, []);
  function pin(value: boolean) {
    setPinned(value);
    try {
      if (value) localStorage.setItem(key, "yes");
      else localStorage.removeItem(key);
    } catch {
      /* Keep the preference for this visit. */
    }
  }
  return { wide, pinned, pin, visible: wide && pinned && path !== "/goals/" };
}

export function GoalDock({ unpin, path }: { unpin: () => void; path: string }) {
  return (
    <aside
      className="goalDock"
      id="goalDock"
      aria-labelledby="dockTitle"
      tabIndex={-1}
    >
      <div className="dockTitle">
        <h2 id="dockTitle">My goals</h2>
        <button onClick={unpin}>Unpin</button>
      </div>
      <Goals currentPath={path} />
    </aside>
  );
}
