import type { data } from "./rules.ts";

type Row = (typeof data.cards)[string][number];
export type EquipmentLayouts = {
  pool: (Omit<Row, "text"> & { text: string | null })[];
  layouts: Record<string, number[]>;
};

// Negative indices reuse the item's inline rows. A null title reuses
// its exact catalog name, while custom titles keep their original text.
export function equipmentRows(
  { pool, layouts }: EquipmentLayouts,
  id: string,
  name: string,
  inline: Row[],
): Row[] {
  return (
    layouts[id]?.map((index) => {
      if (index < 0) return inline[-index - 1];
      const row = pool[index];
      return { ...row, text: row.text ?? name };
    }) ?? inline
  );
}
