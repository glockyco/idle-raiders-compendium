import { chromium } from "playwright-core";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const origin = new URL(process.argv[2] || "http://127.0.0.1:4321").origin;
const browser = await chromium.launch({ chromiumSandbox: true });
const issues = new Set();
try {
  for (const width of [1280, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 820 } });
    await page.route("**/*", (route) =>
      new URL(route.request().url()).origin === origin
        ? route.continue()
        : route.abort(),
    );
    for (const path of [
      "/",
      "/equipment/?rarity=artifact",
      "/sets/SetOfTheSealer/",
      "/equipment/GoldenSword/",
      "/buildings/MercenaryGuild/",
      "/buildings/GodsFingerTower/",
      "/buildings/Armory/",
      "/buildings/ScoutTower/",
      "/mercenaries/Bandit/",
      "/raids/Crypt/",
      "/raids/BanishedWarriors/?enemy=banishedOrc2",
      "/enemies/CovensSeat-green_witch/",
      "/buildings/WeaponForge/",
      "/buildings/ArmorForge/",
      "/buildings/Leatherworker/",
      "/mercenary-books/MercBookQuickShotUncommon/",
      "/skills/SkillbookProtectiveShield/",
      "/quests/",
      "/skills/SkillbookInnerCombustion/",
      "/library/",
      "/party/",
      "/goals/",
    ]) {
      await page.goto(origin + path);
      await page
        .locator("astro-island:not([ssr])")
        .first()
        .waitFor({ state: "attached" });
      if (path.startsWith("/equipment/?"))
        await page.locator(".filterToggle").click();
      if (path.includes("Bandit"))
        await page
          .getByRole("button", { name: "Adventures", exact: true })
          .click();
      await page.evaluate(() => document.fonts.ready);
      if (path === "/raids/Crypt/") {
        const zoom = page.getByRole("button", { name: "Enlarge map" });
        await zoom.focus();
        await page.keyboard.press("Enter");
        await page.getByRole("button", { name: "Fit map" }).waitFor();
        await page.keyboard.press("Space");
        await zoom.waitFor();
        assert(await zoom.evaluate((el) => el === document.activeElement));
      }
      await page.addScriptTag({
        path: createRequire(import.meta.url).resolve("axe-core/axe.min.js"),
      });
      const findings = await page.evaluate(async () => {
        const result = await axe.run({
          runOnly: {
            type: "tag",
            values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
          },
        });
        return result.violations.map((v) => [
          v.id,
          v.nodes.length,
          v.nodes[0].target,
          v.nodes[0].failureSummary,
        ]);
      });
      for (const [id, n, selector, why] of findings) {
        if (!issues.has(id)) console.log(id, selector, why);
        issues.add(id);
        console.log(width, path, id, n);
      }
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path,
      );
    }
    await page.close();
  }
} finally {
  await browser.close();
}
console.log("Accessibility findings", [...issues]);
assert.equal(issues.size, 0);
