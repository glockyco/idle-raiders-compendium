import { get } from "./index.ts";
import { Screenshot } from "./Screenshot";
import { Link } from "./ui";

export function ModeGuide() {
  return (
    <>
      <p>
        When you start a new game, you choose between two modes. This site
        covers New Adventures.
      </p>
      <Screenshot
        name="game-modes"
        size={[1035, 450]}
        alt="The choice between Legacy and New Adventures"
      >
        Choose a mode after clicking New Game.
      </Screenshot>
      <h2>Legacy</h2>
      <p>
        Legacy plays like the original game on Kongregate, with a better
        interface and bug fixes.
      </p>
      <h2>New Adventures</h2>
      <p>
        New Adventures gets new items, raids and balance changes, and is still
        in development. Only New Adventures has:
      </p>
      <ul>
        <li>
          <a href="/quests/">Quests</a> with rewards
        </li>
        <li>
          Tents that bring you a{" "}
          <Link
            plain
            page={get("Mechanics", "Roster")}
            label="raider of their class"
          />
        </li>
        <li>
          New buildings such as the{" "}
          <Link plain page={get("Buildings", "TownHall")} />, the smiths and the{" "}
          <Link plain page={get("Buildings", "EternalArchive")} />
        </li>
        <li>
          <a href="/mercenaries/">Mercenaries</a> you hire by the hour or send
          on{" "}
          <Link
            plain
            page={get("Mechanics", "Adventures")}
            label="adventures"
          />{" "}
        </li>
      </ul>
      <p>
        <Link plain page={get("Mechanics", "BossEnrage")} /> works differently,
        and some raid bosses have other skills and stats. You also can't change
        gear, skills or Raider Upgrades during a boss fight.
      </p>
      <h2>Can you switch?</h2>
      <p>
        You can continue a Legacy save in New Adventures. The game makes a copy,
        so you can still play the old one. You can't play a New Adventures save
        in Legacy. See{" "}
        <Link
          plain
          page={get("Mechanics", "MovingSaves")}
          label="Moving saves"
        />
        .
      </p>
    </>
  );
}
