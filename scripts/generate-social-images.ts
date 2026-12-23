import { chromium } from "playwright";
import sharp from "sharp";
import fs from "node:fs";
import { pages, projects } from "../src/content";
import art from "../src/art.json";
const data = (file: string, type = "image/webp") =>
  "data:" + type + ";base64," + fs.readFileSync(file).toString("base64");
async function run() {
  const browser = await chromium.launch();
  try {
    const tab = await browser.newPage(),
      sheet: import("sharp").OverlayOptions[] = [];
    for (const [i, item] of pages.entries())
      for (const twitter of [false, true]) {
        const { slug } = item,
          project = projects[i - 3],
          height = twitter ? 600 : 630,
          dir = "public/social/" + slug;
        fs.mkdirSync(dir, { recursive: true });
        const color = project?.color || ["#baff42", "#fff5df", "#baff42"][i];
        const light = i === 1 || i === 2 || twitter;
        const media = project
          ? twitter
            ? project.cover
            : project.cover.replace(
                "cover",
                slug === "meximodo"
                  ? "01"
                  : slug === "stepping-stones"
                    ? "cover"
                    : slug === "stonecrop"
                      ? "03"
                      : slug === "logos"
                        ? "02"
                        : slug === "personal-projects"
                          ? "07"
                          : "00",
              )
          : "/images/portrait/" + (i === 1 ? "about" : "home") + ".webp";
        const logo =
          '<img class="sig" src="' +
          data("public/images/brand/brand.webp") +
          '">';
        await tab.setViewportSize({ width: 1200, height });
        await tab.setContent(`<style>
@font-face{font-family:space;src:url(${data("node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2", "font/woff2")})}
*{box-sizing:border-box}body{margin:0;background:${light ? color : "#140b1b"};color:${light ? "#140b1b" : color};font:650 25px space;display:flex;flex-direction:${twitter ? "row-reverse" : "row"};height:100%;overflow:hidden}
aside{width:48%;display:flex;flex-direction:column;justify-content:space-between;padding:44px 38px}
main{width:52%;display:grid;place-items:center;overflow:hidden;position:relative;${twitter ? "padding:32px 0 32px 32px;" : ""}}
main>img:not(.sig){width:100%;height:100%;min-height:0;object-fit:${project ? "contain" : "cover"};object-position:${project ? "center" : i === 1 ? "50%" : "76%"};background:#100917;${i === 1 ? "filter:grayscale(1);border-radius:50%;" : ""}}
.sig{width:93%;filter:${light ? "brightness(0)" : "none"}}main .sig{width:76%}main svg{width:80%}
h1{font-size:78px;line-height:.97;letter-spacing:-.068em;margin:0}div svg{width:96px;display:block;margin-bottom:24px}aside>svg{max-width:86%;max-height:365px}footer{border-top:2px solid;padding-top:15px;font-size:21px}
main.ring:after{content:"";position:absolute;width:94%;height:65%;border:24px solid #baff42;border-radius:50%;transform:rotate(-37deg)}
main.fan img{position:absolute;object-fit:contain;width:72%;height:auto;box-shadow:0 8px 18px #0005}
main.fan img:first-child{top:6%;left:8%;transform:rotate(-9deg)}
main.fan img:last-child{bottom:6%;right:8%;transform:rotate(8deg)}
main.fan.personal-projects img{width:54%}
main.home:after{content:"";position:absolute;width:90%;height:32%;bottom:7%;border-bottom:9px solid #baff42;border-radius:50%;transform:rotate(-16deg)}
</style><aside><header>${i ? "Tiffany Larson" : "Graphic Designer"} &nbsp; / &nbsp; ${project?.number || ["Portfolio", "About", "Contact"][i]}</header>
${project ? "<div>" + art[("index-" + project.number) as keyof typeof art] + "<h1>" + project.name + "</h1></div>" : i === 0 ? logo : i === 1 ? art.hi : art.talk}
<footer>${project?.category || ["Brand identity · Print · Illustration", "Graphic Designer · New Jersey", "Design & creative projects"][i]}</footer></aside>
<main class="${slug} ${i === 1 ? "ring" : ""} ${!twitter && [6, 7, 8].includes(i) ? "fan" : ""}">${!twitter && [6, 7, 8].includes(i) ? '<img src="' + data("public" + project.cover.replace("cover", i === 7 ? "04" : "01")) + '">' : ""}${i === 2 ? (twitter ? logo : art.next) : '<img src="' + data("public" + media) + '">'}</main>`);
        await tab.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all(Array.from(document.images, (img) => img.decode()));
        });
        const file = dir + "/" + (twitter ? "twitter" : "og") + ".jpg";
        await sharp(await tab.screenshot())
          .jpeg({ quality: 92, mozjpeg: true })
          .toFile(file);
        sheet.push({
          input: await sharp(file).resize(600).png().toBuffer(),
          left: twitter ? 630 : 10,
          top: 10 + i * 334,
        });
      }
    await sharp({
      create: { width: 1240, height: 3020, channels: 3, background: "#666" },
    })
      .composite(sheet)
      .png()
      .toFile("reports/social-card-contact-sheet.png");
  } finally {
    await browser.close();
  }
}
run();
