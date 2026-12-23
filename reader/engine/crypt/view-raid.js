import { inspect, snapshot } from "../runtime.js";
import fs from "node:fs";
import lz from "lz-string";
const reference = process.argv[2];
if (!reference || !/^private\/crypt-reference-[A-Za-z0-9]+$/.test(reference))
  throw Error("Pass the local reference directory printed by crypt/record.js");
const { save } = JSON.parse(fs.readFileSync(reference + "/equipped.json"));
save.s_raiderLevel = 12;
const slot = Buffer.from(
  lz.compressToUint8Array(JSON.stringify(save)),
).toString("base64");
await inspect(
  async (p) => {
    console.log(
      await p.evaluate(async () => {
        const s = lab.scene;
        Math.random = () => 0.5;
        s.deployRaidFromActivity(lab.raidIndex("crypt"));
        for (let n = 0; n < 360 && !s.activeInstance.raidPopulated; n++)
          await new Promise(requestAnimationFrame);
        s.sim.advance = () => {};
        s.viewPick(s.activeMapKey);
        await new Promise((r) => setTimeout(r, 1100));
        const cam = s.cameras.main;
        cam.stopFollow();
        cam.setZoom(1);
        cam.centerOn(516, 180);
        await new Promise(requestAnimationFrame);
        return [
          Array.from(
            document.body.children,
            (c) => c.tagName + "." + c.id,
          ).slice(0, 10),
          s.scene.manager.scenes.map((v) => v.scene.key),
          s.cameras.cameras.map((c) => [c.name, c.id]),
          s.cameras.main.width,
          s.cameras.main.height,
          s.cameras.main.zoom,
          s.cameras.main.scrollX,
          s.cameras.main.scrollY,
          Array.from(document.querySelectorAll("canvas"), (v) => [
            v.width,
            v.height,
          ]),
        ];
      }),
    );
    await p.screenshot({
      path: "private/crypt-portraits.png",
      clip: { x: 0, y: 0, width: 44, height: 192 },
    });
    await p.addStyleTag({
      content:
        "body *:not(canvas):not(:has(canvas)){visibility:hidden!important}",
    });
    await p.screenshot({
      path: "private/raid-view.png",
      clip: { x: 124, y: 180, width: 1032, height: 360 },
    });
  },
  snapshot,
  slot,
  Date.UTC(2026, 11, 15, 12),
);
