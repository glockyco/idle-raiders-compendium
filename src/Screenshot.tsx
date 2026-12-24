import type { ReactNode } from "react";

type Size = [width: number, height: number];

// The pictures come from reader/engine/captures.mjs. They hold two pixels for
// each CSS pixel, so the game's small text stays readable. The build checks
// the sizes given here against the files.
export function Screenshot({
  name,
  size,
  phone,
  alt,
  children,
}: {
  name: string;
  size: Size;
  // A closer crop for narrow screens, saved as <name>-phone.
  phone?: Size;
  alt: string;
  children: ReactNode;
}) {
  const path = "/guide/" + name + ".webp";
  return (
    <figure className="screenshot">
      <a href={path} aria-label={"Open full screenshot: " + alt}>
        <picture>
          {phone && (
            <source
              media="(max-width: 700px)"
              srcSet={"/guide/" + name + "-phone.webp"}
              width={phone[0]}
              height={phone[1]}
            />
          )}
          <img
            src={path}
            width={size[0]}
            height={size[1]}
            alt={alt}
            loading="lazy"
          />
        </picture>
      </a>
      <figcaption>{children}</figcaption>
    </figure>
  );
}
