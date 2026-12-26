import { ClearShare } from "./ClearShare";
import { clearRewards } from "./farms.ts";
import { RaidDropPreview } from "./RaidDropPreview";
import { catalogUrl } from "./catalogRoute";
import "./mechanicsIndex.css";
import { topics } from "./topics.ts";
import {
  type Raid,
  data,
  enemyName,
  fmt,
  items,
  limits,
  classes,
} from "./rules.ts";
import { bossTypes } from "./fightOrder.ts";
import { get, enemy, product, type Page } from "./index.ts";
import { Link, Icon, PageIcon, useSite } from "./ui";
import { SaveStatus } from "./ReferenceStatus";

import { Recruitment } from "./Classes";

export function RaidRows({ list }: { list: Raid[] }) {
  return (
    <div className="raidIndex">
      {list.map((r) => {
        const bosses = bossTypes(r);
        const rewards = data.tierRoutes.find((t) => t.id === r.id);
        return (
          <article className="raidRow" key={r.id}>
            <a
              className="scene"
              data-no-preview=""
              href={get("Raids", r.id).path}
              aria-label={"Map of " + r.name}
            >
              <img
                loading="lazy"
                src={"/art/" + r.id + (r.id === "Crypt" ? ".png" : ".webp")}
                alt=""
              />
            </a>
            <div className="raidSummary">
              <div className="raidTitle" data-no-preview="">
                <h2>
                  <Link page={get("Raids", r.id)} />
                </h2>
                {rewards?.eligible ? (
                  <Link
                    plain
                    page={get("Loot", String(rewards.lootTier))}
                    label={"Tier " + r.tier}
                  />
                ) : (
                  <span>Tier {r.tier} · Special encounter</span>
                )}
              </div>
              <SaveStatus page={get("Raids", r.id)} />
              <ClearShare raid={r.id} />
              <div className="bossList">
                {bosses.map((t) => (
                  <Link key={t} page={enemy(r.id, t)} />
                ))}
              </div>
            </div>
            <RaidDropPreview raid={r} />
          </article>
        );
      })}
    </div>
  );
}
export function ArtLink({ page }: { page: Page }) {
  return page ? (
    <a href={page.path} aria-label={page.name}>
      <PageIcon page={page} />
    </a>
  ) : null;
}
export function FarmIndex({ list }: { list: Page[] }) {
  return (
    <div className="farmIndex">
      {list.map((page) => {
        const n = data.farms.findIndex((f) => f.mapKey === page.id),
          f = data.farms[n],
          { pending, spendable } = clearRewards(n + 1);
        const rewards = [
          ...new Set([
            f.rewardItem,
            f.drop,
            ...data.farmLoot.filter((l) => l.level === n + 1).map((l) => l.id),
          ]),
        ];
        return (
          <article key={page.path}>
            <a href={page.path} data-no-preview="">
              <img src={"/art/" + page.icon} alt="" loading="lazy" />
              <span>
                <small>Level {n + 1}</small>
                {page.name}
              </span>
            </a>
            <SaveStatus page={page} />
            <p className="farmTypes">
              {f.monsterTypes.map((t) => (
                <span key={t}>
                  <Icon id={"enemy-" + t} />
                  {enemyName(t)}
                </span>
              ))}
            </p>
            <small>
              {fmt(f.maxHp)} HP · {fmt(f.xpBounty)} XP · {f.cap} base enemy
              slots
            </small>
            {pending > 0 && (
              <small>{fmt(pending)} Ancient Artifacts at reset</small>
            )}
            {spendable > 0 && (
              <small>{fmt(spendable)} Ancient Artifacts on first clear</small>
            )}
            {data.workers.some((w) => w.key === f.mapKey) && (
              <p>
                <Link page={get("Mechanics", "Workers")} label="Mine worker" />
              </p>
            )}
            <div className="artRow">
              {rewards.map(
                (id) => id && <ArtLink key={id} page={product(id)} />,
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
export function RosterIndex({ list }: { list: Page[] }) {
  const { p, stock } = useSite();
  return (
    <div className="people">
      {list.map((page) => {
        const id = page.id,
          merc = page.section === "Mercenaries";
        const level = p.kits?.[id]?.level ?? stock?.kits?.[id]?.level ?? 1;
        const base = data.kits.find((k) => k.id === id)?.levels[level - 1];
        const books = data.mercBooks.filter((t) => t.owner === id);
        const examples = merc
          ? [...new Set(books.map((b) => b.family))].map(
              (f) =>
                books
                  .filter((b) => b.family === f)
                  .sort((a, b) =>
                    product(a.id).name.localeCompare(product(b.id).name),
                  )[0].id,
            )
          : Object.keys(items).filter(
              (k) =>
                items[k].kind === "Skills" &&
                items[k].allowed.includes(id) &&
                !items[k].name.match(/ Level [2-9]/),
            );
        return (
          <article key={id}>
            <div className="personName">
              <Link page={page} />
              <small>
                {merc
                  ? p.mercs.includes(id)
                    ? "In party"
                    : "Expertise " + level
                  : p.roster.filter((v) => v.role === id).length +
                    " of " +
                    limits[classes.indexOf(id)] +
                    " in party"}
              </small>
            </div>
            {merc && (
              <>
                <SaveStatus page={page} />
                <Recruitment id={id} />
              </>
            )}
            {base ? (
              <p>
                {fmt(base.maxHp)} HP · {fmt(base.damage)} damage ·{" "}
                {fmt(base.maxEnergy)} max energy
              </p>
            ) : (
              <p>
                <Link page={get("Buildings", id + "Tent")} /> ·{" "}
                <a href={catalogUrl("Equipment", { role: id })}>
                  {
                    Object.values(items).filter(
                      (i) => i.kind === "Equipment" && i.allowed.includes(id),
                    ).length
                  }{" "}
                  compatible items
                </a>
              </p>
            )}
            <small>
              <a
                href={catalogUrl(merc ? "Mercenary books" : "Skills", {
                  role: id,
                })}
              >
                {merc
                  ? examples.length + " skills · " + books.length + " books"
                  : "Skills"}
              </a>
            </small>
            <div className="artRow">
              {examples.map((k) => (
                <ArtLink page={product(k)} key={k} />
              ))}
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function MechanicsIndex({ list }: { list: Page[] }) {
  const results = topics.filter((t) => list.some((page) => page.id === t.id));
  return (
    <div className="mechanicsIndex">
      {[...new Set(results.map((t) => t.group))].map((group) => (
        <div key={group}>
          <h2>{group}</h2>
          {results
            .filter((t) => t.group === group)
            .map((t) => (
              <a
                key={t.id}
                href={get("Mechanics", t.id).path}
                data-no-preview=""
              >
                <Icon id={t.icon} />
                <span>{t.id === "WAIR" ? "WAIR costs" : t.title}</span>
                <small>{t.summary}</small>
              </a>
            ))}
        </div>
      ))}
    </div>
  );
}
