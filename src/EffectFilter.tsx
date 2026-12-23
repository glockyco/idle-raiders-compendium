import { skillEffects } from "./skillEffects.ts";
export function EffectFilter({
  value,
  change,
}: {
  value: string;
  change: (k: string) => void;
}) {
  return (
    <select
      aria-label="Skill effect"
      value={value}
      onChange={(e) => change(e.target.value)}
    >
      <option value="">All effects</option>
      {Object.keys(skillEffects)
        .sort()
        .map((key) => (
          <option key={key}>{key}</option>
        ))}
    </select>
  );
}
