// Replaces src/*.json with the invented data, whether or not the real files
// are installed.
import { registerHooks } from "node:module";
import { data } from "./data.ts";

const src = new URL("../../src/", import.meta.url).href;
const name = (url) =>
  url.startsWith(src) && url.endsWith(".json")
    ? url.slice(src.length, -5)
    : undefined;
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.endsWith(".json") && context.parentURL) {
      const { href } = new URL(specifier, context.parentURL);
      if (name(href))
        return {
          url: href,
          format: "json",
          importAttributes: context.importAttributes,
          shortCircuit: true,
        };
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    const file = name(url);
    if (!file) return next(url, context);
    if (!data[file]) throw Error("No invented data for " + file);
    return {
      format: "json",
      source: JSON.stringify(data[file]),
      shortCircuit: true,
    };
  },
});
