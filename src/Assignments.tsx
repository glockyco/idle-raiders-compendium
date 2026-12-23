import { data, enemyName } from "./rules.ts";
import { fightGroups, orderedRaids } from "./fightOrder.ts";
import { get } from "./index.ts";

export const targets = [
  "Generic",
  ...orderedRaids.flatMap((r) => [
    r.id,
    ...fightGroups(r).map((g) => r.id + "/" + g[0]),
  ]),
];
export const assignmentName = (key: string) => {
  const [r, b] = key.split("/");
  return (
    (get("Raids", r)?.name ?? "Generic") +
    (b
      ? " · " +
        [
          ...new Set(
            data.raids
              .find((t) => t.id === r)
              ?.groups.find((g) => g[0] === b) ?? [b],
          ),
        ]
          .map((type) => enemyName(type))
          .join(" + ")
      : "")
  );
};
