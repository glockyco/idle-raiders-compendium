import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// Render the social card with the site's CSS and freshly extracted sprites.
export async function cover(site) {
  const b = await chromium.launch({ chromiumSandbox: true });
  try {
    const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
    const street = (side, names) =>
      '<div class="village village' +
      side +
      '">' +
      names
        .split(" ")
        .map((name) => '<a><img src="art/town-' + name + '.png"></a>')
        .join("") +
      "</div>";
    const html =
      '<div class="townBanner">' +
      street(0, "AncientOak Inn RedMaple RedChurch Cypress Market GoldenTree") +
      '<div class="townTitle"><h1><img src="art/idle-raiders-logo.png">New Adventures Compendium</h1></div>' +
      street(
        1,
        "BlossomTree TownHall Cypress ScholarsTower PlumTree MercenaryGuild AncientOak",
      ) +
      "</div>";
    await p.route("**/*", (r) => {
      const url = new URL(r.request().url());
      if (url.origin !== "https://banner.invalid") return r.abort();
      if (url.pathname === "/")
        return r.fulfill({
          contentType: "text/html",
          body: "<!doctype html>" + html,
        });
      if (!/^\/art\/[A-Za-z0-9_-]+\.png$/.test(url.pathname)) return r.abort();
      return r.fulfill({ path: join(site, "public", url.pathname) });
    });
    await p.goto("https://banner.invalid/");
    for (const file of ["typography", "home"])
      await p.addStyleTag({
        content: readFileSync(
          new URL("../src/" + file + ".css", import.meta.url),
          "utf8",
        ),
      });
    const banner = p.locator(".townBanner");
    await p.addStyleTag({
      content: `
 body{margin:0}*{box-sizing:border-box}
 .townBanner{width:1200px;height:630px;border:0;border-radius:0;display:flex;justify-content:center;align-items:start}
 .townTitle{padding-top:46px}
 .townTitle a{display:none}
 .townBanner h1{font-size:52px;color:#ffe1a6}
 .townBanner h1 img{width:660px;margin:0 auto 15px}
 .village{position:absolute;bottom:0;width:56%}
 .village0{left:-6%}
 .village1{right:-6%}
 .townBanner:after{background:linear-gradient(0deg,#10112095,transparent 25%)}
 `,
    });
    await banner.evaluate((el) =>
      Promise.all([...el.querySelectorAll("img")].map((x) => x.decode())),
    );
    await banner.screenshot({ path: join(site, "public/compendium.png") });
  } finally {
    await b.close();
  }
}
