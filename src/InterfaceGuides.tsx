import { Screenshot } from "./Screenshot";
import { Table } from "./Table";
import { ItemLink } from "./ui";

export function Cosmetics() {
  return (
    <>
      <p>
        Put gear into a cosmetic slot to change how a raider looks. The raider
        keeps the stats of the gear they wear. Cosmetics don't give any stats
        and don't count for sets.
      </p>
      <p>
        Press <strong>E</strong> to open Equipment and Stats. There are cosmetic
        slots for a helmet, weapon, shield, cloak, torso and bowstring. Bows go
        into the weapon slot. The bowstring slot is for the{" "}
        <ItemLink id="SetOfTheSealerArcherBowString" /> and its upgrade. If an
        item fits, it says "Can also be used as a Cosmetic".
      </p>
      <Screenshot
        name="cosmetic-slots"
        size={[716, 588]}
        phone={[356, 86]}
        alt="Stats of a Warrior with a helmet, weapon and cloak in the cosmetic slots"
      >
        The slots are next to the portrait, under Looks only.
      </Screenshot>

      <p>
        <a href="/mercenaries/">Mercenaries</a> have cosmetic slots too. Open
        the Mercenary window and go to Cosmetics.
      </p>
    </>
  );
}

export function MovingSaves() {
  return (
    <>
      <p>You can take your game from Steam to the web version and back.</p>
      <ol>
        <li>
          Open Options → Savegame → Export in the version you play now. Copy the
          text or save it as a file.
        </li>
        <li>
          Start the other version, choose Import Savegame on the title screen
          and paste the text.
        </li>
      </ol>
      <div className="screenshots">
        <Screenshot
          name="save-export"
          size={[717, 290]}
          phone={[322, 214]}
          alt="Options window with the Export button under Savegame"
        >
          Export your save in the options.
        </Screenshot>
        <Screenshot
          name="save-import"
          size={[716, 290]}
          alt="Title screen with the Import Savegame button"
        >
          Import it on the title screen.
        </Screenshot>
      </div>
      <p>
        The two games are separate from then on. If you keep playing in one,
        export and import again to bring the other up to date.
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
      <h2 id="backups">Get a lost save back</h2>
      <p>
        Click <strong>Backups...</strong> on the title screen. The game keeps
        copies of your save from before an update, from before an import that
        overwrote it, and from after a crash. <strong>Restore as...</strong>{" "}
        brings one back.
      </p>
      <h2>Use your save on this site</h2>
      <p>
        Import a New Adventures save into the{" "}
        <a href="/library/">save library</a> to plan with your own raiders and
        items.
      </p>
    </>
  );
}
