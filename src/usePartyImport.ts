import { useEffect, useRef, useState } from "react";
import type { Plan } from "./io.ts";
import type { Stock } from "./rules.ts";

type Preview = Plan & {
  source: "Private backup" | "Game save" | "Shared build";
  stock?: Stock;
  skipped?: string[];
  snapshot?: boolean;
};
export function usePartyImport(
  show: (name: string) => void,
  notify: (message: string) => void,
  resetFields: () => void,
) {
  const [preview, setPreview] = useState<Preview | null>(null);
  const cancel = useRef<(() => void) | null>(null);
  useEffect(() => () => cancel.current?.(), []);
  function cancelImport() {
    cancel.current?.();
    setPreview(null);
  }
  async function inspect(input: string | File) {
    cancelImport();
    if (typeof input !== "string" && input.size > 2100000)
      return notify("File too large.");
    show("Reading file");
    notify("");
    resetFields();
    let worker: Worker | undefined;
    const stop = () => {
      clearTimeout(timer);
      worker?.terminate();
      cancel.current = null;
    };
    const fail = (message: string) => {
      if (cancel.current !== stop) return;
      stop();
      show("");
      notify(message);
    };
    const timer = setTimeout(() => fail("Import timed out."), 5000);
    cancel.current = stop;
    let text: string;
    try {
      text = (typeof input === "string" ? input : await input.text()).trim();
    } catch {
      return fail("Could not read the file.");
    }
    if (cancel.current !== stop) return;
    const unavailable = () =>
      fail(
        "The save reader could not start. Save your draft, reload this page and import again.",
      );
    try {
      if (!text) return fail("Choose a non-empty save or build file.");
      worker = new Worker(new URL("./import.worker.ts", import.meta.url), {
        type: "module",
      });
      worker.onerror = unavailable;
      worker.onmessage = ({ data }) => {
        if (cancel.current !== stop) return;
        if (!data?.result || data.error)
          return fail(data?.error || "Could not read the file.");
        stop();
        setPreview(data.result);
        show("Review import");
      };
      worker.postMessage(text);
    } catch {
      unavailable();
    }
  }
  return { preview, inspect, cancelImport };
}
