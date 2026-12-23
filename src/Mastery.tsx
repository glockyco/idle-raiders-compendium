import { Table } from "./Table";

export function Mastery() {
  return (
    <>
      <h2>Mastery bonuses</h2>
      <p>
        Leave the bonuses on for normal runs. Switch one off if you want to test
        a fight without it. You keep your mastery and new defeats still count.
        Turn it back on to use the full bonus again.
      </p>
      <div className="split guideColumns">
        <section>
          <h3>How mastery grows</h3>
          <p>
            Each raid tracks its enemy types separately. A boss that appears
            once per run reaches maximum mastery at 1,000 kills. If two copies
            appear, it takes 2,000 kills.
          </p>
          <p>
            For guards, one level takes as many kills as there are guards of
            that type in the raid. Guard mastery caps at level 1,000.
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
            Each fully mastered boss type adds 1% to the drop multiplier for
            non-boss kills. Its own equipment drop table stays the same.
          </p>
          <p>
            Once you progress past that boss’s tier, its extra{" "}
            <a href="/loot/">tier reward</a> roll improves every 50 kills for a
            single boss, or 100 for a pair. Each step adds 5% of the base
            chance, up to double.
          </p>
          <p>
            The Extra drops switch controls separate mastery rewards such as
            gold and Obsidian.
          </p>
          <h3>Raid knowledge</h3>
          <p>
            Each clear gives your raiders and mercenaries 1% more movement speed
            in that raid, up to +100%. This has its own switch.
          </p>
        </section>
      </div>
    </>
  );
}
