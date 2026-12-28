import { TermLinks } from "./TermLinks";
import { useState, useLayoutEffect } from "react";
import { get } from "./index.ts";
import { equipmentUrl, statName } from "./equipment.ts";
import { bookFamilies, stats, raiderLabel, upgrades, fmt } from "./rules.ts";
import {
  criticalOutcome,
  statKeys,
  statNotes,
  statUrl,
  sourcesFor,
  relatedSkills,
} from "./statGuide.ts";
import { skillEffects } from "./skillEffects.ts";
import {
  RotatingDamageNote,
  ItemLink,
  Icon,
  Link,
  useSite,
  displayStat,
  pct,
} from "./ui";
import { upgradePages, upgradeBonus } from "./town";

function Sources({ stat }: { stat: string }) {
  const { p } = useSite();
  const { upgrades: keys, bonuses } = sourcesFor(stat);
  return (
    <>
      {keys.map((key) => {
        const [, name] = upgrades[key],
          rank = p[key];
        return (
          <div key={key} className="entry">
            {key === "energy" || key === "speed" ? (
              <ItemLink
                id={
                  key === "energy"
                    ? "PermanentUpgradeItem5"
                    : "PermanentUpgradeItem3"
                }
              />
            ) : (
              <Link page={get("Buildings", upgradePages[key])} />
            )}
            <small>
              {rank ? "Rank " + rank : "First rank"} ·{" "}
              {upgradeBonus(key, rank || 1)}{" "}
              {name.toLowerCase().replace(/\bhp\b/, "HP")}
            </small>
          </div>
        );
      })}
      {stat === "MAX_ENERGY" && (
        <div className="entry">
          <ItemLink id="PermanentUpgradeItem21" />
          <small>
            Level-based bonus for Mages · excluded from the planner totals
          </small>
        </div>
      )}
      {bonuses.map(({ id, need, text }, i) => (
        <div className="entry" key={i}>
          <Link page={get("Sets", id)} />
          <small>
            {need} pieces · {text}
          </small>
        </div>
      ))}
    </>
  );
}

