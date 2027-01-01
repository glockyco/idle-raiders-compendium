import { CompatibleSkills } from "./CompatibleSkills";
import { ritualUnavailable } from "./crafting.ts";
import { bonusBookChance, bonusBooks, tiers } from "./tower.ts";
import { ownedCopies, reservedCopies } from "./inventory.ts";
import { PeltSource } from "./PeltSource";
import { ItemSource, SourceRow } from "./ItemSource";
import { RaidDrops } from "./RaidDrops";
import { armorReward, farmGuidance } from "./productSources.ts";
import { raidForKey, caneDrop } from "./raidKeys.ts";
import { mercRequirement, mercSkillTitles } from "./mercRequirements.ts";
import { smiteBookNote } from "./smite.ts";
import { stockHint, shopMaterials } from "./traderStock.ts";
import {
  rewardRaids,
  rewardsFor,
  rewardBlock,
  tierAccess,
  baseOdds,
  dropRequirement,
  dropNeedsShop,
} from "./rewardOdds.ts";
import { AvailabilityNote, RitualAlternative } from "./AvailabilityNote";
import { construction } from "./buildingRequirements.ts";
import { productSources } from "./productSources.ts";
import { InlineItemCard } from "./ItemCard";
import { BookCard } from "./BookCard";
import { finding } from "./acquisition.ts";
import {
  items,
  data,
  raiderLabel,
  skillType,
  fmt,
  pretty,
  rewardListName,
  parameterLabel,
  parameterValue,
  value,
  damageTakenFloor,
  raids,
  enemyName,
  gearCopies,
} from "./rules.ts";
import { towerTab } from "./TowerEditor";
import { get, product, enemy, cleaver, sources } from "./index.ts";
import {
  Link,
  ItemLink,
  useSite,
  Icon,
  StatLink,
  gearBonus,
  Wair,
  pct,
} from "./ui";
import { useItemRank, WairPreview } from "./WairPreview";
import { wisdom } from "./wisdom.ts";
import { RelatedFights } from "./EncounterCounters";
import { MissileExample } from "./Volley";
import { CombatExample } from "./CombatExample";
import { SkillLinks } from "./SkillLinks";
import { WisdomPanel } from "./WisdomPanel";
import { bookStats } from "./ItemSummary";
import { categories, triggerDescription } from "./triggers.ts";
import { equipmentUrl } from "./equipment.ts";
import { Table } from "./Table";
import {
  recruitment,
  directPlans,
  basic,
  books,
  adventurePlans,
  pelts,
  plans,
  starting,
  grants,
  bonus,
  bonusReaders,
  summon,
  woodRaid,
} from "./progression.ts";
import { enchantNotes } from "./enchantNotes.ts";
import { ExtractionSources, Extraction } from "./ExtractionPanel";
import { BuildingAccess, Leather } from "./BuildingAccess";
import { TowerBooks } from "./Expertise";
import { TryItem } from "./PartyPreview";
import { Brian } from "./RecruitBrian";

// Extra finds from every big Hunting event, on top of the hide of the animal.
const bigHunt: Record<string, number> = {
  OxHide: 8.3,
  LizardSinew: 4,
  WolfBones: 4,
};
// Recorded in the game against one boss and against three.
const targetNotes: Record<string, string> = {
  AOEDamagePassive:
    "Cleave also hits the enemy you're attacking, so it works against a single boss too.",
  MultipleProjectilesPassive:
    "The extra arrows never hit the Archer's own target, so they do nothing against a single boss.",
  RainOfArrows:
    "At least two Archers need this book, and they only use it against three or more enemies.",
};
const hailPressure =
  "Every enemy that Hail of Arrows hits can trigger Time Pressure, and so can every normal attack. In a test on a farm with ten enemies, three copies of Time Pressure cut the time between two Hails of Arrows from 46 to 33 seconds.";
