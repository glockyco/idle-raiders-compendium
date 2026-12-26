import { GameWindow } from "./GameWindow";
import { bossEnrage } from "./bossEnrage.ts";
import { raidFights, showHit } from "./KeyNumbers";
import { get } from "./index.ts";
import { enemyName } from "./rules.ts";
import { orderedRaids } from "./fightOrder.ts";
import { statUrl } from "./statGuide.ts";
import { Icon, Link } from "./ui";
import { useReferenceView } from "./useReferenceView";
import "./enrageGuide.css";

const last = 475,
  step = 5;
const clock = (s: number) =>
  Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
const bars = Array.from({ length: last / step + 1 }, (_, i) => i * step);
const highest = bossEnrage(last).damage;
const raids = orderedRaids
  .map((raid) => ({
    raid,
    fights: raidFights(raid)
      .filter((f) => f.enrages)
      .map((f) => ({ ...f, key: raid.id + "/" + f.types.join("+") })),
  }))
  .filter((r) => r.fights.length);
const fights = raids.flatMap((r) => r.fights);

export function EnrageGuide() {
  const [{ at, fight: key }, change] = useReferenceView("bossEnrage", {
    at: 300,
    fight: "CastleOfTheUndying/zombieboss",
  });
  const fight = fights.find((f) => f.key === key) ?? fights[0];
  const { damage, speed } = bossEnrage(at);
  const plus = (n: number) => "+" + Math.round(n * 100) + "%";
  return (
    <>
      <p>
        The longer you fight a raid boss, the stronger it gets. The timer starts
        when you first damage it. Try to win before 5:00, because from then on
        the boss only gets stronger.
      </p>
      <GameWindow title="Boss Enrage" className="wideWindow enrage">
        <div className="enrageNow">
          <div className="enrageBoss" data-angry={damage > 0 || undefined}>
            <div>
              {fight.types.slice(0, 3).map((type) => (
                <Icon key={type} id={"enemy-" + type} />
              ))}
            </div>
            <select
              aria-label="Boss"
              value={fight.key}
              onChange={(e) => change({ fight: e.target.value })}
            >
              {raids.map(({ raid, fights }) => (
                <optgroup key={raid.id} label={raid.name}>
                  {fights.map((f) => (
                    <option key={f.key} value={f.key}>
                      {f.types.map(enemyName).join(", ")}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <dl aria-live="polite">
            <div>
              <dt>Damage</dt>
              <dd>{plus(damage)}</dd>
            </div>
            <div>
              <dt>
                <a href={statUrl("ATTACK_SPEED")}>Combat speed</a>
              </dt>
              <dd>{plus(speed)}</dd>
            </div>
            <div>
              <dt>Hardest hit</dt>
              <dd>{showHit(fight.hit * (1 + damage))}</dd>
            </div>
          </dl>
        </div>
        <div className="enrageBars" aria-hidden="true">
          {bars.map((t) => (
            <i
              key={t}
              data-past={t <= at || undefined}
              style={{
                height: 6 + (94 * bossEnrage(t).damage) / highest + "%",
              }}
            />
          ))}
        </div>
        <label className="enrageTime">
          <input
            type="range"
            min={0}
            max={last}
            step={step}
            value={at}
            aria-valuetext={clock(at)}
            onChange={(e) => change({ at: e.target.valueAsNumber })}
          />
          <span>
            Fight time <strong>{clock(at)}</strong>
          </span>
        </label>
      </GameWindow>
      <p>
        At 3:00, 3:30 and 4:00, the boss gets +50% damage and +20% combat speed
        for 10 seconds.
      </p>
      <p>
        From 5:00, it keeps that bonus and gets another one every 30 seconds.
        Combat speed stops at +100%.
      </p>
      <p>
        The hardest hit is before{" "}
        <a href={statUrl("ALL_DEFENSE_MODIFIER")}>damage reduction</a>. To see
        what your raiders survive, choose the fight in the{" "}
        <a href="/party/">party planner</a>. The{" "}
        <Link plain page={get("Mechanics", "Meters")} label="Combat Meter" />{" "}
        shows how much damage you deal.
      </p>
    </>
  );
}
