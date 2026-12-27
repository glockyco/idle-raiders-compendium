import type { Page } from "./index.ts";
import { normalize } from "./matchText.ts";
import { achievementAnchor, achievements, milestones } from "./progression.ts";

/** Things with a name in the game that share a page with others. */
export type Detail = {
  page: Page;
  key: string;
  tokens: string[];
  words: string[];
  // Hidden achievements stay a surprise until someone types the whole title.
  hidden?: boolean;
};
export function searchDetails(
  get: (section: string, id: string) => Page,
): Detail[] {
  function detail(page: Page, text = "", hidden?: boolean): Detail {
    const key = normalize(page.name);
    const tokens = key.split(" ");
    return {
      page,
      key,
      tokens,
      words: [...tokens, ...normalize(text).split(" ")],
      hidden,
    };
  }
  const guide = get("Mechanics", "Achievements");
  const list = achievements.map((a) =>
    detail(
      {
        id: a.id,
        name: a.title,
        section: "Achievement",
        icon: a.hidden ? "ach-hidden" : a.icon,
        path: guide.path + "#" + achievementAnchor(a.title),
        terms: "",
      },
      a.text,
      a.hidden,
    ),
  );
  const everyone = Object.keys(milestones).length;
  const owners = new Map<string, Set<string>>();
  // Each rank has the same name with a number behind it.
  const base = (title: string) => title.replace(/ (?:[IVX]+|\d+)$/, "");
  for (const [id, rows] of Object.entries(milestones))
    for (const row of rows) {
      const name = base(row.title);
      const list = owners.get(name) ?? new Set();
      owners.set(name, list.add(id));
    }
  for (const [name, ids] of owners) {
    // What every mercenary learns doesn't help to find one.
    if (ids.size === everyone) continue;
    for (const id of ids) {
      const page = get("Mercenaries", id);
      if (page.name === name) continue;
      list.push(
        detail({
          id: page.id,
          name,
          context: page.name,
          section: "Milestone",
          icon: page.icon,
          path:
            page.path +
            "?milestone=" +
            encodeURIComponent(name) +
            "#milestones",
          terms: "",
        }),
      );
    }
  }
  return list;
}
