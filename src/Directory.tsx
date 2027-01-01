import { ownedCopies } from "./inventory.ts";
import {
  DirectoryFilters,
  FilterSelect,
  type FilterChoice,
} from "./DirectoryFilters";
import { ResultStatus } from "./ResultStatus";
import { orderedRaids as raids } from "./fightOrder.ts";
import { useSite, Icon, StatPicker, SelectedStats, statName, Link } from "./ui";
import { useDirectoryFilters, useDirectoryPages } from "./useDirectory";
import {
  skillType,
  data,
  mercs,
  sets,
  setProgress,
  setEquipment,
  items,
  classes,
  skillSummary,
  fmt,
} from "./rules.ts";

import { inTierRange } from "./gearTier";
import {
  gearRarity,
  rarities,
  gearTiers,
  tierOptions,
  matchesGear,
  gearOrder,
  tierOrder,
} from "./equipment.ts";
import { hasTrigger, categories } from "./triggers.ts";
import { questStates } from "./save-progress.ts";
import { hireState } from "./hiring.ts";
import { pages, get, directory, findPages } from "./index.ts";
import { matcher } from "./matchText.ts";
import { acquisition, finding, availabilityLabel } from "./acquisition.ts";
import { recipeStatus } from "./crafting.ts";
import { statusFor } from "./ReferenceStatus";
import { matchesSkillEffect } from "./skillEffects.ts";
import { matchesRank, levelLabel } from "./bookRank.ts";
import { symbols } from "./SectionLinks";
import { clearRewards } from "./farms.ts";
import { HighFarms } from "./HighFarms";
import { TownMaps } from "./TownMaps";
import { FarmComparison } from "./FarmComparison";
import { WairPreview } from "./WairPreview";
import { GearCompare } from "./GearCompare";
import { EffectFilter } from "./EffectFilter";
import { statUrl } from "./statGuide";
import {
  MechanicsIndex,
  RaidRows,
  FarmIndex,
  RosterIndex,
} from "./DirectoryCards";
import { numericColumn, Table } from "./Table";
import { CatalogRows } from "./CatalogRows";
import { LootTiers } from "./Loot";
import { SetCards } from "./SetCards";

