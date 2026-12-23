import { literalTable } from "./table.js";
import assert from "node:assert/strict";
export function recipes(entries) {
  const src = [...entries]
    .find(([k]) => /^web\/assets\/index-[^/]+\.js$/.test(k))[1]
    .toString();
  const read = literalTable(src);
  const other = read("[{item:`StrangeDevice`},{item:`Beastslayer`}");
  const enchantments = [
    ...src.matchAll(/([\w$]+)\(\(\)=>[\w$]+\.name\(`(Enchantment\w+)`\)/g),
  ];
  assert.equal(new Set(enchantments.map((m) => m[1])).size, 1);
  assert.equal(enchantments.length, 7);
  assert.match(src, /\.isUnique&&\(\w\.forgetRecipeOnBuy=!\w\.preventOnBuy\)/);
  return [...enchantments.map((m) => ({ item: m[2] })), ...other].map(
    ({ item: id, options }) => {
      const marker = ".name(`" + id + "`)";
      const start = src.indexOf(marker);
      assert.ok(start > 0 && src.lastIndexOf(marker) === start, id);
      const body = src.slice(start, src.indexOf(".build()", start));
      const once = body.includes(".unique()") && !options?.preventOnBuy;
      const price = body.match(/\.price\(([\w$]+),(\[.*?\])\)/);
      let gold,
        items,
        artifacts = 0;
      if (price) {
        gold = Number(price[1]);
        items = literalTable("=" + price[2])(price[2]);
      } else {
        const [, g, m, a] = body.match(
          /\.price\(([\w$]+),([\w$]+)\.map\(\w=>\(\{\.\.\.\w\}\)\),([\w$]+)\)/,
        );
        const anchor = "," + g + "=";
        const pos = src.lastIndexOf(anchor, start);
        const part = src.slice(pos, src.indexOf(";", pos));
        const match = part.match(
          /^,(\w+)=([\de]+),(\w+)=([\de]+),(\w+)=(\[.*\])$/,
        );
        assert.ok(match, id);
        assert.deepEqual([match[1], match[3], match[5]], [g, a, m]);
        gold = Number(match[2]);
        artifacts = Number(match[4]);
        items = literalTable(part)(match[6]);
      }
      assert(
        [gold, artifacts, ...items.map((x) => x.count)].every(
          (x) => Number.isSafeInteger(x) && x >= 0,
        ),
      );
      return {
        id,
        key: "Recipe" + id,
        once,
        cost: { gold, artifacts, items },
        offset: start,
      };
    },
  );
}
