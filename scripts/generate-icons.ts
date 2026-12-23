import sharp from "sharp";
import ico from "png-to-ico";
import fs from "node:fs";
import art from "../src/art.json";
async function run() {
  const dir = "public/icons/";
  fs.mkdirSync(dir, { recursive: true });
  await sharp("public/images/brand/brand.webp")
    .resize(256)
    .webp({ lossless: true })
    .toFile("public/icons/signature.webp");
  const icon = (pad: number) =>
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path fill="#140b1b" d="M0 0H64V64H0Z"/><g transform="translate(' +
    pad +
    " " +
    (pad + 3) +
    ") scale(" +
    (64 - 2 * pad) / 60 +
    ')">' +
    art["initial-t"]
      .replace("currentColor", "#baff42")
      .replace("<svg ", '<svg width="60" height="54" ') +
    "</g></svg>";
  fs.writeFileSync(dir + "favicon.svg", icon(3));
  for (const n of [16, 32, 48, 96, 180, 192, 512])
    for (const mask of n >= 192 ? [true, false] : [false]) {
      const name =
        n === 180
          ? "apple-touch-icon"
          : (mask ? "maskable-" : "") +
            (n < 180 ? "favicon" : "icon") +
            "-" +
            n +
            "x" +
            n;
      await sharp(Buffer.from(icon(mask ? 13 : 3)), { density: 1024 })
        .resize(n, n)
        .png()
        .toFile(dir + name + ".png");
    }
  fs.writeFileSync(
    "public/favicon.ico",
    await ico([16, 32, 48].map((n) => dir + "favicon-" + n + "x" + n + ".png")),
  );
}
run();
for (const [name, svg, width, height] of [
  ["drop", art.dot, 16, 16],
  ["view", art.view, 60, 34],
  ["left", art.next, 34, 18],
  ["right", art.next, 34, 18],
] as const) {
  fs.writeFileSync(
    "public/icons/" + name + ".svg",
    svg
      .replace("<svg ", `<svg width="${width}" height="${height}" `)
      .replace("currentColor", "#baff42")
      .replace(
        "<path ",
        `<path stroke="#140b1b" stroke-width="1" ${name === "left" ? 'transform="rotate(180 52 24)"' : ""} `,
      ),
  );
}
