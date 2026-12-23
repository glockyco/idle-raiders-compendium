import { inspect, snapshot } from "../runtime.js";
import { extract } from "../pipeline/extract.js";
import fs from "node:fs";
const {
  result: { data, build },
} = extract(snapshot);
const frames = {};
for (let i = 0; i < data.raidList.length; i += 4) {
  const out = await inspect((page) =>
    page.evaluate(
      async (maps) => {
        const records = {};
        for (const map of maps) {
          const s = lab.scene;
          if (!s.deployRaidFromActivity(lab.raidIndex(map))) throw Error(map);
          for (let n = 0; n < 360 && !s.activeInstance.raidPopulated; n++)
            await new Promise(requestAnimationFrame);
          for (const t of s.activeInstance.monsters) {
            const f = t.sprite?.frame;
            if (!f) {
              const portrait = s.portraitOf(t.creature);
              if (!portrait?.parts?.length) throw Error(t.creature.type);
              const rig = t.rig,
                canvas = document.createElement("canvas");
              canvas.width = canvas.height = 192;
              const ctx = canvas.getContext("2d");
              ctx.imageSmoothingEnabled = false;
              for (const v of rig.list) {
                if (!v.visible || !v.alpha) continue;
                const f = v.frame,
                  m = v.getLocalTransformMatrix();
                ctx.setTransform(m.a, m.b, m.c, m.d, 96 + m.tx, 96 + m.ty);
                ctx.globalAlpha = v.alpha;
                const x = f.x - v.displayOriginX,
                  y = f.y - v.displayOriginY;
                ctx.translate(x, y);
                if (f.rotated) {
                  ctx.translate(0, f.cutWidth);
                  ctx.rotate(-Math.PI / 2);
                }
                ctx.drawImage(
                  f.source.image,
                  f.cutX,
                  f.cutY,
                  f.cutWidth,
                  f.cutHeight,
                  0,
                  0,
                  f.cutWidth,
                  f.cutHeight,
                );
              }
              records[t.creature.type] = {
                portrait,
                scale: Math.abs(rig.getWorldTransformMatrix().scaleX),
                sy: Math.abs(rig.getWorldTransformMatrix().scaleY),
                body: canvas.toDataURL(),
              };
              continue;
            }
            records[t.creature.type] = {
              scale: Math.abs(t.sprite.getWorldTransformMatrix().scaleX),
              sy: Math.abs(t.sprite.getWorldTransformMatrix().scaleY),
              texture: t.sprite.texture.key,
              frame: f.name,
              x: f.cutX,
              y: f.cutY,
              w: f.cutWidth,
              h: f.cutHeight,
            };
          }
          s.bounceToBaseInPlace();
        }
        return records;
      },
      data.raidList.slice(i, i + 4).map((r) => r.map),
    ),
  );
  Object.assign(frames, out);
}
const mercs = await inspect((page) =>
  page.evaluate(
    (ids) =>
      Object.fromEntries(ids.map((id) => [id, lab.scene.mercHeadFrame(id)])),
    JSON.parse(fs.readFileSync("private/publication-town.json")).mercs.map(
      (v) => v.id,
    ),
  ),
);
fs.writeFileSync(
  "private/publication-portraits.json",
  JSON.stringify({ hash: build.asar, frames, mercs }),
);
console.log(
  Object.keys(frames).length,
  [...new Set(Object.values(frames).map((f) => f.texture))],
  frames.skeletor,
  frames.pharao,
);
