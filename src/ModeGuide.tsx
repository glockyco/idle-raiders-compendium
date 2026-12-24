import { get } from "./index.ts";
import { Screenshot } from "./Screenshot";
import { Link } from "./ui";

export function ModeGuide() {
  return (
    <>
      <p>
        You choose the mode when you start a new game. This site covers New
        Adventures.
      </p>
      <Screenshot
        name="game-modes"
        size={[1035, 450]}
        alt="The choice between Legacy and New Adventures"
      >
        You see this choice after New Game on the title screen.
      </Screenshot>
      <h2>Legacy</h2>
      <p>
        Legacy plays like the original game on Kongregate, with a better
        interface and bug fixes.
      </p>
      <h2>New Adventures</h2>
      <p>
        New Adventures is still being developed and gets new items, raids and
        balance changes. These things work only there:
      </p>
      <ul>
        <li>
          <a href="/quests/">Quests</a> give you goals and rewards.
        </li>
        <li>
          Each tent you build brings a{" "}
          <Link
            plain
            page={get("Mechanics", "Roster")}
            label="raider of its class"
          />
          .
        </li>
        <li>
          A <Link plain page={get("Buildings", "TownHall")} /> collects taxes,
          and the smiths and the{" "}
          <Link plain page={get("Buildings", "EternalArchive")} /> join your
          town.
        </li>
        <li>
          You hire <a href="/mercenaries/">mercenaries</a> by the hour and send
          the others on{" "}
          <Link
            plain
            page={get("Mechanics", "Adventures")}
            label="adventures"
          />
          .
        </li>
      </ul>
      <p>
        <Link plain page={get("Mechanics", "BossEnrage")} /> also works
        differently, and some raid bosses have other skills and stats. You can't
        change gear, skills or Raider Upgrades during a boss fight.
      </p>
      <h2>Can you switch?</h2>
      <p>
        You can continue a Legacy save in New Adventures. The game makes a copy,
        so your Legacy game stays as it is. A New Adventures save can't go back
        to Legacy. See{" "}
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
