import initial from "./build-index.json" with { type: "json" };
import { check, data, fields, items } from "./rules.ts";

type Layout = { versions: string[]; ids: string[]; keys: string[] };
// Append one layout for each future group of compatible releases. A
// historical number always refers to the table shipped with its writer.
export function buildVersions(
  layouts: Layout[],
  current: string,
  catalog: object,
  settings: object,
) {
  const tables = new Map<string, ReturnType<typeof table>>();
  function table({ ids, keys }: Layout) {
    const numbers = new Map(ids.map((id, i) => [id, i]));
    check(
      ids[0] === "" && numbers.size === ids.length,
      "Invalid build item table",
    );
    check(new Set(keys).size === keys.length, "Duplicate build setting");
    return {
      keys: keys as (keyof typeof fields)[],
      code(id: string) {
        const n = numbers.get(id);
        check(n !== undefined, "Item absent from this build version: " + id);
        return n;
      },
      resolve(n: number) {
        check(
          Number.isSafeInteger(n) && n >= 0 && n < ids.length,
          "Unknown catalog id",
        );
        const id = ids[n];
        check(
          !id || Object.hasOwn(catalog, id),
          "Item no longer available: " + id,
        );
        return id;
      },
    };
  }
  for (const layout of layouts) {
    const t = table(layout);
    for (const version of layout.versions) {
      check(!tables.has(version), "Repeated build version");
      tables.set(version, t);
      if (version === current) {
        check(
          layout.keys.length === Object.keys(settings).length &&
            layout.keys.every((k) => Object.hasOwn(settings, k)),
          "Build settings need migration",
        );
        return {
          supports: (v: string) => tables.has(v),
          forVersion(v: string) {
            const result = tables.get(v);
            check(result, "Unsupported build version");
            check(
              result.keys.length === layout.keys.length &&
                result.keys.every((k) => Object.hasOwn(settings, k)),
              "This build needs a settings migration.",
            );
            return result;
          },
        };
      }
    }
  }
  throw Error("No build table for " + current);
}
export const builds = buildVersions([initial], data.version, items, fields);
