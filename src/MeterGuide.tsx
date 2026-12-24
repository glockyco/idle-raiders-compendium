import { Screenshot } from "./Screenshot";
import { Table } from "./Table";

export function MeterGuide() {
  return (
    <>
      <p>
        The Combat Meter shows how much damage and healing each raider and{" "}
        <a href="/mercenaries/">mercenary</a> does. The Income Meter shows how
        much gold, XP and loot your current <a href="/farms/">farm</a> brings
        in. Press <strong>C</strong> for the first and{" "}
        <strong>Shift + C</strong> for the second, or switch between their tabs.
      </p>
      <div className="screenshots">
        <Screenshot
          name="combat-meter"
          size={[268, 341]}
          alt="Combat Meter with a bar for each raider, sorted by damage"
        >
          Total damage, with damage per second in brackets.
        </Screenshot>
        <Screenshot
          name="income-meter"
          size={[268, 341]}
          alt="Income Meter with kills, XP, gold and items on farm level 9"
        >
          Totals on this farm, with the amount per minute in brackets.
        </Screenshot>
      </div>
      <h2>Combat Meter</h2>
      <p>
        The button with three lines changes what the bars show. The colors stand
        for the classes: red for Warriors, white for Priests, orange for Archers
        and blue for Mages.
      </p>
      <Table cols={["Choice", "What it shows"]}>
        <tr>
          <td>Damage</td>
          <td>Damage dealt to enemies</td>
        </tr>
        <tr>
          <td>Healing</td>
          <td>Health that was restored</td>
        </tr>
        <tr>
          <td>Healing (with overheal)</td>
          <td>All healing, including what went to raiders at full health</td>
        </tr>
        <tr>
          <td>Damage Taken</td>
          <td>Damage each raider received</td>
        </tr>
        <tr>
          <td>Kills</td>
          <td>Enemies each raider killed</td>
        </tr>
      </Table>
      <p>
        The list above the bars switches between everything since the last
        reset, the current fight and your last 10 fights.
      </p>
      <h2>Income Meter</h2>
      <p>
        The menu switches the amounts between per second, per minute and per
        hour. <strong>Maps</strong> compares your last 10 farm maps, so you can
        see which one earns the most for your party.
      </p>
    </>
  );
}
