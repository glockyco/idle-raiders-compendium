// List the ability and buff definitions that differ between two builds. The
// catalog can't show such a change, because it only holds names and numbers.
import { parse, tokenizer } from "acorn";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { unpack } from "../read.mjs";

const options = { ecmaVersion: "latest", sourceType: "module" };

// Drop generated names, but keep property names, text and numbers.
function shape(code) {
  const tokens = [...tokenizer("(" + code + ")", options)].map((t) => [
    t.type.label,
    String(t.value ?? t.type.label),
  ]);
  return tokens
    .map(([label, text], i) => {
      const before = tokens[i - 1]?.[1],
        key = tokens[i + 1]?.[1] === ":" && /^[{,]$/.test(before);
      return label === "name" && !/^\??\.$/.test(before) && !key ? "_" : text;
    })
    .join(" ");
}
function definitions(file) {
  const entries = unpack(readFileSync(file));
  const name = [...entries.keys()].find((k) =>
    /^web\/assets\/index-[^/]+\.js$/.test(k),
  );
  const source = entries.get(name).toString();
  const calls = [];
  (function walk(node) {
    if (Array.isArray(node)) return node.forEach(walk);
    if (!node || typeof node.type !== "string") return;
    const [first, second] = node.arguments ?? [];
    const id = first?.value ?? first?.quasis?.[0].value.cooked;
    if (
      node.callee?.type === "Identifier" &&
      typeof id === "string" &&
      /Function/.test(second?.type)
    )
      calls.push({ by: node.callee.name, id, node });
    for (const key in node) if (typeof node[key] === "object") walk(node[key]);
  })(parse(source, options));
  // War Cry and Stun are registered by the functions that register the rest.
  const by = new Set(
    calls.filter((c) => /^(WarCry|StunBuff)$/.test(c.id)).map((c) => c.by),
  );
  assert(by.size, "No ability definitions found");
  const found = new Map();
  for (const { by: caller, id, node } of calls)
    if (by.has(caller))
      found.set(
        id,
        (found.get(id) ?? "") + shape(source.slice(node.start, node.end)),
      );
  return found;
}
const [, , before, after] = process.argv;
if (!after)
  throw Error("Usage: compare-abilities.mjs <old archive> <new archive>");
const a = definitions(before),
  b = definitions(after);
for (const id of new Set([...a.keys(), ...b.keys()]))
  if (a.get(id) !== b.get(id))
    console.log(!a.has(id) ? "Added" : !b.has(id) ? "Removed" : "Changed", id);
console.log(b.size + " definitions compared");
