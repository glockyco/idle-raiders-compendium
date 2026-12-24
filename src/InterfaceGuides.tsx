import { Screenshot } from "./Screenshot";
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
      <Screenshot
        name="cosmetic-slots"
        size={[716, 588]}
        phone={[358, 82]}
        alt="Stats of a Warrior with a helmet, weapon and cloak in the cosmetic slots"
      >
        The cosmetic slots are next to the portrait, under Looks only.
      </Screenshot>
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
      <div className="screenshots">
        <Screenshot
          name="save-export"
          size={[717, 290]}
          phone={[322, 214]}
          alt="Options window with the Export button under Savegame"
        >
          Export is in the options under Savegame.
        </Screenshot>
        <Screenshot
          name="save-import"
          size={[716, 290]}
          alt="Title screen with the Import Savegame button"
        >
          Import Savegame is on the title screen.
        </Screenshot>
      </div>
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
