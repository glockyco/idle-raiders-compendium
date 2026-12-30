import { GoalRoute, GoalDrops } from "./GoalContext";
import { type Spawn, type Raid, data, fmt } from "./rules.ts";
import { encounterLayout } from "./enemyGuide.ts";
import { encounterTypes } from "./fightOrder.ts";
import { useState, useLayoutEffect, useRef, useEffect, Fragment } from "react";
import { enemy, get } from "./index.ts";
import { Icon } from "./ui";
import { MapEffect } from "./EncounterCounters";
import { EncounterSummary } from "./EncounterSummary";
import { Brian } from "./RecruitBrian";
import { RaidFights } from "./KeyNumbers";
import { PlayerParty } from "./PlayerParty";
import { CenturyGuide } from "./CenturyGuide";
import { RaidEntry, RaidProgress } from "./RaidProgress";

// Keep the hit areas independent of selection. Displaced markers point back to their tile.
function placeMarkers(markers: Spawn[], r: Raid, w: number, h: number) {
  const result: {
    x: number;
    y: number;
    ox: number;
    oy: number;
    sw: number;
    sh: number;
    hit: number;
    icon: string;
  }[] = [];
  for (const s of markers) {
    const ox = ((s.x + 0.5) * w) / r.width,
      oy = ((s.y + 0.5) * h) / r.height;
    const art = (
      data.mapSprites as Record<string, { icon: string; w: number; h: number }>
    )[s.type];
    const tile = w / r.width,
      sw = (art.w * tile) / 24,
      sh = (art.h * tile) / 24;
    // Keep a generous target in open space. Only tighten it when nearby
    // tiles would otherwise force markers away from their spawn positions.
    const nearest = Math.min(
      ...markers
        .filter((t) => t !== s)
        .map((t) => Math.max(Math.abs(t.x - s.x), Math.abs(t.y - s.y)) * tile),
    );
    const hit = Math.max(28, Math.min(40, Math.floor(nearest) - 2));
    const padX = Math.max(hit / 2 + 1, sw / 2 + 5),
      padY = Math.max(hit / 2 + 1, sh / 2 + 5);
    let x = ox,
      y = oy;
    if (w > 0)
      outer: for (let radius = 0; radius < Math.max(w, h); radius += 4) {
        for (let j = 0; j < 32; j++) {
          const a = (j * Math.PI) / 16;
          x = Math.max(padX, Math.min(w - padX, ox + radius * Math.cos(a)));
          y = Math.max(padY, Math.min(h - padY, oy + radius * Math.sin(a)));
          if (
            result.every(
              (t) =>
                Math.abs(x - t.x) >=
                  padX + Math.max(t.hit / 2 + 1, t.sw / 2 + 5) ||
                Math.abs(y - t.y) >=
                  padY + Math.max(t.hit / 2 + 1, t.sh / 2 + 5),
            )
          )
            break outer;
        }
      }
    result.push({ x, y, ox, oy, sw, sh, hit, icon: art.icon });
  }
  return result;
}
export function MapView({ r }: { r: Raid }) {
  const { markers, replacement } = encounterLayout(r.spawns);
  const types = encounterTypes(r).map((type) =>
    markers.find((s) => s.type === type)!,
  );
  const [selection, setSelection] = useState("");
  const current =
    types.find((s) => s.type === selection) ??
    types.find((s) => s.kind === "boss") ??
    types[0];
  useLayoutEffect(() => {
    setSelection(
      history.state?.raidSelection ??
        new URLSearchParams(location.search).get("enemy") ??
        "",
    );
  }, [r.id]);
  function select(spawn: Spawn) {
    setSelection(spawn.type);
    const url = new URL(location.href);
    url.searchParams.set("enemy", spawn.type);
    history.replaceState(
      { ...history.state, raidSelection: spawn.type },
      "",
      url,
    );
  }
  const [zoom, toggle] = useState(false);
  const map = useRef<HTMLDivElement>(null);
  const [width, resize] = useState(0);
  useEffect(() => {
    const el = map.current!;
    const observer = new ResizeObserver(() => resize(el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  // Reframe after layout or zoom only. Selecting another pin preserves manual panning.
  useLayoutEffect(() => {
    const el = map.current;
    const viewport = el?.parentElement;
    const pin = el?.querySelector<HTMLElement>(".pin.selected");
    if (!viewport || !pin || !width) return;
    const bounds = viewport.getBoundingClientRect();
    const target = pin.getBoundingClientRect();
    if (target.left < bounds.left || target.right > bounds.right)
      viewport.scrollLeft +=
        target.left + target.width / 2 - bounds.left - viewport.clientWidth / 2;
    if (target.top < bounds.top || target.bottom > bounds.bottom)
      viewport.scrollTop +=
        target.top + target.height / 2 - bounds.top - viewport.clientHeight / 2;
  }, [width]);
  const label = (s: Spawn) => enemy(r.id, s.type).name;
  const portrait = (s: Spawn) =>
    data.sprites.includes(s.type) ? (
      <Icon id={"enemy-" + s.type} />
    ) : (
      types.findIndex((t) => t.type === s.type) + 1
    );

  const count = markers.filter((s) => s.type === current.type).length;
  const height = (width * r.height) / r.width;
  const points = placeMarkers(markers, r, width, height);
  return (
    <>
      <RaidEntry id={r.id} />
      <GoalRoute place={get("Raids", r.id)} />
      <MapEffect raid={r.id} />
      <div
        className={
          "battle" +
          (r.width / r.height >= 2.5
            ? " panoramic"
            : r.width <= r.height
              ? " compact"
              : "") +
          (zoom ? " zoom" : "")
        }
      >
        <div className="mapbox">
          <div className="mapTools">
            <strong>
              {label(current)}
              {count > 1 && <span> ×{count}</span>}
            </strong>
            <button
              className="zoomButton"
              onClick={() => toggle(!zoom)}
              aria-label={zoom ? "Fit map" : "Enlarge map"}
            >
              {zoom ? "Fit map" : "Enlarge map"}
            </button>
          </div>
          <div className="pan">
            <div
              className="map"
              ref={map}
              style={{
                minWidth: zoom
                  ? Math.max(r.width * 30, 1100)
                  : Math.max(330, r.width * 9),
                maxWidth: zoom ? undefined : (68 * r.width) / r.height + "vh",
                marginInline: "auto",
                aspectRatio: r.width + "/" + r.height,
              }}
            >
              <img
                src={"/art/" + r.id + (r.id === "Crypt" ? ".png" : ".webp")}
                alt={r.name + " map"}
              />
              {width > 0 && (
                <svg aria-hidden="true" className="leaders">
                  {points.map(({ x, y, ox, oy }, i) =>
                    Math.hypot(x - ox, y - oy) > 12 ? (
                      <g key={i}>
                        <line x1={x} y1={y} x2={ox} y2={oy} />
                        <circle cx={ox} cy={oy} r={2} />
                      </g>
                    ) : null,
                  )}
                </svg>
              )}
              {width > 0 &&
                markers.map((s, i) => (
                  <button
                    key={i}
                    style={{
                      left: points[i].x,
                      top: points[i].y,
                      width: points[i].hit,
                      height: points[i].hit,
                    }}
                    title={label(s) + " · " + fmt(s.maxHp) + " HP"}
                    aria-label={"Show " + label(s) + " on map"}
                    aria-pressed={current.type === s.type}
                    onClick={() => select(s)}
                    className={
                      "pin " +
                      (data.sprites.includes(s.type) ? "portrait " : "") +
                      (current.type === s.type ? "selected " : "") +
                      (s.kind === "boss" ? "boss" : "")
                    }
                  >
                    <span
                      className="mapSprite"
                      style={{ width: points[i].sw, height: points[i].sh }}
                    >
                      <Icon id={points[i].icon} />
                    </span>
                  </button>
                ))}
            </div>
          </div>
        </div>
        <section className="encounters" aria-label="Encounters">
          <div className="enc">
            {types.map((s, index) => {
              const n = markers.filter((t) => t.type === s.type).length;
              return (
                <Fragment key={s.type}>
                  {types[index - 1]?.kind !== s.kind && (
                    <h2>{s.kind === "boss" ? "Bosses" : "Guards"}</h2>
                  )}
                  <div className={current.type === s.type ? "activeenc" : ""}>
                    <button
                      aria-description="Show this enemy on the map and view its drops"
                      aria-pressed={current.type === s.type}
                      onClick={() => select(s)}
                    >
                      <span className="face">{portrait(s)}</span>
                      <span>
                        <strong>
                          {label(s)}
                          {n > 1 ? " ×" + n : ""}
                        </strong>{" "}
                        <small>
                          {fmt(s.maxHp)} HP · {fmt(s.damage)} damage
                        </small>
                      </span>
                    </button>
                  </div>
                </Fragment>
              );
            })}
          </div>
          <EncounterSummary
            raid={r}
            spawn={current}
            loot={replacement?.type === current.type ? replacement : current}
          />
        </section>
      </div>
      {current.type === "pharao" && <Brian />}
      <RaidFights raid={r} />
      <CenturyGuide raid={r.id} focus={current.type} />
      <PlayerParty raid={r.id} />
      <GoalDrops place={get("Raids", r.id)} />
      <RaidProgress id={r.id} />
    </>
  );
}
