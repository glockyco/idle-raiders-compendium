import { get } from "./index.ts";
import { useSite, Num, Link } from "./ui";
import { usePreview } from "./usePreview";
import { contractPrice } from "./hiring.ts";
import { fmt, data, pretty } from "./rules.ts";
import { Expertise } from "./Expertise";

export function Contract({ id }: { id: string }) {
  const { p, stock, focusEditor } = useSite();
  const [level, set] = usePreview(
      p.kits?.[id]?.level ?? stock?.kits?.[id]?.level ?? 1,
    ),
    [discount, reduce] = usePreview(
      (stock?.progress?.hiring?.discount ?? 0) * 10,
    ),
    { hourly, fee } = contractPrice(level, discount);
  return (
    <>
      <h2>Expertise and contract</h2>
      <div className="calculatorRow">
        <Num name="Expertise level" min={1} max={100} n={level} set={set} />
        <Num name="Discount %" n={discount} max={100} set={reduce} />
        <output className="contractRates" aria-label="Contract cost">
          <span>
            Hourly pay <strong>{fmt(hourly)} gold</strong>
          </span>
          <span>
            Rehire after death <strong>{fmt(fee)} gold</strong>
          </span>
        </output>
      </div>
      <p>
        Rehiring keeps the time left on the contract.{" "}
        <Link
          plain
          page={get("Buildings", "MercenaryGuild")}
          label="Rehire and auto-extend rules"
        />{" "}
        ·{" "}
        <Link
          plain
          page={get("Mechanics", "Expertise")}
          label="XP per Expertise level"
        />
      </p>
      {data.kits
        .filter((k) => k.id === id)
        .map((k) => {
          const v = k.levels[level - 1];
          return (
            <section key={id}>
              <h3>Base stats at Expertise {level}</h3>
              <p>
                {fmt(v.maxHp)} HP · {fmt(v.damage)} damage · {fmt(v.maxEnergy)}{" "}
                max energy
              </p>
              <p>
                {[...v.active, ...v.passive, ...v.auto].map(pretty).join(" · ")}
              </p>
              <small>These stats exclude party bonuses.</small>
            </section>
          );
        })}
      <p>
        <a href="/party/" onClick={() => focusEditor({ tab: "Mercenaries" })}>
          Manage mercenaries in the planner&nbsp;→
        </a>
      </p>
      <Expertise level={level} id={id} />
    </>
  );
}
