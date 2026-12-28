import { get } from "./index.ts";
import { fmt } from "./rules.ts";
import { ResourceName } from "./ResourceCost";
import { numericColumn, Table } from "./Table";
import { churchUpgrades, smithIncome, taxes } from "./townIncome.ts";
import { Icon, Link } from "./ui";

const townHall = <Link plain page={get("Buildings", "TownHall")} />;
const sum = (list: readonly number[]) => list.reduce((a, b) => a + b, 0);
const round = (n: number) => fmt(Number(n.toPrecision(2)));

export function Taxes() {
  return (
    <>
      <h2>How much tax do you get?</h2>
      <p>
        Every 10 minutes, you get gold for each of these buildings. The{" "}
        <Link plain page={get("Buildings", "WeaponForge")} label="smiths" /> and
        the <Link plain page={get("Buildings", "Leatherworker")} /> also pay 30%
        of what they sell, and red priestesses can add{" "}
        <Link
          plain
          page={get("Buildings", "RedChurchCathedral")}
          label="offerings"
        />
        .
      </p>
      <Table numeric cols={["Building", numericColumn("Gold")]}>
        {taxes.map(([id, gold]) => (
          <tr key={id}>
            <th scope="row">
              {id === "RedChurch" ? (
                <span className="entityLink">
                  <Icon id="town-SmallRedChurch" />
                  Red Church (up to six)
                </span>
              ) : (
                <Link page={get("Buildings", id)} />
              )}
            </th>
            <td>
              {gold.length > 4
                ? gold[0] + " per level"
                : gold.join(" / ") + (gold.length > 1 ? " by tier" : "")}
            </td>
          </tr>
        ))}
      </Table>
      <p>
        The Ancient Wisdom upgrade Higher Taxes adds 1% per level to these
        amounts.
      </p>
    </>
  );
}

const churchEffects: Record<string, React.ReactNode> = {
  "Walking speed": "Red priestesses walk 5% faster per level.",
  "Ability range": "Red priestesses can heal from 5% farther away per level.",
  Offertory: (
    <>
      Each heal has a 10% chance per level to bring in 0.5 gold per level. You
      get it with your next taxes, so you need a {townHall}. The Cathedral holds
      up to 300 gold until then, or 375 at tier 4.
    </>
  ),
  "Blessed Offerings": (
    <>
      An offering has a 0.5% chance per level to be a gift instead: double gold,{" "}
      <Link plain page={get("Items", "Obsidian")} />,{" "}
      <Link plain page={get("Items", "MagicDust")} />, a{" "}
      <Link plain page={get("Items", "MysteryStone")} />, a potion or 100
      Ancient Artifacts. You need Offertory first.
    </>
  ),
};
export function ChurchUpgrade({ tier }: { tier: number }) {
  const u = churchUpgrades[tier - 1]!;
  return (
    <>
      <p>
        Unlocks <strong>{u.name}</strong>. {churchEffects[u.name]}
      </p>
      <p>
        All {u.prices.length} levels cost {fmt(sum(u.prices))} gold.
      </p>
    </>
  );
}
export function OffertoryIncome() {
  const cost = sum(churchUpgrades[2]!.prices);
  return (
    <>
      <h2>Is Offertory worth it?</h2>
      <p>
        At level 5, half of all heals bring in 2.5 gold, so 100 heals bring in
        125 gold. All five levels pay for themselves after about{" "}
        {fmt(Math.ceil(cost / 1.25 / 1000) * 1000)} heals. The Cathedral is full
        after about 120 of these heals, so this takes at least 27 hours. Tier 3
        itself costs another 50,000 gold and 1,000 metals.
      </p>
    </>
  );
}

export function SmithIncome() {
  return (
    <>
      <h2>Is crafting worth it?</h2>
      <p>
        You get 30% of every sale with your next taxes, so you need a {townHall}
        . The prices in town are what visitors pay, not what you get.
      </p>
      <Table
        numeric
        cols={[
          "Crafting upgrades",
          numericColumn("Metals per craft"),
          numericColumn("Gold per craft"),
          numericColumn("Gold per 100 metals"),
        ]}
      >
        {smithIncome.map((s) => (
          <tr key={s.level}>
            <th scope="row">{s.level ? "All at level " + s.level : "None"}</th>
            <td>{s.metals}</td>
            <td>{round(s.gold)}</td>
            <td>{round((s.gold / s.metals) * 100)}</td>
          </tr>
        ))}
      </Table>
      <p>
        These are averages with Bartering, Crafting Quality Chance and Efficient
        Smelting at the same level. A craft takes 30 seconds. When the stock is
        full, the smith waits until a visitor buys something.
      </p>
      <p>
        <Link plain page={get("Mechanics", "WAIR")} label="WAIR" /> costs{" "}
        <ResourceName item="VariousMetals" /> too. Set how many the smith should
        always keep, or tick <strong>Auto</strong> to keep enough for your next
        rank.
      </p>
    </>
  );
}