const nothing = "A second copy does nothing.";
// What a raider gets from more than one copy of a book.
const copyNotes: Record<string, string> = {
  HitStreakPassive:
    "Each copy you equip can trigger, but you get at most one extra attack per hit.",
  HealStreakPassive:
    "Each copy you equip can trigger, but you get at most one extra heal at a time.",
  PrimalRage: "Each copy you equip can trigger Enrage, but it doesn't stack.",
  UnrelentingAssault: nothing,
  InnerCombustion: nothing,
  ArcaneBarrage: nothing,
  AOEDamagePassive: "Each copy you equip can trigger on the same attack.",
  MultipleProjectilesPassive:
    "Each copy you equip can trigger on the same attack.",
  AOEHealPassive: "Each copy you equip can trigger on the same heal.",
  TimePressure: "Each copy you equip can trigger on the same hit.",
  ColdFocus: "Each copy you equip can add a stack.",
  ArcaneFrenzy: "Each copy you equip can add a stack.",
  Chill: "Each copy you equip can trigger, but the slow doesn't stack.",
  Ignite:
    "Each copy you equip adds its critical hit chance to Fireball. The burn doesn't stack.",
  ArcaneBombardment: "Each copy you equip adds its missiles and its mana cost.",
  SacredRite: "Each copy you equip heals the target again.",
  DivineIntervention: "Each copy you equip restores mana.",
};
export function Product({ id }: { id: string }) {
  const { p, stock } = useSite(),
    [rank, set] = useItemRank(p.wair),
    bonusRanks = rank === 0 ? [0, 1] : [0, rank, rank + 1],
    bonusColumns = [
      "Attribute",
      ...bonusRanks.map((n) => (n === 0 ? "Base" : "Rank " + n)),
    ],
    { traders, quests, readyChoices, farms } = productSources(id, stock),
    sharedShop =
      shopMaterials.has(id) &&
      dropNeedsShop(id) &&
      traders.some((t) => t.id === "Merchant"),
    status = finding(id),
    guidance = farmGuidance(id, stock),
    unlockedRaid = raidForKey(id),
    i = items[id],
    t = i ?? data.resources[id],
    pelt = pelts.find((b) => b.item === id),
    book = !!i?.skill || id.startsWith("MercBook"),
    recipes = data.recipes.filter(
      (r) => r.id === id || r.items.some((k) => k.item === id),
    ),
    structure = data.structures.find((s) => s.id === id);
  return (
    <>
      <div className="productPage">
        {book ? <BookCard id={id} /> : <InlineItemCard key={id} id={id} />}
        <div>
          <div className="row">
            {i && (
              <>
                {book && <strong>{skillType(i)}</strong>}
                {i.allowed.map((c) => (
                  <Link key={c} page={get("Classes", c)} />
                ))}
                {i.set && (
                  <span>
                    Part of the set{" "}
                    <Link
                      plain
                      page={get("Sets", i.set)}
                      label={get("Sets", i.set).name}
                    />
                  </span>
                )}
              </>
            )}
            {traders.some((t) => !t.shipment.length) &&
              !wisdom[id] &&
              t.price != null &&
              t.price > 0 && (
                <span>
                  <Icon id="ui-coin" />
                  {traders.some((t) => t.shipment.length)
                    ? "Tower base price"
                    : "Base price"}{" "}
                  · {fmt(t.price)} gold
                </span>
              )}
          </div>
          {book && status && <AvailabilityNote id={id} />}
          <RelatedFights id={id} />
          {i?.skill && <MissileExample id={id} />}
          {i?.skill && <CombatExample book={id} />}
          {i?.skill === "InnerCombustion" && (
            <p>
              A critical hit lets the mage start the next Fireball sooner and
              pay no mana for it. The cast itself still takes time, so{" "}
              <a href="/mechanics/Stats/?stat=ATTACK_SPEED">casting speed</a>{" "}
              still helps even at 100% critical hit chance.
            </p>
          )}
          {i?.skill === "FireballProjectile" && (
            <p>
              With{" "}
              <Link
                plain
                page={product("SkillbookInnerCombustion")}
                label="Inner Combustion"
              />
              , a critical hit skips the usual cooldown wait. Casting speed
              still shortens the next cast.
            </p>
          )}
          {i?.skill && targetNotes[i.skill] && <p>{targetNotes[i.skill]}</p>}
          {i?.skill && copyNotes[i.skill] && <p>{copyNotes[i.skill]}</p>}
          {(i?.skill === "TimePressure" || i?.skill === "RainOfArrows") && (
            <p>{hailPressure}</p>
          )}
          {enchantNotes[id] && <p>{enchantNotes[id]}</p>}
          {i?.skill && <SkillLinks id={id} />}
          {wisdom[id] && (
            <WisdomPanel key={id + stock?.discoveries?.[id]?.rank} id={id} />
          )}
          {unlockedRaid && (
            <p>
              Use this item to unlock <Link page={get("Raids", unlockedRaid)} />
              . The item is consumed.
              {id === "OldCane" && " Equipping the cane won’t open the raid."}
            </p>
          )}
          {status !== "hiddenContract" &&
            status !== "raidUnlock" &&
            status !== "defaultRecipe" &&
            status !== "ritual" &&
            !wisdom[id] &&
            !unlockedRaid &&
            !book &&
            (id === "HalloweenSoulOfGirl" ? (
              <p>
                Double-click to enter{" "}
                <Link page={get("Raids", "HalloweenSpecial")} />. This does not
                unlock the raid permanently.
              </p>
            ) : pelt ? (
              <p>
                The <Link page={get("Buildings", "Leatherworker")} /> turns{" "}
                {pelt.pelts} × {t.name} into {pelt.leather} ×{" "}
                <ItemLink id="Leather" />.
                {id === "OxHide" &&
                  " By default, the Leatherworker keeps one Warox Hide in your bags."}
              </p>
            ) : null)}
          {!book && status && <AvailabilityNote id={id} />}
          {id === "FarmMapSkipToken" && (
            <p>
              If your highest farm is 19 and you’re back at 4, the first token
              takes you to 14 and the second to 19. You can't use a token once
              you're back at your highest farm.{" "}
              <a href="/farms/">Browse farms</a>
            </p>
          )}
          {id === "RecipeSkillbookSacredRite" && (
            <p>
              You can skip this scroll. Extract 100 items at the runesmith to
              learn the recipe automatically.
            </p>
          )}
          {id.startsWith("Recipe") &&
            data.recipes.some((r) => r.id === id.slice(6)) && (
              <p>
                See ingredients and costs for{" "}
                <Link page={get("Recipes", id.slice(6))} />.
              </p>
            )}
          {/^(Gold|XP)Boost(Normal|Rare|Artifact)$/.test(id) && (
            <>
              <p>
                Each boost runs on its own. If you start all three at once, they
                end after one, four and twelve hours of play.
              </p>
              <div className="linkList">
                {["Normal", "Rare", "Artifact"]
                  .map((s) => id.split("Boost")[0] + "Boost" + s)
                  .filter((other) => other !== id)
                  .map((other) => (
                    <ItemLink key={other} id={other} />
                  ))}
              </div>
            </>
          )}
          {id === "EssenceOfRage" && (
            <Link page={get("Raids", "ChamberOfTheSeal")} />
          )}
          {id === "SummonEfreet" && (
            <>
              <p>
                Summons an Efreet on your <a href="/farms/">farm</a>. It goes
                from monster to monster and buffs them. Killing it gives you 50
                gold and 1% of the{" "}
                <Link
                  plain
                  page={get("Mechanics", "RaiderLevels")}
                  label="XP for your next level"
                />
                .
              </p>
              <h2>Get the buff for your raiders</h2>
              <p>
                If an Archer charms the Efreet with{" "}
                <ItemLink id="SkillbookCharmingShot" />, it buffs your raiders
                instead. See <Link page={get("Quests", "TrickAnEfreet")} /> for
                how to do this.
              </p>
              <p>
                Each Efreet has one of these buffs at random. It lasts 30
                minutes, even if the Efreet dies:
              </p>
              <ul>
                <li>
                  +10% damage, max HP, movement speed, combat speed, healing
                  done, healing received or energy regeneration
                </li>
                <li>+2% critical hit chance</li>
                <li>10% less damage taken</li>
              </ul>
              <p>
                A raider can only have one Efreet buff at a time. A second
                Efreet doesn't replace or extend it.
              </p>
              <h2>Finding an Efreet without this item</h2>
              <p>
                While you farm, there's a 15% chance every five minutes that an
                Efreet shows up. It leaves after five minutes.
              </p>
            </>
          )}
          {id === "SkillbookCharmingShot" && (
            <p>
              Use it on an Efreet to get a 30-minute buff for your raiders. See{" "}
              <Link page={get("Quests", "TrickAnEfreet")} />.
            </p>
          )}
          {id === "SummonMerchant" && (
            <Link
              page={get("Traders", "Merchant")}
              label="Browse the merchant’s stock"
            />
          )}
          {id === "EquipmentStatUpgrade" && (
            <Link
              page={get("Mechanics", "WAIR")}
              label="Calculate upgrade costs&nbsp;→"
            />
          )}
          {id.startsWith("MercBook") && (
            <>
              <h2>Compatible mercenaries</h2>
              <div className="compatibilityList">
                {data.mercBooks
                  .filter((b) => b.id === id)
                  .map((b) => (
                    <div key={b.owner} className="entry">
                      <Link page={get("Mercenaries", b.owner)} />
                      <span>
                        {b.first
                          ? "Expertise " +
                            b.first +
                            (b.skill ? " · " + mercSkillTitles[b.skill] : "")
                          : mercRequirement(
                              b.owner,
                              { level: 1, books: [] },
                              id,
                            )}
                      </span>
                    </div>
                  ))}
              </div>
              {data.mercBooks
                .filter((b) => b.id === id)
                .slice(0, 1)
                .map((b) => (
                  <div key={id}>
                    {!bookStats(id).length &&
                      b.effects.map((effect, k) => (
                        <p key={k}>
                          {parameterLabel(effect.key)} ·{" "}
                          {parameterValue(effect.key, effect.value)}
                        </p>
                      ))}
                    {b.family === "MercBookStunCry" && (
                      <>
                        <h2>How the stun works</h2>
                        <p>
                          Each time Götz casts Earth Shatter, he has a chance to
                          stun every guard in range. He can't stun bosses.
                        </p>
                        <p>
                          From Expertise 85 on, Earth Shatter deals double
                          damage to stunned enemies. For bosses, a Warrior has
                          to stun them with{" "}
                          <Link
                            page={product("SkillbookStunCry")}
                            label="Stun Cry"
                          />{" "}
                          or{" "}
                          <Link
                            page={product("SkillbookSavingThrow")}
                            label="Saving Throw"
                          />
                          .
                        </p>
                      </>
                    )}
                    {smiteBookNote(id) && <p>{smiteBookNote(id)}</p>}
                    {b.requires && (
                      <Link
                        page={product(b.requires)}
                        label={"View " + data.cards[b.requires][0].text + " →"}
                      />
                    )}
                    {data.mercBooks.some(
                      (v) => v.family === b.family && v.id !== id,
                    ) && <h2>Other ranks</h2>}
                    {[
                      ...new Set(
                        data.mercBooks
                          .filter((v) => v.family === b.family && v.id !== id)
                          .map((v) => v.id),
                      ),
                    ]
                      .sort((a, b) =>
                        product(a).name.localeCompare(product(b).name),
                      )
                      .map((k) => (
                        <p key={k}>
                          <ItemLink id={k} />
                        </p>
                      ))}
                  </div>
                ))}
            </>
          )}
          {id.startsWith("ProphecyScroll") && (
            <p>
              Activates <Link page={get("Quests", id.slice(14))} />
            </p>
          )}
          {i?.variantOf && (
            <p>
              Variant of <ItemLink id={i.variantOf} />
            </p>
          )}
          {structure && (
            <p>
              Building{" "}
              <Link
                page={get(
                  "Buildings",
                  data.buildings.some((b) => b.name === structure.name)
                    ? structure.name.replaceAll(" ", "")
                    : structure.id.slice(12),
                )}
              />
            </p>
          )}
          {i?.procs?.map((e) => (
            <div key={e.kind}>
              <h2>{e.buff ?? categories[e.kind]}</h2>
              <p>{triggerDescription(e, rank)}</p>
              <p className="muted">
                Attacks and heals can trigger this effect. Passive skills can’t.
              </p>
              <a href={equipmentUrl([], e.kind)} data-no-preview="">
                Find equipment with this effect type&nbsp;→
              </a>
            </div>
          ))}
          {i?.mods.length > 0 && (
            <>
              <h2>Equipment bonuses</h2>
              <WairPreview rank={rank} setRank={set} />
              <Table variant="bonuses" numeric cols={bonusColumns}>
                {i.mods.map((m, k) => (
                  <tr key={k}>
                    <td>
                      <StatLink stat={m[0]} />
                    </td>
                    {bonusRanks.map((n, j) => (
                      <td key={j} data-label={bonusColumns[j + 1]}>
                        {gearBonus(m[0], value(m, n))}
                      </td>
                    ))}
                  </tr>
                ))}
              </Table>
              {i.mods.some(
                (m) =>
                  m[0] === "ALL_DEFENSE_MODIFIER" &&
                  value(m, rank + 1) === damageTakenFloor,
              ) && (
                <p className="muted">
                  You always take at least 10% of the original damage. More WAIR
                  ranks won’t reduce it further.
                </p>
              )}
              <p>
                <Wair /> ·{" "}
                <Link
                  page={get("Mechanics", "WAIR")}
                  plain
                  label="Next upgrade cost&nbsp;→"
                />
              </p>
            </>
          )}
          {data.enchants
            .filter((e) => e.id === id)
            .map((e) => (
              <div key={id}>
                {ritualUnavailable(id, stock) && <RitualAlternative />}

                <p>
                  A skillbook can have one enchantment. A new one replaces the
                  old one.
                </p>
                {e.mods.map((m) => (
                  <p key={m.attribute}>
                    {pretty(m.attribute)} · {pct(m.value)}
                  </p>
                ))}
                <CompatibleSkills enchant={e} />
              </div>
            ))}
          {i?.skill && (
            <>
              {data.enchants.some((e) => e.allowed.includes(id)) && (
                <>
                  <h2>Compatible enchantments</h2>
                  <p>
                    A skillbook can have one enchantment. A new one replaces the
                    old one.
                  </p>
                  <div className="compatibilityList">
                    {data.enchants
                      .filter((e) => e.allowed.includes(id))
                      .map((e) => (
                        <div key={e.id} className="entry">
                          <ItemLink id={e.id} />
                          <span>
                            {ritualUnavailable(e.id, stock) &&
                              "Recipe unconfirmed · "}
                            {data.cards[e.id]
                              .filter(
                                (r) =>
                                  r.part === "line" &&
                                  r.text !== "Enchantment" &&
                                  r.color === "#ffffff",
                              )
                              .map((r) => r.text)
                              .join(" ")}
                          </span>
                        </div>
                      ))}
                  </div>
                </>
              )}
            </>
          )}
          {Object.entries(recruitment)
            .filter(([, v]) => v.item === id)
            .map(([key, v]) => (
              <p key={key}>
                Unlocks <Link page={get("Mercenaries", key)} />.{" "}
                {v.quantity
                  ? "You need at least " + v.quantity + " copies. " + v.note
                  : ""}
              </p>
            ))}
          {!status && (
            <h2>
              {wisdom[id]
                ? "Discovery"
                : id === "EquipmentSet" || id === "RaiderSnapshot"
                  ? "How to save one"
                  : directPlans.has(id)
                    ? "How to unlock the building"
                    : "Where to find it"}
            </h2>
          )}
          {guidance && !rewardBlock(id, stock) && <p>{guidance.note}</p>}
          <QuestSources quests={readyChoices} />
          {sharedShop && !construction("CraftersShop", stock).built && (
            <p>
              Build the <Link page={get("Buildings", "CraftersShop")} /> before
              the Merchant can offer this item or enemies can drop it.
            </p>
          )}
          {(id === "MysteryStone" || id === "VariousMetals") && (
            <p>
              {id === "MysteryStone"
                ? "With Lucky Strike, workers can find these in the "
                : "With Prospecting, workers can dig these up in the "}
              <Link page={get("Buildings", "MiningCave")} />.
            </p>
          )}
          <ExtractionSources key={id} id={id} />
          {wisdom[id]?.known && (
            <p>
              You can buy this upgrade from the start. You don't have to find
              anything first.
            </p>
          )}
          {(id === "EquipmentSet" || id === "RaiderSnapshot") && (
            <p>
              Open the equipment window and save{" "}
              {id === "EquipmentSet"
                ? "the party’s equipment set"
                : "a snapshot for the selected raider"}
              . It includes gear, skillbooks and skill order. Give it a name you
              haven't used yet.{" "}
              <Link
                page={product(
                  id === "EquipmentSet" ? "RaiderSnapshot" : "EquipmentSet",
                )}
              />
            </p>
          )}
          {structure && <BuildingAccess id={id} />}
          {id === "RecipeStrangeDevice" && (
            <p>
              Clear <Link page={get("Raids", "CastleOfTheUndying")} /> in under
              60 seconds. The timer starts when the raid begins. You don't need
              the scroll for{" "}
              <Link plain page={get("Quests", "FindStrangeDeviceSchematics")} />
              .
            </p>
          )}
          {id === "HalloweenSoulOfGirl" && (
            <>
              <p>
                Click the <Link page={get("Buildings", "Graveyard")} /> in town
                to turn on Halloween. While it's on, you can start the raid from
                the raid list without spending a soul.
              </p>
              <p>
                Every 100th town ghost you kill drops a soul. Ghosts can also
                drop <Link page={get("Loot", "0")} label="world drops" />.
              </p>
            </>
          )}
          {id === "EquipmentBag" && (
            <p>
              Open the <Link page={get("Traders", "Market")} /> to buy
              additional equipment slots for all raiders. The second slot costs
              400 gold, the third 550 and the fourth 700.
            </p>
          )}
          {basic.has(id) && (
            <p>
              Raiders can always do this. You don’t need a skillbook for it.
            </p>
          )}
          {books.has(id) && <TowerBooks book={id} />}
          {adventurePlans
            .filter((b) => b.id === id)
            .map((b) => (
              <p key={b.id}>
                <a href="/mechanics/Adventures/">Mercenary adventures</a> ·{" "}
                {b.kind === "workshopPlan"
                  ? "Hunting workshop plan"
                  : b.kind === "decorationPlan"
                    ? "Decoration plan"
                    : "Building plan"}
                . You don't get plans for buildings you've unlocked, plans you
                have or plans another mercenary is bringing home.
              </p>
            ))}
          {pelt && <PeltSource events={pelt.events} />}
          {bigHunt[id] && (
            <ItemSource
              page={get("Mechanics", "Adventures")}
              note={
                bigHunt[id] + "% base chance when you win a big Hunting event"
              }
            />
          )}
          {id === "Leather" && <Leather />}
          {id === "EquipmentStatUpgrade" && (
            <p>
              Known by default in crafting.{" "}
              <Link
                page={get("Mechanics", "WAIR")}
                label="Check the cost of the next rank"
              />
            </p>
          )}
          {plans
            .filter((b) => b.id === id)
            .flatMap((b) =>
              raids
                .filter((r) => r.spawns.some((s) => s.type === b.type))
                .map((r) => (
                  <p key={r.id}>
                    <Link page={enemy(r.id, b.type)} /> in{" "}
                    <Link page={get("Raids", r.id)} /> · {pct(b.chance)} while
                    the building is locked.
                  </p>
                )),
            )}
          {starting[id] && (
            <p>
              New <Link page={get("Classes", starting[id])} /> raiders start
              with this skill.
            </p>
          )}
          {grants[id] && (
            <p>
              Activate <Link page={get("Raider Upgrades", grants[id])} /> to
              receive this book. If you turn the upgrade off in the game, you
              lose all copies, including equipped ones.
            </p>
          )}
          {bonus
            .filter((x) => x.id === id)
            .map((b, j) => (
              <ItemSource
                key={j}
                page={get("Raids", b.raid)}
                status={"Bonus drop ×" + b.amount}
                note={
                  bonusReaders.has(b.id) ? (
                    <span>
                      Unlock{" "}
                      <Link
                        page={get("Mercenaries", bonusReaders.get(b.id)!)}
                      />{" "}
                      for this drop. Expertise only affects when you can equip
                      the book.
                    </span>
                  ) : undefined
                }
              >
                <SourceRow value={pct(b.chance)}>
                  <Link page={enemy(b.raid, b.type)} />
                </SourceRow>
              </ItemSource>
            ))}
          {summon
            .filter((x) => x.id === id)
            .map((b) => (
              <p key={b.id}>
                <Link page={get("Raids", woodRaid)} /> · The enemy summoned when{" "}
                <Link page={enemy(woodRaid, "raid_woodLog")} /> dies can drop
                this item ({pct(b.weight)} per loot roll).
              </p>
            ))}
          {id === "LeatherArmor" && <p>{armorReward(stock?.progress)}</p>}
          {id === "HealingPotion" && <p>New game reward · 12 kills</p>}
          {traders.map((t) => (
            <ItemSource
              key={t.id}
              page={t.page}
              status={t.status}
              note={[
                t.shipment.length
                  ? undefined
                  : t.id === "ScholarsTower"
                    ? bonusBooks.has(id)
                      ? t.range + " · " + pct(bonusBookChance) + " per restock"
                      : t.range
                    : sharedShop && t.id === "Merchant"
                      ? undefined
                      : stockHint(t.id, id),
                t.condition,
              ]
                .filter(Boolean)
                .join(" · ")}
            >
              {t.shipment.map((r) => (
                <SourceRow
                  key={r.level + r.rarity}
                  value={pct(r.chance)}
                  unit="per shipment"
                >
                  <span>
                    Tier {r.level} · {r.price} gold
                  </span>
                </SourceRow>
              ))}
            </ItemSource>
          ))}
          {id === "OldCane" && (
            <p>
              {caneDrop} Any enemy that isn't a boss can also drop it, see
              below.
            </p>
          )}
          {id === "Obsidian" && (
            <p>
              With the{" "}
              <a href="/buildings/EternalArchive/#obsidian">Eternal Archive</a>,
              bosses you've killed at least 100 times can also give Obsidian.
            </p>
          )}
          <DropSources id={id} sharedShop={sharedShop} />
          {id.startsWith("ProphecyScroll") && (
            <p>
              <Link page={get("Loot", "0")} /> · Prophecy scrolls
            </p>
          )}

          {(id === "PermanentUpgradeItem5" ||
            id === "PermanentUpgradeItem8" ||
            id === "PermanentUpgradeItem13") && (
            <p>
              Clear <Link page={get("Raids", "GardensOfEternity")} /> to unlock
              soft resets.
              {id === "PermanentUpgradeItem13" &&
                " You also have to reach farm level 100 first."}{" "}
              The scroll stops dropping once you've discovered the upgrade.
            </p>
          )}
          {farms.map(({ farm: f, rolls, first, eligible, access, level }) => {
            return (
              <ItemSource
                key={f.mapKey}
                page={get("Farms", f.mapKey)}
                label={`Farm level ${level} · ${f.name}`}
                className="farmSource"
                status={
                  first
                    ? eligible === false
                      ? "One-time reward no longer available"
                      : "First clear"
                    : access
                }
                note={
                  first && eligible === undefined && access
                    ? "Check in game whether you already received this reward."
                    : first &&
                      eligible === true &&
                      access &&
                      (access === "Highest unlocked"
                        ? "Clear farm " + level + " to earn this item."
                        : access)
                }
              >
                {f.drop === id && !rolls.length && (
                  <SourceRow value={pct(f.chance!)} unit="per loot roll">
                    <span>Map drop</span>
                  </SourceRow>
                )}
                {rolls.map((l, j) => (
                  <SourceRow key={j} value={pct(l.weight)} unit="per loot roll">
                    <span>{enemyName(l.creature)}</span>
                  </SourceRow>
                ))}
              </ItemSource>
            );
          })}
          <QuestSources
            quests={quests.filter((q) => !readyChoices.includes(q))}
          />
          {recipes
            .filter((r) => r.id === id)
            .map((r) => (
              <p key={r.id}>
                {ritualUnavailable(id, stock)
                  ? "Recipe details · "
                  : "Craft with "}
                <Link page={get("Recipes", r.id)} />
              </p>
            ))}
          <Extraction key={"extract" + id} id={id} />
          {recipes.some((r) => r.id !== id) && (
            <>
              <h2>Used in recipes</h2>
              <div className="linkList">
                {recipes
                  .filter((r) => r.id !== id)
                  .map((r) => (
                    <Link key={r.id} page={get("Recipes", r.id)} />
                  ))}
              </div>
            </>
          )}
        </div>
        <div>
          <ProductCopies id={id} rank={rank} />
        </div>
      </div>
      {[cleaver, "MercenaryContractHolyWarrior"].includes(id) && <Brian />}
    </>
  );
}

