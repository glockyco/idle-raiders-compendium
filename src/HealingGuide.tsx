import { useState } from "react";
import { baseHeal } from "./levels.ts";
import { get } from "./index.ts";
import { fmt } from "./rules.ts";
import { statUrl } from "./statGuide.ts";
import { Link, Num } from "./ui";

export function HealingGuide() {
  const [damage, setDamage] = useState(100);
  return (
    <>
      <p>
        The more damage a{" "}
        <Link plain page={get("Classes", "Priest")} label="Priest" /> has, the
        more he heals. The base heal is 50 HP, plus 5 HP for each point of
        damage.
      </p>
      <div className="calculatorRow">
        <Num name="Priest's damage" n={damage} set={setDamage} />
      </div>
      <p role="status">
        The base heal is <strong>{fmt(baseHeal(damage))} HP</strong>.
      </p>
      <p>
        Each healing skill restores a percentage of the base heal. Bonuses to{" "}
        <a href={statUrl("HEALING_MODIFIER")}>healing done</a> increase it
        further.
      </p>
    </>
  );
}
