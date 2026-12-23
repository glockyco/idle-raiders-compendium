import {
  activeAssignment,
  type encounterFromSearch,
} from "./encounterRoute.ts";
import { AssignmentIssues } from "./InventoryReview";
import { PartyImpact, WairImpact } from "./PartyImpact";
import { useSite, Num, Link, ItemLink } from "./ui";
import { useState, useLayoutEffect, useRef } from "react";
import { assignmentName, targets } from "./Assignments";
import { fields, raiderLabel as label } from "./rules.ts";
import { armoryTier as required, previewAssignment } from "./io.ts";
import { get } from "./index.ts";
import { SetChanges, SkillChanges } from "./PartyPreview";

export function Loadouts({
  encounter,
}: {
  encounter?: ReturnType<typeof encounterFromSearch>;
}) {
  const { p, plan, change, owned, stock } = useSite(),
    active = encounter && activeAssignment(encounter.key, plan),
    [key, select] = useState(encounter?.key ?? "Generic");
  const previews = Object.entries(plan.loadouts).map(([key, saved]) => ({
    key,
    ...previewAssignment(p, saved, owned ? stock : undefined),
  }));
  const assigned = previews.find((row) => row.key === active);
  const fightParty = active ? assigned?.party : p;
  const name = assignmentName;
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (!encounter) return;
    const frame = requestAnimationFrame(() => {
      if (
        document.activeElement === document.body ||
        document.activeElement?.tagName === "MAIN"
      ) {
        heading.current?.focus({ preventScroll: true });
        heading.current?.scrollIntoView({ block: "start" });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [encounter]);
  return (
    <section>
      <h2 ref={heading} tabIndex={encounter ? -1 : undefined}>
        Armory assignments
      </h2>
      {encounter ? (
        <div className="referenceAction">
          <div>
            <Link page={encounter.guide} />
            <a href={encounter.mapUrl}>
              Show on {encounter.map.name} map&nbsp;→
            </a>
          </div>
          <p>
            {active === encounter.key ? (
              <>
                Using the <strong>boss loadout</strong> for this fight.
              </>
            ) : active ? (
              <>
                Using the{" "}
                <strong>
                  {active === "Generic" ? "generic" : name(active) + " raid"}{" "}
                  loadout
                </strong>
                . No boss assignment is active.
              </>
            ) : (
              "No active assignment. Using your draft equipment."
            )}
          </p>
          {assigned?.issues.length ? (
            <p>
              Resolve the assignment issues below to compare WAIR ranks for this
              fight.
            </p>
          ) : (
            fightParty &&
            fightParty.wair < fields.wair && (
              <WairImpact
                party={fightParty}
                from={fightParty.wair}
                to={fightParty.wair + 1}
              />
            )
          )}
        </div>
      ) : (
        <p>
          Your party uses the loadout you assigned to the boss. If there isn’t
          one, the Armory checks for a raid loadout, then a generic one. After
          editing your party, update the assignment to keep those changes.
        </p>
      )}
      <div className="row assignmentControls">
        <Num
          name="Armory tier"
          n={p.armory}
          max={3}
          set={(armory) => change({ ...p, armory })}
        />
        <label>
          Assignment
          <select value={key} onChange={(e) => select(e.target.value)}>
            {[...new Set(targets)].map((k) => (
              <option key={k} value={k}>
                {name(k)} · Tier {required(k)}
              </option>
            ))}
          </select>
        </label>
        <button
          disabled={p.armory < required(key)}
          onClick={() => change(p, { ...plan.loadouts, [key]: p })}
        >
          {plan.loadouts[key] ? "Update assignment" : "Assign current party"}
        </button>
      </div>
      {p.armory < required(key) && (
        <p>
          Upgrade the <Link page={get("Buildings", "Armory")} /> to tier{" "}
          {required(key)} to use this assignment.
        </p>
      )}
      {!Object.keys(plan.loadouts).length && (
        <p className="muted">No loadouts assigned yet.</p>
      )}
      {key !== "Generic" && key.split("/")[0] !== encounter?.map.id && (
        <p>
          <Link page={get("Raids", key.split("/")[0])} />
        </p>
      )}
      {Object.keys(plan.loadouts).length > 0 && (
        <p>
          Applying a loadout replaces equipment and skills by roster position.
          Your raiders, levels and upgrades stay the same.
        </p>
      )}
      {previews.map(({ key: k, party, issues, substitutions }) => {
        const changed =
          party?.roster.flatMap((a, i) =>
            JSON.stringify(a) === JSON.stringify(p.roster[i]) ? [] : [i],
          ) ?? [];
        const locked = p.armory < required(k);
        return (
          <div className="assignment" key={k}>
            <div className="row">
              <strong>{name(k)}</strong>
              <span className="muted">
                {locked
                  ? "Requires Armory tier " + required(k)
                  : party &&
                    (changed.length
                      ? "Slot changes for " +
                        changed.length +
                        " of " +
                        party.roster.length +
                        " raiders"
                      : "Already equipped")}
              </span>
              <button
                disabled={locked || !!issues.length || !changed.length}
                onClick={() => party && change(party)}
              >
                Apply loadout
              </button>
              <button
                aria-label={"Remove " + name(k) + " assignment"}
                onClick={() => {
                  const copy = { ...plan.loadouts };
                  delete copy[k];
                  change(p, copy);
                }}
              >
                Remove
              </button>
            </div>
            <AssignmentIssues issues={issues} substitutions={substitutions} />
            {party && changed.length > 0 && (
              <>
                <SetChanges compact old={p} next={party} />
                <PartyImpact old={p} next={party} />
              </>
            )}
            {party &&
              changed.map((i) => {
                const current = p.roster[i],
                  next = party.roster[i];
                return (
                  <div key={i} className="assignmentDiff">
                    <strong>{label(p, i)}</strong>
                    <div>
                      {next.gear.map(
                        (id, j) =>
                          id !== current.gear[j] && (
                            <div key={j}>
                              Slot {j + 1} ·{" "}
                              {current.gear[j] ? (
                                <ItemLink id={current.gear[j]} />
                              ) : (
                                "Empty"
                              )}{" "}
                              <span className="assignmentTarget">
                                → {id ? <ItemLink id={id} /> : "Empty"}
                              </span>
                            </div>
                          ),
                      )}
                      <SkillChanges before={current} after={next} />
                    </div>
                  </div>
                );
              })}
          </div>
        );
      })}
    </section>
  );
}
