import { get, icons, product, sources, type Page } from "./index.ts";
import { ownedCopies } from "./inventory.ts";
import {
  classes,
  raids,
  setBonuses,
  setEquipment,
  setProgress,
  sets,
} from "./rules.ts";
import { summons } from "./setSummons.ts";
import { Icon, Link, PageIcon, useSite } from "./ui";
import "./setCards.css";

const tierOf = new Map(raids.map((r) => [r.id, r.tier]));
function tiers(id: string) {
  const found = sets[id].ids.flatMap((k) =>
    (sources.get(k) ?? []).flatMap(({ area }) => tierOf.get(area.id) ?? []),
  );
  return found.length
    ? { first: Math.min(...found), last: Math.max(...found) }
    : undefined;
}
// The upgraded set is crafted from the one that drops, so it follows it.
const place = (id: string): number =>
  tiers(id)?.first ?? (tiers(id.replace(/\d+$/, ""))?.first ?? 99) + 0.5;
export const byTier = (a: Page, b: Page) =>
  place(a.id) - place(b.id) || a.name.localeCompare(b.name);

function origin(id: string) {
  const tier = tiers(id);
  if (!tier) return "Crafted";
  return tier.first === tier.last
    ? "Tier " + tier.first
    : "Tiers " + tier.first + " and " + tier.last;
}

type Bonus = ReturnType<typeof setBonuses>[number];
// The class or the event as a picture, then what you get.
function BonusLine({ bonus }: { bonus: Bonus }) {
  const event = bonus.action ? summons[bonus.action] : undefined;
  const role = classes.find((c) => c === bonus.who);
  const icon = event?.icon ?? "ui-" + (role ? icons[role] : "party");
  if (bonus.skillName && bonus.stat)
    return (
      <>
        <Icon id={icon} />
        <span>
          {bonus.who}s get{" "}
          <Link page={product(bonus.stat)} label={bonus.skillName} />
        </span>
      </>
    );
  return (
    <>
      <Icon id={icon} />
      <span>
        {event?.short ??
          (role ? role + "s: " : "") + bonus.text.replace(/^.* · /, "")}
      </span>
    </>
  );
}
export function SetCards({ list }: { list: Page[] }) {
  const { p, stock } = useSite();
  const worn = setEquipment(p);
  return (
    <div className="setCards">
      {[...list].sort(byTier).map((page) => {
        const set = sets[page.id],
          { equipped } = setProgress(p, set, stock),
          bonuses = setBonuses(set);
        return (
          <article className="setCard" key={page.id}>
            <header>
              <h2>
                <Link plain page={page} />
              </h2>
              <small>{origin(page.id)}</small>
            </header>
            <div className="setPieces">
              {set.ids.map((id) => (
                <a
                  key={id}
                  href={product(id).path}
                  title={product(id).name}
                  aria-label={
                    product(id).name + (worn.has(id) ? ", equipped" : "")
                  }
                  data-worn={worn.has(id) || undefined}
                  data-missing={
                    (stock && !worn.has(id) && !ownedCopies(stock, id)) ||
                    undefined
                  }
                >
                  <PageIcon page={product(id)} />
                </a>
              ))}
              {equipped > 0 && (
                <small>
                  {equipped} of {set.ids.length} equipped
                </small>
              )}
            </div>
            <dl>
              {set.thresholds.map((need) => (
                <div key={need} data-on={equipped >= need || undefined}>
                  <dt>({need})</dt>
                  <dd>
                    {bonuses
                      .filter((b) => b.need === need)
                      .map((b, i) => (
                        <div key={i}>
                          <BonusLine bonus={b} />
                        </div>
                      ))}
                  </dd>
                </div>
              ))}
            </dl>
          </article>
        );
      })}
    </div>
  );
}

export function SummonFacts({ id }: { id: string }) {
  const summon = sets[id].effects
    .map((e) => (e.action ? summons[e.action] : undefined))
    .find((s) => s?.facts.length);
  if (!summon) return null;
  return (
    <>
      <h2>{summon.title}</h2>
      <dl className="summonFacts">
        {summon.facts.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>
              {name === "In the Combat Meter" ? (
                <Link plain page={get("Mechanics", "Meters")} label={value} />
              ) : (
                value
              )}
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}