function QuestSources({
  quests,
}: {
  quests: ReturnType<typeof productSources>["quests"];
}) {
  return (
    <>
      {" "}
      {quests.map((q) => (
        <ItemSource
          key={q.id}
          page={get("Quests", q.id)}
          status={q.state ?? "Quest reward"}
          note={
            q.choices
              ? q.state === "Claimed"
                ? "You already chose a reward for this quest."
                : "Choose 1 of " +
                  q.choices +
                  " skillbooks when you claim this quest."
              : undefined
          }
        />
      ))}
    </>
  );
}

function ProductCopies({ id, rank }: { id: string; rank: number }) {
  const { p, stock, focusEditor, hasDraft } = useSite();
  const item = items[id];
  const saved = stock?.counts[id] ?? 0;
  if (!item) {
    if (!stock || wisdom[id]) return null;
    return (
      <p>
        In your imported save · <strong>{fmt(saved)}</strong>
      </p>
    );
  }
  if (!item.allowed.length) return <p>Basic attack · No learnable book.</p>;
  const skill = item.kind === "Skills";
  const slots = p.roster.flatMap((actor, index) =>
    (skill ? actor.skills : actor.gear).flatMap((key, slot) =>
      key === id ? [{ index, slot, role: actor.role }] : [],
    ),
  );
  const reserved = stock ? reservedCopies(stock, id) : 0;
  const onTower = p.towerPieces?.includes(id) ?? false;
  const equipped = slots.length + Number(onTower);
  const supply = stock && gearCopies(p, stock, id);
  const missing = supply === undefined ? 0 : equipped - supply;
  return (
    <section>
      <h2 id="in-party" tabIndex={-1}>
        {hasDraft ? "In your party" : "Example party"}
      </h2>
      <p>
        {stock && (
          <>
            Imported save · <strong>{fmt(ownedCopies(stock, id))}</strong>
            {reserved > 0 && <> ({reserved} equipped by God’s Finger)</>}
            <br />
          </>
        )}
        {hasDraft ? "Equipped in draft" : "Equipped"} ·{" "}
        <strong>{equipped}</strong>
      </p>
      {stock && grants[id] && supply !== saved && (
        <p>
          Your draft’s Raider Upgrades provide {supply}{" "}
          {supply === 1 ? "copy" : "copies"}.
        </p>
      )}
      {missing > 0 && (
        <p>
          Your draft needs {missing} more {missing === 1 ? "copy" : "copies"}.
          {supply === saved &&
            reserved > 0 &&
            " To use gear from God’s Finger, unequip it in the game and import your updated save."}
        </p>
      )}
      {slots.map(({ index, slot, role }) => (
        <p key={index + "-" + slot}>
          <a
            href="/party/"
            data-focus-target="selected-slot"
            onClick={() =>
              focusEditor({
                index,
                tab: skill ? "Skills" : "Equipment",
                slot,
                term: "",
              })
            }
          >
            <Icon id={get("Classes", role).icon} />
            {raiderLabel(p, index)} · {skill ? "Skill" : "Equipment"} slot{" "}
            {slot + 1}
          </a>
        </p>
      ))}
      {onTower && (
        <p>
          <a
            href="/party/"
            data-focus-target="selected-slot"
            onClick={() =>
              focusEditor({
                tab: towerTab,
                slot: p.towerPieces!.indexOf(id),
                term: "",
              })
            }
          >
            <Icon id={get("Buildings", "GodsFingerTower").icon} />
            God’s Finger
          </a>
        </p>
      )}
      <TryItem id={id} rank={rank} />
    </section>
  );
}

