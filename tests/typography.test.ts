import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

test("Component text uses the shared type scale and weight roles", () => {
  const tokens = readFileSync("src/typography.css", "utf8");
  for (const file of readdirSync("src", {
    recursive: true,
    encoding: "utf8",
  })) {
    if (!file.endsWith(".css") || file === "typography.css") continue;
    const css = readFileSync(join("src", file), "utf8");
    for (const [, key, value] of css.matchAll(
      /\b(font-size|font-weight|font)\s*:\s*([^;{}]+);/g,
    )) {
      if (value === "inherit" || value === "0") continue;
      const token = value.match(/^var\((--(?:type|weight)-[a-z]+)\)$/)?.[1];
      assert.ok(
        token && tokens.includes(token + ":"),
        file + " uses " + key + " " + value,
      );
    }
  }
});

test("Shared style references resolve to defined custom properties", () => {
  const sheets = readdirSync("src").filter((file) => file.endsWith(".css"));
  const css = sheets
    .map((file) => readFileSync(join("src", file), "utf8"))
    .join("\n");
  const names = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
  for (const [, name] of css.matchAll(/var\(\s*(--[\w-]+)\s*\)/g))
    assert.ok(names.has(name), "Missing CSS variable " + name);
});

test("Panel corners use the shared radius across component styles", () => {
  const token = readFileSync("src/spacing.css", "utf8").match(
    /--panel-radius:\s*([\d.]+px);/,
  )?.[1];
  assert.ok(token);
  for (const file of readdirSync("src").filter((file) =>
    file.endsWith(".css"),
  )) {
    const css = readFileSync(join("src", file), "utf8");
    for (const [, value] of css.matchAll(/\bborder-radius:\s*([^;{}]+);/g)) {
      assert.notEqual(
        value.trim(),
        token,
        file + " should use var(--panel-radius)",
      );
    }
  }
});

test("Spacing, corners and control heights use the shared steps", () => {
  for (const file of readdirSync("src").filter(
    (file) => file.endsWith(".css") && file !== "spacing.css",
  )) {
    const css = readFileSync(join("src", file), "utf8");
    for (const [, key, value] of css.matchAll(
      /(?<![\w-])((?:margin|padding)(?:-[a-z]+)*|(?:row-|column-)?gap|border-(?:[a-z]+-)*radius)\s*:\s*([^;{}]+);/g,
    )) {
      // Hairlines are fine, and so are sums that start from a shared step.
      if (/^(calc|max|min)\(.*var\(--/s.test(value)) continue;
      for (const [size, number, unit] of value
        .replace(/max\(.*\)/gs, "")
        .matchAll(/([\d.]+)(px|rem|em)\b/g))
        assert.ok(
          unit === "px" && Number(number) <= 2,
          `${file} uses ${key}: ${size}`,
        );
    }
    for (const [, size] of css.matchAll(/min-height:\s*(3[2-9]|4[0-8])px;/g))
      assert.fail(`${file} uses min-height: ${size}px`);
  }
});

test("Component colours come from the named list", () => {
  for (const file of readdirSync("src").filter(
    (file) =>
      file.endsWith(".css") && !["colors.css", "scenery.css"].includes(file),
  )) {
    const css = readFileSync(join("src", file), "utf8").replace(
      /\/\*.*?\*\//gs,
      "",
    );
    for (const [, key, value] of css.matchAll(/([\w-]+)\s*:\s*([^;{}]+);/g))
      assert.doesNotMatch(
        value,
        /#[\da-f]{3,8}\b|\b(?:rgb|hsl)a?\(|(?<![\w-])(?:white|black)(?![\w-])/i,
        `${file} uses ${key}: ${value}`,
      );
  }
});
