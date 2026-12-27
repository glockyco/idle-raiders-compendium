import { achievements } from "./achievementProgress.ts";
import { shares } from "./achievementShare.ts";
import { get } from "./index.ts";
import { achievementAnchor } from "./progression.ts";
import { fmt } from "./rules.ts";
import "./clearShare.css";

export function ClearShare({
  raid,
  linked = false,
}: {
  raid: string;
  linked?: boolean;
}) {
  const a = achievements.find((a) => a.raid === raid);
  if (!a) return null;
  const n = shares[a.id];
  return (
    <small className="clearShare">
      {n < 1 ? fmt(n) : Math.round(n)}% of Steam players have cleared it
      {linked && (
        <>
          {" · "}
          <a
            href={
              get("Mechanics", "Achievements").path +
              "#" +
              achievementAnchor(a.title)
            }
          >
            {a.title}
          </a>
        </>
      )}
    </small>
  );
}
