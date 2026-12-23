import { equipmentPreviews } from "./scripts/equipment-previews.mjs";
import { importWorkerData } from "./scripts/import-catalog.mjs";
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
const site = process.env.COMPENDIUM_ORIGIN;
if (
  site &&
  (new URL(site).protocol !== "https:" || new URL(site).origin !== site)
)
  throw Error(
    "Set COMPENDIUM_ORIGIN to an HTTPS origin without a trailing slash",
  );
export default defineConfig({
  site,
  integrations: [react()],
  devToolbar: { enabled: false },
  vite: {
    plugins: [equipmentPreviews()],
    worker: { plugins: () => [importWorkerData()] },
    build: { assetsInlineLimit: 0 },
  },
});
