import { GameWindow } from "./GameWindow";
import { baseHeal } from "./levels.ts";
import { get } from "./index.ts";
import { fmt, items, stats } from "./rules.ts";
import { statUrl } from "./statGuide.ts";
import { Icon, Link, Num, PageIcon, useSite } from "./ui";
import { usePreview } from "./usePreview";
import "./healingGuide.css";

const skills = [
  { name: "Basic Heal", books: ["SkillbookBasicHeal"] },
  {
    name: "Flash Heal",
    books: [
      "SkillbookFlashHealLevel1",
      "SkillbookFlashHealLevel2",
      "SkillbookFlashHealLevel3",
    ],
  },
  { name: "Great Heal", books: ["SkillbookGreatHeal"] },
  {
    name: "Area of Effect Heal",
    books: [
      "SkillbookHealAOEActiveLevel1",
      "SkillbookHealAOEActiveLevel2",
      "SkillbookHealAOEActiveLevel3",
    ],
    note: "for each raider nearby",
  },
];

export function HealingGuide() {
  const { p, hasDraft } = useSite();
  const priest = p.roster.find((r) => r.role === "Priest");
  const own = hasDraft && priest ? stats(p, priest) : undefined;
  const [damage, setDamage] = usePreview(own ? Math.round(own.DAMAGE) : 100);
  const [bonus, setBonus] = usePreview(
    own ? Math.round((own.HEALING_MODIFIER - 1) * 100) : 0,
  );
  const heal = (id: string) =>
    baseHeal(damage) *
    (items[id].options.healModifier ?? 1) *
    (1 + bonus / 100);
  return (
    <>
      <p>
        The more damage a{" "}
        <Link plain page={get("Classes", "Priest")} label="Priest" /> has, the
        more he heals. Each point of damage adds 5 HP to a Basic Heal.
      </p>
      <GameWindow title="Priest" className="wideWindow healWindow">
        <div className="healInputs">
          <Icon id="ui-priest" />
          <Num name="Damage" n={damage} set={setDamage} />
          <Num name="Healing done +%" n={bonus} set={setBonus} />
        </div>
        <ul className="healSkills" aria-live="polite">
          {skills.map(({ name, books, note }) => (
            <li key={name}>
              <a href={get("Skills", books[0]).path}>
                <PageIcon page={get("Skills", books[0])} />
                <span>
                  {name}
                  <small>
                    every {fmt(items[books[0]].options.cooldown)} s
                    {note && ", " + note}
                  </small>
                </span>
              </a>
              <dl>
                {books.map((id, i) => (
                  <div key={id}>
                    {books.length > 1 && <dt>Level {i + 1}</dt>}
                    <dd>
                      <strong>{fmt(Math.round(heal(id)))}</strong> HP
                    </dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      </GameWindow>
      <p>
        <a href={statUrl("HEALING_MODIFIER")}>Healing done</a> comes from the
        Priest's gear.{" "}
        <a href={statUrl("RECEIVE_HEALING_MODIFIER")}>Healing received</a> comes
        from the gear of the raider he heals, and it raises every number here
        too.
      </p>
    </>
  );
}
