import { useRevealRows } from "./useRevealRows";
import { Children, useState } from "react";
export type Column = {
  label: string;
  kind?:
    | "descriptionCell"
    | "rewardCell"
    | "dropCell"
    | "bonusCell"
    | "numericCell";
};
export const numericColumn = (label: string): Column => ({
  label,
  kind: "numericCell",
});
export function Table({
  variant,
  rowName,
  emptyMessage,
  expansion,
  numeric = false,
  directory = false,
  cols,
  children,
}: {
  rowName?: string;
  emptyMessage?: string;
  expansion?: { expanded: boolean; set: (expanded: boolean) => void };
  directory?: boolean;
  variant?: "skillList" | "bonuses";
  numeric?: boolean;
  cols: readonly (string | Column)[];
  children: React.ReactNode;
}) {
  const { container, reveal } =
    useRevealRows<HTMLTableSectionElement>(":scope > tr");
  const [local, setLocal] = useState(false);
  const expanded = expansion?.expanded ?? local;
  const expand = expansion?.set ?? setLocal;
  const rows = Children.toArray(children);
  const truncated = rows.length > 25 && !directory;
  const shown = truncated && !expanded ? rows.slice(0, 20) : rows;
  const empty = !rows.length && emptyMessage;
  return (
    <>
      {(truncated || rowName || empty) && (
        <div className="pageTools">
          <span role="status" aria-atomic="true">
            {empty || (
              <>
                {shown.length < rows.length && shown.length + " of "}
                {rows.length} {rowName ?? "row"}
                {rows.length === 1 ? "" : "s"}
              </>
            )}
          </span>
          {truncated && (
            <button aria-expanded={expanded} onClick={() => expand(!expanded)}>
              {expanded ? "Show fewer" : "Show all rows"}
            </button>
          )}
        </div>
      )}
      {!empty && (
        <div
          className={[
            "scroll",
            directory && "directoryTable",
            numeric && "numericTable",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <table className={variant}>
            <thead>
              <tr>
                {cols.map((col) => {
                  const { label, kind } =
                    typeof col === "string"
                      ? { label: col, kind: undefined }
                      : col;
                  return (
                    <th className={kind} scope="col" key={label}>
                      {label}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody ref={container}>{shown}</tbody>
          </table>
        </div>
      )}
      {truncated && !expanded && (
        <button
          className="expandRows"
          onClick={() => reveal(shown.length, () => expand(true))}
        >
          Show all {rows.length} rows
        </button>
      )}
    </>
  );
}
