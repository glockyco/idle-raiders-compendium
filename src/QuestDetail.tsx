import { questObjective, get, holy } from "./index.ts";
import { items, data } from "./rules.ts";
import { Brian } from "./RecruitBrian";
import { GoalMatches } from "./GoalContext";
import { useSite, ItemLink, Link } from "./ui";
import { bookDescription, bookStats, itemSummary } from "./ItemSummary";
import { useChoiceTitle, QuestRewards } from "./QuestRewards";
export function QuestDetail({ id }: { id: string }) {
  const { goals } = useSite();
  const title = useChoiceTitle(id);
  const q = data.quests.find((q) => q.id === id)!;
  return (
    <>
      {q.scroll && (
        <p>
          Read <ItemLink id={"ProphecyScroll" + id} /> to activate this
          prophecy.
        </p>
      )}
      {id === holy ? (
        <Brian />
      ) : id === "RallyYourRaiders" || q.raider ? (
        <p>
          {questObjective(q)}{" "}
          <Link
            page={get("Mechanics", "Roster")}
            label="Recruitment thresholds"
          />
        </p>
      ) : id === "CommunionWithTheAncients" ? (
        <p>
          {questObjective(q)}{" "}
          <Link page={get("Mechanics", "Reset")} label="Check reset costs" />
        </p>
      ) : id === "FindMineBlueprint" ? (
        <p>
          {questObjective(q)} <ItemLink id="BuildingPlanMiningCave" />
        </p>
      ) : id === "FindDawnFortress" ? (
        <p>
          {questObjective(q)} <ItemLink id="MapToDawnFortress" />
        </p>
      ) : id === "FindStrangeDeviceSchematics" ? (
        <p>
          Clear <Link page={get("Raids", "CastleOfTheUndying")} /> in under 60
          seconds, including the Werewolf fight.
        </p>
      ) : (
        questObjective(q) && <p>{questObjective(q)}</p>
      )}
      {id === "BuildTheBeastSlayer" && (
        <p>
          Complete this prophecy by obtaining{" "}
          <Link page={get("Recipes", "Beastslayer")} />. The schematics alone
          don’t count.
        </p>
      )}
      {id === "TrickAnEfreet" && (
        <p>
          Efreet appear at random while you farm. You can also summon one with{" "}
          <ItemLink id="SummonEfreet" />. Give an Archer{" "}
          <ItemLink id="SkillbookCharmingShot" />. While the Efreet is charmed,
          it strengthens your raiders, and that completes the prophecy.
        </p>
      )}
      {id === "ExtractMaterials" && (
        <p>
          At 100 extractions the runesmith learns{" "}
          <Link page={get("Recipes", "SkillbookSacredRite")} /> automatically.
        </p>
      )}
      {id === "FindKeyToTheCrypt" && (
        <p>
          Find the <ItemLink id="KeyToCrypt" /> or unlock the Crypt to complete
          this quest. The quest itself gives no key.
        </p>
      )}
      {id === "FindStrangeDeviceSchematics" && (
        <p>
          Reward · <ItemLink id="RecipeStrangeDevice" />
        </p>
      )}
      {q.previous.map((x) => (
        <p key={x}>
          Requires <Link page={get("Quests", x)} />
        </p>
      ))}
      {q.raid && (
        <p>
          {id === "enterRaid_q1" ? "Enter" : "Clear"}{" "}
          <Link page={get("Raids", q.raid)} />
        </p>
      )}
      <QuestRewards quest={q} />
      {q.pick && (
        <>
          <h2>{title}</h2>
          <GoalMatches
            title="On your list"
            matches={goals.active.filter(
              (g) => g.section === "Skills" && q.pick?.includes(g.id),
            )}
          />
          <div className="rewardChoices">
            {q.pick.map((x) => (
              <section key={x}>
                <ItemLink id={x} />
                <p>{items[x]?.allowed.join(" · ")}</p>
                <small>{bookDescription(x) || itemSummary(x)}</small>
                {bookStats(x).map((t, k) => (
                  <div className="entry" key={k}>
                    <span>{t.label}</span>
                    <strong>{t.value}</strong>
                  </div>
                ))}
              </section>
            ))}
          </div>
        </>
      )}
      {q.next.map((x) => (
        <p key={x}>
          Next <Link page={get("Quests", x)} />
        </p>
      ))}
    </>
  );
}
