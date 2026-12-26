import { goals } from "./firstGoals";
import { get } from "./index.ts";
import { buildingLevels } from "./buildingRequirements.ts";
import { Icon, Link } from "./ui";
import "./beginnerGuide.css";

export function BeginnerGuide() {
  return (
    <>
      <p>
        You start with one Warrior, his tent and no gold. Here's what to do
        until your first reset.
      </p>
      <ol className="trail">
        {goals.map((goal, i) => (
          <li key={goal.id}>
            <span className="trailStop" aria-hidden="true">
              {i + 1}
            </span>
            <div className="trailMap">
              <img src={"/art/" + goal.picture} alt="" />
              <Icon id={goal.face} />
            </div>
            <div className="trailText">
              <h2>{goal.title}</h2>
              <p className="goalNumber">
                <strong>{goal.number}</strong> {goal.unit}
              </p>
              <p>{goal.text}</p>
              <div className="goalGains">
                <small>You get</small>
                {goal.gain.map((g) => (
                  <Link key={g.page.path} page={g.page} label={g.label} />
                ))}
              </div>
            </div>
          </li>
        ))}
      </ol>
      <h2>After your first reset</h2>
      <p>
        Clear the tier 1 raids again, then try{" "}
        <Link plain page={get("Raids", "BurningCave")} />. The{" "}
        <Link plain page={get("Mechanics", "Wisdom")} label="Ancient Wisdom" />{" "}
        page shows which upgrades to buy before each tier.
      </p>
      <p>
        You can build the <Link plain page={get("Buildings", "Market")} /> at
        raider level {buildingLevels.Market} and the{" "}
        <Link plain page={get("Buildings", "ScholarsTower")} /> at level{" "}
        {buildingLevels.ScholarsTower}. The Tower sells skillbooks.
      </p>
    </>
  );
}
