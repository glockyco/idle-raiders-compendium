import { useState } from "react";

// The browser opens the saved party after rendering the default draft.
// Only an explicit edit should override the latest value from the party.
export function usePreview<T>(current: T) {
  const [override, setOverride] = useState<T>();
  return [override ?? current, setOverride] as const;
}
