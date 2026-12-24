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
    return <p>You can build this without a plan.</p>;
  if (["MageTent", "PriestTent", "ArcherTent"].includes(key))
    return (
      <p>
        Unlock <Link page={get("Farms", "deadforest")} /> (farm level 2) to
        build tents for the other classes.{" "}
        <Link
          page={get("Mechanics", "Roster")}
          label="Recruitment order&nbsp;→"
        />
      </p>
    );
  if (key === "GodsFingerTower")
    return (
      <>
        <p>
          Kill 100 enemies by clicking on them to turn the ruin into the tower.
        </p>
        <p>
          Gear on God’s Finger counts for your <a href="/sets/">set bonuses</a>.
          For example, if the tower and a raider each have a different piece of{" "}
          <Link plain page={get("Sets", "SetOfTheSealer")} />, all raiders get
          +3 damage. Two copies of the same piece only count as one.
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
        this building. It stays unlocked after a soft reset.
      </p>
    );
  return null;
}
export function Leather() {
  return (
    <>
      <h3>Leatherworker conversions</h3>
      <p>
        The Leatherworker turns these materials into Leather. By default, he
        keeps one <ItemLink id="OxHide" />.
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
