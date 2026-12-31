import { Table } from "./Table";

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
          <p>
            The Extra drops switch is for other mastery rewards, such as gold
            and Obsidian.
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
