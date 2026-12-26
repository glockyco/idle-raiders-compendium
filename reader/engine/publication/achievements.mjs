import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import fs from "node:fs";
import { restore } from "../archive.js";
import { inspect, snapshot } from "../runtime.js";

const site = "../compendium/";
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
const read = (file) => JSON.parse(fs.readFileSync(site + file));
const release = read("release.json"),
  verified = read("src/verified.json"),
  catalog = read("src/catalog.json");
const { entries } = restore(snapshot);

const list = await inspect((page) =>
  page.evaluate(() =>
    lab.achievements.map(
      ({ id, title, text, tab, section, icon, hidden, progress }) => ({
        id: id.replace(/^ACH_/, ""),
        title,
        text,
        tab,
        section,
        icon,
        hidden,
        stat: progress?.stat.replace(/^STAT_/, ""),
        max: progress?.max,
      }),
    ),
  ),
);
assert(list.length > 0);
assert.equal(new Set(list.map((a) => a.id)).size, list.length);

const pictures = new Set();
function drawn(icon) {
  const start = "/" + icon + "-";
  const files = [...entries.keys()].filter((key) => {
    const at = key.lastIndexOf(start);
    return (
      /achievements|icons_/.test(key) &&
      (at >= 0 || key.includes("icons_" + icon + "-")) &&
      /-[\w-]{8}\.png$/.test(key) &&
      key.replace(/-[\w-]{8}\.png$/, "").endsWith(icon)
    );
  });
  assert.equal(files.length, 1, icon + " has " + files.length + " pictures");
  const name = "ach-" + icon + ".png";
  const bytes = entries.get(files[0]);
  fs.writeFileSync(site + "public/art/" + name, bytes);
  release.art[name] = digest(bytes);
  pictures.add(name);
  return "ach-" + icon;
}
verified.achievements = list.map(({ tab, section, icon, ...rest }) => {
  // Raids and mercenaries already have a picture.
  if (tab === "Raids") {
    assert(
      catalog.raids.some((r) => r.id === icon),
      icon,
    );
    return { ...rest, icon: "raid-" + icon, raid: icon };
  }
  if (section === "Unlocked") {
    assert(
      catalog.kits.some((k) => k.id === icon),
      icon,
    );
    return { ...rest, icon: "merc-" + icon, merc: icon };
  }
  return { ...rest, icon: drawn(icon) };
});
drawn("hidden");
for (const { icon } of verified.achievements)
  assert(
    ["png", "webp"].some((type) =>
      fs.existsSync(site + "public/art/" + icon + "." + type),
    ),
    icon,
  );

const json = JSON.stringify(verified) + "\n";
fs.writeFileSync(site + "src/verified.json", json);
release.verified = digest(json);
release.art = Object.fromEntries(
  Object.entries(release.art).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
);
fs.writeFileSync(
  site + "release.json",
  JSON.stringify(release, null, 2) + "\n",
);
console.log(list.length, "achievements", pictures.size, "pictures");