const names = new Intl.ListFormat("en", { type: "disjunction" });
// Who drops the rewards of a tier, for players without an imported save.
function WorldDrop({ level }: { level: number }) {
  if (!level) return <span>Drops from any enemy that isn't a boss.</span>;
  const unlock = rewardRaids(level);
  return (
    <span>
      All enemies can drop it
      {level > 1 && (
        <>
          {" "}
          after you win a boss fight in{" "}
          {names
            .formatToParts(unlock.map((r) => r.id))
            .map(({ type, value }, i) =>
              type === "element" ? (
                <Link key={i} plain page={get("Raids", value)} />
              ) : (
                value
              ),
            )}
        </>
      )}
      {level < tiers.length &&
        `${level > 1 ? "," : ""} until you win a boss fight in tier ${level + 1}`}
      .
    </span>
  );
}
function DropSources({ id, sharedShop }: { id: string; sharedShop: boolean }) {
  const { stock } = useSite();
  const rewards = rewardsFor(id);
  const blocked = rewardBlock(id, stock);
  if (!rewards.length && !sources.has(id)) return null;
  const condition =
    !sharedShop && id !== "OldCane" && dropRequirement(id, stock);
  return (
    <>
      {(blocked || condition) && <p>{blocked ?? condition}</p>}
      {Array.from(new Set(rewards.map((b) => b.level)), (level) => {
        const access = tierAccess(level, stock?.progress);
        const rolls =
          access?.extra && !blocked
            ? access.ordinary
              ? [false, true]
              : [true]
            : [false];
        return (
          <ItemSource
            key={level}
            page={get("Loot", String(level))}
            note={!blocked && (access?.note ?? <WorldDrop level={level} />)}
          >
            {rewards
              .filter((b) => b.level === level)
              .flatMap((b) =>
                rolls.map((extra) => (
                  <SourceRow
                    key={b.rarity + extra}
                    value={baseOdds(b, extra)}
                    unit={
                      extra
                        ? "per extra boss roll, before bonuses"
                        : "per kill, before bonuses"
                    }
                  >
                    <span>{rewardListName(b.rarity)}</span>
                  </SourceRow>
                )),
              )}
          </ItemSource>
        );
      })}
      <RaidDrops id={id} />
    </>
  );
}
