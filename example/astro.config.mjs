import { defineConfig } from "astro/config";
import react from "@astrojs/react";

export default defineConfig({
  srcDir: "./example",
  publicDir: "./example/public",
  outDir: "./.local/example",
  cacheDir: "./.local/example-cache",
  integrations: [react()],
  vite: {
    plugins: [
      {
        name: "omit-game-tooltip-textures",
        enforce: "pre",
        transform(css, id) {
          if (id.endsWith("/src/style.css"))
            return css.replace('@import "./tooltips.css";', "");
        },
      },
    ],
  },
});
