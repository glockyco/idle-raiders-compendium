import { buildingLevels, buildingRaids } from "./buildingRequirements.ts";
import { Link, ItemLink } from "./ui";
import { get } from "./index.ts";
import { Table } from "./Table";
import { pelts } from "./progression.ts";

export function BuildingAccess({ id }: { id: string }) {
  const key = id.replace(/^BuildingPlan/, "");
  if (
    [
      "DecorationBonfire",
      "GodsFingerTowerRuin",
      "DirtRoad",
      "WarriorTent",
    ].includes(key)
  )
    return (
      <p>
        You can build this as soon as you unlock construction. You don’t need a
        plan.
      </p>
    );
  if (["MageTent", "PriestTent", "ArcherTent"].includes(key))
    return (
      <p>
        Unlock <Link page={get("Farms", "deadforest")} /> (farm level 2) to open
        the class tents.{" "}
        <Link
          page={get("Mechanics", "Roster")}
          label="Recruitment order&nbsp;→"
        />
      </p>
    );
  if (key === "GodsFingerTower")
    return (
      <>
        <p>Kill 100 enemies by clicking them to upgrade the tower ruin.</p>
        <p>
          Gear on God’s Finger counts toward your{" "}
          <a href="/sets/">set bonuses</a>. For example, one piece of{" "}
          <Link plain page={get("Sets", "SetOfTheSealer")} /> on the tower and a
          different piece on a raider give all raiders +3 damage. A second copy
          of the same piece counts only once.
        </p>
      </>
    );
  if (key === "CraftersShop")
    return (
      <p>
        Clear <Link page={get("Raids", "ChamberOfTheSeal")} /> and recruit the
        runesmith on <Link page={get("Farms", "corefarmmap")} /> (farm level
        23). <Link page={get("Quests", "FindCrafterDwarf")} />
      </p>
    );
  if (buildingLevels[key])
    return <p>Unlocks at raider level {buildingLevels[key]}.</p>;
  if (buildingRaids[key])
    return (
      <p>
        Clear <Link page={get("Raids", buildingRaids[key])} /> once to unlock
        this building. You keep access after a soft reset.
      </p>
    );
  return null;
}
export function Leather() {
  return (
    <>
      <h3>Leatherworker conversions</h3>
      <p>
        The Leatherworker sets aside one <ItemLink id="OxHide" /> by default,
        then converts as many full batches as possible. Leftover materials stay
        in your bags.
      </p>
      <Table numeric cols={["Material", "Per batch", "Leather"]}>
        {pelts.map((b) => (
          <tr key={b.item}>
            <td>
              <ItemLink id={b.item} />
            </td>
            <td>{b.pelts}</td>
            <td>{b.leather}</td>
          </tr>
        ))}
      </Table>
    </>
  );
}
