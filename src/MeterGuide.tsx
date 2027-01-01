import { Screenshot } from "./Screenshot";
import { Table } from "./Table";

export function MeterGuide() {
  return (
    <>
      <p>
        Press <strong>C</strong> to see how much damage and healing each raider
        and <a href="/mercenaries/">mercenary</a> does. Press{" "}
        <strong>Shift + C</strong> to see how much gold, XP and loot you get
        from your <a href="/farms/">farm</a>.
      </p>
      <div className="screenshots">
        <Screenshot
          name="combat-meter"
          size={[302, 349]}
          alt="Combat Meter with a bar for each raider, sorted by damage"
        >
          Total damage, with damage per second in brackets.
        </Screenshot>
        <Screenshot
          name="income-meter"
          size={[302, 349]}
          alt="Income Meter with kills, XP, gold and items on farm level 9"
        >
          Totals for this farm, with the amount per minute in brackets.
        </Screenshot>
      </div>
      <h2>Combat Meter</h2>
      <p>
        Click the button with three lines to choose what the bars show. Warriors
        are red, Priests white, Archers orange and Mages blue.
      </p>
      <Table cols={["Choice", "What it shows"]}>
        <tr>
          <td>Damage</td>
          <td>Damage dealt to enemies</td>
        </tr>
        <tr>
          <td>Healing</td>
          <td>HP healed, without overheal</td>
        </tr>
        <tr>
          <td>Healing (with overheal)</td>
          <td>All healing, even on allies who were already at full HP</td>
        </tr>
        <tr>
          <td>Damage Taken</td>
          <td>Damage each raider took</td>
        </tr>
        <tr>
          <td>Kills</td>
          <td>Enemies each raider killed</td>
        </tr>
      </Table>
      <p>
        In the list above the bars, choose the current fight, one of your last
        10 fights or everything since you last reset the meter.
      </p>
      <p>
        Golems, zombies and penguins from <a href="/sets/">sets</a> count for
        one of your raiders. The Blizzard and the Mighty Log aren't counted.
      </p>
      <h2>Income Meter</h2>
      <p>
        Click the button with three lines to see the amounts per second, minute
        or hour. Click <strong>Maps</strong> to compare your last 10 farms and
        find the one that earns you the most.
      </p>
      <h2 id="numbers">What do k, M and G mean?</h2>
      <p>
        The game shortens big numbers with the letters from the metric system.
      </p>
      <Table cols={["Letter", "Number", "Power of ten"]}>
        {(
          [
            ["k", "Thousand", 3],
            ["M", "Million", 6],
            ["G", "Billion", 9],
            ["T", "Trillion", 12],
            ["P", "Quadrillion", 15],
            ["E", "Quintillion", 18],
          ] as const
        ).map(([letter, number, power]) => (
          <tr key={letter}>
            <td>{letter}</td>
            <td>{number}</td>
            <td>
              10<sup>{power}</sup>
            </td>
          </tr>
        ))}
      </Table>
    </>
  );
}
