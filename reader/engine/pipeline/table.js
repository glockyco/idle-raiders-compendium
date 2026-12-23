import { parseExpressionAt } from "acorn";
import assert from "node:assert/strict";
export function tables(entries) {
  const src = [...entries]
    .find(([k]) => /^web\/assets\/index-[^/]+\.js$/.test(k))[1]
    .toString();
  return literalTable(src);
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
