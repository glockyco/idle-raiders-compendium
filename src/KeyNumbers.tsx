import { fightNumbers } from "./fightNumbers.ts";
import { abilityDetails } from "./abilityPresentation.ts";
import { encounterLayout } from "./enemyGuide.ts";
import { fightGroups } from "./fightOrder.ts";
import { enemy, get } from "./index.ts";
import { fmt, type Raid } from "./rules.ts";
import { Link } from "./ui";
import { Table } from "./Table";
import "./keyNumbers.css";

type Numbers = { need: number; hit: number; taken: number; share?: number };
type Fight = Numbers & {
  types: string[];
  count: number;
  enrages: boolean;
  heals: boolean;
  secondForm: boolean;
  summons: boolean;
};

// reader/engine/key-numbers.mjs records these in the running game.
export function raidFights(raid: Raid): Fight[] {
  const fights = new Map<string, Fight>();
  for (const group of fightGroups(raid)) {
    const types = [...new Set(group)];
    const key = raid.name + "/" + [...types].sort().join("+");
    const numbers = (fightNumbers as Record<string, Numbers>)[key];
    if (!numbers) throw Error("No key numbers for " + key);
    const { markers, replacement } = encounterLayout(raid.spawns);
    // A few fights consist of guards only. They never get Boss Enrage.
    const all = markers.filter((s) => types.includes(s.type)),
      bosses = all.filter((s) => s.kind === "boss"),
      foes = bosses.length ? bosses : all;
    const second =
      replacement && types.includes(replacement.type) ? replacement : undefined;
    const hp = second
      ? second.maxHp
      : foes.reduce((sum, s) => sum + s.maxHp, 0);
    fights.set(key, {
      ...numbers,
      types,
      count: foes.length,
      enrages: bosses.length > 0,
      secondForm: !!second,
      // Without healing, it is the HP of all enemies in 300 seconds.
      heals: numbers.need > (hp / 300) * 1.01 + 1,
      summons: raid.spawns.some(
        (s) =>
          types.includes(s.type) &&
          abilityDetails(s).some((a) => a.summons.length > 0),
      ),
    });
  }
  return [...fights.values()];
}
const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumSignificantDigits: 3,
});
const show = (n: number) =>
  n >= 1e6 ? compact.format(n) : fmt(Number(n.toPrecision(4)));
const about = (n: number) => show(Number(n.toPrecision(2)));
// Rounded up, because a little less damage isn't enough.
export function needed(n: number) {
  const step = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1);
  return show(Math.ceil(n / step) * step);
}
const percent = (share: number) => Math.round(share * 100) + "%";
const enrage = <Link plain page={get("Mechanics", "BossEnrage")} />;
const reduction = (
  <Link plain page={get("Mechanics", "Stats")} label="damage reduction" />
);
const summoned = " Summoned enemies come on top.";

export function KeyNumbers({ raid, type }: { raid: Raid; type: string }) {
  const fight = raidFights(raid).find((f) => f.types.includes(type));
  if (!fight) return null;
  const {
    need,
    hit,
    taken,
    share,
    count,
    enrages,
    heals,
    secondForm,
    summons,
  } = fight;
  return (
    <section className="keyNumbers" aria-labelledby="key-numbers">
      <h2 id="key-numbers" tabIndex={-1}>
        Can your party do it?
      </h2>
      <dl>
        <div>
          <dt>Damage you need</dt>
          <dd>
            <strong>{needed(need)}</strong> per second
            <p>
              {enrages ? (
                <>
                  Kills {count > 1 ? "all bosses in this fight" : "the boss"}{" "}
                  before {enrage} stays on at 5:00.
                </>
              ) : (
                "Kills all enemies in this fight within five minutes."
              )}
              {heals &&
                (count > 1
                  ? " This includes the HP they heal back."
                  : " This includes the HP it heals back.")}
            </p>
          </dd>
        </div>
        <div>
          <dt>Hardest hit</dt>
          <dd>
            <strong>{show(hit)}</strong>
            <p>
              {enrages && (
                <>
                  {show(hit * 1.5)} with {enrage}.
                </>
              )}
              {share && ` One attack takes ${percent(share)} of a raider's HP.`}
            </p>
          </dd>
        </div>
        <div>
          <dt>Damage you take</dt>
          <dd>
            <strong>{about(taken)}</strong> per second
            <p>
              For the whole party{enrages && <>, before the first {enrage}</>}.
            </p>
          </dd>
        </div>
      </dl>
      <small>
        {secondForm && "These are the numbers for the second phase. "}
        Hits and damage taken are before {reduction}.{summons && summoned} To
        see your own damage, press C in the game and add up the numbers in
        brackets in the{" "}
        <Link plain page={get("Mechanics", "Meters")} label="Combat Meter" />.
      </small>
    </section>
  );
}

export function RaidFights({ raid }: { raid: Raid }) {
  const fights = raidFights(raid);
  if (!fights.length) return null;
  return (
    <section className="raidFights" aria-labelledby="raid-fights">
      <h2 id="raid-fights" tabIndex={-1}>
        Can your party do it?
      </h2>
      <Table
        cols={[
          "Fight",
          "Damage per second you need",
          "Hardest hit",
          "Damage per second you take",
        ]}
      >
        {fights.map(({ types, need, hit, share, taken }) => (
          <tr key={types.join()}>
            <td>
              <div className="row">
                {types.map((type) => (
                  <Link key={type} page={enemy(raid.id, type)} />
                ))}
              </div>
            </td>
            <td>{needed(need)}</td>
            <td>
              {show(hit)}
              {share && ` or ${percent(share)} of HP`}
            </td>
            <td>{about(taken)}</td>
          </tr>
        ))}
      </Table>
      <small>
        The damage you need kills the bosses before {enrage} stays on at 5:00.
        Hits and damage taken are before {reduction}.
        {fights.some((f) => f.summons) && summoned}
      </small>
    </section>
  );
}
