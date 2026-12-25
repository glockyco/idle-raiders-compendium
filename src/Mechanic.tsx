import { IdleGuide } from "./IdleGuide";
import { ResetGuide } from "./ResetGuide";
import { ExpertiseLevels, RaiderLevels } from "./LevelGuide";
import { HealingGuide } from "./HealingGuide";
import { ModeGuide } from "./ModeGuide";
import { SpareGear } from "./SpareGear";
import { Hotkeys } from "./Hotkeys";
import { MeterGuide } from "./MeterGuide";
import { Screenshot } from "./Screenshot";
import { Cosmetics, MovingSaves } from "./InterfaceGuides";
import { templeBudget } from "./buildingRequirements.ts";
import { useSite, Link, ItemLink, Num, Icon, effect } from "./ui";
import { usePreview } from "./usePreview";
import { useState } from "react";
import { StatGuide } from "./StatsPanel";
import { WisdomDirectory } from "./WisdomPanel";
import { get, cleaver, recruitmentKills } from "./index.ts";
import { TowerBooks } from "./Expertise";
import { adventurePlans } from "./progression.ts";
import { Leather } from "./BuildingAccess";
import { Table } from "./Table";
import { data, fmt, items, offline, classes } from "./rules.ts";
import { researchBudget } from "./research.ts";
import { statUrl } from "./statGuide.ts";
import { WairImpact } from "./PartyImpact";

