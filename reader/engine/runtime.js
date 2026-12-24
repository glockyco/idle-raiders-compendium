import { chromium } from "playwright-core";
import { restore } from "./archive.js";
import { bindings } from "./bindings.js";
import assert from "node:assert/strict";

export const snapshot = process.env.STEAM_ARCHIVE;
export const candidate = snapshot;
export async function inspect(
  callback,
  source = snapshot,
  slot = null,
  importTime = null,
  view = {},
) {
  const { entries, meta } = restore(source);
  const lab = bindings(meta.names);
  const browser = await chromium.launch({
    chromiumSandbox: true,
    headless: true,
    args: [
      "--enable-unsafe-swiftshader",
      "--disable-background-networking",
      "--host-resolver-rules=MAP * ~NOTFOUND",
    ],
  });
  try {
    const context = await browser.newContext({
      serviceWorkers: "block",
      acceptDownloads: false,
      ...view,
    });
    const origin = "https://game.invalid";
    const blocked = [],
      errors = [];
    await context.route("**/*", (route) => {
      const url = new URL(route.request().url()),
        path = "web" + decodeURIComponent(url.pathname);
      if (url.origin !== origin || !entries.has(path)) {
        blocked.push(url.origin + url.pathname);
        return route.abort();
      }
      let body = entries.get(path);
      if (/^web\/assets\/index-[^/]+\.js$/.test(path))
        body = Buffer.concat([
          body,
          Buffer.from("\n;globalThis.lab=" + lab + ";"),
        ]);
      const contentType =
        {
          js: "text/javascript",
          html: "text/html",
          css: "text/css",
          json: "application/json",
          png: "image/png",
          webp: "image/webp",
          ogg: "audio/ogg",
          woff2: "font/woff2",
          ttf: "font/ttf",
        }[path.split(".").pop()] ?? "application/octet-stream";
      return route.fulfill({
        body,
        contentType,
        headers: {
          "Content-Security-Policy":
            "default-src 'self' blob: data:; script-src 'self' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; connect-src 'self' blob: data:; object-src 'none'; frame-src 'none'; form-action 'none'",
        },
      });
    });
    const p = await context.newPage();
    if (importTime !== null) await p.clock.setFixedTime(new Date(importTime));
    p.on("pageerror", (e) => errors.push(e.message.slice(0, 250)));
    try {
      await p.goto(origin + "/index.html", { waitUntil: "domcontentloaded" });
      await p.waitForFunction(
        () => window.lab?.game.scene.getScenes(true).some((s) => s.menuDom),
        null,
        { timeout: 15000 },
      );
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
      const result = await callback(p);
      assert.deepEqual(errors, []);
      assert.deepEqual(blocked, []);
      return result;
    } catch (e) {
      console.error(
        errors.slice(0, 3),
        blocked.slice(0, 5),
        await p.evaluate(() => [
          window.lab?.game.scene.getScenes(true).map((s) => s.sys.settings.key),
          document.querySelector("#fatal-error")?.textContent?.slice(0, 180),
        ]),
      );
      throw e;
    }
  } finally {
    await browser.close();
  }
}
