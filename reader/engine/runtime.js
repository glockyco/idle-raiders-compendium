import { chromium } from "playwright-core";
import { restore } from "./archive.js";
import { bindings } from "./bindings.js";
import assert from "node:assert/strict";

export const snapshot = process.env.STEAM_ARCHIVE;
export const candidate = snapshot;
const origin = "https://game.invalid";
const types = {
  js: "text/javascript",
  html: "text/html",
  css: "text/css",
  json: "application/json",
  png: "image/png",
  webp: "image/webp",
  ogg: "audio/ogg",
  woff2: "font/woff2",
  ttf: "font/ttf",
};

/** The game's files, with access to the parts the probes use. */
export function readGame(source = snapshot) {
  const { entries, meta } = restore(source);
  const lab = Buffer.from("\n;globalThis.lab=" + bindings(meta.names) + ";");
  const files = new Map(entries);
  for (const [path, body] of entries)
    if (/^web\/assets\/index-[^/]+\.js$/.test(path))
      files.set(path, Buffer.concat([body, lab]));
  return { files, meta };
}

export const launch = () =>
  chromium.launch({
    chromiumSandbox: true,
    headless: true,
    args: [
      "--enable-unsafe-swiftshader",
      "--disable-background-networking",
      "--host-resolver-rules=MAP * ~NOTFOUND",
    ],
  });

/**
 * Opens a page that can play any number of games one after another. `play`
 * starts one from a save, or a new one without, and passes the page on. `before`
 * gets the page while it still shows the menu.
 */
export async function openPage(
  browser,
  { files },
  { importTime, slower, view } = {},
) {
  const context = await browser.newContext({
    serviceWorkers: "block",
    acceptDownloads: false,
    ...view,
  });
  const blocked = [],
    errors = [];
  await context.route("**/*", (route) => {
    const url = new URL(route.request().url()),
      path = "web" + decodeURIComponent(url.pathname);
    if (url.origin !== origin || !files.has(path)) {
      blocked.push(url.origin + url.pathname);
      return route.abort();
    }
    return route.fulfill({
      body: files.get(path),
      contentType: types[path.split(".").pop()] ?? "application/octet-stream",
      headers: {
        "Content-Security-Policy":
          "default-src 'self' blob: data:; script-src 'self' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; connect-src 'self' blob: data:; object-src 'none'; frame-src 'none'; form-action 'none'",
      },
    });
  });
  const p = await context.newPage();
  // Makes the page's processor this many times slower.
  if (slower > 1)
    await (
      await context.newCDPSession(p)
    ).send("Emulation.setCPUThrottlingRate", { rate: slower });
  if (importTime != null) await p.clock.setFixedTime(new Date(importTime));
  p.on("pageerror", (e) => errors.push(e.message.slice(0, 250)));

  async function start(slot, before) {
    // Load everything again, because a game leaves things behind that change
    // the next one.
    if (p.url().startsWith(origin)) {
      await p.evaluate(() => localStorage.clear());
      await p.reload({ waitUntil: "domcontentloaded" });
    } else
      await p.goto(origin + "/index.html", { waitUntil: "domcontentloaded" });
    await p.waitForFunction(
      () => window.lab?.game.scene.getScenes(true).some((s) => s.menuDom),
      null,
      { timeout: 15000 },
    );
    if (before) await before(p);
    await p.evaluate((slot) => {
      if (window.steamHost || window.require || window.process)
        throw Error("Unexpected host bridge");
      const menu = lab.game.scene.getScenes(true).find((s) => s.menuDom);
      if (slot) {
        const saved = menu.saves.newSavegame("Isolated test", slot);
        saved.setRuleset("adventures");
        if (!menu.persistImport(saved))
          throw Error("Could not load isolated copy");
        menu.startGame({ savegameId: saved.getId(), ruleset: "adventures" });
      } else
        menu.startGame({
          newGame: true,
          ruleset: "adventures",
          newGameName: "My party",
        });
    }, slot);
    await p.waitForFunction(
      () =>
        lab.game.scene
          .getScenes(true)
          .some((s) => s.gameSystem && s.raiders?.length),
      null,
      { timeout: 15000 },
    );
    await p.evaluate(() => {
      lab.scene = lab.game.scene.getScenes(true).find((s) => s.gameSystem);
    });
    assert.equal(await p.evaluate(() => lab.mode()), "adventures");
  }
  return {
    async play(slot, callback, before) {
      try {
        await start(slot, before);
        const result = await callback(p);
        assert.deepEqual(errors, []);
        assert.deepEqual(blocked, []);
        return result;
      } catch (e) {
        console.error(
          errors.slice(0, 3),
          blocked.slice(0, 5),
          await p
            .evaluate(() => [
              window.lab?.game.scene
                .getScenes(true)
                .map((s) => s.sys.settings.key),
              document
                .querySelector("#fatal-error")
                ?.textContent?.slice(0, 180),
            ])
            .catch(() => "The page is gone"),
        );
        throw e;
      }
    },
    close: () => context.close(),
  };
}

/** Plays one game in a browser of its own. */
export async function inspect(
  callback,
  source = snapshot,
  slot = null,
  importTime = null,
  view = {},
) {
  const game = readGame(source);
  const browser = await launch();
  try {
    const page = await openPage(browser, game, { importTime, view });
    return await page.play(slot, callback);
  } finally {
    await browser.close();
  }
}
