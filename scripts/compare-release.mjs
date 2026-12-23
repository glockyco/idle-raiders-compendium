import { readFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual as equal } from "node:util";
import { inventory } from "./game-data.mjs";
const keys = (a, b) =>
  [...new Set([...Object.keys(a), ...Object.keys(b)])].sort();
function records(value) {
  if (Array.isArray(value)) {
    const ids = value.map((x) => x?.id);
    if (
      ids.every((x) => typeof x === "string") &&
      new Set(ids).size === ids.length
    )
      return Object.fromEntries(value.map((x) => [x.id, x]));
    return null;
  }
  return value && typeof value === "object" ? value : null;
}
export function changes(a, b, path = "", depth = 0) {
  if (equal(a, b)) return [];
  if (a === undefined) return ["+ " + path];
  if (b === undefined) return ["- " + path];
  const left = records(a),
    right = records(b);
  if (!left || !right || depth >= 3) return ["~ " + path];
  const lines = keys(left, right).flatMap((k) =>
    changes(left[k], right[k], path + "." + k, depth + 1),
  );
  return lines.length ? lines : ["~ " + path + " (order)"];
}
export function compare(before, after) {
  const a = inventory(before),
    b = inventory(after);
  const lines = ["Steam " + a.build + " → " + b.build];
  const read = (dir, file) => JSON.parse(readFileSync(join(dir, file), "utf8"));
  for (const file of keys(a.files, b.files)) {
    if (a.files[file] === b.files[file] || file === "release.json") continue;
    if (file.startsWith("src/"))
      lines.push(...changes(read(before, file), read(after, file), file));
    else lines.push(...changes(a.files[file], b.files[file], file));
  }
  for (const source of [
    "reader/engine/runtime.js",
    "src/io.ts",
    "src/save-progress.ts",
    "src/build-versions.ts",
  ]) {
    const paths = [before, after].map((dir) => join(dir, source));
    if (!paths.every((p) => existsSync(p)))
      lines.push("Unchecked (source missing) " + source);
    else if (!readFileSync(paths[0]).equals(readFileSync(paths[1])))
      lines.push("Review " + source);
  }
  return lines;
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  if (process.argv.length !== 4)
    throw Error("Expected previous and candidate directories");
  console.log(compare(...process.argv.slice(2)).join("\n"));
}
