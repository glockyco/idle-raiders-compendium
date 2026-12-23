import { data } from "./rules.ts";
import { useState, useRef } from "react";

export function FarmMap({ farm: f }: { farm: (typeof data.farms)[number] }) {
  const worker = data.workers.find((w) => w.key === f.mapKey);
  const [hidden, hide] = useState<string[]>([]);
  const modal = useRef<HTMLDialogElement>(null);
  const layers = [
    { key: "spawn", name: "Spawn tiles", points: f.spawns },
    { key: "entrance", name: "Entrance", points: f.entrances },
    ...(f.mapKey === "corefarmmap"
      ? [{ key: "smith", name: "Runesmith", points: [[19, 3]] }]
      : []),
    ...(worker
      ? [{ key: "worker", name: "Mine worker", points: [[worker.x, worker.y]] }]
      : []),
  ];
  function draw(large: boolean) {
    return (
      <>
        <div className={large ? "farmPan" : undefined}>
          <div
            className="farmCanvas"
            style={
              large ? { width: "max(100%, " + f.width * 32 + "px)" } : undefined
            }
          >
            <img
              className="farm"
              src={"/art/farm-" + f.mapKey + ".webp"}
              alt={f.name}
              width={f.width * 24}
              height={f.height * 24}
            />
            {layers
              .filter((layer) => !hidden.includes(layer.key))
              .map((layer) =>
                layer.points.map(([x, y]) => (
                  <span
                    key={layer.key + x + "," + y}
                    title={layer.name + " · " + x + ", " + y}
                    className={"farmPoint " + layer.key}
                    style={{
                      left: (100 * (x + 0.5)) / f.width + "%",
                      top: (100 * (y + 0.5)) / f.height + "%",
                      width: 100 / f.width + "%",
                    }}
                  />
                )),
              )}
          </div>
        </div>
        <div className="farmLegend">
          {layers.map(({ name, key, points }) => (
            <button
              key={key}
              aria-pressed={!hidden.includes(key)}
              onClick={() =>
                hide(
                  hidden.includes(key)
                    ? hidden.filter((k) => k !== key)
                    : [...hidden, key],
                )
              }
            >
              <i className={"farmPoint " + key} />
              {name}
              {key === "spawn" ? " (" + points.length + ")" : ""}
            </button>
          ))}
          <button
            onClick={() =>
              large ? modal.current?.close() : modal.current?.showModal()
            }
          >
            {large ? "Close" : "Enlarge map"}
          </button>
        </div>
      </>
    );
  }
  return (
    <div className="mapbox farmView">
      {draw(false)}
      <dialog className="farmLarge" ref={modal} aria-label={f.name}>
        {draw(true)}
      </dialog>
    </div>
  );
}
