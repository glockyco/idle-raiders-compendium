import { draftJourney } from "./draft-journey.mjs";
import { savedJourney } from "./saved-journey.mjs";
import { spawn } from "node:child_process";
import { chromium, webkit } from "playwright-core";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";

const origin = new URL(process.argv[2] || "http://127.0.0.1:4321").origin;
const output = ".local/journeys";
mkdirSync(output, { recursive: true });

// WebKit drops every mouse click while a Mac's display is asleep.
if (process.platform === "darwin")
  spawn("caffeinate", ["-u", "-d", "-w", String(process.pid)], {
    stdio: "ignore",
  }).unref();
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
    async function ready() {
      await page
        .locator("astro-island:not([ssr])")
        .first()
        .waitFor({ state: "attached" });
    }
    async function capture(name) {
      await page.evaluate(() => document.fonts.ready);
      const wide = await page.evaluate(() =>
        document.documentElement.scrollWidth <= innerWidth
          ? []
          : [...document.querySelectorAll("body *")]
              .filter((el) => el.getBoundingClientRect().right > innerWidth)
              .map((el) => el.outerHTML.slice(0, 120)),
      );
      assert.deepEqual(wide, [], name + " is wider than the screen");
      await page.screenshot({
        path: output + "/" + name + "-" + width + ".png",
      });
    }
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
      await capture(file);
      const direct = await page.reload();
      await ready();
      assert.equal(direct?.status(), 200, path);
      await page
        .locator("main")
        .getByText(text, { exact: false })
        .first()
        .waitFor();
      console.log(width, path);
    }
    await page.goto(origin + "/");
    await ready();
    const marker = page.getByRole("button", {
      name: "Show Banished Orc 2 on map",
    });
    const drop = page.locator('.raidSelection a[href^="/equipment/"]').first();
    async function tabTo(target) {
      for (let i = 0; i < 24; i++) {
        await page.keyboard.press("Tab");
        if (await target.evaluate((el) => el === document.activeElement))
          return;
      }
      assert.fail("Cannot tab to " + target);
    }
    const input = page.getByRole("combobox").first();
    if (width >= 600) {
      // React attaches the shortcut shortly after the page becomes ready.
      const focused = () =>
        input.evaluate((el) => el === document.activeElement);
      for (let i = 0; i < 50 && !(await focused()); i++) {
        await page.keyboard.press("/");
        await page.waitForTimeout(100);
      }
      assert(await focused(), "The search never got the focus");
      await page.keyboard.type("T10 bosses");
    } else await input.fill("T10 bosses");
    const option = page.getByRole("option").first();
    // The state shows whether the search never got the focus or lost the text.
    await option.waitFor().catch(async (error) => {
      const state = await input.evaluate((el) => ({
        text: el.value,
        active: document.activeElement?.outerHTML.slice(0, 200),
        pageFocused: document.hasFocus(),
      }));
      throw new Error("No search results: " + JSON.stringify(state), {
        cause: error,
      });
    });
    if (width >= 600) await page.keyboard.press("Enter");
    else await option.tap();
    await marker.waitFor();
    if (width >= 600) {
      await tabTo(marker);
      await page.keyboard.press("Enter");
    } else {
      await page.getByRole("button", { name: "Enlarge map" }).tap();
      await marker.tap();
    }
    await page.waitForURL("**/raids/BanishedWarriors/?enemy=banishedOrc2");
    await drop.waitFor();
    const href = await drop.getAttribute("href");
    if (width >= 600) {
      await tabTo(drop);
      await page.keyboard.press("Enter");
    } else await drop.tap();
    await page.waitForURL(origin + href);
    await page.goBack();
    await marker.waitFor();
    await page
      .locator('.pin.selected[aria-label="Show Banished Orc 2 on map"]')
      .waitFor();
    await drop.scrollIntoViewIfNeeded();
    await capture("orc-pair");
    await page.goto(origin + "/enemies/CovensSeat-green_witch/");
    await ready();
    await page.getByText("Drops after both bosses fall").waitFor();
    await page.locator(".drops a").first().waitFor();
    for (const [query, path, text, file] of [
      ["quest tracking", "/quests/", "Missing the quest tracker?", "tracker"],
      [
        "protective shield drop",
        "/skills/SkillbookProtectiveShield/",
        "no known way",
        "shield",
      ],
      [
        "rejuvenation III",
        "/skills/SkillbookRejuvenationLevel3/",
        "no known way",
        "rejuvenation",
      ],
      ["bartering", "/buildings/WeaponForge/", "20% more or less", "barter"],
      [
        "light arrow II",
        "/mercenary-books/MercBookQuickShotUncommon/",
        "still costs 75 mana",
        "light-arrows",
      ],
      [
        "how to upgrade war tent",
        "/buildings/WarTent/",
        "Click the building",
        "war-tent",
      ],
      ["upgrade armory", "/buildings/Armory/", "Click the building", "armory"],
      [
        "tower set bonus",
        "/buildings/GodsFingerTower/",
        "all raiders get",
        "finger",
      ],
      [
        "mercenary death",
        "/buildings/MercenaryGuild/",
        "Automatic rehiring",
        "rehire",
      ],
      [
        "instant fireball",
        "/skills/SkillbookInnerCombustion/",
        "cast itself",
        "fireball",
      ],
      ["farm 12", "/farms/ruthlessClan1/", "Level 12", "farm12"],
      [
        "raid cooldown",
        "/mechanics/RaidCooldown/",
        "one-hour timer",
        "cooldown",
      ],
      ["mastery bonus", "/buildings/EternalArchive/", "For guards", "mastery"],
      [
        "heist",
        "/mechanics/Adventures/#heist",
        "Heist and adventure gold",
        "heist",
      ],
      [
        "legendary artifact farming",
        "/equipment/?rarity=artifact",
        "107 of 558",
        "artifact",
      ],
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
      await ready();
      const input = page.getByRole("combobox").first();
      await input.fill(query);
      await page.locator('[role="option"]').first().waitFor();
      if (width < 600) await page.locator('[role="option"]').first().tap();
      else await input.press("Enter");
      await check(path, text, file);
      if (file === "tracker") {
        await page.getByText("Missing the quest tracker?").click();
        await page
          .getByText("Show the quest tracker", { exact: true })
          .waitFor();
        await capture("tracker-open");
      }
      if (file === "artifact") {
        await page.getByText("Show all", { exact: true }).first().click();
        const all = page.locator(".artifactRoutes");
        assert.equal(await all.count(), 107);
        assert.deepEqual(await page.locator(".gearTier h2").allTextContents(), [
          ...Array.from({ length: 16 }, (_, i) => "Tier " + (i + 1)),
          "No raid tier",
        ]);
        assert.equal(await all.locator('a[href^="/loot/"]').count(), 83);
        assert.equal(await all.locator('a[href^="/enemies/"]').count(), 36);
        assert.equal(await all.locator('a[href^="/quests/"]').count(), 1);
        assert.equal(
          await all.filter({ hasNot: page.locator("a") }).count(),
          0,
        );
        const picker = page.locator(".gearTierPicker");
        await picker.selectOption("10");
        assert.equal(await page.locator(".artifactRoutes").count(), 12);
        assert.equal(
          new URL(page.url()).search,
          "?rarity=artifact&minTier=10&maxTier=10",
        );
        await picker.selectOption("none");
        await page.reload();
        await ready();
        // The page applies the filter from its address after it loads.
        await page.locator('.artifactRoutes a[href^="/quests/"]').waitFor();
        assert.equal(await page.locator(".gearName").count(), 1);
      }
      if (file === "cooldown") {
        await page.locator("main details summary").first().click();
        await capture("timer-expanded");
      }
      if (file === "stone") {
        await page
          .locator('main a[href="/buildings/MiningCave/"]')
          .first()
          .click();
        await check("/buildings/MiningCave/", "in wages", "mine");
      }
    }
    await page.goto(origin + "/loot/1/");
    await ready();
    await page.getByText("Compare all tier 1 Artifact gear").click();
    await page.getByText("3 of 558", { exact: true }).first().waitFor();
    const routes = page.locator(".artifactRoutes");
    assert.equal(await routes.locator('a[href="/loot/1/"]').count(), 3);
    await page.locator(".filterToggle").click();
    await page
      .locator("select[aria-label='Maximum raid tier']")
      .selectOption("16");
    await page
      .locator("select[aria-label='Acquisition source']")
      .selectOption("Raid enemies");
    await page.getByText("35 of 558", { exact: true }).first().waitFor();
    await page.getByText("Where do Artifact items drop?").click();
    await capture("filtered");
    await routes
      .locator('a[href^="/enemies/"]')
      .first()
      .evaluate((el) => el.scrollIntoView({ block: "center" }));
    await capture("artifact-enemies");
    const source = page.locator("select[aria-label='Acquisition source']");
    await source.selectOption("Raid tier pools");
    await page.getByText("83 of 558", { exact: true }).first().waitFor();
    await source.selectOption("Quest rewards");
    for (const bound of ["Minimum", "Maximum"]) {
      await page
        .locator("select[aria-label='" + bound + " raid tier']")
        .selectOption({ index: 0 });
    }
    await page.getByText("1 of 558", { exact: true }).first().waitFor();
    await page
      .locator('main a[href="/equipment/BurningSeal/"]')
      .last()
      .waitFor();
    await routes.locator('a[href="/quests/ReigniteTheSeal/"]').waitFor();
    await page.getByText("Clear filters", { exact: true }).first().click();
    await page.getByText("1–25 of 558", { exact: true }).first().waitFor();
    assert.equal(await routes.count(), 0);
    const tierPicker = page.locator(".gearTierPicker");
    await tierPicker.selectOption("1");
    const pin = page.locator(".comparePick input").first();
    await pin.check();
    await tierPicker.selectOption("none");
    assert.equal(await page.locator(".gearName").count(), 18);
    await tierPicker.selectOption("1");
    assert(await pin.isChecked());
    await pin.uncheck();
    await tierPicker.selectOption("");
    await page.getByLabel("Filter by stat").selectOption("ATTACK_SPEED");
    assert.equal(await page.locator(".gearTier").count(), 0);
    await page.locator(".gearBonuses .matched").first().waitFor();
    for (const [id, level] of [
      ["Bandit", "12"],
      ["ExperiencedBandit", "9"],
    ]) {
      await page.goto(origin + "/mercenaries/" + id + "/");
      await ready();
      await page
        .getByRole("button", { name: "Adventures", exact: true })
        .click();
      await page.getByLabel("Expertise level").fill(level);
      await page
        .getByText("Heist · Rank 2")
        .evaluate((el) => el.scrollIntoView({ block: "center" }));
      await capture(id);
    }
    for (const route of ["raids", "raids/Crypt", "mechanics", "loot"]) {
      await page.goto(origin + "/" + route + "/");
      await ready();
      if (route === "raids/Crypt")
        await page.getByText("When raids reopen").scrollIntoViewIfNeeded();
      await capture(route.replace("/", "-"));
    }
    // A click on a guide's picture opens the file, not a page of the site.
    await page.goto(origin + "/quests/TrickAnEfreet/");
    await ready();
    await page.locator('a[href="/guide/efreet-quest.webp"]').click();
    await page.waitForURL("**/guide/efreet-quest.webp");
    assert.equal(await page.evaluate(() => document.contentType), "image/webp");
    await page.goBack();
    await page.getByRole("heading", { name: "Trick an Efreet" }).waitFor();
    // Fights with several bosses must fit their window.
    await page.goto(origin + "/mechanics/BossEnrage/");
    await ready();
    await page.getByLabel("Boss", { exact: true }).selectOption({
      label: "Humanoid Zombie, Humanoid Skull, Humanoid Pumpkin",
    });
    assert(
      await page.evaluate(() => {
        const box = (e) => e.getBoundingClientRect();
        const bosses = [...document.querySelectorAll(".enrageBoss .icon")];
        const numbers = box(document.querySelector(".enrageNow dl"));
        return (
          bosses.length === 3 &&
          bosses.every(
            (e) =>
              box(e).bottom <= numbers.top + 1 && box(e).right <= innerWidth,
          )
        );
      }),
    );
    await capture("BossEnrage");
    // "None" is a valid choice for the second book.
    await page.goto(origin + "/skills/SkillbookMagicMissilesLevel2/");
    await ready();
    await page.getByLabel("Arcane Bombardment").selectOption("");
    await page.getByLabel("Starting mana").fill("50");
    await page.getByText("mana spent").waitFor();
    await savedJourney(page, origin, ready, capture);
    await draftJourney(browser, origin, {
      viewport: { width, height: 820 },
      hasTouch: width < 600,
    });
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
