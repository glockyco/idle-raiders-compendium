import { sample } from "./saved-journey.mjs";
import lz from "lz-string";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const origin = new URL(process.argv[2] || "http://127.0.0.1:4321").origin;
const browser = await chromium.launch({ chromiumSandbox: true });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  const client = await page.context().newCDPSession(page);
  await client.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  let stale = false;
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (stale && url.pathname.includes("import.worker-"))
      return route.fulfill({ status: 404, body: "" });
    return route.continue();
  });
  const ready = () =>
    page
      .locator("astro-island:not([ssr])")
      .first()
      .waitFor({ state: "attached" });
  const time = () => page.evaluate(() => Math.round(performance.now()));
  await page.goto(origin + "/", { waitUntil: "domcontentloaded" });
  await ready();
  const home = await time();
  const input = page.getByRole("combobox").first();
  await input.fill("legendary artifact farming");
  await page.locator('[role="option"]').first().waitFor();
  const results = await time();
  await input.press("Enter");
  await page.waitForURL("**/equipment/?rarity=artifact");
  await ready();
  const start = Date.now();
  await page.getByText("Show all", { exact: true }).first().click();
  await page.locator(".artifactRoutes").nth(106).waitFor({ state: "attached" });
  const list = Date.now() - start;
  const back = Date.now();
  await page.goBack();
  await ready();
  assert.equal(page.url(), origin + "/");
  console.log("ms at 4x CPU slowdown", {
    home,
    firstResults: results,
    expand107: list,
    back: Date.now() - back,
  });
  // What somebody types before the scripts are loaded has to stay.
  let load;
  const loaded = new Promise((done) => (load = done));
  await page.route("**/_astro/*.js", async (route) => {
    await loaded;
    await route.fallback();
  });
  await page.goto(origin + "/", { waitUntil: "commit" });
  await input.fill("T10 bosses");
  load();
  await page.locator('[role="option"]').first().waitFor();
  assert.equal(await input.inputValue(), "T10 bosses");
  await page.goto(origin + "/library/");
  await ready();
  stale = true;
  await page.getByLabel("Game export").fill("invalid");
  await page.getByRole("button", { name: "Review import" }).click();
  await page.getByText(/Save your draft, reload/).waitFor();
  assert.equal(await page.getByLabel("Game export").inputValue(), "");
  stale = false;
  await page.reload();
  await ready();
  await page
    .getByLabel("Game export")
    .fill(
      Buffer.from(
        lz.compressToUint8Array(JSON.stringify(sample("early"))),
      ).toString("base64"),
    );
  await page.getByRole("button", { name: "Review import" }).click();
  await page.getByRole("button", { name: "Save imported party" }).waitFor();
  console.log("Import recovered after reload");
} finally {
  await browser.close();
}
