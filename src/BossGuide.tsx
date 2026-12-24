import { get, product } from "./index.ts";
import { Link } from "./ui";
import { Table } from "./Table";
import { fmt } from "./rules.ts";

// What decides the fight and what players can do about it. The numbers come
// from fights recorded in the running game.
function Anubis() {
  const meter = (
    <Link plain page={get("Mechanics", "Meters")} label="Combat Meter" />
  );
  return (
    <>
      <p>
        Your party has to deal more damage than Anubis heals. About every three
        seconds, he heals 5,000 HP for each raider, mercenary and summon in the
        fight. Press C in the game to open the {meter} and compare your damage
        per second:
      </p>
      <Table numeric cols={["In the fight", "Anubis heals per second"]}>
        {(
          [
            ["6 raiders", 9700],
            ["8 raiders", 13100],
            ["10 raiders", 16400],
            ["10 raiders, Vikar and his 3 skeletons", 24700],
          ] as const
        ).map(([group, healing]) => (
          <tr key={group}>
            <td>{group}</td>
            <td>{fmt(healing)} HP</td>
          </tr>
        ))}
      </Table>
      <ul>
        <li>
          Skeletons and other summons heal him just as much as raiders do.{" "}
          <Link plain page={get("Mercenaries", "Necromancer")} /> and his
          skeletons give Anubis more than 7,000 HP per second, so only bring him
          if they deal more damage than that together.
        </li>
        <li>
          Stun him with <Link plain page={product("SkillbookStunCry")} />. He
          can't heal while he's stunned.
        </li>
        <li>
          <Link plain page={product("SkillbookDisarm")} label="Disarm" /> lowers
          his damage by 10% for 10 seconds, and he also heals 10% less.
        </li>
        <li>
          Kill him before 5:00. After that,{" "}
          <Link plain page={get("Mechanics", "BossEnrage")} /> makes him heal at
          least 50% more.
        </li>
      </ul>
    </>
  );
}
const guides: Record<string, () => React.ReactNode> = { anubis: Anubis };

export function BossGuide({ type, name }: { type: string; name: string }) {
  const Guide = guides[type];
  return Guide ? (
    <div role="region" aria-labelledby="how-to-beat">
      <h2 id="how-to-beat" tabIndex={-1}>
        How to beat {name}
      </h2>
      <Guide />
    </div>
  ) : null;
}
