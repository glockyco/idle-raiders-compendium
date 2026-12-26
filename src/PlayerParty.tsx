import type { ReactNode } from "react";
import { get, icons, product } from "./index.ts";
import { Cite } from "./Cite";
import { PartyComparison } from "./PartyComparison";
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
  icy_caverns_r1: (
    <>
      A player finally killed the Blue Witch, the last boss of this raid, with
      this party in December 2026. They didn't say which level and WAIR they
      had. Two raiders still had an empty skill slot.
    </>
  ),
  MountainRefuge: (
    <>
      A player killed the Metal Golem with this party in December 2026, at level
      59 and WAIR 1. The fight took a little over three minutes. They think the
      next big hit would have killed everyone.
    </>
  ),
  ArcaneManufactory: (
    <>
      A player killed the last boss of this raid with this party in October
      2026, at WAIR 0. They were level 298 when they posted it.
    </>
  ),
  BanishedWarriors: (
    <>
      A player killed the twin orcs, the first fight of this raid, with this
      party in December 2026, at level 52 and WAIR 11. The fight took 2:53. They
      swapped a few items before the screenshot. We show what they said they
      wore in the fight.
    </>
  ),
  CovensSeat: (
    <>
      A player always clears this raid with this party. They posted it in
      December 2026 at level 1,248 and didn't say which WAIR they had. It also
      beats the first boss of tier 12 every time.
    </>
  ),
  BanditCastle3: (
    <>
      A player clears this raid most of the time with this party. They usually
      lose a raider or two to the mages. They posted it in October 2026 and
      didn't say which level and WAIR they had.
    </>
  ),
  Penguin2: (
    <>
      A player cleared both tier 14 raids and posted this party in December
      2026, at WAIR 107. They say{" "}
      <Link plain page={product("SkillbookHailOfArrows")} /> without a Focus
      cost helped a lot against the penguins.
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
      <div className="partySide">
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
                    {Array.from({ length: 4 - ids.length }, (_, slot) => (
                      <span key={"empty" + slot} className="gameSlot" />
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </GameWindow>
        <PartyComparison known={known} />
      </div>
      <button onClick={() => openInPlanner(known)}>Open in the planner</button>
      <small>
        This comes from the player's screenshot, which doesn't show skill levels
        or enchantments. A few items look exactly alike. For those, we show the
        one from the higher tier.
        {(!known.level || known.wair === undefined) &&
          ` In the planner, set your own ${known.level ? "WAIR" : known.wair === undefined ? "level and WAIR" : "level"} first.`}
      </small>
    </section>
  );
}
