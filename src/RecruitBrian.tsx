import { TrackGoal } from "./GoalControls";
import { product, get, brian, holy, cleaver } from "./index";
import { assignmentName } from "./Assignments";
import { brianPreparation, pharao } from "./brianPreparation";
import { plannerUrl } from "./encounterRoute";
import { useSite, Link } from "./ui";

const goalPath = () => get("Mercenaries", brian).path + "#recruit-brian";
export function Brian({ primary = false }: { primary?: boolean }) {
  const { stock, plan, goals } = useSite();
  const trackingBrian = goals.active.includes(get("Mercenaries", brian));
  const { assignment, blocked, warriors } = brianPreparation(plan, stock);
  const state = stock?.progress?.quests?.[holy];
  return (
    <section className="brian" id="recruit-brian" tabIndex={-1}>
      <h2>
        {primary ? "Recruit Brian" : <a href={goalPath()}>Recruit Brian</a>}
      </h2>
      {stock && (
        <p>
          <strong>Imported save</strong> ·{" "}
          {stock.mercs.includes(brian)
            ? "Brian unlocked"
            : stock.counts.MercenaryContractHolyWarrior
              ? "Contract in inventory"
              : [
                  "Prophecy " + (state?.toLowerCase() ?? "status unknown"),
                  stock.counts[cleaver] ? "Cleaver owned" : "Cleaver missing",
                ].join(" · ")}
        </p>
      )}
      <ol>
        <li>
          Activate <Link plain page={get("Quests", holy)} /> before the fight.
        </li>
        <li>
          Equip <Link plain page={product(cleaver)} /> on a Warrior. That
          Warrior has to land the killing blow on{" "}
          <Link plain page={pharao.guide} /> in{" "}
          <a href={pharao.mapUrl}>{pharao.map.name}</a>.
        </li>
        <li>
          Use{" "}
          <Link
            plain
            page={product("MercenaryContractHolyWarrior")}
            label="Holy Warrior contract"
          />
          . You don't have to kill Anubis first.
        </li>
      </ol>
      {!stock?.mercs.includes(brian) &&
        !stock?.counts.MercenaryContractHolyWarrior && (
          <div className="brianLoadout">
            <strong>
              {assignment
                ? assignmentName(assignment) + " loadout"
                : "Current party"}
            </strong>
            <p>
              {blocked
                ? "Something in the Pharao loadout doesn't fit. Check the Armory before the fight."
                : warriors.length
                  ? "Cleaver equipped by " + warriors.join(", ")
                  : "No Warrior has the Cleaver equipped."}
            </p>
            <a href={plannerUrl(pharao.guide)}>Check Pharao loadout&nbsp;→</a>
          </div>
        )}
      {(primary || !trackingBrian) && (
        <TrackGoal embedded={!primary} page={get("Mercenaries", brian)} />
      )}
    </section>
  );
}
