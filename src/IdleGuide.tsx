import { Cite } from "./Cite";
import { get, product } from "./index.ts";
import { Link } from "./ui";

const farm = (level: string, id: string) => (
  <Link plain page={get("Farms", id)} label={"farm level " + level} />
);

export function IdleGuide() {
  return (
    <>
      <div className="split guideColumns">
        <section>
          <h2>Game open</h2>
          <p>
            Your party keeps farming and raiding, even while the game is
            minimized. You get every drop, and with{" "}
            <Link
              plain
              page={product("PermanentUpgradeItem11")}
              label="Forbidden Knowledge"
            />{" "}
            also Artifacts.
          </p>
          <p>
            If your computer goes to sleep, that time counts as offline. The{" "}
            <Link
              plain
              page={get("Mechanics", "Meters")}
              label="Income Meter"
            />{" "}
            shows how much XP and gold your farm earns per hour.
          </p>
        </section>
        <section>
          <h2>Game closed</h2>
          <p>
            From level 50, you get 5,000 XP and 1,000 gold per hour, no matter
            how strong your party is. On {farm("7", "desert1")}, 715 kills per
            hour already give you more XP than that.
          </p>
          <p>
            You don't get items or Artifacts. Your{" "}
            <Link plain page={get("Buildings", "MiningCave")} label="mine" />{" "}
            and{" "}
            <Link
              plain
              page={get("Mechanics", "Adventures")}
              label="mercenary adventures"
            />{" "}
            go on. With{" "}
            <Link
              plain
              page={product("PermanentUpgradeItem24")}
              label="Tax collector overtime"
            />
            , you also get some of your taxes.
          </p>
        </section>
      </div>
      <h2 id="overnight" tabIndex={-1}>
        What do players do overnight?
      </h2>
      <ul>
        <li>
          For items, farm a level where you kill every enemy in one hit. One
          player prefers {farm("7", "desert1")} and first buys all ten ranks of{" "}
          <Link
            plain
            page={product("PermanentUpgradeItem2")}
            label="Increased item drop chance"
          />
          . <Cite from={["nightlyDrops"]} />
        </li>
        <li>
          For gold, farm the same level with More Gold and as many{" "}
          <Link plain page={product("GoldenSword")} label="Golden Swords" /> as
          you have. <Cite from={["nightlyGold"]} />
        </li>
        <li>
          To climb, turn on Auto raid. When no raid is left, enter the highest
          farm level you want in the box next to Go. The further you climb, the
          more gold your next{" "}
          <Link plain page={get("Mechanics", "Reset")} label="soft reset" />{" "}
          costs. <Cite from={["climbLimit"]} />
        </li>
      </ul>
    </>
  );
}
