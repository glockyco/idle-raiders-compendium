// The bundler renames the game's functions in every build. Match them between
// two bundles by their code, ignoring generated names.
import { parse, tokenizer } from "acorn";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { unpack, verifyArchive } from "../read.mjs";
import { wanted } from "./bindings.js";

const options = { ecmaVersion: "latest", sourceType: "module" };
const hash = (text) => createHash("sha1").update(text).digest("base64");

// Read the main bundle and the settings chunk it imports from as one program.
function declarations({ main, settings }) {
  const list = [];
  function read(source, prefix) {
    const names = new Map(),
      exported = new Map(),
      imports = [];
    const add = (id, node) => {
      names.set(id.name, prefix + id.name);
      list.push({ id: prefix + id.name, node, source, names });
    };
    for (const raw of parse(source, options).body) {
      if (raw.type === "ImportDeclaration") imports.push(raw);
      const node = raw.declaration ?? raw;
      if (/^(?:Function|Class)Declaration$/.test(node.type)) add(node.id, node);
      if (node.type === "VariableDeclaration")
        for (const { id, init } of node.declarations)
          if (id.type === "Identifier") add(id, init);
      if (raw.type === "ExportNamedDeclaration")
        for (const s of raw.specifiers)
          exported.set(s.exported.name, s.local.name);
    }
    return { names, exported, imports };
  }
  const shared = read(settings, "settings:");
  const game = read(main, "");
  for (const { source, specifiers } of game.imports)
    if (source.value.includes("workshop-roster"))
      for (const { imported, local } of specifiers)
        game.names.set(
          local.name,
          shared.names.get(shared.exported.get(imported.name)),
        );
  for (const d of list) {
    d.words = [];
    d.uses = [];
    if (!d.node) continue;
    // Parentheses make a class or function body valid on its own.
    const code = "(" + d.source.slice(d.node.start, d.node.end) + ")";
    let previous = "";
    for (const token of tokenizer(code, options)) {
      const text = String(token.value ?? token.type.label);
      if (
        token.type.label === "name" &&
        previous !== "." &&
        previous !== "?."
      ) {
        d.words.push("_");
        const used = d.names.get(text);
        if (used && used !== d.id) d.uses.push(used);
      } else d.words.push(text);
      previous = token.type.label;
    }
  }
  // Functions with the same code can still differ in what they refer to.
  const byId = new Map(list.map((d) => [d.id, d]));
  for (const d of list) d.shapes = [hash(d.words.join("\0"))];
  for (let round = 0; round < 3; round++) {
    const next = list.map((d) =>
      hash(
        [d.shapes[0], ...d.uses.map((id) => byId.get(id)?.shapes[round])].join(
          "\0",
        ),
      ),
    );
    list.forEach((d, i) => d.shapes.push(next[i]));
  }
  return { list, byId, names: game.names };
}

function similarity(a, b) {
  const counts = new Map();
  for (const word of a) counts.set(word, (counts.get(word) ?? 0) + 1);
  let shared = 0;
  for (const word of b) {
    const n = counts.get(word) ?? 0;
    if (n) {
      shared++;
      counts.set(word, n - 1);
    }
  }
  return (2 * shared) / (a.length + b.length);
}

// Give each wanted name of the old bundle its counterpart in the new one.
// An unchanged function must use the counterpart in the same place, so such
// functions vote on names whose own code changed or isn't unique.
export function rebind(before, after, wanted) {
  const old = declarations(before),
    next = declarations(after);
  const local = new Map([...next.names].map(([name, id]) => [id, name]));
  const group = (list, round) => {
    const groups = new Map();
    for (const d of list) {
      const twins = groups.get(d.shapes[round]);
      if (twins) twins.push(d);
      else groups.set(d.shapes[round], [d]);
    }
    return groups;
  };
  const matched = new Map(),
    votes = new Map();
  for (const round of [3, 2, 1, 0]) {
    const theirs = group(next.list, round);
    for (const [shape, twins] of group(old.list, round)) {
      const found = theirs.get(shape);
      if (twins.length !== 1 || found?.length !== 1) continue;
      if (!matched.has(twins[0].id)) matched.set(twins[0].id, found[0]);
    }
  }
  for (const [id, d] of matched)
    old.byId.get(id).uses.forEach((used, i) => {
      const count = votes.get(used) ?? new Map();
      count.set(d.uses[i], (count.get(d.uses[i]) ?? 0) + 1);
      votes.set(used, count);
    });
  // Without votes, accept a changed function only if nothing else is close.
  function closest(source) {
    const [best, second] = next.list
      .filter((d) => local.has(d.id) && d.node?.type === source.node?.type)
      .map((d) => ({
        to: local.get(d.id),
        similarity: similarity(source.words, d.words),
      }))
      .sort((a, b) => b.similarity - a.similarity);
    return best.similarity > 0.9 && second.similarity < 0.85 ? best : {};
  }
  return wanted.map((name) => {
    const source = old.byId.get(old.names.get(name));
    if (!source) throw Error("No top-level declaration: " + name);
    const exact = matched.get(source.id);
    if (exact) return { name, to: local.get(exact.id), same: true };
    const ranked = [...(votes.get(source.id) ?? [])].sort(
      ([, a], [, b]) => b - a,
    );
    const total = ranked.reduce((sum, [, n]) => sum + n, 0);
    const [id, n] = ranked[0] ?? [];
    if (!id || n / total < 0.8)
      return { name, ...closest(source), same: false };
    const { words } = next.byId.get(id);
    return {
      name,
      to: local.get(id),
      same: words.join("\0") === source.words.join("\0"),
      similarity: similarity(source.words, words),
      votes: n + "/" + total,
    };
  });
}

function bundles(file) {
  const entries = unpack(readFileSync(file));
  const read = (pattern) =>
    entries.get([...entries.keys()].find((k) => pattern.test(k))).toString();
  return {
    main: read(/^web\/assets\/index-[^/]+\.js$/),
    settings: read(/^web\/assets\/workshop-roster-[^/]+\.js$/),
    version: JSON.parse(read(/^web\/version\.json$/)).displayVersion,
  };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , before, after, build = "0"] = process.argv;
  if (!after)
    throw Error("Usage: rebind.mjs <27427371 archive> <new archive> [build]");
  const table = new URL("../releases.json", import.meta.url);
  const releases = JSON.parse(readFileSync(table));
  if (verifyArchive(readFileSync(before)).names)
    throw Error("Compare with build 27427371, whose names the bindings use");
  const next = bundles(after);
  const rows = rebind(bundles(before), next, wanted());
  const missing = rows.filter((row) => !row.to);
  console.log(rows.filter((row) => row.same).length + " names, same code");
  for (const { name, to, similarity, votes } of rows.filter((r) => !r.same))
    console.log("Review", name, to ?? "not found", similarity, votes);
  if (missing.length) process.exitCode = 1;
  const asar = createHash("sha256").update(readFileSync(after)).digest("hex");
  const names = Object.fromEntries(rows.map(({ name, to }) => [name, to]));
  const rest = releases.filter((r) => r.asar !== asar);
  rest.push({ version: next.version, asar, build, names });
  writeFileSync(table, JSON.stringify(rest, null, 2) + "\n");
}
