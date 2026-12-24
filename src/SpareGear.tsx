import { extraction } from "./extraction.ts";
import { get } from "./index.ts";
import { ResourceName } from "./ResourceCost";
import { Table } from "./Table";
import { Link, pct } from "./ui";

const examples = [
  ["Common and uncommon gear", "AncientSword"],
  ["Rare gear", "Beastslayer"],
  ["Artifact gear", "BurningSeal"],
  ["Skillbooks", "SkillbookChallengingCry"],
];

export function SpareGear() {
  return (
    <>
      <p>
        You can't sell gear. The{" "}
        <Link plain page={get("Buildings", "CraftersShop")} label="Runesmith" />{" "}
        turns it into materials instead. Complete{" "}
        <Link page={get("Quests", "FindCrafterDwarf")} /> to unlock him.
      </p>
      <Table cols={["One item", "What you get"]}>
        {examples.map(([label, id]) => (
          <tr key={id}>
            <td>{label}</td>
            <td>
              {extraction(id).map(({ item, count, probability }) => (
                <div className="extractYield" key={item}>
                  <ResourceName item={item} />
                  <span>
                    {count > 0 ? "×" + count : pct(probability) + " chance"}
                  </span>
                </div>
              ))}
            </td>
          </tr>
        ))}
      </Table>
      <p>
        A few items give different amounts. Each item's page shows exactly what
        you get for it.
      </p>
      <h2>Before you extract an item</h2>
      <p>
        Extracting destroys the item. Check its page first to see whether a{" "}
        <a href="/recipes/">recipe</a> needs it or it belongs to a{" "}
        <a href="/sets/">set</a>.
      </p>
    </>
  );
}
