import sharp from "sharp";
import fs from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { pages } from "../src/content";
async function check() {
  const output = [];
  for (const p of pages)
    for (const platform of ["og", "twitter"]) {
      const path = "/social/" + p.slug + "/" + platform + ".jpg",
        bytes = fs.readFileSync("public" + path);
      const { width, height, format } = await sharp(bytes).metadata();
      assert(
        width === 1200 &&
          height === (platform === "og" ? 630 : 600) &&
          format === "jpeg" &&
          bytes.length < 5000000,
        path,
      );
      output.push({
        path,
        width,
        height,
        platform,
        page: p.path,
        alt: p.title + " — portfolio artwork",
        size: bytes.length,
        hash: createHash("sha256").update(bytes).digest("hex"),
      });
    }
  assert.equal(new Set(output.map((c) => c.hash)).size, 18);
  fs.mkdirSync("reports", { recursive: true });
  fs.writeFileSync("reports/social.json", JSON.stringify(output, null, 2));
}
check();
