import { Table } from "./Table";

export function Cosmetics() {
  return (
    <>
      <p>
        Gear in a cosmetic slot changes how a raider looks. Its stats and set
        bonuses don't count there. To use them, put the item into an equipment
        slot.
      </p>
      <p>
        Open Equipment and Stats with <strong>E</strong> to find the cosmetic
        slots. There is one each for a helmet, weapon, shield, cloak, torso and
        bowstring. An item that fits says "Can also be used as a Cosmetic".
      </p>
      <p>
        A cosmetic covers the look of the item your raider has equipped. The
        equipped item keeps working.
      </p>
      <p>
        <a href="/mercenaries/">Mercenaries</a> have cosmetic slots too. You
        find them in the Mercenary window under Cosmetics.
      </p>
    </>
  );
}

export function MovingSaves() {
  return (
    <>
      <p>
        You can move your game between Steam and the web version. Export it in
        one and import it in the other.
      </p>
      <ol>
        <li>
          In your current game, open Options → Savegame → Export and copy the
          text or save it as a file.
        </li>
        <li>
          In the other version, choose Import Savegame on the title screen and
          paste the text.
        </li>
      </ol>
      <p>
        This makes a copy. Progress you make in one version doesn't appear in
        the other.
      </p>
      <h2>Which saves can you import?</h2>
      <Table cols={["Save from", "Legacy", "New Adventures"]}>
        <tr>
          <td>The original game</td>
          <td>Yes</td>
          <td>Yes</td>
        </tr>
        <tr>
          <td>Legacy</td>
          <td>Yes</td>
          <td>Yes</td>
        </tr>
        <tr>
          <td>New Adventures</td>
          <td>No</td>
          <td>Yes</td>
        </tr>
      </Table>
      <h2>Use your save on this site</h2>
      <p>
        You can also import a New Adventures save into the{" "}
        <a href="/library/">save library</a> to plan with your own raiders and
        items.
      </p>
    </>
  );
}
