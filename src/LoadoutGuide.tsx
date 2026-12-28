import { get } from "./index.ts";
import { Link } from "./ui";

export function LoadoutGuide() {
  return (
    <section>
      <h2 id="switching" tabIndex={-1}>
        How do you switch loadouts automatically?
      </h2>
      <p>
        A loadout is the gear and skills your whole party has equipped. Click
        the Armory to open <strong>Tactics</strong>. Save a loadout for each
        activity and choose them under <strong>Put on automatically</strong>:
      </p>
      <ul>
        <li>
          <strong>Farming</strong> is for the farm you picked yourself.
        </li>
        <li>
          <strong>Automatic Farm Map Increase</strong> is for climbing to higher
          farms.
        </li>
        <li>
          <strong>Every raid</strong> is for all raids without a loadout of
          their own.
        </li>
      </ul>
      <p>
        Your party changes when you start the activity. Going back to town
        doesn't change anything, so your raiders keep their raid gear until you
        send them to a farm.
      </p>
      <p>
        From tier 2, you can choose a loadout for each raid. From tier 3, you
        can also set it to <strong>Per boss</strong>. Your raiders then switch
        in the middle of the raid, as soon as the fight with that boss starts.
        Bosses without a loadout use the one for <strong>Every raid</strong>.
      </p>
      <h3>Why didn't your loadout change?</h3>
      <ul>
        <li>
          Check that <strong>Use raid loadouts on manual raids</strong> is
          ticked. Without it, only automatic raids from the{" "}
          <Link page={get("Buildings", "WarTent")} /> use raid loadouts.
        </li>
        <li>
          If you no longer have an item from the loadout, the game asks whether
          you want to go anyway. Your raiders then keep what they have equipped.
          Automatic raids don't ask. Choose in Tactics whether they go anyway or
          skip that raid.
        </li>
        <li>
          After you change your party, save the loadout again if the game says
          it no longer fits.
        </li>
      </ul>
    </section>
  );
}
