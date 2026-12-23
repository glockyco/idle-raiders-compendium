import { parseExpressionAt } from "acorn";
import assert from "node:assert/strict";
// The bundler can move a table between the main file and the settings file in
// any release, so search them together. Offsets match the main file.
export function gameSource(entries) {
  return [/^web\/assets\/index-[^/]+\.js$/, /^web\/assets\/workshop-roster-/]
    .map((name) => {
      const files = [...entries.keys()].filter((k) => name.test(k));
      assert.equal(files.length, 1);
      return entries.get(files[0]).toString();
    })
    .join("\n;");
}
export function tables(entries) {
  return literalTable(gameSource(entries));
}
export function literalTable(src) {
  function read(n) {
    if (n.type === "ObjectExpression")
      return Object.fromEntries(
        n.properties.map((p) => {
          assert.equal(p.type, "Property");
          assert.ok(!p.computed && !p.method);
          return [p.key.name ?? p.key.value, read(p.value)];
        }),
      );
    if (n.type === "ArrayExpression") return n.elements.map(read);
    if (n.type === "Literal") return n.value;
    if (n.type === "TemplateLiteral" && n.expressions.length === 0)
      return n.quasis[0].value.cooked;
    if (n.type === "UnaryExpression" && n.operator === "!")
      return !read(n.argument);
    if (n.type === "UnaryExpression" && n.operator === "-")
      return -read(n.argument);
    throw Error("Review " + n.type + " " + n.start);
  }

  function table(marker) {
    const start = src.indexOf(marker);
    assert.ok(start > 0 && src.lastIndexOf(marker) === start, marker);
    const n = parseExpressionAt(src, start, { ecmaVersion: "latest" });
    return read(n.type === "SequenceExpression" ? n.expressions[0] : n);
  }
  return table;
}
