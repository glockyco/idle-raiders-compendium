/** What players call a set of raiders, gear and skills for a fight. */
export const partyWords = [
  "party",
  "setup",
  "build",
  "team",
  "comp",
  "strategy",
  "strat",
];
/** The boss or raid in "anubis setup" or "party for the penguin raid". */
export function partySubject(query: string) {
  const words = partyWords.join("|");
  const subject =
    query.match(new RegExp(`^(?:${words}) (?:for|against|vs) (.+)$`))?.[1] ??
    query.match(new RegExp(`^(.+?)(?: (?:${words}))+$`))?.[1];
  const name = subject
    ?.replace(/^the /, "")
    .replace(/ (?:raid|boss|fight)$/, "");
  return name && name.length > 2 ? name : undefined;
}
// Inputs are already normalized. Stop at a known name or shortcut so that
// "global drops", "tier 1 loot" and named events keep their own destinations.
export function searchSubject(
  query: string,
  known: (phrase: string) => boolean,
) {
  if (known(query)) return query;
  const task = query
    .replace(/^(?:(?:what|which|who) (?:is|are) )?(?:the )?best /, "")
    .replace(/^what does (.+) do$/, "$1")
    .replace(
      /^(?:what (?:is|are)|how (?:do i|can i|to)|can i|where (?:do i|can i|to|is|are)) /,
      "",
    )
    .replace(/^where (?:does|do) (.+) drop$/, "$1");
  if (known(task)) return task;
  const targeting = task
    .replace(/^why (?:does|is|do) (?:the |my )?/, "")
    .replace(
      /^(?:my |the )?(?:tank|warrior|boss) (?:keeps? )?(?=losing aggro|switch(?:es)? targets|ignores? taunt)/,
      "",
    )
    .replace(/ignore taunt$/, "ignores taunt");
  if (targeting !== task) return targeting;
  const subject = task
    .replace(/^(?:where|what|who) drops? /, "")
    .replace(/^(?:find|get|farm|obtain|buy|craft) /, "")
    .replace(/^drop (?:chances?|odds|rates?) (?:for|of) /, "")
    .replace(/^(?:sources?|drops?|loot) (?:for|from|of) /, "")
    .replace(
      / (?:drop locations?|drop (?:rates?|chances?|odds)|drops?|sources?|loot|locations?)$/,
      "",
    );
  if (known(subject)) return subject;
  // Keep exact subjects such as "Upgrade Books" ahead of an action prefix.
  const action = subject
    .replace(
      /^(?:upgrade|build|equip|use|craft|unlock|enter|open) (?:the |my )?/,
      "",
    )
    .replace(/ (?:upgrades?|requirements?|costs?)$/, "");
  if (known(action)) return action;
  const goal = subject.replace(
    /^(?:unlock|enter|open|increase|improve|more) (?:the |my )?/,
    "",
  );
  if (known(goal)) return goal;
  const bare = subject.replace(/^(?:a|an|the) /, "");
  if (known(bare)) return bare;
  // Only fold a plural if it resolves to an indexed name.
  const singular = bare.replace(/([^s])s$/, "$1");
  if (known(singular)) return singular;
  // "bulwark uptime" asks about the skill.
  const skill = bare.replace(/ (?:uptime|duration|cooldown)$/, "");
  return known(skill) ? skill : bare;
}
