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
        More damage makes a{" "}
        <Link plain page={get("Classes", "Priest")} label="Priest" /> heal for
        more. A heal starts at 50 HP and gains 5 HP for each point of damage.
      </p>
      <div className="calculatorRow">
        <Num name="Priest's damage" n={damage} set={setDamage} />
      </div>
      <p role="status">
        The base heal is <strong>{fmt(baseHeal(damage))} HP</strong>.
      </p>
      <p>
        Each healing skill multiplies this base heal by its own percentage.
        Bonuses to <a href={statUrl("HEALING_MODIFIER")}>healing</a> then
        increase the result.
      </p>
    </>
  );
}
