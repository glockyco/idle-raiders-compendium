import { useEffect, useLayoutEffect, useState } from "react";
import { metadata, indexable } from "./metadata.ts";
// A browser may leave part of a multi-line link below a dialog's scroll edge.
export function revealDialogFocus({
  target,
}: React.FocusEvent<HTMLDialogElement>) {
  if (target.matches(":focus-visible"))
    target.scrollIntoView({ block: "nearest", inline: "nearest" });
}

// An item can occur in search, the comparison dialog and a result row at once.
function matchingLinks(href: string, scope?: string) {
  return Array.from(document.links).filter(
    (link) =>
      link.getAttribute("href") === href &&
      (!scope || link.closest("header,main,footer,aside")?.localName === scope),
  );
}

function restoreLink(state: History["state"]) {
  const links = state?.focus
    ? matchingLinks(state.focus, state.focusScope)
    : [];
  const link = state?.returnId
    ? document.getElementById(state.returnId)
    : links[state?.focusIndex ?? 0];
  if (link) {
    for (let node = link.parentElement; node; node = node.parentElement) {
      if (node instanceof HTMLDetailsElement) node.open = true;
    }
    const dialog = link.closest("dialog");
    if (
      dialog &&
      !dialog.open &&
      dialog.id &&
      dialog.id === state.focusDialog
    ) {
      // Native Escape returns to the opener that was focused at showModal().
      document
        .querySelector<HTMLElement>(
          `[aria-controls="${CSS.escape(dialog.id)}"]`,
        )
        ?.focus({ preventScroll: true });
      dialog.showModal();
    }
  }
  scrollTo(0, state?.y || 0);
  if (link) {
    link.focus({ preventScroll: true });
    const rect = link.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > innerHeight)
      link.scrollIntoView({ block: "nearest" });
  }
}

export function focusFragment(hash: string) {
  return (
    hash.startsWith("#ability-") ||
    hash.startsWith("#achievement-") ||
    hash === "#milestones" ||
    hash === "#recruit-brian" ||
    hash === "#mercenaries" ||
    hash === "#raid-effects" ||
    hash === "#guides" ||
    hash === "#heist" ||
    hash === "#spiked-slimes" ||
    hash === "#progression" ||
    hash === "#raider-books" ||
    hash === "#drops" ||
    hash === "#in-party"
  );
}
export function useNavigation(route: string, reset: () => void) {
  // Keep the focus action with its destination. A queued animation frame
  // can run before React commits the page or after a second navigation.
  const [destination, setDestination] = useState<{
    path: string;
    routeQuery: string;
    achievement?: string;
    after?: () => void;
  }>({ path: route, routeQuery: "" });
  const { path, routeQuery, achievement = "" } = destination;
  useLayoutEffect(() => {
    // Reference controls restore filtered rows in child layout effects.
    // Wait for that synchronous render before looking up the original link.
    if (!destination.after) return;
    let active = true;
    queueMicrotask(() => {
      if (active) destination.after?.();
    });
    return () => {
      active = false;
    };
  }, [destination]);
  function move(url: string, after: () => void) {
    setDestination({
      path: url,
      routeQuery: location.search,
      // A search for one achievement opens the list without its old filter.
      achievement: location.hash.startsWith("#achievement-")
        ? location.hash
        : "",
      after,
    });
    reset();
    const meta = metadata(url);
    document.title = meta.title;
    const canonical = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    if (canonical) canonical.href = new URL(url, canonical.href).href;
    for (const [selector, value] of [
      ['name="description"', meta.description],
      ['property="og:description"', meta.description],
      ['property="og:title"', meta.title],
      ['property="og:url"', canonical?.href],
      [
        'name="robots"',
        canonical && indexable(url) ? "index,follow" : "noindex",
      ],
    ])
      if (value)
        document
          .querySelector("meta[" + selector + "]")
          ?.setAttribute("content", value);
    window.scrollTo(0, 0);
  }
  function go(
    url: string,
    source?: HTMLAnchorElement,
    focusId = source?.dataset.focusTarget,
    returnId?: string,
  ) {
    const origin = document.activeElement;
    const focused = source ?? origin?.closest("a");
    const focus = focused?.getAttribute("href");
    const focusScope = focused?.closest("header,main,footer,aside")?.localName;
    history.replaceState(
      {
        ...history.state,
        y: scrollY,
        returnId,
        focus,
        focusScope,
        focusDialog: focused?.closest("dialog")?.id,
        focusIndex:
          focused && focus
            ? matchingLinks(focus, focusScope).indexOf(focused)
            : 0,
      },
      "",
    );
    history.pushState({}, "", url);
    move(location.pathname, () => {
      // A quick keyboard user may already be typing in the header search.
      if (
        document.activeElement !== origin &&
        document.activeElement !== document.body &&
        document.activeElement?.closest("header")
      )
        return;
      // A draft slot is meaningful only in this browser, so keep it out of shared URLs.
      const control = focusId && document.getElementById(focusId);
      if (control) {
        const target = control.matches(":disabled")
          ? control.closest<HTMLElement>('[tabindex="-1"]')
          : control;
        if (target) {
          target.focus({ preventScroll: true });
          target.scrollIntoView({ block: "center" });
          return;
        }
      }
      const target =
        focusFragment(location.hash) &&
        document.getElementById(location.hash.slice(1));
      if (target) {
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: "start" });
      } else document.querySelector("main")?.focus({ preventScroll: true });
    });
  }
  useEffect(() => {
    function back(e: PopStateEvent) {
      // Native fragment jumps also dispatch popstate. Their target already
      // exists, and restoring a route here would scroll it back offscreen.
      if (
        e.state == null &&
        ["#content", "#party-progress", "#guides"].includes(location.hash) &&
        document.getElementById(location.hash.slice(1))
      )
        return;
      move(location.pathname, () => restoreLink(e.state));
    }
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);
  return { path, routeQuery, achievement, go };
}
