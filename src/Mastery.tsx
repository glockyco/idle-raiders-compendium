import { get } from "./index.ts";
import { Table } from "./Table";
import { Link } from "./ui";

export function Mastery() {
  return (
    <>
      <h2>Mastery bonuses</h2>
      <p>
        You can switch each bonus off and on again. You don't lose any mastery,
        and kills still count while it's off.
      </p>
      <div className="split guideColumns">
        <section>
          <h3>How mastery grows</h3>
          <p>
            You have a separate mastery for each type of enemy in each raid. For
            a boss, you need 1,000 kills to max it out, or 2,000 if the raid has
            two of them.
          </p>
          <p>
            For guards, you gain a level each time you've killed as many as
            there are in the raid. The maximum is level 1,000.
          </p>
          <p>
            These bonuses only count against that enemy in that raid, not in
            other raids or on farms.
          </p>
          <Table cols={["At maximum", "Boss", "Guard"]}>
            <tr>
              <td>Damage taken by enemy</td>
              <td>+25%</td>
              <td>+250%</td>
            </tr>
            <tr>
              <td>Gold</td>
              <td>+100%</td>
              <td>+500%</td>
            </tr>
            <tr>
              <td>XP</td>
              <td>+100%</td>
              <td>+1,000%</td>
            </tr>
          </Table>
        </section>
        <section>
          <h3>Which drops improve?</h3>
          <p>
            Every boss kill makes all enemies that aren't bosses drop items a
            little more often, in every raid and on every farm. Each boss adds
            up to 1%. The boss's own drops don't get more likely.
          </p>
          <p>
            Bosses below your current tier have an extra chance to drop a{" "}
            <a href="/loot/">world drop of its own tier</a>. It improves by 5%
            for every 50 kills, or every 100 if the raid has two of the boss. At
            most, it doubles.
          </p>
          <h3 id="obsidian">Obsidian from bosses</h3>
          <p>
            Once you've killed a boss 100 times, every kill can also give{" "}
            <Link plain page={get("Items", "Obsidian")} />. If the raid has two
            of the boss, you need twice as many kills.
          </p>
          <Table cols={["Kills", "Obsidian per kill"]}>
            {[
              [100, "10% chance of 1"],
              [200, "20% chance of 1"],
              [300, "30% chance of 1"],
              [400, "40% chance of 1"],
              [500, "50% chance of 2"],
              [700, "70% chance of 2"],
              [1000, "Always 2"],
            ].map(([kills, drop]) => (
              <tr key={kills}>
                <td>{kills.toLocaleString("en-US")}</td>
                <td>{drop}</td>
              </tr>
            ))}
          </Table>
          <p>
            Guards have a 10% chance of 1 Obsidian from level 100, and 5% more
            for every 100 levels after that. The Extra drops switch turns this
            off.
          </p>
          <h3>Raid knowledge</h3>
          <p>
            Each time you clear a raid, your raiders and mercenaries move 1%
            faster in it, up to +100%. You can switch this off separately.
          </p>
        </section>
      </div>
    </>
  );
}
