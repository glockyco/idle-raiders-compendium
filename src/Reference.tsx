import { ClearShare } from "./ClearShare";
import { LoadoutGuide } from "./LoadoutGuide";
import { ScoutTower } from "./ScoutTower";
import { enchantNotes } from "./enchantNotes.ts";
import { Mastery } from "./Mastery";
import { MineGuide } from "./MineGuide";
import {
  ChurchUpgrade,
  OffertoryIncome,
  SmithIncome,
  Taxes,
} from "./TownGuides";
import { CompatibleSkills } from "./CompatibleSkills";
import { RitualAlternative } from "./AvailabilityNote";
import { ritualUnavailable } from "./crafting.ts";
import { GoalDrops, GoalIngredient } from "./GoalContext";
import { ownedCopies } from "./inventory.ts";
import { clearRewards } from "./farms.ts";
import { FirstClear } from "./FarmRewards";
import { ResourceName } from "./ResourceCost";
import { SetEffects } from "./SetEffects";
import { SummonFacts } from "./SetCards";
import { GoalStep, TrackGoal } from "./GoalControls";
import { brianPath, goalLabel } from "./goals.ts";
import { upgradeBudget, upgradeDescriptions } from "./raiderUpgrades.ts";
import { QuestDetail } from "./QuestDetail";
import { type Page, get, enemy, sources, product, brian } from "./index.ts";
import { useSite, ItemLink, Link, LinkedText, Icon, pct, effect } from "./ui";
import {
  data,
  items,
  fmt,
  raids,
  enemyName,
  sets,
  setProgress,
  setBonuses,
  pretty,
} from "./rules.ts";
import { Trader } from "./Trader";
import { Loot } from "./Loot";
import { MapView } from "./RaidMap";
import { encounterLayout, pairTable } from "./enemyGuide.ts";
import { EnemyFacts } from "./EncounterSummary";
import { BossGuide } from "./BossGuide";
import { BossParty } from "./CenturyGuide";
import { KeyNumbers } from "./KeyNumbers";
import { EncounterGuide } from "./EncounterGuide";
import { Brian } from "./RecruitBrian";
import { Drops } from "./EncounterDrops";
import { Product } from "./Product";
import { Mechanic } from "./Mechanic";
import { FarmMap } from "./FarmMap";
import { Recruitment, ClassDetail } from "./Classes";
import { Contract } from "./Contract";
import { bookDescription } from "./ItemSummary";
import { BuildingBonus } from "./BuildingBonus";
import { templeId } from "./buildingRequirements.ts";
import { CraftCost } from "./CraftCost";
import { BuildingAccess, Leather } from "./BuildingAccess";
import { directPlans, adventureSources, grants } from "./progression.ts";
import { GuildCost } from "./GuildCost";
import { UpgradeFights, AvoidanceLinks } from "./EncounterCounters";
import { SaveStatus } from "./ReferenceStatus";

