import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { readWebFiles } from "../read.mjs";

export const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
export function restore(path) {
  const bytes = readFileSync(path);
  return {
    entries: readWebFiles(bytes),
    meta: {
      app: "5267090",
      build: "27427371",
      depot: "5267091",
      manifest: "4426227303379368377",
      asar: sha(bytes),
    },
  };
}
