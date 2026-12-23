// Use when the surrounding heading or action already identifies the skill.
export function skillName(title: string) {
  return title.replace(/^Skillbook: /, "");
}
