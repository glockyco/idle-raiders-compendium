import type { ReactNode } from "react";
import { get, icons, product } from "./index.ts";
import { Cite } from "./Cite";
import { GameWindow } from "./GameWindow";
import { playerParties, type PlayerParty as Known } from "./playerParties.ts";
import { fresh } from "./rules.ts";
import { grants } from "./upgradeBooks.ts";
import { Icon, Link, PageIcon } from "./ui";
import "./playerParty.css";

const skillName = (id: string) => product(id).name.replace("Skillbook: ", "");
const merc = (id: string) => <Link plain page={get("Mercenaries", id)} />;
const castle = (
  <>
    One player uses this party for the Werewolf Boss, Anubis and Lair of the
    Seer. They posted it in December 2026 and didn't say which level and WAIR
    they had. After a reset, they still can't farm Anubis with it.
  </>
);
const stories: Record<string, ReactNode> = {
  LastBotanicum: (
    <>
      A player beat this raid with this party in December 2026, at level 271 and
      WAIR 22. It was close. They also brought {merc("HolyWarrior")} with Battle
      Hymn II and Aura of Valor II, and {merc("Bandit")} with Pocket Sand III
      and Blade Breaker I.
    </>
  ),
  Penguin1: (
    <>
      A player killed the six penguins, the first fight of this raid, with this
      party in November 2026 at WAIR 65. Before they had{" "}
      <Link plain page={product("Tier9ArtifactMageItem1")} />, they barely
      killed one of them.
    </>
  ),
  CastleOfTheUndying: castle,
  TombOfThePharao: castle,
  LairOfTheSeer: castle,
};

async function openInPlanner({ level, wair, roster }: Known) {
  const { fragment } = await import("./io.ts");
  const party = fresh();
  if (level) party.level = level;
  if (wair) party.wair = wair;
  party.roster = roster.map(([role, gear, skills]) => ({
    role,
    gear: [...gear],
    skills: [...skills],
    variants: skills.map(() => ({ options: {}, enchants: [] })),
  }));
  // These books only work while their Raider Upgrade is active.
  party.ai = [
    ...new Set(roster.flatMap(([, , skills]) => skills.map((s) => grants[s]))),
  ].filter(Boolean);
  location.href = "/party/" + fragment({ party, loadouts: {} });
}

export function PlayerParty({ raid }: { raid: string }) {
  const known = Object.values(playerParties as Record<string, Known>).find(
    (party) => party.raids.includes(raid),
  );
  if (!known) return null;
  return (
    <section className="playerParty" aria-labelledby="player-party">
      <h2 id="player-party" tabIndex={-1}>
        A party that won
      </h2>
      <p>
        {stories[raid]} <Cite from={[known.from]} />
      </p>
      <GameWindow title="Equipment and Skills">
        <div className="playerKits">
          <div className="playerKit" aria-hidden="true">
            <span />
            <strong>Gear</strong>
            <strong>Skills</strong>
          </div>
          {known.roster.map(([role, gear, skills], i) => (
            <div className="playerKit" key={i} role="group" aria-label={role}>
              <Icon id={"ui-" + icons[role]} />
              {[gear, skills].map((ids, k) => (
                <div className="playerSlots" key={k}>
                  {ids.map((id, slot) => {
                    const name = k ? skillName(id) : product(id).name;
                    return (
                      <a
                        key={slot}
                        className="gameSlot"
                        href={product(id).path}
                        title={name}
                        aria-label={name}
                      >
                        <PageIcon page={product(id)} />
                      </a>
                    );
                  })}
                </div>
              ))}
            </div>
          ))}
        </div>
      </GameWindow>
      <button onClick={() => openInPlanner(known)}>Open in the planner</button>
      <small>
        This comes from the player's screenshot, which doesn't show skill levels
        or enchantments. A few items look exactly alike. For those, we show the
        one from the higher tier.
        {!known.level && " In the planner, set your own level first."}
      </small>
    </section>
  );
}
