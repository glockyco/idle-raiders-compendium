import { inspect, snapshot } from "../runtime.js";
import { restore } from "../archive.js";
import assert from "node:assert/strict";
import fs from "node:fs";
for (const src of [snapshot]) {
  const { meta } = restore(src);
  const result = await inspect(
    (page) =>
      page.evaluate(() => {
        const s = lab.scene;
        const maps = {
            Crypt: "crypt",
            WoodsRaid: "woodsRaid",
            GardensOfEternity: "gardensOfEternity",
            DawnFortress: "dawnFortress",
            BurningCave: "core",
            ChamberOfTheSeal: "core2",
            FrozenCoast: "winterRaid",
            RavagedAbode: "raidRavagedAbode",
            MountainRefuge: "elementalRaid",
            CastleOfTheUndying: "castleOfTheUndying",
            ForgottenSanctuary: "forgottensanctuary",
            TombOfThePharao: "tombofthepharao",
            LairOfTheSeer: "LairOfTheSeer",
            ArcaneManufactory: "abandonedfactory",
            BanishedWarriors: "banishedwarriors",
            CovensSeat: "covensseat",
            LastBotanicum: "plantRaid",
            GreenHouseOfTheBotanist: "plantRaid2",
            HalloweenSpecial: "halloween_special",
            BanditCastle1: "banditCastle1",
            BanditCastle2: "banditCastle2",
            BanditCastle3: "banditCastle3",
            Penguin1: "antarktis",
            Penguin2: "antarktis2",
            TheManlyRaid: "Vikingforest1",
            TheManlyRaid2: "Vikingforest2",
            WorldsEnd: "mysteriousBlob",
            icy_caverns_r1: "icy_caverns_r1",
          },
          p = s.prophecySystem,
          g = s.raidSystem,
          a = s.aiUpgradeSystem,
          r = s.raid,
          rows = [],
          quests = [...p.all.keys()]
            .filter((k) => k.startsWith("ClearRaid"))
            .map((k) => k.slice(9));
        r.deps.halloweenEventActive = () => false;
        const view = () => ({
          open: quests.filter((k) => r.isRaidUnlockedForReaders(k)),
          done: quests.filter((k) =>
            p.getProphecy("ClearRaid" + k).isFinished(),
          ),
          slots: a.getMaxActiveUpgrades(),
        });
        const initial = view(),
          limit = a.getAbsoluteNumberOfActiveUpgrades();
        for (const id of quests) {
          if (["Crypt", "DawnFortress", "ForgottenSanctuary"].includes(id))
            g.addSpecificUnlock(id);
          if (id === "HalloweenSpecial")
            r.deps.halloweenEventActive = () => true;
          p.update();
          p.update();
          const map = maps[id],
            before = view();
          g.markRaidFinished(map);
          s.recomputeAISlots();
          p.update();
          p.update();
          const first = view();
          g.markChainFinished(id);
          s.statSystem.onRaidFinished(id);
          g.markCleared(id);
          p.update();
          p.update();
          const chain = view();
          if (id === "HalloweenSpecial")
            r.deps.halloweenEventActive = () => false;
          rows.push({ id, map, before, first, chain });
        }
        g.clearChainProgress();
        const reset = view();
        return { initial, limit, rows, reset };
      }),
    src,
  );

  console.log(meta.asar.slice(0, 8), JSON.stringify(result).slice(0, 1200));
  fs.writeFileSync(
    (process.env.IR_COVERAGE ?? process.env.IR_OBSERVATIONS) +
      "/" +
      meta.asar +
      "/raidquest.json",
    JSON.stringify(result),
  );
}
