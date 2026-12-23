// Inputs are already normalized. Stop at a known name or shortcut so that
// "global drops", "tier 1 loot" and named events keep their own destinations.
export function searchSubject(
  query: string,
  known: (phrase: string) => boolean,
) {
  if (known(query)) return query;
  const task = query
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
    .replace(/^(?:sources?|drops?|loot) (?:for|from|of) /, "")
    .replace(
      / (?:drop locations?|drop rates?|drops?|sources?|loot|locations?)$/,
      "",
    );
  if (known(subject)) return subject;
  const goal = subject.replace(
    /^(?:unlock|enter|open|increase|improve|more) (?:the |my )?/,
    "",
  );
  if (known(goal)) return goal;
  return subject.replace(/^(?:a|an|the) /, "");
}
