import fs from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { tmpdir } from "node:os";
// Rehearse on an isolated copy. The deployed output and original input remain read-only.
const dir = fs.mkdtempSync(join(tmpdir(), "raiders-release-"));
try {
  fs.cpSync("dist", join(dir, "dist"), { recursive: true });
  fs.mkdirSync(join(dir, "src"));
  for (const f of [
    "release.json",
    "src/catalog.json",
    "src/verified.json",
    "src/wisdom.json",
    "src/enemyGuide.json",
    "src/fightOrder.json",
    "src/tower.json",
    "src/routing.json",
  ])
    fs.copyFileSync(f, join(dir, f));
  const check = () =>
    execFileSync(process.execPath, [join(process.cwd(), "tests/audit.mjs")], {
      cwd: dir,
      stdio: "pipe",
    });
  check();
  const sword = join(dir, "dist/art/AncientSword.png");
  fs.renameSync(sword, join(dir, "held.png"));
  assert.throws(check);
  fs.renameSync(join(dir, "held.png"), sword);
  const candidate = JSON.parse(fs.readFileSync("src/catalog.json"));
  delete candidate.items.AncientSword;
  fs.writeFileSync(join(dir, "src/catalog.json"), JSON.stringify(candidate));
  assert.throws(check);
  fs.copyFileSync("src/catalog.json", join(dir, "src/catalog.json"));
  fs.writeFileSync(join(dir, "src/routing.json"), "{}");
  assert.throws(check);
  fs.copyFileSync("src/routing.json", join(dir, "src/routing.json"));
  const extra = join(dir, "dist/private-fixture.json");
  fs.writeFileSync(extra, '{"sentinel":true}');
  assert.throws(check);
  fs.unlinkSync(extra);
  check();
  console.log(
    "Isolated rollback passed after rejecting a missing asset, modified catalog, routing data and private fixture.",
  );
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
