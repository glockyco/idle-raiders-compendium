import { GearLink } from "./WairPreview";
import { gearTiers } from "./equipment";
import { ownedCopies } from "./inventory.ts";
import { rewardRaids } from "./rewardOdds.ts";
import { upgradeEffects } from "./raiderUpgrades.ts";
import { QuestRewards } from "./QuestRewards";
import { questObjective, type Page, get, enemy, product } from "./index.ts";
import { useSite, Link, effect, ItemLink } from "./ui";
import {
  items,
  skillType,
  raids,
  fmt,
  data,
  mercs,
  sets,
  setProgress,
  pretty,
} from "./rules.ts";
import { triggerDescription } from "./triggers.ts";
import { ArtLink } from "./DirectoryCards";
import { itemSummary, bookStats, bookDescription } from "./ItemSummary";

import { numericColumn, Table, type Column } from "./Table";
import { ritualUnavailable } from "./crafting.ts";
import { SaveStatus } from "./ReferenceStatus";
import { summon, woodRaid } from "./progression";
import { sources } from "./index.ts";
import { acquisition, finding, availabilityLabel } from "./acquisition.ts";

function columnsFor(section: string, wair: number): Column[] {
  const headers: Record<string, (string | Column)[]> = {
    Equipment: [
      "Compare equipment",
      numericColumn("Tier"),
      "Class",
      { label: "Bonuses at WAIR " + wair, kind: "bonusCell" },
    ],
    Enemies: [
      "Enemy",
      "Raid",
      "Role",
      numericColumn("HP"),
      numericColumn("Damage"),
    ],
    Loot: [
      "Reward pool",
      "Raids in this tier",
      { label: "Possible drops", kind: "dropCell" },
      numericColumn("Items"),
    ],
    Traders: ["Trader", "Possible offers", numericColumn("Items")],
    Sets: ["Set", "Pieces", "Progress"],
    Items: ["Item", { label: "Description", kind: "descriptionCell" }],
    Recipes: ["Crafted item", "Ingredients", numericColumn("Cost")],
    Quests: [
      "Quest",
      { label: "Objective", kind: "descriptionCell" },
      { label: "Rewards", kind: "rewardCell" },
    ],
    "Mercenary books": [
      "Book",
      "Mercenary",
      { label: "Effect", kind: "descriptionCell" },
      "Requirement",
    ],
    Buildings: ["Building", { label: "Effect", kind: "descriptionCell" }],
    Guild: [
      "Upgrade",
      { label: "Effect", kind: "descriptionCell" },
      numericColumn("Levels"),
    ],
    "Raider Upgrades": [
      "Upgrade",
      { label: "Behavior", kind: "descriptionCell" },
      numericColumn("Ancient Artifacts"),
    ],
  };
  return headers[section].map((c) =>
    typeof c === "string" ? { label: c } : c,
  );
}
function ArtifactSources({ id }: { id: string }) {
  const tier = gearTiers.get(id);
  const pool = acquisition.get(id)?.has("Raid tier pools");
  return (
    <div className="linkList artifactRoutes">
      {tier !== undefined &&
        (pool ? (
          <Link
            plain
            page={get("Loot", String(tier))}
            label={`Tier ${tier} pool`}
          />
        ) : (
          <span>Tier {tier}</span>
        ))}
      {sources.get(id)?.map(({ boss }) => (
        <Link plain key={boss.path} page={boss} />
      ))}
      {summon.some((row) => row.id === id) && (
        <Link
          plain
          page={enemy(woodRaid, "raid_woodLog")}
          label="Wood Log’s summon"
        />
      )}
      {id === "BurningSeal" && (
        <Link plain page={get("Quests", "ReigniteTheSeal")} />
      )}
    </div>
  );
}

