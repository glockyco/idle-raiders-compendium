import { useLayoutEffect, useRef, type ComponentProps } from "react";

// Header widths stay independent of the body layout. Measuring against them
// lets us restore columns after zooming out or removing a wide value.
export function ValueTable(props: ComponentProps<"table">) {
  const ref = useRef<HTMLTableElement>(null);
  useLayoutEffect(() => {
    const table = ref.current!;
    const headers = table.tHead!.rows[0].cells;
    const values = [
      ...table.querySelectorAll<HTMLElement>("td > .comparisonValue"),
    ];
    function fit() {
      if (!table.clientWidth) return;
      const stacked = values.some((value) => {
        const cell = value.parentElement as HTMLTableCellElement;
        const style = getComputedStyle(cell);
        const width = headers[cell.cellIndex].clientWidth;
        return (
          value.offsetWidth +
            parseFloat(style.paddingLeft) +
            parseFloat(style.paddingRight) >
          width
        );
      });
      table.toggleAttribute("data-stacked", stacked);
    }
    const observer = new ResizeObserver(fit);
    for (const element of [...headers, ...values]) observer.observe(element);
    fit();
    return () => observer.disconnect();
  });
  return <table {...props} ref={ref} role="table" />;
}
