import { catalogUrl } from "./catalogRoute";
import { ItemLink } from "./ui";
import { data } from "./rules.ts";

export function CompatibleSkills({
  enchant,
}: {
  enchant: (typeof data.enchants)[number];
}) {
  return (
    <>
      <div className="classHeading">
        <h2>
          Compatible skillbooks{" "}
          <span className="countLabel">{enchant.allowed.length}</span>
        </h2>
        <a href={catalogUrl("Skills", { enchantment: enchant.id })}>
          Browse compatible skills&nbsp;→
        </a>
      </div>
      <div className="classKit">
        {enchant.allowed.slice(0, 4).map((k) => (
          <div key={k}>
            <ItemLink id={k} />
          </div>
        ))}
      </div>
    </>
  );
}
