import sharp from "sharp";
import fs from "node:fs";
import assert from "node:assert/strict";
import assets from "../assets/manifest.json";
import { projects } from "../src/content";
async function run() {
  for (const a of assets) {
    assert.equal(a.status, "ok");
    const m = await sharp("public" + a.path).metadata();
    assert.equal(m.width, a.width);
    assert.equal(m.height, a.height);
    assert(a.alt && m.width <= a.original[0] && !m.exif);
  }
  for (const p of projects)
    assert.equal(
      assets.filter((a) => a.project === p.slug && a.usage === "gallery")
        .length,
      p.labels.length,
    );
  const result = {
    count: assets.length,
    unique: new Set(assets.map((a) => a.checksum)).size,
    bytes: assets.reduce((sum, a) => sum + a.size, 0),
  };
  console.log(result);
  fs.writeFileSync("reports/assets.json", JSON.stringify(result));
}
run();
