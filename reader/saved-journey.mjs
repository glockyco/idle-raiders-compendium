import assert from "node:assert/strict";
import lz from "lz-string";
import { fixture } from "../tests/save-fixture.ts";
import { data } from "../src/rules.ts";

export function sample(stage) {
  const save = fixture(),
    d = save.s_subsystems;
  d.maxFarmUnlocked = 1;
  d.inventory = [];
  d.clickerEquipment = [];
  if (stage === "early" || stage === "reset") {
    save.s_raiderLevel = 1;
    d.meta.crafting.unlockedEquipmentStatImprovements = 0;
    if (stage === "reset") {
      d.softResetCount = 1;
      d.meta.statSystem = JSON.stringify({
        totalFinishedRaids: { DawnFortress: 1 },
      });
    }
  } else {
    d.equipment = [["SetOfTheSealerWarrior2hAxe"]];
    d.clickerEquipment = ["SetOfTheSealerArcherBowString"];
    d.meta.mercenaries.mercs.Bandit = { locked: false, currentlyActive: true };
    d.meta.mercExpertise = { Bandit: { level: 12 } };
    d.learnedSkills = [
      [
        {
          book: "SkillbookDisarm",
          ench: data.enchants.find((e) => e.id === "EnchantmentBlessing").mods,
        },
      ],
    ];
    d.inventory = [{ name: "AncientSword", count: 2 }];
    d.maxFarmUnlocked = 15;
    if (stage === "late") {
      d.inventory = Object.keys(data.items)
        .filter((k) => data.items[k].kind === "Equipment")
        .map((name) => ({ name, count: 2 }));
      d.maxFarmUnlocked = 67;
      save.s_raiderLevel = 200;
      d.meta.crafting.unlockedEquipmentStatImprovements = 12;
    }
  }
  return save;
}

export async function savedJourney(page, origin, ready, capture) {
  const visit = async (path) => {
    await page.goto(origin + path);
    await ready();
  };
  const button = (name) => page.getByRole("button", { name, exact: true });
  const input = page.getByLabel("Game export");
  async function review(text) {
    await visit("/library/");
    await input.fill(text);
    await button("Review import").click();
  }
  async function load(stage, keep = false) {
    const save = sample(stage);
    await review(
      Buffer.from(lz.compressToUint8Array(JSON.stringify(save))).toString(
        "base64",
      ),
    );
    await button(
      keep ? "Keep draft and import inventory" : "Save imported party",
    ).click();
    await button("Save imported party").waitFor({ state: "hidden" });
  }
  async function context(level, wair) {
    await page
      .getByText("Lv " + level + " · WAIR " + wair, { exact: false })
      .first()
      .waitFor();
  }
  const set = "/sets/SetOfTheSealer/";
  await load("early");
  await visit("/equipment/GoldenSword/");
  await context(1, 0);
  await page.locator(".goalControl button").first().click();
  await page
    .locator(".goalControl button[aria-pressed=true]")
    .first()
    .waitFor();
  await load("mid");
  await visit(set);
  await context(50, 3);
  await page.getByText("2 of 6 distinct pieces equipped").waitFor();
  await page
    .locator(".setPiece")
    .getByText("God’s Finger", { exact: true })
    .waitFor();
  await capture("saved-set");
  await visit("/mercenaries/Bandit/");
  await context(50, 3);
  await button("Adventures").click();
  await page.getByText("Heist · Rank 2").waitFor();
  await review("{");
  await page
    .getByText(/incomplete or unreadable/)
    .first()
    .waitFor();
  await visit(set);
  await context(50, 3);
  await load("reset", true);
  await visit(set);
  await context(50, 3);
  // The draft keeps its gear on God's Finger too.
  await page.getByText("2 of 6 distinct pieces equipped").waitFor();
  await load("reset");
  await visit("/buildings/Armory/");
  await context(1, 0);
  await capture("reset-armory");
  await load("late");
  await visit("/equipment/?rarity=artifact");
  await context(200, 12);
  await page.getByText("Show all", { exact: true }).first().click();
  assert.equal(await page.locator(".artifactRoutes").count(), 107);
  await capture("late-gear");
  await visit("/equipment/GoldenSword/");
  await context(200, 12);
  await page
    .locator(".goalControl button[aria-pressed=true]")
    .first()
    .waitFor();
  await visit("/library/");
  const copies = page.locator(".libraryEntry");
  const mid = page.getByRole("article", { name: "Save 2", exact: true });
  await mid.waitFor();
  assert.match(await copies.first().innerText(), /Draft source/);
  const compare = mid.getByRole("button", { name: "Compare" });
  await compare.click();
  await page.getByRole("dialog").waitFor();
  await capture("compare-saves");
  await page.keyboard.press("Escape");
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  await mid.getByRole("button", { name: "Open copy" }).click();
  await page.waitForURL("**/party/");
  await visit(set);
  await context(50, 3);
  await visit("/library/");
  await mid.getByText(/Draft source/).waitFor();
  await mid.scrollIntoViewIfNeeded();
  await capture("library-copies");
  await copies.first().getByRole("button", { name: "Compare" }).click();
  await button("Keep my draft and use this inventory").click();
  await page.waitForURL("**/party/");
  if (page.viewportSize().width < 600) {
    await button("Menu").tap();
    await page.getByRole("link", { name: "My saves", exact: true }).tap();
  } else
    await page.getByRole("link", { name: "My saves", exact: true }).click();
  await page.waitForURL("**/library/");
  await copies
    .first()
    .getByText(/Inventory source/)
    .waitFor();
  await mid.getByText(/Draft source/).waitFor();
  await page.reload();
  await ready();
  await mid.getByText(/Draft source/).waitFor();
  await copies
    .first()
    .getByText(/Inventory source/)
    .waitFor();
  console.log("Save transitions passed", page.viewportSize().width);
}
