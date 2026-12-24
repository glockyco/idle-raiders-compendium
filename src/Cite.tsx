import { Fragment } from "react";
import { sources, type SourceId } from "./sources.ts";
import "./cite.css";

const month = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

// Links a statement to the posts it comes from.
export function Cite({ from }: { from: SourceId[] }) {
  return (
    <small className="cite">
      {from.map((id, i) => {
        const { place, date, url } = sources[id];
        return (
          <Fragment key={id}>
            {i > 0 && " · "}
            <span>
              <a href={url}>
                {place}, {month.format(new Date(date))}&nbsp;↗
              </a>
            </span>
          </Fragment>
        );
      })}
    </small>
  );
}
