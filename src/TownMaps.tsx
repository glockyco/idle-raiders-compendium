import { fmt } from "./rules.ts";
import { numericColumn, Table } from "./Table";

const maps: [name: string, side: number, gold: number][] = [
  ["Base", 20, 0],
  ["Expanded Hometown", 32, 500_000],
  ["Meadowglade", 48, 1_000_000],
];
export function TownMaps() {
  return (
    <section aria-labelledby="bigger-towns">
      <h2 id="bigger-towns" tabIndex={-1}>
        Bigger towns
      </h2>
      <p>
        In Build mode, click <strong>Move Town</strong> to buy a bigger map.
        Your buildings move with you. Those that don't fit are refunded.
      </p>
      <Table cols={["Map", numericColumn("Tiles"), numericColumn("Gold")]}>
        {maps.map(([name, side, gold]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            <td className="numericCell">
              {side} × {side}
            </td>
            <td className="numericCell">{gold ? fmt(gold) : "Free"}</td>
          </tr>
        ))}
      </Table>
    </section>
  );
}
