import { fields } from "./rules.ts";
import { useLayoutEffect, useState } from "react";
import { product } from "./index.ts";
import { Link, Num, useSite } from "./ui";

export type WairPreviewProps = {
  rank: number;
  setRank: (rank: number) => void;
};

export function WairPreview({ rank, setRank }: WairPreviewProps) {
  const { p, hasDraft } = useSite();
  return (
    <div className="gearRank">
      <Num name="Preview WAIR" n={rank} max={fields.wair} set={setRank} />
      {rank !== p.wair ? (
        <button onClick={() => setRank(p.wair)}>Reset to {p.wair}</button>
      ) : hasDraft ? (
        <small>Using your draft's rank</small>
      ) : null}
      <a href="/party/">Edit party&nbsp;→</a>
    </div>
  );
}

// Only explicit previews travel with a link. Ordinary item URLs follow
// the visitor's party, including a save restored after hydration.
export function GearLink({ id, rank }: { id: string; rank: number }) {
  const { p } = useSite();
  const page = product(id);
  return (
    <Link
      page={
        rank === p.wair ? page : { ...page, path: page.path + "?wair=" + rank }
      }
    />
  );
}
export function useItemRank(current: number) {
  const [override, setOverride] = useState<number>();
  useLayoutEffect(() => {
    const raw = new URLSearchParams(location.search).get("wair");
    if (raw && /^\d+$/.test(raw) && Number(raw) <= fields.wair)
      setOverride(Number(raw));
  }, []);
  function setRank(value: number) {
    const url = new URL(location.href);
    if (value === current) url.searchParams.delete("wair");
    else url.searchParams.set("wair", String(value));
    history.replaceState(history.state, "", url);
    setOverride(value === current ? undefined : value);
  }
  return [override ?? current, setRank] as const;
}
