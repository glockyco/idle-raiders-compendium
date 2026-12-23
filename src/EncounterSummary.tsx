import { armoryTier } from "./assignmentRules.ts";
import { GoalLootLink } from "./GoalContext";
import { TrackGoal } from "./GoalControls";
import { encounterRoute, plannerUrl } from "./encounterRoute.ts";
import { abilityDetails } from "./abilityPresentation.ts";
import { encounterLayout, linkedBoss, pairTable } from "./enemyGuide.ts";
import { enemy, get, product } from "./index.ts";
import { data, fmt, items, type Raid, type Spawn } from "./rules.ts";
import { Icon, ItemLink, Link, useSite } from "./ui";

const shatterRanks = [
  "MercBookStunCryCommon",
  "MercBookStunCry",
  "MercBookStunCryRare",
].map((id) => {
  const book = data.mercBooks.find((b) => b.id === id)!;
  return {
    id,
    chance: book.effects.find((e) => e.key === "stunChance")!.value * 100,
    duration: book.effects.find((e) => e.key === "stunDuration")!.value,
  };
});

export function EnemyFacts({ raid, spawn }: { raid: Raid; spawn: Spawn }) {
  const { p } = useSite();
  const copies = encounterLayout(raid.spawns).markers.filter(
    (s) => s.type === spawn.type,
  ).length;
  const route = encounterRoute(enemy(raid.id, spawn.type).id)!;
  const location = route.map;
  const partner = linkedBoss(raid.id, spawn.type);
  return (
    <>
      <div className="enemyFacts">
        <a href={route.mapUrl} data-no-preview="">
          <Icon id={location.icon} />
          {raid.name} map
        </a>
        <span>
          {spawn.kind === "boss" ? "Boss" : "Guard"}
          {copies > 1 ? " ×" + copies : ""} · Tier {raid.tier}
        </span>
        <span>
          <b>{fmt(spawn.maxHp)}</b> HP
        </span>
        <span>
          <b>{fmt(spawn.damage)}</b> base damage
        </span>
        {route.key && (
          <a href={plannerUrl(route.guide)}>
            Armory assignment
            {p.armory < armoryTier(route.key) &&
              " · Requires tier " + armoryTier(route.key)}
            &nbsp;→
          </a>
        )}
        {spawn.kind === "boss" && (
          <Link
            page={get("Mechanics", "BossEnrage")}
            label="Enrages after 3 minutes"
          />
        )}
        <GoalLootLink place={route.guide} />
      </div>
      <details className="enemyControl">
        <summary>Stuns and charm</summary>
        <div>
          <div>
            <Link page={product("SkillbookStunCry")} label="Stun Cry" />
            <span>
              Stuns for {items.SkillbookStunCry.options.stunDuration} seconds
              within {items.SkillbookStunCry.options.range} pixels of the
              Warrior.
            </span>
          </div>
          <div>
            <Link page={product("SkillbookSavingThrow")} label="Saving Throw" />
            <span>
              If the enemy targets a non-Warrior raider or a mercenary, the
              Warrior draws its attacks and stuns it for{" "}
              {items.SkillbookSavingThrow.options.stunDuration} seconds.
            </span>
          </div>
          <div>
            <Link page={product("MercBookStunCry")} label="Stunning Shatter" />
            <span>
              {spawn.kind === "boss" ? (
                "Bosses are immune to Götz’s stun."
              ) : (
                <>
                  Götz rolls once per cast to stun all guards in range for{" "}
                  {shatterRanks[0].duration} seconds.
                  <span className="shatterRanks">
                    {shatterRanks.map(({ id, chance }, i) => (
                      <Link
                        key={id}
                        page={product(id)}
                        plain
                        label={
                          ["I", "II", "III"][i] + " · " + fmt(chance) + "%"
                        }
                      />
                    ))}
                  </span>
                </>
              )}
            </span>
          </div>
          <div>
            <Link
              page={product("SkillbookCharmingShot")}
              label="Charming Shot"
            />
            <span>
              {spawn.kind === "boss"
                ? "Bosses are immune to charm."
                : `This guard fights for your party for ${items.SkillbookCharmingShot.options.buffDuration} seconds.`}
            </span>
          </div>
        </div>
      </details>
      {partner && (
        <p>
          Shares damage with <Link page={enemy(raid.id, partner)} />. While both
          bosses live, each takes half of every hit before shields. Once one
          dies, the survivor takes the full hit. Defeat both to get loot from
          the pair.
        </p>
      )}
    </>
  );
}

export function EncounterSummary({
  raid,
  spawn,
  loot,
}: {
  raid: Raid;
  spawn: Spawn;
  loot: Spawn;
}) {
  const page = enemy(raid.id, spawn.type);
  const abilities = abilityDetails(spawn);
  const pair = pairTable(raid, spawn);
  const table = pair ?? loot;
  const special = abilities.filter((a) => !a.basic);
  return (
    <aside className="raidSelection" aria-live="polite">
      <div className="selectedInfo">
        <strong>{page.name}</strong>
        <div className="encounterActions">
          <TrackGoal
            key={page.path}
            page={page}
            encounter={spawn.kind === "boss" ? "Boss" : "Guard"}
          />
          <a
            aria-label={"View guide · " + page.name}
            href={page.path}
            data-no-preview=""
          >
            View guide&nbsp;→
          </a>
        </div>
      </div>
      <div className="raidMoves">
        <strong>Abilities</strong>
        <div>
          {(special.length ? special : abilities).map((a, i) => (
            <a
              className="abilityLink"
              key={i}
              href={page.path + "#" + a.fragment}
            >
              {a.icon && <Icon id={a.icon} />}
              {a.label}
            </a>
          ))}
        </div>
      </div>
      {table.loot.length > 0 && (
        <div className="raidMoves">
          <strong>
            {pair
              ? "Pair drops"
              : spawn === loot
                ? "Drops"
                : "Second phase drops"}
          </strong>
          <div>
            {table.loot.map((l) => (
              <ItemLink key={l.id} id={l.id} />
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
