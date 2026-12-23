import { chromium, webkit } from "playwright-core";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";

const origin = new URL(process.argv[2] || "http://127.0.0.1:4321").origin;
const output = ".local/journeys";
mkdirSync(output, { recursive: true });

for (const [engine, width] of [
  [chromium, 1280],
  [webkit, 390],
]) {
  const browser = await engine.launch(
    engine === chromium ? { chromiumSandbox: true } : {},
  );
  try {
    const page = await browser.newPage({
      viewport: { width, height: 820 },
      hasTouch: width < 600,
      deviceScaleFactor: width < 600 ? 1 : 0.65,
    });
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    page.on("response", (response) => {
      if (response.status() < 400 || new URL(response.url()).origin !== origin)
        return;
      // Cloudflare can refuse speculative requests while serving navigations.
      if (
        response.status() === 503 &&
        response.request().headers()["sec-purpose"] === "prefetch" &&
        "cf-speculation-refused" in response.headers()
      )
        return;
      errors.push(response.status() + " " + response.url());
    });
    await page.route("**/*", (route) =>
      new URL(route.request().url()).origin === origin
        ? route.continue()
        : route.abort(),
    );
    async function check(path, text, file) {
      await page.waitForURL(origin + path);
      await page
        .locator("main")
        .getByText(text, { exact: false })
        .first()
        .waitFor();
      await page.evaluate(() => document.fonts.ready);
      await page.waitForFunction(() =>
        Array.from(document.querySelectorAll("main img")).every((image) => {
          const box = image.getBoundingClientRect();
          return (
            !image.checkVisibility() ||
            !box.width ||
            !box.height ||
            box.top >= innerHeight ||
            box.bottom <= 0 ||
            box.left >= innerWidth ||
            box.right <= 0 ||
            (image.complete && image.naturalWidth > 0)
          );
        }),
      );
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path,
      );
      await page.screenshot({
        path: output + "/" + file + "-" + width + ".png",
      });
      const direct = await page.reload();
      assert.equal(direct?.status(), 200, path);
      await page
        .locator("main")
        .getByText(text, { exact: false })
        .first()
        .waitFor();
      console.log(width, path);
    }
    for (const [query, path, text, file] of [
      ["mysterious stones", "/items/MysteryStone/", "Lucky Strike", "stone"],
      [
        "how to unlock the mine",
        "/items/BuildingPlanMiningCave/",
        "Anubis",
        "plan",
      ],
      ["golden sword drop chance", "/equipment/GoldenSword/", "0.02%", "sword"],
      [
        "anubis autoheal",
        "/enemies/TombOfThePharao-anubis/#ability-life-steal-aoe",
        "Life Steal AOE",
        "anubis",
      ],
      [
        "spell casting speed",
        "/mechanics/Stats/?stat=ATTACK_SPEED",
        "3-second cast",
        "speed",
      ],
    ]) {
      await page.goto(origin + "/");
      await page
        .locator("astro-island:not([ssr])")
        .first()
        .waitFor({ state: "attached" });
      const input = page.getByRole("combobox").first();
      await input.fill(query);
      await page.locator('[role="option"]').first().waitFor();
      if (width < 600) await page.locator('[role="option"]').first().tap();
      else await input.press("Enter");
      await check(path, text, file);
      if (file === "stone") {
        await page
          .locator('main a[href="/buildings/MiningCave/"]')
          .first()
          .click();
        await check("/buildings/MiningCave/", "12 minutes", "mine");
      }
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