export function Mechanic({ id }: { id: string }) {
  const { p, stock, hasDraft } = useSite(),
    [n, set] = usePreview(p.wair),
    [steps, count] = useState(1),
    [hours, time] = useState(8),
    [level, lvl] = usePreview(p.level);
  if (id === "Stats") return <StatGuide />;
  if (id === "Wisdom") return <WisdomDirectory />;
  if (id === "Adventures")
    return (
      <>
        <div className="split guideColumns">
          <section>
            <h2>Sending a mercenary</h2>
            <p>
              Choose an unlocked <a href="/mercenaries/">mercenary</a> who isn't
              hired. They get Expertise XP and can bring back gold, materials
              and Ancient Artifacts.
            </p>
            <p>
              Expertise survives a{" "}
              <Link page={get("Mechanics", "Reset")} label="soft reset" />.
              Complete 10 adventures to unlock{" "}
              <Link page={get("Mercenaries", "ExperiencedBandit")} />.
            </p>
            <h2>Paying for a trip</h2>
            <p>
              You pay when the mercenary leaves. If you run out of gold, they
              still finish the trip, but don't start another one.
            </p>
            <p>
              Trips never use gold from your reserve. With a reserve of 1,000
              gold, you need 1,500 gold to start a trip that costs 500.
            </p>
            <h2 id="heist" tabIndex={-1}>
              Heist and adventure gold
            </h2>
            <p>
              <Link page={get("Mercenaries", "Bandit")} /> and{" "}
              <Link page={get("Mercenaries", "ExperiencedBandit")} /> both have
              Heist. It increases the gold from Heist events by 30% at rank 1
              and 75% at rank 10. It doesn't help with other events.
            </p>
            <p>
              Both brothers also get +1 on adventure dice rolls, up to 20. A
              trip can still cost more than it pays. Check the Adventures tab on
              a mercenary’s page for their current bonus and next rank.
            </p>
            <h2 id="finds" tabIndex={-1}>
              Where do my rewards go?
            </h2>
            <ul>
              <li>
                Gear, potions and scrolls go on sale at the{" "}
                <Link page={get("Buildings", "Market")} />. You still have to
                buy them.
              </li>
              <li>
                Skillbooks go on sale at the{" "}
                <Link page={get("Buildings", "ScholarsTower")} />.
              </li>
              <li>Materials and building plans go into your bags.</li>
            </ul>
            <p>
              This happens at the end of the trip. If you haven't unlocked the
              Market or the Tower by then, you lose what would go on sale there.
            </p>
            <h2>Skillbooks</h2>
            <TowerBooks />
            <a href="/mercenary-books/">Compare books by mercenary&nbsp;→</a>
          </section>
          <section>
            <h2>Building plans</h2>
            <p>
              Plans go into your bags. Mercenaries skip buildings you've
              unlocked, plans you own and plans another mercenary is bringing
              home.
            </p>
            {[
              ["workshopPlan", "Hunting"],
              ["buildingPlan", "Building plans"],
              ["decorationPlan", "Decoration plans"],
            ].map(([key, title]) => (
              <details key={key}>
                <summary>
                  {title} ·{" "}
                  {adventurePlans.filter((b) => b.kind === key).length}
                </summary>
                <div className="linkList">
                  {adventurePlans
                    .filter((b) => b.kind === key)
                    .map((b) => (
                      <ItemLink id={b.id} key={b.id} />
                    ))}
                </div>
              </details>
            ))}
            <h2>Hides and leather</h2>
            <p>
              Each trip goes to a random map, and most hides depend on the map.
              Build the <Link page={get("Buildings", "Leatherworker")} /> to
              turn hides into <ItemLink id="Leather" />. Click a material to see
              where to get it.
            </p>
            <Leather />
          </section>
        </div>
      </>
    );
  if (id === "RaidCooldown")
    return (
      <>
        <p>
          All <a href="/raids/">raids</a> share a{" "}
          <strong>one-hour timer</strong>. The first boss you kill starts it,
          even if other bosses in that raid are still alive. Later kills don’t
          restart it.
        </p>
        <h2>When can I run a raid again?</h2>
        <p>
          When you clear a raid, it's locked until the timer runs out. You can
          play other raids in the meantime. They reopen at the same time, so a
          raid you clear with five minutes left is only locked for five minutes.
        </p>
        <p>
          The timer also runs while you’re{" "}
          <Link plain page={get("Mechanics", "Offline")} label="offline" />, as
          long as you're away for at least 30 seconds.
        </p>
        <h2>What resets?</h2>
        <p>
          All raids reopen and all their enemies come back. If you're in the
          middle of a raid, you have to start it again. With automatic raids and
          farming, your party goes back to town to rest.
        </p>
        <p>
          Bosses don't give Ancient Artifacts again until you do a{" "}
          <Link page={get("Mechanics", "Reset")} label="soft reset" />.
        </p>
        <details>
          <summary>Why did my raid restart before I killed a boss?</summary>
          <p>
            If you haven't killed a boss after one hour, the raid starts over.
            This only affects that raid.
          </p>
        </details>
      </>
    );
  if (id === "BossEnrage")
    return (
      <>
        <p>
          The longer you fight a <a href="/raids/">raid boss</a>, the stronger
          it gets. The timer starts when you first damage it.
        </p>
        <Table cols={["Fight time", "Boss Enrage"]}>
          <tr>
            <td>3:00, 3:30 and 4:00</td>
            <td>
              +50% damage and +20%{" "}
              <a href={statUrl("ATTACK_SPEED")}>combat speed</a> for 10 seconds
            </td>
          </tr>
          <tr>
            <td>From 5:00</td>
            <td>+50% damage and +20% combat speed until the fight ends</td>
          </tr>
          <tr>
            <td>Every 30 seconds after that</td>
            <td>
              Another +50% damage and +20% combat speed. The speed bonus stops
              at +100%.
            </td>
          </tr>
        </Table>
        <p>
          At 7:00 the boss has +250% damage and +100% combat speed. Defeat it
          before 5:00 if you can.
        </p>
      </>
    );
  if (id === "Workers")
    return (
      <>
        <p>
          The <Link page={get("Buildings", "MiningCave")} /> starts with room
          for five workers. Each one costs 10,000 gold when you hire them and
          again for every hour of work. If you run out of gold, they go on
          strike.
        </p>
        <p>
          Click the worker on each <a href="/farms/">farm</a> below to unlock
          one extra slot per farm.
        </p>
        <Table cols={["First level", "Farm", "Tile from top left"]}>
          {data.workers.map((w) => (
            <tr key={w.key}>
              <td>{w.level}</td>
              <td>
                <Link page={get("Farms", w.key)} />
              </td>
              <td>
                {w.x}, {w.y}
              </td>
            </tr>
          ))}
        </Table>
      </>
    );
  if (id === "WAIR") {
    const { total, keys, balances, reset } = researchBudget(n, steps, stock);
    const after = reset?.after;
    const { built, buildCost } = templeBudget(stock);
    const available = after ?? balances;
    const enough = available && keys.every((k) => available[k] >= total[k]);
    const cols = [
      "Resource",
      ...(balances ? ["You have"] : []),
      ...(after ? ["After reset"] : []),
      "WAIR cost",
      ...(available
        ? [after ? "Still needed after reset" : "Still needed"]
        : []),
    ];
    return (
      <>
        <p>
          Each WAIR rank improves the bonuses on your gear by 10%. A sword with
          +20 damage has +22 at rank 1 and +24 at rank 2. WAIR doesn't improve
          cooldown reduction, minimum Rage, Focus or Mana, or some triggered
          effects.
        </p>
        <p>
          Enchantments in your inventory improve with every rank too. Once you
          put one on a skillbook, it stops improving. To bring your equipped
          skillbooks up to your current rank, choose <strong>Renew</strong> at
          the{" "}
          <Link
            plain
            page={get("Buildings", "CraftersShop")}
            label="Runesmith"
          />
          . Each book needs a new enchantment.{" "}
        </p>
        <Screenshot
          name="renew"
          size={[1191, 563]}
          phone={[275, 334]}
          alt="Equipment and Skills next to the Crafting window with Renew chosen"
        >
          With Renew selected, skillbooks with an outdated enchantment glow.
        </Screenshot>
        <div className="calculatorRow">
          <Num name="Current rank" max={1000000} n={n} set={set} />
          <Num name="Ranks to buy" min={1} max={1000} n={steps} set={count} />
        </div>
        <h2>
          Rank {n} → {n + steps}
        </h2>
        <div className="researchBudget">
          {reset && balances && (
            <p>
              {after ? (
                <>
                  <strong>
                    {enough
                      ? "You can afford WAIR rank " +
                        fmt(n + steps) +
                        " after a reset."
                      : "A reset won’t give you enough for WAIR rank " +
                        fmt(n + steps) +
                        "."}
                  </strong>{" "}
                  You’d spend {fmt(reset.fee)} gold and gain {fmt(reset.claim)}{" "}
                  Wisdom.
                </>
              ) : (
                <>
                  You need{" "}
                  <strong>
                    {fmt(reset.fee + buildCost - balances.Gold)} more gold
                  </strong>{" "}
                  to reset. Claiming {fmt(reset.claim)} Wisdom costs{" "}
                  {fmt(reset.fee)} gold.
                </>
              )}{" "}
              {built === false ? (
                <>
                  The budget includes another {fmt(buildCost)} gold to build the
                  Temple.{" "}
                </>
              ) : built === undefined ? (
                "This assumes you’ve built the Temple. "
              ) : null}
              <Link
                page={get("Mechanics", "Reset")}
                plain
                label="Reset requirements"
              />
            </p>
          )}
          <Table cols={cols}>
            {keys.map((k) => {
              const missing = available
                ? Math.max(0, total[k] - available[k])
                : 0;
              return (
                <tr key={k}>
                  <td>
                    {k === "Gold" || k === "Wisdom" ? (
                      <span>
                        <Icon id={k === "Gold" ? "ui-coin" : "ui-wisdom"} />
                        {k}
                      </span>
                    ) : (
                      <ItemLink id={k.replaceAll(" ", "")} />
                    )}
                  </td>
                  {balances && (
                    <td data-label="You have">{fmt(balances[k])}</td>
                  )}
                  {after && <td data-label="After reset">{fmt(after[k])}</td>}
                  <td data-label="WAIR cost">{fmt(total[k])}</td>
                  {available && (
                    <td data-label={cols.at(-1)}>
                      <strong className={missing ? "shortfall" : "covered"}>
                        {missing ? fmt(missing) : "Enough"}
                      </strong>
                    </td>
                  )}
                </tr>
              );
            })}
          </Table>
        </div>
        {hasDraft && (
          <>
            <h2>Effect on your party</h2>
            <WairImpact party={p} from={n} to={n + steps} />
            <p>
              These are your raid stats with your{" "}
              <a href="/party/">current equipment</a>.
            </p>
          </>
        )}
        <h2>Equipment examples</h2>
        {["AncientSword", "LeatherArmor", cleaver].map((k) => (
          <div className="entry" key={k}>
            <ItemLink id={k} />
            {effect(items[k].mods[0], n)} →{" "}
            {effect(items[k].mods[0], n + steps)}
          </div>
        ))}
        {!hasDraft && (
          <p>
            <a href="/equipment/">Browse equipment&nbsp;→</a>
          </p>
        )}
      </>
    );
  }
  if (id === "Offline") {
    const rewards = offline(hours * 3600, level);
    return (
      <>
        <IdleGuide />
        <h2>What do you get while the game is closed?</h2>
        <div className="calculatorRow">
          <Num name="Hours away" n={hours} set={time} />
          <Num name="Level" n={level} min={1} set={lvl} />
        </div>
        <div className="offlineTotals" role="status" aria-atomic="true">
          <div>
            <Icon id="ui-coin" />
            <strong>{fmt(rewards.gold)}</strong> gold
          </div>
          <div>
            <Icon id="ui-xp" />
            <strong>{fmt(rewards.xp)}</strong> XP
          </div>
        </div>
        <p>
          You need to be away for at least 30 seconds and earn nothing more
          after seven days. These numbers don't include bonuses or taxes.
        </p>
        <details>
          <summary>How are gold and XP calculated?</summary>
          <p>
            You earn 1,000 gold per hour.{" "}
            {level < 50 ? (
              <>
                In the first 20 hours, you earn {fmt(offline(72000, level).xp)}{" "}
                XP in total. After that, you earn 5,000 XP per hour.
              </>
            ) : (
              "You earn 5,000 XP per hour."
            )}
          </p>
        </details>
        <h2>Time away at level {level}</h2>
        <Table numeric cols={["Time away", "Gold", "XP"]}>
          {Array.from(new Set([1, 8, 20, 24, 72, 168, hours]))
            .sort((a, b) => a - b)
            .map((h) => {
              const totals = offline(h * 3600, level);
              return (
                <tr key={h} className={h === hours ? "currentRow" : ""}>
                  <td>
                    {h} {h === 1 ? "hour" : "hours"}
                  </td>
                  <td>{fmt(totals.gold)}</td>
                  <td>{fmt(totals.xp)}</td>
                </tr>
              );
            })}
        </Table>
      </>
    );
  }
  if (id === "Reset") return <ResetGuide />;
  if (id === "RaiderLevels") return <RaiderLevels />;
  if (id === "Expertise") return <ExpertiseLevels />;
  if (id === "Hotkeys") return <Hotkeys />;
  if (id === "Meters") return <MeterGuide />;
  if (id === "Cosmetics") return <Cosmetics />;
  if (id === "MovingSaves") return <MovingSaves />;
  if (id === "Healing") return <HealingGuide />;
  if (id === "Modes") return <ModeGuide />;
  if (id === "SpareGear") return <SpareGear />;
  return (
    <>
      <p>
        You start with a Warrior. When you've killed enough enemies on farms, a
        new raider joins if you have an empty tent. If you have several, a
        Warrior joins first, then a Priest, an Archer and a Mage.
      </p>
      <p>
        To change the order of your raiders in the game, drag their portraits.
      </p>
      <h2>Kills for each raider</h2>
      <Table numeric cols={["Raider", "Farm kills", "With all tents"]}>
        {recruitmentKills.map((n, i) => (
          <tr key={n}>
            <td>{i + 2}</td>
            <td>{n}</td>
            <td>
              <Link
                page={get("Classes", classes[[0, 0, 1, 1, 1, 2, 2, 3, 3][i]])}
              />
            </td>
          </tr>
        ))}
      </Table>
      <h2>Full party</h2>
      {classes.map((c, i) => (
        <div className="entry" key={c}>
          <Link page={get("Classes", c)} />
          {i < 2 ? 3 : 2} at full roster
        </div>
      ))}
    </>
  );
}
