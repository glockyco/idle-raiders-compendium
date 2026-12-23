import { useLayoutEffect, useRef } from "react";
import { encounterTypes, orderedRaids } from "./fightOrder.ts";
import { switchesTarget } from "./targetChanges.ts";
import { skillName } from "./skillName.ts";
import { conditions, counters, responses, type Book } from "./counters.ts";
import { enemy, get, product } from "./index.ts";

import { raiderLabel } from "./rules.ts";
import { Icon, Link, useSite } from "./ui";
import { abilityDetails } from "./abilityPresentation.ts";

function Equipped({ id }: { id: string }) {
  const { p, hasDraft } = useSite();
  if (!hasDraft) return null;
  const names = p.roster.flatMap((r, i) =>
    r.skills.includes(id) || r.gear.includes(id) ? [raiderLabel(p, i)] : [],
  );
  return (
    <small>
      {names.length ? "Equipped by " + names.join(", ") : "Unequipped in draft"}
    </small>
  );
}
export function ResponseNote({
  type,
  ability,
}: {
  type: string;
  ability: string;
}) {
  const matches = responses.filter(
    (r) => r.type === type && r.ability === ability,
  );
  return matches.map((r) => (
    <div key={r.book} className="responseNote">
      <div>
        <Link page={product(r.book)} label={skillName(product(r.book).name)} />
        {r.result === "remains" ? (
          <small>No effect</small>
        ) : (
          <Equipped id={r.book} />
        )}
      </div>
      <p>{r.note}</p>
    </div>
  ));
}
export function MapEffect({ raid }: { raid: string }) {
  const c = conditions.find((c) => c.raids.includes(raid));
  if (!c) return null;
  return (
    <div className="responseNote">
      <div>
        <strong>{c.name}</strong>
        <Link page={product(c.gear)} />
        {c.requiresGear && <Equipped id={c.gear} />}
      </div>
      <p>{c.text}</p>
    </div>
  );
}
const books = Object.keys(counters) as Book[];

export function UpgradeFights({ id }: { id: string }) {
  const book = books.find((k) => counters[k].upgrade === id);
  if (!book) return null;
  return (
    <p>
      <a href={product(book).path + "#raid-effects"}>
        {counters[book].listTitle}&nbsp;→
      </a>
    </p>
  );
}

export function RelatedFights({ id }: { id: string }) {
  const { p, hasDraft } = useSite();
  const list = useRef<HTMLDetailsElement>(null);
  useLayoutEffect(() => {
    if (location.hash === "#raid-effects" && list.current)
      list.current.open = true;
  }, [id]);
  const c = conditions.find((c) => c.gear === id);
  if (c)
    return (
      <div className="responseNote">
        <strong>{c.name}</strong>
        <p>{c.text}</p>
        <div>
          {c.raids.map((r) => (
            <Link key={r} page={get("Raids", r)} />
          ))}
        </div>
      </div>
    );
  if (id === "SkillbookTauntActive" || id === "SkillbookSavingThrow")
    return (
      <div className="responseNote">
        {id === "SkillbookTauntActive" ? (
          <p>
            A boss can still switch targets after a taunt. If it goes after a
            non-Warrior,{" "}
            <Link page={product("SkillbookSavingThrow")} label="Saving Throw" />{" "}
            can draw it back and stun it.
          </p>
        ) : (
          <p>
            Saving Throw skips enemies attacking Warriors.{" "}
            <Link page={product("SkillbookTauntActive")} label="Taunt" />{" "}
            can still draw them away.
          </p>
        )}
        <details ref={list}>
          <summary id="raid-effects">Which bosses switch targets?</summary>
          <RaidMoves include={(move) => switchesTarget(move.title)} />
        </details>
      </div>
    );
  const book = books.find((k) => k === id);
  if (!book) return null;
  const { text, upgrade } = counters[book];
  const fights = orderedRaids.flatMap((raid) =>
    encounterTypes(raid).flatMap((type) => {
      const spawn = raid.spawns.find((s) => s.type === type)!;
      const moves = abilityDetails(spawn).flatMap((move) => {
        const response = responses.find(
          (v) => v.type === type && v.ability === move.title && v.book === book,
        );
        return response ? [{ move, response }] : [];
      });
      return moves.length ? [{ raid, page: enemy(raid.id, type), moves }] : [];
    }),
  );
  const count = fights.reduce((sum, f) => sum + f.moves.length, 0);
  return (
    <div className="responseNote">
      <div>
        <Link page={get("Raider Upgrades", upgrade)} />
        {hasDraft && (
          <small>
            {p.ai.includes(upgrade) ? "Active in draft" : "Inactive in draft"}
          </small>
        )}
      </div>
      <p>{text}</p>
      {book === "SkillbookCleanse" && (
        <p>
          Put Cleanse above Flash Heal to remove debuffs first when both skills
          are ready on the same ally. The Priest can still heal their current
          target before switching to cleanse someone else.
        </p>
      )}
      <details ref={list}>
        <summary id="raid-effects">
          {counters[book].listTitle} ({count})
        </summary>
        <div className="counterList">
          {fights.map(({ raid, page, moves }) => (
            <div key={page.path} className="counterEnemy">
              <div className="counterSource">
                <Icon id={page.icon} />
                <div>
                  <strong>{page.name}</strong>
                  <small>
                    Tier {raid.tier} · {raid.name}
                  </small>
                </div>
              </div>
              <div className="fightLink">
                {moves.map(({ move, response }) => (
                  <div key={move.fragment}>
                    <a
                      href={page.path + "#" + move.fragment}
                      aria-label={
                        (response.effect ?? move.title) + " – " + page.name
                      }
                    >
                      {move.icon && <Icon id={move.icon} />}
                      <span>{response.effect ?? move.title}</span>
                    </a>
                    {response.result !== "removed" && (
                      <strong>
                        {response.result === "partial"
                          ? "Partial"
                          : "No effect"}
                      </strong>
                    )}
                    {response.showNote && <p>{response.note}</p>}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}

export function AvoidanceLinks() {
  return (
    <>
      <h2>Attacks raiders try to avoid</h2>
      <p>
        Activate before combat. Raiders react once they’re inside a hazard. They
        can still take hits while moving or stunned. An instant area hit gives
        them no zone to escape.
      </p>
      <RaidMoves include={(move) => !!move.zone} />
    </>
  );
}
function RaidMoves({
  include,
}: {
  include: (move: ReturnType<typeof abilityDetails>[number]) => boolean;
}) {
  return (
    <>
      {orderedRaids.map((raid) => {
        const entries = encounterTypes(raid).flatMap((type) => {
          const spawn = raid.spawns.find((s) => s.type === type)!;
          const moves = abilityDetails(spawn).filter(include);
          if (!moves.length) return [];
          const page = enemy(raid.id, type);
          return [
            <div key={type} className="hazardRow">
              <Link page={page} />
              <div>
                {moves.map((move) => (
                  <a key={move.fragment} href={page.path + "#" + move.fragment}>
                    {move.icon && <Icon id={move.icon} />} {move.title}&nbsp;→
                  </a>
                ))}
              </div>
            </div>,
          ];
        });
        if (!entries.length) return null;
        return (
          <div className="hazardGroup" key={raid.id}>
            <h3>
              <span>Tier {raid.tier}</span>
              <Link page={get("Raids", raid.id)} />
            </h3>
            {entries}
          </div>
        );
      })}
    </>
  );
}