function Detail({ page }: { page: Page }) {
  const { section, id } = page,
    { p, stock, focusEditor } = useSite();
  if (section === "Traders") return <Trader id={id} />;
  if (section === "Loot") return <Loot level={Number(id)} />;
  if (section === "Raids")
    return <MapView r={raids.find((r) => r.id === id)!} />;
  if (section === "Enemies") {
    const r = raids.find((r) => id.startsWith(r.id + "-"))!;
    const { markers, replacement } = encounterLayout(r.spawns);
    const spawn = markers.find((s) => enemy(r.id, s.type) === page)!;
    const pair = pairTable(r, spawn);
    const second = replacement?.type === spawn.type ? replacement : undefined;
    return (
      <>
        <EnemyFacts raid={r} spawn={spawn} />
        <KeyNumbers raid={r} type={spawn.type} />
        <BossGuide type={spawn.type} />
        <BossParty raid={r.id} type={spawn.type} />
        <EncounterGuide spawn={spawn} replacement={second} />
        {spawn.type === "pharao" && <Brian />}
        <Drops
          s={pair ?? second ?? spawn}
          pair={!!pair}
          secondPhase={!!second}
        />
      </>
    );
  }
  if (["Equipment", "Skills", "Items", "Mercenary books"].includes(section))
    return <Product id={id} />;
  if (section === "Mechanics") return <Mechanic id={id} />;
  if (section === "Farms") {
    const n = data.farms.findIndex((f) => f.mapKey === id),
      f = data.farms[n],
      { pending } = clearRewards(n + 1),
      worker = data.workers.find((w) => w.key === id);
    return (
      <>
        <div className="split">
          <FarmMap farm={f} />
          <section>
            <h2>Monsters</h2>
            <div className="row">
              {f.monsterTypes.map((type) => (
                <span key={type}>
                  <Icon id={"enemy-" + type} />
                  {enemyName(type)}
                </span>
              ))}
            </div>
            <dl className="facts farmFacts">
              <div>
                <dt>Base enemy slots</dt>
                <dd>{f.cap}</dd>
              </div>
              <div>
                <dt>Respawn delay</dt>
                <dd>{f.respawn} s</dd>
              </div>
              <div>
                <dt>HP</dt>
                <dd>{fmt(f.maxHp)}</dd>
              </div>
              <div>
                <dt>Damage</dt>
                <dd>{fmt(f.damage)}</dd>
              </div>
              <div>
                <dt>XP per kill</dt>
                <dd>{fmt(f.xpBounty)}</dd>
              </div>
              <div>
                <dt>Gold per kill</dt>
                <dd>{fmt(f.goldBounty)}</dd>
              </div>
            </dl>
            <details>
              <summary>How spawning works</summary>
              <p>
                The {f.spawns.length} marked tiles show where enemies can
                appear. Normally, up to {f.cap} enemies can be here at once.
              </p>
              <p>
                When <strong>Love is in the air</strong> affects this map, it
                doubles the base enemy count to {f.cap * 2} and shortens the
                respawn delay to {f.respawn / 4} seconds. Any extra slots you
                have are added after doubling.
              </p>
              <p>
                Enemies may take about a second longer to respawn than the
                listed delay. Stats and rewards above are base values at level{" "}
                {n + 1}.
              </p>
            </details>
            <p>
              This map returns on farm levels {n + 1 + data.farms.length},{" "}
              {n + 1 + 2 * data.farms.length} and so on, with stronger enemies.{" "}
              <a href="/farms/#above-67">Farm levels above 67</a>
            </p>
            <h2>Clear rewards</h2>
            <p>
              First clear · <FirstClear level={n + 1} />
            </p>
            {pending > 0 && (
              <p>
                Each time you unlock level {n + 2}, you also earn {fmt(pending)}{" "}
                Ancient Artifacts to claim at your next{" "}
                <Link page={get("Mechanics", "Reset")} label="soft reset" />.
              </p>
            )}
            {f.drop && (
              <>
                <h2>Map drop</h2>
                <ItemLink id={f.drop} /> · {pct(f.chance!)} per loot roll
              </>
            )}
            {f.mapKey === "woods2" && (
              <>
                <h2 id="spiked-slimes" tabIndex={-1}>
                  Spiked Slimes
                </h2>
                <p>
                  Farm Woods during the 15-minute event. Spiked slimes only
                  appear here, and the timer runs even if your party is
                  elsewhere.
                </p>
                <p>
                  The event has a 5% chance to start every 30 minutes. The next
                  30-minute wait starts when the event ends.
                </p>
              </>
            )}
            {f.mapKey === "corefarmmap" && (
              <p>
                After <Link page={get("Raids", "ChamberOfTheSeal")} />, recruit
                the{" "}
                <Link
                  page={get("Quests", "FindCrafterDwarf")}
                  label="runesmith"
                />{" "}
                at tile 19, 3.
              </p>
            )}
            {worker && (
              <p>
                <Link page={get("Mechanics", "Workers")} /> · Tile {worker.x},{" "}
                {worker.y} from the top left
              </p>
            )}
            {data.farmLoot.some(
              (l) => l.level === n + 1 && l.id !== f.drop,
            ) && <h2>Monster drops</h2>}
            {data.farmLoot
              .filter((l) => l.level === n + 1 && l.id !== f.drop)
              .map((l, k) => (
                <p key={k}>
                  <ItemLink id={l.id} /> · {enemyName(l.creature)} ·{" "}
                  {pct(l.weight)} per loot roll
                </p>
              ))}
            {!f.rewardItem &&
              !f.drop &&
              !data.farmLoot.some((l) => l.level === n + 1) && (
                <p className="muted">
                  No map-specific drops. Check <Link page={get("Loot", "0")} />{" "}
                  for shared drops.
                </p>
              )}
          </section>
        </div>
        <GoalDrops place={page} />
        <div className="nearbyFarms" aria-label="Adjacent farm levels">
          {[n - 1, n + 1].map(
            (k) =>
              data.farms[k] && (
                <a key={k} href={get("Farms", data.farms[k].mapKey).path}>
                  <Icon id={get("Farms", data.farms[k].mapKey).icon} />
                  <span>
                    <small>
                      {k < n ? "Previous" : "Next"} · Level {k + 1}
                    </small>
                    {data.farms[k].name}
                  </span>
                </a>
              ),
          )}
        </div>
      </>
    );
  }
  if (section === "Sets") {
    const s = sets[id],
      progress = setProgress(p, s, stock);
    return (
      <>
        <h2>
          {progress.equipped} of {s.ids.length} distinct pieces equipped
        </h2>
        <p>
          {progress.needed
            ? progress.needed +
              " more " +
              (progress.needed === 1 ? "piece" : "pieces") +
              " to activate the " +
              progress.next +
              "-piece bonus."
            : "All set bonuses are active."}{" "}
          {stock &&
            progress.owned + " of " + s.ids.length + " pieces in your save."}
        </p>
        {s.ids.map((k) => {
          const wearers = p.roster.flatMap((a, i) =>
            a.gear.includes(k)
              ? [
                  a.role +
                    " " +
                    p.roster.slice(0, i + 1).filter((b) => b.role === a.role)
                      .length,
                ]
              : [],
          );
          if (p.towerPieces?.includes(k)) wearers.push("God’s Finger");
          const areas = [...new Set((sources.get(k) ?? []).map((r) => r.area))];
          return (
            <div className="entry setPiece" key={k}>
              <div>
                <ItemLink id={k} />
                <small>{items[k].allowed.join(", ")}</small>
              </div>
              <div>
                {wearers.length ? (
                  <strong>{wearers.join(", ")}</strong>
                ) : (
                  "Not equipped"
                )}
                {stock && (
                  <small>
                    {ownedCopies(stock, k)
                      ? ownedCopies(stock, k) + " owned"
                      : "Missing from inventory"}
                  </small>
                )}
              </div>
              <div className="linkList">
                {areas.map((page) => (
                  <Link key={page.path} page={page} />
                ))}
                {!areas.length && data.recipes.some((r) => r.id === k) && (
                  <Link page={get("Recipes", k)} label="Crafting recipe" />
                )}
              </div>
            </div>
          );
        })}
        <h2>Set bonuses</h2>
        {s.thresholds.map((need, i) => {
          const remaining = need - progress.equipped;
          return (
            <div key={i} className="setRule">
              <div>
                <strong>{need} pieces</strong>
                <small className={remaining <= 0 ? "statGain" : ""}>
                  {remaining <= 0 ? "Active" : remaining + " more needed"}
                </small>
              </div>
              <SetEffects
                bonuses={setBonuses(s).filter((b) => b.need === need)}
              />
            </div>
          );
        })}
        <SummonFacts id={id} />
      </>
    );
  }
  if (section === "Mercenaries")
    return (
      <>
        {id === brian && <Brian primary />}
        {id !== brian && (
          <>
            <h2>Recruitment</h2>
            <Recruitment id={id} detail />
          </>
        )}
        <Contract key={id} id={id} />
      </>
    );
  if (section === "Quests") return <QuestDetail id={id} />;
  if (section === "Recipes" || section === "Buildings") {
    const smith = data.smiths.find((t) => t.id === id);
    if (smith)
      return (
        <>
          <p>{smith.description}</p>
          <p>
            {fmt(smith.cost)} gold · Limit {smith.max}
          </p>
          <BuildingBonus id={id} />
          <Bartering />
          <SmithIncome />
        </>
      );
    const recipe = data.recipes.find((t) => t.id === id),
      b = data.buildings.find((b) => b.name === page.name);
    if (recipe) {
      const enchant = data.enchants.find((e) => e.id === id),
        gear = items[id];
      return (
        <>
          <p>
            {enchant
              ? data.cards[id].find(
                  (t) =>
                    (t.part === "line" && t.text.startsWith("+")) ||
                    t.text.startsWith("-"),
                )?.text
              : gear?.mods.map((m) => effect(m, p.wair)).join(" · ") ||
                gear?.description ||
                bookDescription(id)}
          </p>
          {enchantNotes[id] && <p>{enchantNotes[id]}</p>}
          <div className="linkList">
            <Link page={product(id)} label="View crafted item" />
            {id === "EnchantmentLuck" ? (
              <span>Known from the start</span>
            ) : (
              <ItemLink id={"Recipe" + id} />
            )}
          </div>
          {ritualUnavailable(id, stock) && <RitualAlternative />}
          <CraftCost key={id} recipe={recipe} />
          {enchant && <CompatibleSkills enchant={enchant} />}
        </>
      );
    }
    const structure = data.structures.find((t) => t.name === page.name);
    if (structure && !b)
      return (
        <>
          {id === "MercenaryGuild" ? (
            <p>
              Hire <a href="/mercenaries/">mercenaries</a> by the hour.{" "}
              <strong>Extend</strong> is on when you hire one, so you pay again
              every hour until you turn it off.
            </p>
          ) : id === "GodsFingerTower" ? (
            <p>Equip gear on God’s Finger to increase your click damage.</p>
          ) : id === "Graveyard" ? (
            <p>
              Click the Graveyard to turn Halloween on or off. While it's on,
              you can play <Link page={get("Raids", "HalloweenSpecial")} />{" "}
              without a soul, and up to five ghosts haunt your town. Every 100th
              ghost you kill drops a <ItemLink id="HalloweenSoulOfGirl" />.
            </p>
          ) : (
            structure.description && <p>{structure.description}</p>
          )}
          <BuildingAccess id={structure.id} />
          {id === templeId && (
            <p>
              <Link
                page={get("Mechanics", "Reset")}
                label="Check reset costs and what you keep"
              />
            </p>
          )}
          {["ArmorSmith", "WeaponSmith"].includes(id) && (
            <p>
              For upgrades, see{" "}
              <Link page={get("Buildings", id.replace("Smith", "Forge"))} />.
            </p>
          )}
          <BuildingBonus id={id} />
          {!["Inn", "Well"].includes(id) && (
            <p>
              {structure.cost != null
                ? fmt(structure.cost) + " gold"
                : "Variable cost"}{" "}
              ·{" "}
              {structure.max != null
                ? "Limit " + structure.max
                : "No fixed limit"}
            </p>
          )}
          {!directPlans.has(structure.id) && <ItemLink id={structure.id} />}
          {adventureSources.has(structure.id) && (
            <p>
              Found on <Link page={get("Mechanics", "Adventures")} />.
            </p>
          )}
          {id === "CraftersShop" && (
            <p>
              <Link
                page={get("Mechanics", "SpareGear")}
                label="What you get for spare gear"
              />
            </p>
          )}
          {id === "CraftersShop" && (
            <p>
              Extract 100 items to learn the{" "}
              <Link
                page={get("Recipes", "SkillbookSacredRite")}
                label="Sacred Rite recipe"
              />
              .
            </p>
          )}
          {id === "MercenaryGuild" && (
            <>
              <h2>What happens when a mercenary dies?</h2>
              <p>
                If there's still time on the contract, choose{" "}
                <strong>Re-hire</strong> at the Guild to get them back for 10%
                of the hourly price. You need a free slot. In training, they
                come back for free.
              </p>
              <p>
                The hour keeps running while they're dead. Once it's over, you
                have to hire them again at the full price.
              </p>
              <h3>Automatic rehiring</h3>
              <p>
                Tick <strong>Re-hire</strong> before a fight to do this
                automatically. Automatic rehiring and extending never use gold
                from your reserve, but you can still pay by hand.
              </p>
            </>
          )}
          {id === "Leatherworker" && (
            <>
              <Leather />
              <Bartering />
            </>
          )}
          {get("Traders", id) && (
            <p>
              <Link
                page={get("Traders", id)}
                label="Browse possible stock&nbsp;→"
              />
            </p>
          )}
          {id === "TownHall" && <Taxes />}
          {id === "ScoutTower" && <ScoutTower />}
          {id === "EternalArchive" && <Mastery />}
          {id === "MiningCave" && (
            <>
              <MineGuide />
            </>
          )}
        </>
      );
    return (
      <>
        <BuildingBonus id={id} />
        <BuildingAccess id={id} />
        {(id === "Armory" || id === "WarTent") && (
          <p>
            In Build mode, select <strong>Upgrade</strong> and point at your{" "}
            {id === "Armory" ? "Armory" : "War Tent"} to see the next tier and
            its cost. Click the building to upgrade it.
          </p>
        )}
        {id === "Armory" && (
          <p>
            <a href="/party/" onClick={() => focusEditor({ tab: "Loadouts" })}>
              Manage loadouts in the party planner&nbsp;→
            </a>
          </p>
        )}
        {b?.tiers.map((t, j) => (
          <section key={j}>
            <h2>
              {b ? "Tier " + (j + 1) + " · " : ""}
              {fmt(t.gold)} gold
            </h2>
            {id === "RedChurchCathedral" && <ChurchUpgrade tier={j + 1} />}
            {b &&
              id !== "RedChurchCathedral" &&
              !t.items.length &&
              !b.unlocks.some((x) => x.tier === j + 1) && (
                <small>No additional materials needed.</small>
              )}
            {b?.unlocks
              .filter((x) => x.tier === j + 1)
              .map((x) => (
                <p key={x.feature}>{pretty(x.feature)}</p>
              ))}
            {t.items.map((v) => (
              <p key={v.item}>
                <ItemLink id={v.item} /> × {v.count}
              </p>
            ))}
          </section>
        ))}
        {id === "Armory" && <LoadoutGuide />}
        {id === "RedChurchCathedral" && <OffertoryIncome />}
      </>
    );
  }
  if (section === "Guild") {
    const g = data.guild.find((g) => g.key === id)!;
    const currencies = [
      ...new Set(g.prices.flat().map((v) => v.item ?? v.kind)),
    ];
    return (
      <>
        <p>{g.desc}</p>
        <GuildCost upgrade={g} key={id} />
        <h2>Cost per level</h2>
        <div className="scroll numericTable">
          <table className="guildPrices">
            <thead>
              <tr>
                <th scope="col">Level</th>
                {currencies.map((k) => (
                  <th scope="col" key={k}>
                    <ResourceName item={k === "gold" ? "Gold" : k} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {g.prices.map((row, j) => (
                <tr
                  key={j}
                  aria-current={
                    stock?.progress?.guild?.[id] === j + 1 ? "step" : undefined
                  }
                >
                  <th scope="row">{j + 1}</th>
                  {currencies.map((k) => {
                    const v = row.find((v) => (v.item ?? v.kind) === k);
                    return <td key={k}>{v ? fmt(v.amount) : "—"}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          <a href="/mercenaries/">Browse mercenaries&nbsp;→</a>
        </p>
      </>
    );
  }
  if (section === "Raider Upgrades") {
    const budget = upgradeBudget(id, stock);
    return (
      <>
        <p>
          <LinkedText parts={upgradeDescriptions[id]} />
        </p>
        {id === "OverHealUpgrade" && (
          <p>
            For example, a Priest who heals 20 HP waits until an ally is missing
            30 HP.
          </p>
        )}
        <div className="referenceAction">
          <div>
            <strong>{fmt(budget.cost)} Ancient Artifacts</strong>
            <Link plain page={get("Buildings", "TempleoftheAncients")} />
          </div>
          <div>
            {stock && !budget.unlocked && (
              <p>
                {fmt(stock.wisdom)} available in your save ·{" "}
                {budget.short
                  ? fmt(budget.short) + " more needed"
                  : "Enough to pay the cost"}
              </p>
            )}
            {p.ai.includes(id) ? "Active" : "Inactive"} in your draft ·{" "}
            {p.ai.length} / {p.aiSlots} Raider Upgrade slots used
          </div>
          <a
            href="/party/"
            data-focus-target={"upgrade-" + id}
            onClick={() => focusEditor({ tab: "Raider Upgrades" })}
          >
            Change Raider Upgrades in the party planner&nbsp;→
          </a>
        </div>
        {Object.entries(grants)
          .filter(([, k]) => k === id)
          .map(([item]) => (
            <p key={item}>
              If you turn this upgrade off in the game, you lose all copies of{" "}
              <ItemLink id={item} />, including equipped ones.
            </p>
          ))}
        <UpgradeFights id={id} />
        {id === "AvoidAOEUpgrade" && <AvoidanceLinks />}
      </>
    );
  }
  return <ClassDetail id={id} />;
}
function Bartering() {
  return (
    <p>
      <strong>Bartering</strong> raises prices by 5% per rank, which the prices
      shown in town already include. Visitors pay up to 20% more or less than
      that.
    </p>
  );
}
export function Reference({ page }: { page: Page }) {
  const { goals } = useSite();
  return (
    <>
      <div className="referenceHeading">
        <div className="referenceLayout">
          <Icon eager id={page.icon} />
          <div>
            <h1 className="referenceTitle">
              <span>
                {page.name}
                {page.section === "Farms" && (
                  <small>
                    Level{" "}
                    {data.farms.findIndex((f) => f.mapKey === page.id) + 1}
                  </small>
                )}
                {page.section === "Raids" && (
                  <small>
                    Tier {raids.find((r) => r.id === page.id)?.tier}
                  </small>
                )}
              </span>
            </h1>
            {page.section === "Raids" && <ClearShare linked raid={page.id} />}
          </div>
          {page.path !== brianPath &&
            page.section !== "Recipes" &&
            goalLabel(page) && <TrackGoal page={page} />}
        </div>
      </div>
      <SaveStatus page={page} />
      {goals.active.includes(page) &&
        page.path !== get("Mechanics", "Reset").path && (
          <GoalStep path={page.path} />
        )}
      {["Items", "Equipment", "Skills", "Mercenary books"].includes(
        page.section,
      ) && <GoalIngredient item={page.id} />}
      <Detail page={page} />
    </>
  );
}
