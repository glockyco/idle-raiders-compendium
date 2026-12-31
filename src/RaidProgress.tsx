import { raidKeys, caneDrop } from "./raidKeys.ts";
import { buildingRaids } from "./buildingRequirements.ts";
import { data, fmt } from "./rules.ts";
import { raidArtifacts } from "./runArtifacts.ts";
import { get, sources } from "./index.ts";
import { recruitment, routeTo } from "./progression.ts";
import { raidAccess, raidOpen } from "./save-progress.ts";
import { ItemLink, Link, useSite } from "./ui";

function RaidStep({ id, label }: { id: string; label: string }) {
  const { stock } = useSite();
  const page = get("Raids", id);
  return (
    <a className="raidStep" data-no-preview="" href={page.path}>
      <img
        alt=""
        loading="lazy"
        src={"/art/" + id + (id === "Crypt" ? ".png" : ".webp")}
      />
      <span>
        <small>{label}</small>
        {page.name}
        {stock?.progress && <small>{raidAccess(stock.progress, id)}</small>}
      </span>
    </a>
  );
}

export function RaidEntry({
  id,
  unlocked = false,
}: {
  id: string;
  unlocked?: boolean;
}) {
  const { stock } = useSite();
  const key = raidKeys[id];
  const open = raidOpen(stock?.progress, id);
  if (id === "HalloweenSpecial" && !unlocked)
    return (
      <div className="raidKey">
        <p>
          Click the <Link page={get("Buildings", "Graveyard")} /> in town to
          turn on Halloween. You can then start this raid from the raid list
          without a soul. When Halloween is off, use{" "}
          <ItemLink id="HalloweenSoulOfGirl" /> for one run. Both routes share
          the same cooldown.
        </p>
      </div>
    );
  if (!key || !!open !== unlocked) return null;
  return (
    <div className="raidKey">
      <strong>
        {open
          ? "Unlock item"
          : stock?.counts[key]
            ? "Use from your inventory ·"
            : "Unlock with"}{" "}
        <ItemLink id={key} />
      </strong>
      {!open && !stock?.counts[key] && id === "Crypt" && (
        <div className="keySource">
          <span>Farm drops</span>
          <div className="linkList">
            {data.farms.flatMap((f, i) =>
              f.drop === key
                ? [
                    <Link
                      key={f.mapKey}
                      page={get("Farms", f.mapKey)}
                      label={i + 1 + " · " + get("Farms", f.mapKey).name}
                    />,
                  ]
                : [],
            )}
          </div>
        </div>
      )}
      {!open &&
        !stock?.counts[key] &&
        sources.get(key)?.map((r) => (
          <div key={r.boss.id} className="keySource">
            <span>Raid drop</span>
            <div className="linkList">
              <Link page={r.boss} /> <Link page={r.area} />
            </div>
          </div>
        ))}
      {!open && !stock?.counts[key] && id === "ForgottenSanctuary" && (
        <span>{caneDrop}</span>
      )}
    </div>
  );
}
export function RaidProgress({ id }: { id: string }) {
  const buildings = Object.keys(buildingRaids).filter(
    (k) => buildingRaids[k] === id,
  );
  const row = data.chain.find((r) => r.raid === id)!;
  const before = data.chain.filter((r) => r.unlocks.includes(id));
  const path = routeTo(id);
  const tier = data.tierRoutes.find((r) => r.id === id);
  return (
    <div className="raidProgress">
      <h2 id="progression" tabIndex={-1}>
        Progression
      </h2>
      <RaidEntry id={id} unlocked />
      <p>
        <Link
          page={get("Mechanics", "RaidCooldown")}
          label="When raids reopen"
        />
      </p>
      {(before.length > 0 || row.unlocks.length > 0) && (
        <div className="raidSteps">
          {before.map((r) => (
            <RaidStep key={r.raid} id={r.raid} label="Opens after" />
          ))}
          {row.unlocks.map((k) => (
            <RaidStep key={k} id={k} label="Clear to unlock" />
          ))}
        </div>
      )}
      {id === "Crypt" && (
        <p>
          Check{" "}
          <Link
            page={get("Mechanics", "Roster")}
            label="your tent and recruitment limits"
          />{" "}
          and <a href="/party/">review equipment and skill order</a> before
          entering the Crypt.
        </p>
      )}

      {path.length > 1 && (
        <details>
          <summary>Full unlock path · {path.length} earlier raids</summary>
          <ol>
            {path.map((k) => (
              <li key={k}>
                <Link page={get("Raids", k)} />
              </li>
            ))}
          </ol>
        </details>
      )}
      {!!buildings.length && (
        <div className="raidOutcome">
          <strong>Unlocks</strong>
          <div className="linkList">
            {buildings.map((k) => (
              <Link key={k} page={get("Buildings", k)} />
            ))}
          </div>
        </div>
      )}
      {id === "CastleOfTheUndying" && (
        <p>
          Clear this raid in under 60 seconds to get the{" "}
          <ItemLink id="RecipeStrangeDevice" /> for{" "}
          <Link plain page={get("Quests", "FindStrangeDeviceSchematics")} />.
        </p>
      )}
      {id === "ChamberOfTheSeal" && (
        <p>
          Visit <Link page={get("Farms", "corefarmmap")} /> after clearing this
          raid to{" "}
          <Link
            page={get("Quests", "FindCrafterDwarf")}
            label="recruit the runesmith"
          />
          .
        </p>
      )}

      {Object.entries(recruitment)
        .filter(([, v]) => v.raid === id)
        .map(([key, v]) => (
          <div className="raidOutcome" key={key}>
            <strong>Recruit</strong>
            <span>
              <Link page={get("Mercenaries", key)} /> ·{" "}
              {v.action === "Clear"
                ? "Clear this raid"
                : "Start this raid manually"}
            </span>
          </div>
        ))}
      {row.artifacts > 0 && (
        <div className="raidOutcome">
          <strong>After each reset</strong>
          <span>
            {fmt(raidArtifacts(id).all)}{" "}
            <Link
              plain
              page={get("Mechanics", "Reset")}
              label="Ancient Artifacts"
            />
          </span>
        </div>
      )}
      {row.firstClearSlot && (
        <div className="raidOutcome">
          <strong>First clear</strong>
          <span>
            +1 <a href="/automation/">Raider Upgrade slot</a> (up to 13)
          </span>
        </div>
      )}
      {!!tier?.lootTier && (
        <div className="raidOutcome">
          <strong>Rewards</strong>
          {tier.eligible ? (
            <Link page={get("Loot", String(tier.lootTier))} />
          ) : (
            <span>
              Bosses here can't unlock{" "}
              <Link
                plain
                page={get("Loot", String(tier.lootTier))}
                label={"tier " + tier.lootTier + " world drops"}
              />
              . From tier {tier.lootTier + 1}, they get an extra chance to drop
              them.
            </span>
          )}
        </div>
      )}
      {!!row.quests.length && (
        <div className="raidOutcome">
          <strong>Quests</strong>
          <div className="linkList">
            {row.quests.map((k) => (
              <Link key={k} page={get("Quests", k)} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
