import { decode, parseSave, restore } from "./io.ts";
self.onmessage = ({ data: text }) => {
  try {
    if (typeof text !== "string" || text.length > 2100000)
      throw Error("File too large");
    const source = text.startsWith("{")
      ? "Private backup"
      : text.startsWith("[") || text.startsWith("#build=")
        ? "Shared build"
        : "Game save";
    const result =
      source === "Shared build"
        ? decode(text)
        : source === "Private backup"
          ? restore(text)
          : parseSave(text);
    self.postMessage({ result: { ...result, source } });
  } catch (e) {
    self.postMessage({
      error:
        e instanceof SyntaxError
          ? "The file is incomplete or unreadable."
          : String(e),
    });
  }
};