function CriticalHits({
  rows,
}: {
  rows: { name: string; totals: Record<string, number> }[];
}) {
  const groups = new Map<
    string,
    { chance: number; bonus: number; names: string[] }
  >();
  for (const { name, totals } of rows) {
    const chance = totals.CRITICAL_HIT_CHANCE,
      bonus = totals.CRITICAL_HIT_DAMAGE_BONUS;
    const key = chance + "/" + bonus;
    const group = groups.get(key) ?? { chance, bonus, names: [] as string[] };
    group.names.push(name);
    groups.set(key, group);
  }
  return (
    <>
      <small>
        Raid stats after reload. These multipliers apply before defense and
        exclude skill bonuses, temporary buffs and target conditions.
      </small>
      {[...groups].map(([key, { chance, bonus, names }]) => {
        const { base, extraChance, upper } = criticalOutcome(chance, bonus);
        const high = Math.round(extraChance * 10000) / 10000;
        return (
          <div key={key} className="critGroup">
            <h3>
              {groups.size === 1 && rows.length > 1
                ? "All " + rows.length + " raiders"
                : names.join(", ")}
            </h3>
            <small>
              {pct(chance)} chance · {pct(bonus)} critical damage bonus
            </small>
            {high < 1 && (
              <div>
                <span>{high ? pct(1 - high) + " of hits" : "Every hit"}</span>
                <strong>×{fmt(base)} damage</strong>
              </div>
            )}
            {high > 0 && (
              <div>
                <span>{high === 1 ? "Every hit" : pct(high) + " of hits"}</span>
                <strong>×{fmt(upper)} damage</strong>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}

export function StatGuide() {
  const { p, hasDraft } = useSite();
  const [stat, choose] = useState("MAX_HP");
  useLayoutEffect(() => {
    const key = new URLSearchParams(location.search).get("stat");
    if (key && statKeys.includes(key)) choose(key);
  }, []);
  const { gear, bonuses, upgrades: keys } = sourcesFor(stat);
  const skills = [
    ...new Set((relatedSkills[stat] ?? []).flatMap((k) => skillEffects[k])),
  ];
  const critical =
    stat === "CRITICAL_HIT_CHANCE" || stat === "CRITICAL_HIT_DAMAGE_BONUS";
  const rows = p.roster.map((actor, i) => ({
    actor,
    name: raiderLabel(p, i),
    totals: stats(p, actor),
  }));
  const shared =
    rows.length > 1 &&
    rows.every(({ totals }) => totals[stat] === rows[0].totals[stat]);
  const partyRows = critical
    ? null
    : rows.map(({ actor, name, totals }) => (
        <div key={name} className="entry">
          <span>
            <Icon id={get("Classes", actor.role).icon} /> {name}
          </span>
          <strong>{displayStat(stat, totals[stat])}</strong>
        </div>
      ));
  return (
    <div className="statGuide">
      <label>
        Stat
        <select
          value={stat}
          onChange={(e) => {
            choose(e.target.value);
            history.replaceState(history.state, "", statUrl(e.target.value));
          }}
        >
          {statKeys.map((key) => (
            <option key={key} value={key}>
              {statName(key)}
            </option>
          ))}
        </select>
      </label>
      <div className="split">
        <div>
          <p>
            <TermLinks text={statNotes[stat]} here={statUrl(stat)} />
          </p>
          {critical && (
            <>
              <h2>What happens above 100%?</h2>
              <p>
                For every 100% of critical chance, you gain the full damage
                bonus once. Any chance left over can trigger it once more.
              </p>
              <p>
                At 125% chance and a 100% bonus, a hit worth 100 damage has a
                75% chance to deal 200 and a 25% chance to deal 300, before
                defense.
              </p>
            </>
          )}
          {stat === "COOLDOWN_MODIFIER" && (
            <>
              <h2>How soon can you cast again?</h2>
              <p>
                For a skill with an 8 second cooldown and a shorter cast, 90%
                cooldown gives 7.2 seconds. At{" "}
                <a href={statUrl("ATTACK_SPEED")}>150% combat speed</a>, that
                falls to 4.8 seconds if the skill scales with speed.
              </p>
              <p>
                These are base timings. Fixed cooldowns ignore both bonuses.
                Minimum cooldowns, cast time, energy and skill priority can
                delay the next cast.
              </p>
            </>
          )}
          {!!gear.length && (
            <p>
              <a href={equipmentUrl([stat])}>
                <Icon id="ui-sword" /> Compare {gear.length}{" "}
                {gear.length === 1 ? "item" : "items"} at WAIR {p.wair}&nbsp;→
              </a>
            </p>
          )}
          {!!(keys.length || bonuses.length) && (
            <>
              <h2>Upgrades and set bonuses</h2>
              <Sources stat={stat} />
            </>
          )}
          {!!skills.length && (
            <>
              <h2>Related skills</h2>
              <div className="linkList">
                {skills.map((k) => (
                  <ItemLink key={k} id={bookFamilies.get(k)![0]} />
                ))}
              </div>
            </>
          )}
        </div>
        <section>
          <h2>{hasDraft ? "In your party" : "Example party"}</h2>
          {rows.length && rows[0].totals[stat] !== undefined ? (
            critical ? (
              <CriticalHits rows={rows} />
            ) : (
              <>
                <small>
                  Raid stats after reload · excludes temporary combat effects
                </small>
                {shared ? (
                  <details key={stat} className="sharedStat">
                    <summary>
                      All {rows.length} raiders ·{" "}
                      <strong>{displayStat(stat, rows[0].totals[stat])}</strong>
                    </summary>
                    {partyRows}
                  </details>
                ) : (
                  partyRows
                )}
              </>
            )
          ) : (
            <p>
              {rows.length
                ? "The planner doesn’t calculate this stat yet."
                : "Add a raider to see party stats."}
            </p>
          )}
          {stat === "DAMAGE" && <RotatingDamageNote party={p} />}
          <a href="/party/">Edit party&nbsp;→</a>
        </section>
      </div>
    </div>
  );
}