export function Directory({
  section,
  ready,
}: {
  section: string;
  ready: boolean;
}) {
  const { p, stock } = useSite();
  const books = section === "Mercenary books",
    skills = section === "Skills",
    equipment = section === "Equipment";
  const {
    state: {
      filter: q,
      role,
      ownership,
      skillType: type,
      tier,
      enchantment,
      previewRank,
      rarity,
      minTier,
      maxTier,
      setFilter,
      farmFilter,
      skillEffect: effectFilter,
      bookTier,
      access,
      source,
    },
    update,
    clear,
    keys,
    pins,
    trigger,
    filters,
    toggle,
  } = useDirectoryFilters(ready, section, !!stock);
  const rank = previewRank === "" ? p.wair : Number(previewRank);
  const statFilter = { keys, change: (k: string[]) => filters(k, pins) };
  const preview = {
    rank,
    setRank: (n: number) =>
      update({ previewRank: n === p.wair ? "" : String(n) }),
  };
  const compatible = data.enchants.find((e) => e.id === enchantment)?.allowed;
  const eligible = new Set(
    data.mercBooks.filter((t) => t.owner === role).map((t) => t.id),
  );
  function matchSet(id: string) {
    if (section !== "Sets" || !setFilter) return true;
    const s = sets[id],
      { equipped, owned, needed } = setProgress(p, s, stock);
    switch (setFilter) {
      case "one":
        return needed === 1;
      case "active":
        return equipped >= s.thresholds[0];
      case "equipped":
        return equipped > 0;
      case "complete":
        return owned === undefined || owned === s.ids.length;
      case "spare":
        return (
          !stock ||
          s.ids.some((k) => stock.counts[k] > 0 && !setEquipment(p).has(k))
        );
      default:
        return true;
    }
  }
  const accessOptions = stock
    ? (
        {
          Raids: stock.progress
            ? ["Unlocked", "Cleared this reset", "Locked", "Halloween event"]
            : [],
          Farms: stock.progress
            ? ["Highest unlocked", "Unlocked", "Reached before reset", "Locked"]
            : [],
          Quests: stock.progress?.quests
            ? questStates.filter((state) =>
                Object.values(stock.progress!.quests!).includes(state),
              )
            : [],
          Recipes: stock.progress
            ? [
                "Recipe known",
                "Affordable",
                "Short on resources",
                "Recipe unknown",
              ]
            : [],
          Buildings: stock.progress ? ["Unlocked"] : [],
          Mercenaries: [
            "Unlocked",
            "Locked",
            ...new Set(
              stock.mercs
                .map((id) => hireState(stock, id).status)
                .filter((v) => v !== "Unlocked"),
            ),
          ],
          "Raider Upgrades": ["Unlocked", "Locked"],
        } as Record<string, string[]>
      )[section]
    : undefined;
  const matches = matcher(q);
  const all = pages.filter((t) => t.section === section),
    options = ["Equipment", "Skills", "Items", "Mercenary books"].includes(
      section,
    )
      ? [
          ...new Set(all.flatMap((t) => [...(acquisition.get(t.id) ?? [])])),
        ].sort()
      : [],
    activeSource =
      options.includes(source) ||
      source === "confirmed" ||
      source === "unconfirmed"
        ? source
        : "",
    list = all.filter(
      (t) =>
        (!q.trim() || matches(t.terms)) &&
        (!accessOptions?.includes(access) ||
          (section === "Recipes"
            ? recipeStatus(t.id, stock).includes(access)
            : section === "Mercenaries" && stock
              ? access === "Unlocked"
                ? stock.mercs.includes(t.id)
                : hireState(stock, t.id).status === access
              : statusFor(t, stock) === access)) &&
        (!activeSource ||
          (activeSource === "confirmed"
            ? acquisition.has(t.id)
            : activeSource === "unconfirmed"
              ? !!finding(t.id)
              : acquisition.get(t.id)?.has(activeSource))) &&
        (!compatible || compatible.includes(t.id)) &&
        matchSet(t.id) &&
        (!equipment ||
          ((!rarity || gearRarity(t.id) === rarity) &&
            inTierRange(gearTiers.get(t.id), minTier, maxTier) &&
            matchesGear(items[t.id], keys) &&
            hasTrigger(items[t.id], trigger))) &&
        (!farmFilter ||
          (farmFilter === "workers"
            ? data.workers.some((w) => w.key === t.id)
            : data.farms.some((f, i) => {
                if (f.mapKey !== t.id) return false;
                const rewards = clearRewards(i + 1);
                if (farmFilter === "artifacts")
                  return rewards.pending || rewards.spendable;
                return farmFilter === "first" ? f.rewardItem : f.drop;
              }))) &&
        (!skills || matchesSkillEffect(items[t.id], effectFilter)) &&
        (!type || (items[t.id] && skillType(items[t.id]) === type)) &&
        (!(books || skills) || matchesRank(t.id, bookTier)) &&
        (!tier ||
          (equipment
            ? tier === "none" && !gearTiers.has(t.id)
            : raids.find((r) => r.id === t.id)?.tier === Number(tier))) &&
        (!role ||
          (books ? eligible.has(t.id) : items[t.id]?.allowed.includes(role))) &&
        (!ownership ||
          !stock ||
          ownedCopies(stock, t.id) > 0 === (ownership === "owned")),
    );
  if (equipment)
    list.sort((a, b) =>
      keys.length
        ? gearOrder(a.id, b.id, keys[0], rank)
        : tierOrder(a.id, b.id),
    );
  // Items nobody can get yet go last.
  if (section === "Items")
    list.sort((a, b) => Number(!!finding(a.id)) - Number(!!finding(b.id)));
  if (books) list.sort((a, b) => a.name.localeCompare(b.name));
  const elsewhere =
    list.length || !q.trim() ? [] : findPages(q).results.slice(0, 5);
  const filterValues = [
    q,
    role,
    ownership,
    type,
    bookTier,
    effectFilter,
    enchantment,
    tier,
    rarity,
    minTier,
    maxTier,
    farmFilter,
    setFilter,
    access,
    activeSource,
    trigger,
    ...keys,
  ];
  const { pager, visible, filterInput, resultStatus } = useDirectoryPages(
    ready,
    section,
    list,
    filterValues,
  );
  const equip = section === "Equipment" || section === "Skills";
  const sourceChoice: FilterChoice = {
    label: "Source",
    name: "Acquisition source",
    value: activeSource,
    change: (source) => update({ source }),
    options: all.some((t) => finding(t.id))
      ? [
          ["confirmed", "Confirmed sources"],
          ["unconfirmed", "Source unconfirmed"],
          ...options,
        ]
      : options,
  };
  const bookLevel: FilterChoice = {
    label: books ? "Book rank" : "Level",
    name: books ? "Book rank" : "Book level",
    value: bookTier,
    change: (bookTier) => update({ bookTier }),
    options: books
      ? [
          ["normal", "Rank I · Common"],
          ["uncommon", "Rank II · Uncommon"],
          ["rare", "Rank III · Rare"],
        ]
      : [
          ["sourced", "Highest level with a known source"],
          ["highest", "Highest listed level"],
          ["1", "Level 1"],
          ["2", "Level 2"],
          ["3", "Level 3"],
        ],
  };
  const extra: FilterChoice[] = [];
  if (skills)
    extra.push(
      {
        label: "Skill type",
        value: type,
        options: ["Active", "Passive"],
        change: (skillType) => update({ skillType }),
      },
      bookLevel,
    );
  if (equipment) {
    const tiers = tierOptions.map((n) => String(n));
    extra.push(
      {
        label: "Minimum raid tier",
        value: minTier,
        options: tiers,
        shownInMain: true,
        change: (v) =>
          update({
            tier: "",
            minTier: v,
            maxTier: maxTier && Number(v) > Number(maxTier) ? v : maxTier,
          }),
      },
      {
        label: "Maximum raid tier",
        value: maxTier,
        options: tiers,
        shownInMain: true,
        change: (v) =>
          update({
            tier: "",
            maxTier: v,
            minTier: v && Number(v) < Number(minTier) ? v : minTier,
          }),
      },
      {
        label: "Rarity",
        value: rarity,
        options: rarities.map((name) => [name.toLowerCase(), name] as const),
        change: (rarity) => update({ rarity }),
      },
    );
  }
  if (section !== "Items" && options.length > 1) extra.push(sourceChoice);
  if (equipment)
    extra.push({
      label: "Triggered effect",
      value: trigger,
      options: [
        ["any", "Triggered effects"],
        ...Object.entries(categories).map(([k, v]) => [k, v] as const),
      ],
      change: (v) => filters(keys, pins, v),
    });
  if (skills)
    extra.push({
      label: "Enchantment",
      name: "Compatible enchantment",
      value: enchantment,
      options: data.enchants.map(
        (e) =>
          [e.id, get("Items", e.id).name.replace("Enchantment: ", "")] as const,
      ),
      change: (enchantment) => update({ enchantment }),
    });
  if (stock && (equip || books || section === "Items"))
    extra.push({
      label: "Ownership",
      name: "Ownership in imported save",
      value: ownership,
      options: [
        ["owned", "Owned in save"],
        ["missing", "Missing from save"],
      ],
      change: (ownership) => update({ ownership }),
    });
  return (
    <>
      <h1 className="directoryHeading">
        {section}
        <small>
          {list.length === all.length
            ? all.length
            : list.length + " of " + all.length}
        </small>
      </h1>
      {section === "Loot" && (
        <>
          <LootTiers />
          <nav className="bookNav" aria-label="Artifact sources">
            <a href="/equipment/?rarity=artifact">
              <Icon id={symbols.Equipment} />
              Artifact equipment
            </a>
            <Link page={get("Mechanics", "Reset")} label="Ancient Artifacts" />
          </nav>
        </>
      )}
      {section === "Raider Upgrades" && (
        <>
          {" "}
          <p>
            Spend Ancient Artifacts at the{" "}
            <Link page={get("Buildings", "TempleoftheAncients")} /> to unlock
            Raider Upgrades. Each active upgrade uses one slot. Choose which
            ones to activate before a boss fight.
            {stock && (
              <>
                {" "}
                You have <strong>
                  {fmt(stock.wisdom)} Ancient Artifacts
                </strong>{" "}
                to spend in your save. Unclaimed Artifacts become available
                after a soft reset.
              </>
            )}
          </p>
          <details>
            <summary>How to get more Raider Upgrade slots</summary>
            <p>
              You start with 3 slots. The first clear of each raid below adds
              one slot, up to 13. Repeating a raid adds nothing.
            </p>
            <ul className="slotRaids">
              {raids
                .filter((r) =>
                  data.chain.some(
                    (row) => row.raid === r.id && row.firstClearSlot,
                  ),
                )
                .map((r) => (
                  <li key={r.id}>
                    <Link page={get("Raids", r.id)} />
                  </li>
                ))}
            </ul>
          </details>
        </>
      )}
      {books && (
        <p>
          All {new Set(data.mercBooks.map((b) => b.family)).size} mercenary
          skills have ranks I, II and III.
        </p>
      )}
      {(skills || books || section === "Mercenaries") && (
        <nav className="bookNav" aria-label="Skills and mercenaries">
          {["Skills", "Mercenary books", "Mercenaries"]
            .filter((key) => key !== section)
            .map((key) => (
              <a key={key} href={directory(key)}>
                <Icon id={symbols[key]} />
                {key === "Skills" ? "Raider skills" : key}
              </a>
            ))}
        </nav>
      )}
      {section === "Raids" && (
        <nav className="bookNav" aria-label="Raid mechanics">
          <Link page={get("Mechanics", "RaidCooldown")} />
          <Link
            page={get("Buildings", "EternalArchive")}
            label="Mastery bonuses"
          />
        </nav>
      )}
      {section === "Quests" && (
        <details>
          <summary>Missing the quest tracker?</summary>
          <p>
            Open <strong>Options → Interface → Numbers and quests</strong> and
            turn on <strong>Show the quest tracker</strong>. Select{" "}
            <strong>Track</strong> in the Quest Log for individual quests, or
            turn on <strong>Auto-track new quests</strong>. You can track up to
            10 at once.
          </p>
        </details>
      )}
      {section === "Classes" && <Link page={get("Mechanics", "Roster")} />}
      {section === "Buildings" && <TownMaps />}
      {section === "Farms" && (
        <>
          <p>
            Enter the level number beside <strong>Go</strong> in the game to
            jump to an unlocked farm.
          </p>
          <HighFarms />
          <FarmComparison ready={ready} />
        </>
      )}
      {equipment && pins.length > 0 && (
        <GearCompare
          preview={preview}
          ids={pins}
          onEmpty={() => filterInput.current?.focus()}
          toggle={toggle}
          clear={() => filters(keys, [])}
        />
      )}
      <DirectoryFilters
        ready={ready}
        extra={extra}
        applied={equipment && <SelectedStats {...statFilter} />}
        active={filterValues.some(Boolean)}
        input={filterInput}
        clear={clear}
      >
        <input
          ref={filterInput}
          title={equipment ? "Search by name, stat or effect" : undefined}
          placeholder={
            skills
              ? "Search skills"
              : section === "Sets"
                ? "Set, piece or bonus"
                : equipment
                  ? "Search gear"
                  : books
                    ? "Search books"
                    : section === "Guild"
                      ? "Find a Guild upgrade"
                      : section === "Enemies"
                        ? "Enemy, raid or ability"
                        : section === "Raider Upgrades"
                          ? "Filter Raider Upgrades"
                          : "Filter " + section.toLowerCase()
          }
          aria-label="Filter"
          value={q}
          onChange={(e) => {
            update({ filter: e.target.value });
          }}
        />
        {(equip || books) && (
          <select
            aria-label={books ? "Mercenary" : "Class"}
            value={role}
            onChange={(e) => {
              update({ role: e.target.value });
            }}
          >
            <option value="">{books ? "Any reader" : "All classes"}</option>
            {books
              ? mercs.map((id) => (
                  <option key={id} value={id}>
                    {get("Mercenaries", id).name}
                  </option>
                ))
              : classes.map((c) => <option key={c}>{c}</option>)}
          </select>
        )}
        {books && <FilterSelect choice={bookLevel} empty="All ranks" />}
        {section === "Items" && options.length > 1 && (
          <FilterSelect choice={sourceChoice} empty="All sources" />
        )}
        {equipment && (
          <select
            className="gearTierPicker"
            aria-label="Raid tier"
            value={tier || (minTier === maxTier ? minTier : "range")}
            onChange={(e) => {
              const choice = e.target.value;
              const bound = choice === "none" ? "" : choice;
              update({
                tier: choice === "none" ? "none" : "",
                minTier: bound,
                maxTier: bound,
              });
            }}
          >
            <option value="">All tiers</option>
            {minTier !== maxTier && (
              <option disabled value="range">
                {minTier && maxTier
                  ? `Tiers ${minTier}–${maxTier}`
                  : minTier
                    ? `Tier ${minTier}+`
                    : `Up to tier ${maxTier}`}
              </option>
            )}
            {tierOptions.map((n) => (
              <option key={n} value={n}>
                Tier {n}
              </option>
            ))}
            <option value="none">No raid tier</option>
          </select>
        )}
        {equipment && <StatPicker {...statFilter} />}
        {section === "Raids" && (
          <select
            value={tier}
            aria-label="Raid tier"
            onChange={(e) => {
              update({ tier: e.target.value });
            }}
          >
            <option value="">All tiers</option>
            {[...new Set(raids.map((r) => r.tier))]
              .sort((a, b) => a - b)
              .map((n) => (
                <option key={n} value={n}>
                  Tier {n}
                </option>
              ))}
          </select>
        )}
        {!!accessOptions?.length && (
          <select
            aria-label="Imported save"
            value={access}
            onChange={(e) => {
              update({ access: e.target.value });
            }}
          >
            <option value="">All save statuses</option>
            {accessOptions.map((k) => (
              <option key={k} value={k}>
                {k === "Unlocked" && section === "Raids"
                  ? "Unlocked, not cleared"
                  : k === "Unlocked" && section === "Farms"
                    ? "Below highest unlocked"
                    : k}
              </option>
            ))}
          </select>
        )}
        {section === "Sets" && (
          <select
            aria-label="Set progress"
            value={setFilter}
            onChange={(e) => {
              update({ setFilter: e.target.value });
            }}
          >
            <option value="">All sets</option>
            <option value="equipped">At least one equipped</option>
            <option value="one">One piece from a bonus</option>
            <option value="active">Active bonus</option>
            {stock && (
              <>
                <option value="spare">Unused pieces in inventory</option>
                <option value="complete">All pieces owned</option>
              </>
            )}
          </select>
        )}
        {section === "Farms" && (
          <select
            aria-label="Farm reward"
            value={farmFilter}
            onChange={(e) => {
              update({ farmFilter: e.target.value });
            }}
          >
            <option value="">All rewards</option>
            <option value="workers">Mine workers</option>
            <option value="first">First clear items</option>
            <option value="artifacts">Ancient Artifacts</option>
            <option value="drop">Map drops</option>
          </select>
        )}
        {skills && (
          <EffectFilter
            value={effectFilter}
            change={(v) => {
              update({ skillEffect: v });
            }}
          />
        )}
      </DirectoryFilters>
      {equipment && rarity === "artifact" && (
        <details className="artifactSources">
          <summary>Where do Artifact items drop?</summary>
          <p>
            Any kill, even on a farm, can give you gear from your current{" "}
            <a href="/loot/">raid tier pool</a>. The chance for an Artifact is 1
            in 500,000 per kill, before bonuses.
          </p>
          <p>
            Bosses from earlier tiers can also drop gear from their own tier.
            Use the Source filter to see what raid enemies drop themselves. The{" "}
            <Link page={get("Equipment", "BurningSeal")} /> comes from a quest.
          </p>
          <Link
            page={get("Mechanics", "Reset")}
            label="Looking for Ancient Artifacts to spend?"
          />
        </details>
      )}
      {equipment && (
        <div className="gearOptions">
          <WairPreview {...preview} />
          {keys.map((k) => (
            <a key={k} href={statUrl(k)}>
              {statName(k)} guide&nbsp;→
            </a>
          ))}
        </div>
      )}
      <ResultStatus visible={!list.length}>{resultStatus}</ResultStatus>
      {!list.length && elsewhere.length > 0 && (
        <div className="elsewhere">
          <p>
            {elsewhere.length === 1
              ? "Did you mean this?"
              : "Did you mean one of these?"}
          </p>
          <ul>
            {elsewhere.map((page) => (
              <li key={page.path}>
                <Link page={page} />
                <small>{page.section}</small>
              </li>
            ))}
          </ul>
        </div>
      )}
      {pager()}
      {equipment && visible.length > 0 && (
        <small className="compareHelp">Select up to 3 items to compare.</small>
      )}
      {!list.length ? null : section === "Mechanics" ? (
        <MechanicsIndex list={visible} />
      ) : section === "Raids" ? (
        <RaidRows
          list={raids.filter((r) => list.includes(get("Raids", r.id)))}
        />
      ) : section === "Sets" ? (
        <SetCards list={visible} />
      ) : section === "Farms" ? (
        <FarmIndex list={visible} />
      ) : section === "Classes" || section === "Mercenaries" ? (
        <RosterIndex list={visible} />
      ) : section === "Skills" ? (
        <Table
          variant="skillList"
          directory
          cols={[
            "Skill",
            "Class",
            "Effect",
            "Cooldown",
            ...(stock ? [numericColumn("Owned")] : []),
          ]}
        >
          {visible.map((t) => {
            const i = items[t.id];
            return (
              <tr key={t.path}>
                <td>
                  <Link page={t} />
                  <small>
                    {[skillType(i), levelLabel(t.id), availabilityLabel(t.id)]
                      .filter(Boolean)
                      .join(" · ")}
                  </small>
                </td>
                <td>
                  {i.allowed.length ? (
                    <span className="linkList">
                      {i.allowed.map((c) => (
                        <Link key={c} page={get("Classes", c)} />
                      ))}
                    </span>
                  ) : (
                    "Basic attack"
                  )}
                </td>
                <td>{skillSummary(i)}</td>
                <td>
                  {i.options.cooldown != null
                    ? fmt(i.options.cooldown) + " s"
                    : "—"}
                </td>
                {stock && (
                  <td className="numericCell">{ownedCopies(stock, t.id)}</td>
                )}
              </tr>
            );
          })}
        </Table>
      ) : (
        <CatalogRows
          artifacts={equipment && rarity === "artifact"}
          rank={rank}
          section={section}
          list={visible}
          keys={keys}
          pins={pins}
          toggle={toggle}
        />
      )}
      {pager(true)}
    </>
  );
}
