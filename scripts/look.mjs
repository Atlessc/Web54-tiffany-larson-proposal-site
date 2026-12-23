import { chromium } from "playwright";
import sharp from "sharp";
let b = await chromium.launch(),
  p = await b.newPage({ reducedMotion: "reduce" });
for (let [name, path, width] of [
  ["desk", "", 1360],
  ["phone", "", 390],
  ["bio", "about", 1280],
  ["form", "contact", 1280],
  ["case", "home/meximodo", 1280],
]) {
  await p.setViewportSize({ width, height: width === 390 ? 844 : 880 });
  await p.goto("http://127.0.0.1:4154/" + path, { waitUntil: "networkidle" });
  await sharp(await p.screenshot({ fullPage: name === "desk" }))
    .resize(width === 390 ? 240 : 520)
    .toFile("/tmp/" + name + "54.jpg");
}
await b.close();
