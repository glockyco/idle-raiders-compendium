import assert from "node:assert/strict";
import { parseExpressionAt } from "acorn";
export const classes = ["Warrior", "Archer", "Mage", "Priest"];
export function restrictions(source, data) {
  const rules = {};
  for (const [id, item] of Object.entries(data.gear)) {
    const names = [];
    let node = parseExpressionAt(source, item.offset, {
      ecmaVersion: "latest",
    });
    if (node.type === "SequenceExpression") node = node.expressions[0];
    if (node.type === "AssignmentExpression") {
      const end = source.indexOf(".build()", node.end);
      assert(end >= node.end && end - node.end < 1000, id);
      assert(
        !source.slice(node.end, end).includes(".unique"),
        "Review conditional uniqueness " + id,
      );
      node = node.right;
      names.push("build");
    }
    while (
      node.type === "CallExpression" &&
      node.callee.type === "MemberExpression"
    ) {
      const key = node.callee.property.name;
      names.push(key);
      if (key === "name")
        assert.equal(node.arguments[0].quasis[0].value.cooked, id);
      node = node.callee.object;
    }
    assert(
      names[0] === "build" &&
        names.includes("name") &&
        names.includes("isEquipment"),
      id,
    );
    if (item.class) assert(classes.includes(item.class), id);
    rules[id] = {
      unique: names.includes("unique"),
      allowed: item.class ? [item.class] : classes,
      offset: item.offset,
    };
  }
  for (const [id, variant] of Object.entries(data.variants)) {
    const parent = rules[variant.from];
    assert(parent, id);
    assert.deepEqual(parent.allowed, [variant.classRestriction]);
    rules[id] = { ...parent, from: variant.from };
  }
  return rules;
}
