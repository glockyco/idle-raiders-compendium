import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { unpack, verifyArchive } from "../read.mjs";

export const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
export function restore(path) {
  const bytes = readFileSync(path);
  const release = verifyArchive(bytes);
  return { entries: unpack(bytes), meta: { app: "5267090", ...release } };
}
