// Writes type declarations for the generated data, so that the type check
// runs without the game's files. They hold field names and types only.
import fs from "node:fs";
const merge = (a, b) => {
  if (!a) return b;
  if (!b) return a;
  const kinds = new Set([...a.kinds, ...b.kinds]);
  const fields = a.fields || b.fields ? new Map(a.fields ?? []) : undefined;
  for (const [k, v] of b.fields ?? [])
    fields.set(
      k,
      fields.has(k)
        ? {
            type: merge(fields.get(k).type, v.type),
            count: fields.get(k).count + v.count,
          }
        : v,
    );
  // Arrays of different lengths keep their positions, with an optional tail.
  let tuple, least;
  if (a.tuple && b.tuple) {
    tuple = Array.from(
      { length: Math.max(a.tuple.length, b.tuple.length) },
      (_, i) => merge(a.tuple[i], b.tuple[i]),
    );
    least = Math.min(a.least, b.least);
  } else ({ tuple, least } = a.tuple ? a : b);
  return {
    kinds,
    fields,
    objects: (a.objects ?? 0) + (b.objects ?? 0),
    item: merge(a.item, b.item),
    tuple,
    least,
    arrays: (a.arrays ?? 0) + (b.arrays ?? 0),
  };
};
const infer = (v) => {
  if (v === null) return { kinds: new Set(["null"]) };
  if (Array.isArray(v))
    return {
      kinds: new Set(["array"]),
      arrays: 1,
      item: v.map(infer).reduce(merge, undefined),
      tuple: v.map(infer),
      least: v.length,
    };
  if (typeof v === "object")
    return {
      kinds: new Set(["object"]),
      objects: 1,
      fields: new Map(
        Object.entries(v).map(([k, x]) => [k, { type: infer(x), count: 1 }]),
      ),
    };
  return { kinds: new Set([typeof v]) };
};
// Objects keyed by IDs of the game become records, so that no ID gets out.
const show = (t, path = "") => {
  if (!t) return "never";
  const out = [];
  for (const kind of [...t.kinds].sort()) {
    const mixed =
      kind === "array" &&
      t.tuple.length > 1 &&
      t.tuple.length < 7 &&
      new Set(t.tuple.map((x) => [...x.kinds].sort().join())).size > 1;
    if (mixed)
      out.push(
        "[" +
          t.tuple
            .map((x, i) => show(x, path + "[]") + (i < t.least ? "" : "?"))
            .map((x) => x.replace(/^(.*)\?$/s, "($1)?"))
            .join(", ") +
          "]",
      );
    else if (kind === "array")
      out.push("(" + show(t.item, path + "[]") + ")[]");
    else if (kind === "object") {
      const keys = [...t.fields.keys()];
      const record =
        (path !== "" && keys.length > 40) ||
        keys.some((k) => !/^[a-z][A-Za-z]*$/.test(k));
      if (record)
        out.push(
          "Record<string, " +
            show(
              [...t.fields.values()]
                .map((f) => f.type)
                .reduce(merge, undefined),
              path + ".*",
            ) +
            ">",
        );
      else
        out.push(
          "{ " +
            keys
              .map(
                (k) =>
                  k +
                  (t.fields.get(k).count < t.objects ? "?" : "") +
                  ": " +
                  show(t.fields.get(k).type, path + "." + k),
              )
              .join("; ") +
            " }",
        );
    } else out.push(kind);
  }
  return out.join(" | ");
};
// Prettier formats the files, so compare them without layout.
const plain = (text) =>
  text
    .replace(/[\s;,()]|(?<=[:<=[({])\s*\|/g, "")
    .replace(/([:<=[{])\|/g, "$1");
// With --check, this only compares the files with the installed data.
const check = process.argv.includes("--check");
for (const file of fs.readdirSync("src").filter((f) => f.endsWith(".json"))) {
  const data = JSON.parse(fs.readFileSync("src/" + file, "utf8")),
    path = "src/" + file.replace(/\.json$/, ".d.json.ts"),
    text = `declare const data: ${show(infer(data))};\nexport default data;\n`;
  if (!check) fs.writeFileSync(path, text);
  else if (plain(fs.readFileSync(path, "utf8")) !== plain(text))
    throw Error(path + " is out of date. Run bun run types.");
}
