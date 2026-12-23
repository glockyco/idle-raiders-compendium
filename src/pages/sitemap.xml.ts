import { routes } from "../index.ts";
import { indexable } from "../metadata.ts";
export function GET({ site }: { site?: URL }) {
  const urls = site
    ? routes
        .filter(indexable)
        .map(
          (route) =>
            "<url><loc>" +
            new URL(route, site).href.replaceAll("&", "&amp;") +
            "</loc></url>",
        )
    : [];
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      urls.join("") +
      "</urlset>",
    { headers: { "Content-Type": "application/xml" } },
  );
}
