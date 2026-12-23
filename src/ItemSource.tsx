import type { ReactNode } from "react";
import type { Page } from "./index.ts";
import { Link } from "./ui";

export function ItemSource({
  page,
  label,
  status,
  note,
  children,
  className = "",
}: {
  page: Page;
  label?: string;
  status?: ReactNode;
  note?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={("itemSource " + className).trim()}>
      <div className="sourceHeading">
        <Link page={page} label={label} />
        {status && <span>{status}</span>}
      </div>
      {note && <div className="sourceNote">{note}</div>}
      {children}
    </div>
  );
}

export function SourceRow({
  children,
  value,
  unit,
  className = "",
}: {
  children: ReactNode;
  value: string;
  unit?: string;
  className?: string;
}) {
  return (
    <div className={("sourceRow " + className).trim()}>
      {children}
      <span>
        {value}
        {unit && (
          <>
            {" "}
            <span>{unit}</span>
          </>
        )}
      </span>
    </div>
  );
}