export function CatalogRows({
  artifacts,
  rank,
  section,
  list,
  keys,
  pins,
  toggle,
}: {
  artifacts: boolean;
  rank: number;
  section: string;
  list: Page[];
  keys: string[];
  pins: string[];
  toggle: (id: string) => void;
}) {
  const { p, stock } = useSite();
  const showStock =
    !!stock && ["Equipment", "Items", "Mercenary books"].includes(section);
  const cols = columnsFor(section, rank);
  const grouped = section === "Equipment" && !keys.length;
  const hideTier = grouped && !artifacts;
  if (hideTier) cols.splice(1, 1);
  if (artifacts) cols[1] = { label: "Source" };
  if (showStock) cols.push(numericColumn("Owned"));
  function cells({ id, name, path }: Page): React.ReactNode[] {
    switch (section) {
      case "Equipment": {
        const i = items[id];
        return [
          ...(hideTier
            ? []
            : [
                artifacts ? (
                  <ArtifactSources id={id} />
                ) : (
                  (gearTiers.get(id) ?? "—")
                ),
              ]),
          i.allowed.length === 4 ? (
            "All classes"
          ) : (
            <span className="linkList">
              {i.allowed.map((c) => (
                <Link key={c} page={get("Classes", c)} />
              ))}
            </span>
          ),
          i.mods.length || i.procs?.length ? (
            <div className="gearBonuses">
              {[...i.mods]
                .sort(
                  (a, b) =>
                    (keys.includes(a[0]) ? keys.indexOf(a[0]) : keys.length) -
                    (keys.includes(b[0]) ? keys.indexOf(b[0]) : keys.length),
                )
                .map((m) => (
                  <span
                    className={keys.includes(m[0]) ? "matched" : ""}
                    key={m[0]}
                  >
                    {effect(m, rank)}
                  </span>
                ))}
              {i.procs?.map((e) => (
                <span className="gearTrigger" key={e.kind}>
                  {triggerDescription(e, rank)}
                </span>
              ))}
            </div>
          ) : (
            i.description || skillType(i)
          ),
        ];
      }
      case "Enemies": {
        const r = raids.find((r) => id.startsWith(r.id + "-"))!,
          s = r.spawns.find((s) => enemy(r.id, s.type).path === path)!;
        return [
          <Link page={get("Raids", r.id)} />,
          s.kind === "boss" ? "Boss" : "Guard",
          fmt(s.maxHp),
          fmt(s.damage),
        ];
      }
      case "Loot": {
        const group = rewardRaids(+id);
        return [
          +id === 0 ? (
            "Non-boss enemies"
          ) : group.length ? (
            <span className="linkList">
              {group.map((r) => (
                <Link key={r.id} page={get("Raids", r.id)} />
              ))}
            </span>
          ) : (
            "—"
          ),
          <div className="artRow">
            {[
              ...new Set(
                data.buckets.filter((b) => b.level === +id).map((b) => b.id),
              ),
            ]
              .slice(0, 4)
              .map((k) => (
                <ArtLink page={product(k)} key={k} />
              ))}
          </div>,
          new Set(data.buckets.filter((b) => b.level === +id).map((b) => b.id))
            .size,
        ];
      }
      case "Traders": {
        const t = data.traders.find((t) => t.id === id)!;
        return [
          <span className="linkList">
            {t.ids.slice(0, 3).map((k) => (
              <ItemLink key={k} id={k} />
            ))}
          </span>,
          t.ids.length,
        ];
      }
      case "Sets": {
        const set = sets[id],
          progress = setProgress(p, set, stock);
        return [
          <span className="linkList">
            {sets[id].ids.map((k) => (
              <ItemLink key={k} id={k} />
            ))}
          </span>,
          <>
            <strong>
              {progress.equipped} / {set.ids.length} equipped
            </strong>
            {stock && (
              <small>
                {progress.owned} / {set.ids.length} owned
              </small>
            )}
            <small className={progress.needed <= 1 ? "statGain" : ""}>
              {progress.needed
                ? progress.needed + " more for next bonus"
                : "All bonuses active"}
            </small>
          </>,
        ];
      }
      case "Items":
        return [itemSummary(id)];
      case "Recipes": {
        const recipe = data.recipes.find((t) => t.id === id)!;
        return [
          <span className="linkList">
            {recipe.items.map((v) => (
              <span key={v.item}>
                <ItemLink id={v.item} /> × {v.count}
              </span>
            ))}
          </span>,
          [
            fmt(recipe.gold) + " gold",
            recipe.artifacts ? fmt(recipe.artifacts) + " Wisdom" : null,
          ]
            .filter(Boolean)
            .join(" · "),
        ];
      }
      case "Quests": {
        const q = data.quests.find((q) => q.id === id)!;
        return [
          questObjective(q) ||
            (q.raid ? (
              <Link
                page={get("Raids", q.raid)}
                label={"Clear " + get("Raids", q.raid).name}
              />
            ) : (
              "—"
            )),
          <QuestRewards quest={q} compact />,
        ];
      }
      case "Mercenary books": {
        const books = data.mercBooks.filter((b) => b.id === id);
        return [
          books.length === mercs.length ? (
            "Any mercenary"
          ) : (
            <Link page={get("Mercenaries", books[0].owner)} />
          ),
          bookStats(id)
            .slice(0, 2)
            .map((t) => t.label + " " + t.value)
            .join(" · ") || bookDescription(id),
          books[0].first ? (
            "Expertise " + books[0].first
          ) : books[0].requires ? (
            <ItemLink id={books[0].requires} />
          ) : (
            "Companion book"
          ),
        ];
      }
      case "Buildings":
        return [
          data.smiths.find((t) => t.id === id)?.description ||
            data.structures.find((b) => b.name === name)?.description ||
            data.buildings
              .find((b) => b.name === name)
              ?.unlocks.map((u) => pretty(u.feature))
              .join(" · ") ||
            // The game has no description for this one.
            (id === "PriestTent"
              ? "Increases mana regeneration of all Priests by 0.075."
              : "—"),
        ];
      case "Guild": {
        const g = data.guild.find((g) => g.key === id)!;
        return [g.desc, g.levels];
      }
      case "Raider Upgrades": {
        const a = data.automation.find((a) => a.id === id)!;
        return [upgradeEffects[id], a.cost];
      }
      default:
        throw Error("Missing catalog cells for " + section);
    }
  }
  return (
    <Table directory cols={cols}>
      {list.flatMap((t, index) => {
        const tier = gearTiers.get(t.id);
        const start =
          grouped && (!index || tier !== gearTiers.get(list[index - 1].id));
        return [
          start && (
            <tr key={"tier-" + tier} className="gearTier">
              <td colSpan={cols.length}>
                <h2>{tier == null ? "No raid tier" : "Tier " + tier}</h2>
              </td>
            </tr>
          ),
          <tr key={t.path}>
            <td>
              {section === "Equipment" ? (
                <div className="gearName" data-gear-rank={rank}>
                  <label className="comparePick">
                    <input
                      type="checkbox"
                      checked={pins.includes(t.id)}
                      disabled={pins.length >= 3 && !pins.includes(t.id)}
                      aria-label={"Compare " + t.name}
                      title="Compare equipment"
                      onChange={() => toggle(t.id)}
                    />
                  </label>
                  <GearLink id={t.id} rank={rank} />
                </div>
              ) : (
                <>
                  <Link page={t} />
                  <SaveStatus page={t} />
                  {section === "Recipes" && ritualUnavailable(t.id, stock) && (
                    <small>Recipe source unconfirmed</small>
                  )}
                  {section === "Items" && finding(t.id) && (
                    <small>{availabilityLabel(t.id)}</small>
                  )}
                </>
              )}
            </td>
            {cells(t).map((value, k) => (
              <td
                key={k}
                className={cols[k + 1].kind}
                data-label={cols[k + 1].label}
              >
                {value}
              </td>
            ))}
            {showStock && (
              <td className="numericCell" data-label="Owned">
                {ownedCopies(stock, t.id)}
              </td>
            )}
          </tr>,
        ];
      })}
    </Table>
  );
}
