// Keep Tab order intact. Use rendered positions for wrapped rows and menu columns.
export function moveFocus(e: React.KeyboardEvent<HTMLElement>) {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const from = e.target as HTMLElement;
  const nodes = Array.from(
    e.currentTarget.querySelectorAll<HTMLElement>("a,button:enabled"),
  ).filter((n) => n.offsetWidth);
  if (!nodes.includes(from)) return;
  const box = from.getBoundingClientRect();
  const horizontal = e.key === "ArrowLeft" || e.key === "ArrowRight";
  let to: HTMLElement | undefined;
  if (e.key === "Home" || e.key === "End")
    to = nodes.at(e.key === "Home" ? 0 : -1);
  else if (horizontal || e.key === "ArrowUp" || e.key === "ArrowDown") {
    const sign = e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 1;
    let best = Infinity;
    for (const node of nodes) {
      const rect = node.getBoundingClientRect();
      const dx = rect.left - box.left + (rect.width - box.width) / 2,
        dy = rect.top - box.top + (rect.height - box.height) / 2;
      const forward = sign * (horizontal ? dx : dy),
        side = Math.abs(horizontal ? dy : dx);
      if (forward < 1 || side > forward) continue;
      const score = forward + side * 2;
      if (score < best) {
        best = score;
        to = node;
      }
    }
    if (!to && horizontal) to = nodes[nodes.indexOf(from) + sign];
  } else return;
  e.preventDefault();
  to?.focus();
}
