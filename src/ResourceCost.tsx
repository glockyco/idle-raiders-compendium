import { fmt } from "./rules.ts";
import { Icon, ItemLink } from "./ui";

export function ResourceName({ item }: { item: string }) {
  if (item !== "Gold" && item !== "Wisdom") return <ItemLink id={item} />;
  return (
    <span className="entityLink">
      <Icon id={item === "Gold" ? "ui-coin" : "ui-wisdom"} />
      {item}
    </span>
  );
}

export function ResourceCost({
  item,
  total,
  available,
  missing,
  children,
}: {
  item: string;
  total: number;
  available?: number;
  missing?: number;
  children?: React.ReactNode;
}) {
  return (
    <div className="resourceCost">
      <ResourceName item={item} />
      <strong>{fmt(total)}</strong>
      {available !== undefined && (
        <small>
          <span>{fmt(available)} available</span>
          {missing !== undefined &&
            (missing > 0 ? (
              <b className="resourceStatus">Need {fmt(missing)} more</b>
            ) : (
              <span className="resourceStatus">Enough in save</span>
            ))}
        </small>
      )}
      {children}
    </div>
  );
}
