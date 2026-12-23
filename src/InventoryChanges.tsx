import { inventoryChanges } from "./compareInventory.ts";
import { fmt, type Stock } from "./rules.ts";
import { useSite } from "./ui";
import { Table, numericColumn } from "./Table";
export function InventoryChanges({
  other,
  label,
}: {
  other: Stock;
  label: "Saved" | "Incoming";
}) {
  const { stock, goals } = useSite();
  if (!stock) return null;
  const { items, totals } = inventoryChanges(
    stock,
    other,
    new Set(goals.active.map((g) => g.path)),
  );
  if (!items.length && !totals.length) return null;
  function table(
    title: string,
    rows: { name: string; before: number; after: number; goal?: boolean }[],
  ) {
    return (
      <Table
        numeric
        cols={[title, numericColumn("Current"), numericColumn(label)]}
      >
        {rows.map((r, i) => (
          <tr key={i}>
            <th scope="row">
              {r.name}
              {r.goal && <small> · Goal</small>}
            </th>
            <td className="numericCell">{fmt(r.before)}</td>
            <td className="numericCell">{fmt(r.after)}</td>
          </tr>
        ))}
      </Table>
    );
  }
  return (
    <div className="inventoryChanges">
      {totals.length > 0 && table("Save progress", totals)}
      {items.length > 0 && (
        <details>
          <summary>Item counts that differ ({items.length})</summary>
          {table("Item", items)}
        </details>
      )}
    </div>
  );
}
