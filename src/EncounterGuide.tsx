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
          )}{" "}
          Activate it before the fight.{" "}
        </p>
      </div>
      {drain != null && (
        <p>
          Each hit also takes {fmt(drain)} energy, down to the raider’s{" "}
          <a href={statUrl("MIN_ENERGY")}>minimum energy</a>.{" "}
          <a href={statUrl("ALL_DEFENSE_MODIFIER")}>Damage reduction</a> and
          shields don’t help against that.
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
          The boss gets +50% damage and +20%{" "}
          <a href={statUrl("ATTACK_SPEED")}>combat speed</a> for 10 seconds at
          3:00, 3:30 and 4:00. At 5:00, it gets the same bonus until the fight
          ends, and another one every 30 seconds after that.{" "}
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
                  <p>The timer starts when you first damage Anubis.</p>
                  <p>
                    At 3:00, 3:30 and 4:00, Anubis heals 7,500 HP per target
                    instead of 5,000 for 10 seconds.
                  </p>
                  <p>
                    From 5:00 on, he always heals 7,500 HP per target, and 2,500
                    HP more every 30 seconds.
                  </p>
                </details>
              )}
              {a.secondPhase && replacement && (
                <div className="summoned">
                  <b>Second phase</b>
                  <p>
                    When the first boss dies, another one appears in the same
                    place. You have to kill both, and only the second one drops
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
                    ? "The beam only stops early if you kill Harpy. A stun doesn't stop it."
                    : "Once this has started, it only stops early if you kill the enemy. A stun doesn't stop it."}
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
                    You can delay this with a stun, but you can't stop it once
                    the cast has started.
                  </p>
                  <p>
                    {spawn.type === "raid_penguinNest"
                      ? "You only have to kill the first six penguins to win, not the ones that hatch."
                      : "You don't have to kill summoned enemies to clear the raid."}{" "}
                    They count as normal kills and can drop loot.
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
                  pulls the boss back to your Warrior, but it can switch again.
                  If it attacks a Priest, Archer, Mage or mercenary,{" "}
                  <Link
                    plain
                    page={product("SkillbookSavingThrow")}
                    label="Saving Throw"
                  />{" "}
                  pulls it back and stuns it for{" "}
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
        Damage doesn't include your damage reduction. Enemies sometimes cast
        later than the times shown.
      </small>
    </div>
  );
}
