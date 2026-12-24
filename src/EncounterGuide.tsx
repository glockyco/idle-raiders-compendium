import {
  templeBudget,
  templeId,
  buildingRaids,
} from "./buildingRequirements.ts";
import { ResponseNote } from "./EncounterCounters";
import { CombatExample } from "./CombatExample";
import { abilityDetails } from "./abilityPresentation.ts";
import { get, product } from "./index.ts";
import { data, items, fmt, type Spawn } from "./rules.ts";
import { Icon, Link, useSite } from "./ui";
import { statUrl } from "./statGuide.ts";
import { enrageIcon } from "./topics.ts";

const avoidance = data.automation.find((a) => a.id === "AvoidAOEUpgrade")!;
function AvoidanceAdvice({
  advice,
  drain,
}: {
  advice: string;
  drain?: number;
}) {
  const { p, stock, hasDraft } = useSite();
  const { built, unlocked } = templeBudget(stock);
  const owned = stock?.ai.includes(avoidance.id);
  const active = p.ai.includes(avoidance.id);
  return (
    <>
      <div className="avoidanceNote">
        <div className="avoidHeading">
          <Link page={get("Raider Upgrades", avoidance.id)} />
          {hasDraft && (
            <span>{active ? "Active in draft" : "Inactive in draft"}</span>
          )}
        </div>
        <p>{advice}</p>
        <p>
          {owned ? (
            "Unlocked in your save. "
          ) : (
            <>
              {!built &&
                (unlocked ? (
                  <>
                    Build the <Link plain page={get("Buildings", templeId)} />
                    .{" "}
                  </>
                ) : (
                  <>
                    The <Link plain page={get("Buildings", templeId)} /> unlocks
                    after you clear{" "}
                    <Link plain page={get("Raids", buildingRaids[templeId])} />
                    .{" "}
                  </>
                ))}
              {built ? (
                <>
                  Unlock at the <Link plain page={get("Buildings", templeId)} />{" "}
                  for{" "}
                </>
              ) : (
                <>The upgrade costs </>
              )}
              {avoidance.cost} Ancient Artifacts.{" "}
            </>
          )}
          Activate before combat.
        </p>
      </div>
      {drain != null && (
        <p>
          Each hit drains {fmt(drain)} energy without going below the raider’s{" "}
          <a href={statUrl("MIN_ENERGY")}>minimum energy</a>.{" "}
          <a href={statUrl("ALL_DEFENSE_MODIFIER")}>Damage reduction</a> and
          shields can’t prevent the drain.
        </p>
      )}
    </>
  );
}
const terms: Record<string, string> = {
  "Boss Enrage": get("Mechanics", "BossEnrage")!.path,
  "damage reduction": statUrl("ALL_DEFENSE_MODIFIER"),
};
// Descriptions also serve search and previews, so they stay plain text. Link
// the first mention of each term here.
function Description({ text }: { text: string }) {
  if (!text.includes("Boss Enrage")) return text;
  const seen = new Set<string>();
  return text.split(/(Boss Enrage|damage reduction)/i).map((part, i) => {
    const term = Object.keys(terms).find(
      (t) => t.toLowerCase() === part.toLowerCase(),
    );
    if (!term || seen.has(term)) return part;
    seen.add(term);
    return (
      <a key={i} href={terms[term]}>
        {part}
      </a>
    );
  });
}
// Every raid boss shares this timer, so it isn't in the extracted abilities.
function BossEnrage() {
  return (
    <article>
      <div className="abilityHeading">
        <h3 id="ability-boss-enrage" tabIndex={-1}>
          <Icon id={enrageIcon} />
          Boss Enrage
        </h3>
        <span>First at 3:00</span>
      </div>
      <div className="abilityBody">
        <p>
          Gains 50% damage and 20%{" "}
          <a href={statUrl("ATTACK_SPEED")}>combat speed</a> for 10 seconds at
          3:00, 3:30 and 4:00. From 5:00 on, it keeps the bonus and gains
          another every 30 seconds.{" "}
          <Link
            plain
            page={get("Mechanics", "BossEnrage")}
            label="Boss Enrage timer"
          />
        </p>
      </div>
    </article>
  );
}
export function EncounterGuide({
  spawn,
  replacement,
}: {
  spawn: Spawn;
  replacement?: Spawn;
}) {
  return (
    <div role="region" className="encounterGuide" aria-label="Enemy abilities">
      <h2>Abilities</h2>
      {abilityDetails(spawn).map((a, i) => {
        return (
          <article key={spawn.type + i} id={a.alias}>
            <div className="abilityHeading">
              <h3 id={a.fragment} tabIndex={-1}>
                <Icon id={a.icon ?? "enemy-" + spawn.type} />
                {a.label}
              </h3>
              <span>{a.timing}</span>
            </div>
            <div className="abilityBody">
              {a.description && (
                <p>
                  <Description text={a.description} />
                  {a.avoidanceLimit && (
                    <>
                      {" "}
                      <Link
                        plain
                        page={get("Raider Upgrades", avoidance.id)}
                      />{" "}
                      {a.avoidanceLimit}
                    </>
                  )}
                </p>
              )}
              {a.damage && a.amount !== null && <strong>{a.damageText}</strong>}
              {a.stats.length > 0 && (
                <dl>
                  {a.stats.map(({ label, value }) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {spawn.type === "anubis" && a.title === "Life Steal AOE" && (
                <details>
                  <summary>Healing during Boss Enrage</summary>
                  <p>Start timing when Anubis first takes damage.</p>
                  <p>
                    At 3:00, 3:30 and 4:00, each target restores 7,500 HP for 10
                    seconds. Between these bursts, each restores 5,000 HP.
                  </p>
                  <p>
                    At 5:00, healing rises to 7,500 HP per target and keeps
                    increasing by 2,500 HP every 30 seconds.
                  </p>
                </details>
              )}
              {a.secondPhase && replacement && (
                <div className="summoned">
                  <b>Second phase</b>
                  <p>
                    Defeating the first boss summons another on the same spot.
                    Defeat both to clear the encounter. Only the second drops
                    loot.
                  </p>
                  <div>
                    {fmt(replacement.maxHp)} HP · {fmt(a.secondPhase.amount)}{" "}
                    damage per hit · Cooldown{" "}
                    {fmt(Number(a.secondPhase.cooldown.toFixed(2)))} s
                  </div>
                </div>
              )}

              {a.ticks && a.amount !== null && (
                <p>
                  {spawn.type === "harpy"
                    ? "Defeating Harpy stops the remaining hits. Stunning Harpy won't stop the beam."
                    : "Once the attack starts, defeating the caster stops further hits. Stunning the caster won't stop them."}
                </p>
              )}
              {a.avoidance && (
                <AvoidanceAdvice
                  advice={a.avoidance}
                  drain={a.ticks && a.drain ? a.drain / a.ticks : undefined}
                />
              )}
              {a.ticks && a.amount !== null && (
                <>
                  <CombatExample
                    key={spawn.type + a.fragment}
                    fragment={a.fragment}
                    ticks={a.ticks}
                    amount={a.amount}
                    drain={a.drain}
                  />
                </>
              )}
              {a.summons.length > 0 && (
                <>
                  <p>
                    A stun can delay the cast. Once it starts, stunning or
                    killing the caster won't stop the summons.
                  </p>
                  <p>
                    {spawn.type === "raid_penguinNest"
                      ? "Defeat the six original penguins to clear their encounter. You can leave the hatchlings alive."
                      : "You can clear the raid while summons are still alive."}{" "}
                    Each summon you defeat counts as a monster kill and can drop
                    regular monster loot.
                  </p>
                </>
              )}
              {a.title === "Focus on the Weakest" && (
                <p>
                  <Link
                    plain
                    page={product("SkillbookTauntActive")}
                    label="Taunt"
                  />{" "}
                  draws the boss back to your Warrior but doesn't prevent
                  another switch. If the boss is attacking a non-Warrior,{" "}
                  <Link
                    plain
                    page={product("SkillbookSavingThrow")}
                    label="Saving Throw"
                  />{" "}
                  draws it back and stuns it for{" "}
                  {items.SkillbookSavingThrow.options.stunDuration} seconds.
                </p>
              )}
              <ResponseNote type={spawn.type} ability={a.title} />
              {a.summons.length > 0 && (
                <ul className="summoned summonList">
                  {a.summons.map((s) => (
                    <li key={s.name}>
                      <b>{s.name}</b>
                      {s.hp != null && " · " + fmt(s.hp) + " HP"}
                      {s.damage != null && " · " + fmt(s.damage) + " damage"}
                      <div>{s.abilities.join(" · ")}</div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        );
      })}
      {spawn.kind === "boss" && <BossEnrage />}
      <small>
        Damage is before defenses. Casts can start later than the listed timers.
      </small>
    </div>
  );
}
