import { get } from "./index.ts";
import { type data, fmt } from "./rules.ts";
import { useSite, Icon, Link, ItemLink } from "./ui";
import { questRewards, rewardTarget } from "./questRewardData.ts";
import "./questRewards.css";

export function useChoiceTitle(id: string) {
  const { stock } = useSite();
  return stock?.progress?.quests?.[id] === "Claimed"
    ? "Reward already claimed"
    : "Choose one";
}

export function QuestRewards({
  quest,
  compact = false,
}: {
  quest: (typeof data.quests)[number];
  compact?: boolean;
}) {
  const title = useChoiceTitle(quest.id);
  const { fixed, gold, choice, raider } = questRewards(quest);
  const hasFixed = fixed.length > 0 || gold != null || raider;
  if (!hasFixed && !(compact && choice.length)) return null;
  return (
    <>
      {!compact && <h2>Rewards</h2>}
      {hasFixed && (
        <ul
          className={compact ? "questRewards compactRewards" : "questRewards"}
        >
          {gold != null && (
            <li>
              <Icon id="ui-coin" />
              {fmt(gold)} gold
            </li>
          )}
          {raider && (
            <li>
              <Link
                page={get("Mechanics", "Roster")}
                label="Raider recruitment"
              />
            </li>
          )}
          {fixed.map((id) => {
            const target = rewardTarget(id);
            return (
              <li key={id}>
                <a href={target.path} className="entityLink">
                  {target.icon && (
                    <Icon id={target.icon} rarity={target.rarity} />
                  )}
                  {target.name}
                </a>
              </li>
            );
          })}
        </ul>
      )}
      {compact && choice.length > 0 && (
        <div className="questChoice">
          <strong>{title}</strong>
          {choice.map((id) => (
            <ItemLink key={id} id={id} />
          ))}
        </div>
      )}
    </>
  );
}
