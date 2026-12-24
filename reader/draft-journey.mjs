import assert from "node:assert/strict";
import { fragment } from "../src/io.ts";
import { fresh } from "../src/rules.ts";

// Drafts must survive a reload and a closed tab. Each case gets a new context.
export async function draftJourney(browser, origin, options) {
  const context = await browser.newContext(options);
  await context.route("**/*", (route) =>
    new URL(route.request().url()).origin === origin
      ? route.continue()
      : route.abort(),
  );
  const build = fragment({ party: { ...fresh(), level: 33 }, loadouts: {} });
  let prompts = 0;
  async function open(path) {
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.on("dialog", (dialog) => {
      prompts++;
      dialog.accept();
    });
    await page.goto(origin + path);
    await level(page).waitFor();
    return page;
  }
  const level = (page) =>
    page.getByRole("spinbutton", { name: "Level", exact: true });
  async function shows(page, n) {
    await page.waitForFunction(
      (n) =>
        [...document.querySelectorAll("label.numberField")].some(
          (label) =>
            label.textContent === "Level" &&
            label.querySelector("input").value === n,
        ),
      String(n),
    );
  }
  try {
    const first = await open("/party/");
    await level(first).fill("43");
    await first.getByText("Draft kept in this browser").first().waitFor();
    // Leave at once, before the delayed write.
    await level(first).fill("44");
    await first.goto("about:blank");
    await first.close();
    const second = await open("/party/");
    await shows(second, 44);
    await second.getByText("Draft kept in this browser").first().waitFor();
    await level(second).fill("45");
    await second.reload();
    await shows(second, 45);

    // A shared link opens in its tab only.
    const shared = await open("/party/" + build);
    await shows(shared, 33);
    await shared.getByText(/Your own draft is still there/).waitFor();
    await shared.reload();
    await shows(shared, 33);
    await level(shared).fill("34");
    await shared.getByText("Unsaved changes").first().waitFor();
    await shared.close();
    const third = await open("/party/");
    await shows(third, 45);

    // Pasting a link into an open planner changes only the fragment.
    const before = prompts;
    await third.evaluate((hash) => (location.hash = hash), build);
    await shows(third, 33);
    assert.equal(prompts, before + 1);
    assert.equal(new URL(third.url()).hash, "");
    await third.getByRole("button", { name: /Undo$/ }).first().click();
    await shows(third, 45);
    console.log("Draft journeys passed", options.viewport.width);
  } finally {
    await context.close();
  }
}
