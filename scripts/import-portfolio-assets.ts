import { projects } from "../src/content";
import fs from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import sharp from "sharp";
import { load } from "cheerio";
import { createHash } from "node:crypto";
const slugs = [
  "meximodo",
  "stonecrop",
  "stepping-stones",
  "logos",
  "personal-projects",
  "blaseball",
];
const dir = "assets/originals/";
async function get(url: string, file: string) {
  if (fs.existsSync(file)) return;
  await promisify(execFile)("curl", [
    "-fsSL",
    "--retry",
    "1",
    "--max-time",
    "40",
    url,
    "-o",
    file + ".part",
  ]);
  fs.renameSync(file + ".part", file);
}
async function main() {
  fs.mkdirSync(dir, { recursive: true });
  const jobs: Array<() => Promise<void>> = [];
  const records: object[] = [];
  await Promise.all(
    ["home", "about", "contact", ...slugs].map(async (page) => {
      const sourcePage =
        "https://www.tiffanylarsondesign.com/" +
        (page === "home" ? "" : slugs.includes(page) ? "home/" + page : page);
      const f = dir + page + ".html";
      await get(sourcePage, f);
      const $ = load(fs.readFileSync(f));
      const urls = [
        ...new Set(
          $("main img")
            .map((_, e) => $(e).attr("data-src") || $(e).attr("src"))
            .get()
            .filter(
              (x) =>
                x.startsWith("https://images.squarespace-cdn.com/") &&
                !x.endsWith("Star.png"),
            ),
        ),
      ];
      urls.forEach((url, i) =>
        jobs.push(async () => {
          const project = page === "home" ? slugs[i - 2] || "home" : page;
          const usage =
            page === "home"
              ? i === 0
                ? "portrait"
                : i === 1
                  ? "brand"
                  : "cover"
              : page === "about"
                ? "portrait"
                : "gallery";
          const id =
            usage === "gallery"
              ? String(i).padStart(2, "0")
              : usage === "portrait"
                ? page
                : usage;
          const path =
            "/images/" +
            (["portrait", "brand"].includes(usage)
              ? usage
              : "projects/" + project) +
            "/" +
            id +
            ".webp";
          const file = dir + createHash("sha256").update(url).digest("hex");
          const title = decodeURIComponent(url.split("/").pop()!)
            .replace(/\+/g, " ")
            .replace(/@?\.\w+$/, "");
          const alt =
            usage === "portrait"
              ? "Tiffany Larson"
              : usage === "brand"
                ? "Tiffany Larson signature"
                : project.replaceAll("-", " ") +
                  " — " +
                  (usage === "cover"
                    ? "portfolio cover"
                    : /^\d/.test(title)
                      ? "design " + (i + 1)
                      : title);
          const item = {
            url,
            sourcePage,
            project,
            title,
            alt:
              usage === "gallery"
                ? projects.find((p) => p.slug === project)?.name +
                  " — " +
                  projects.find((p) => p.slug === project)?.labels[i]
                : alt,
            usage,
            path,
            review: "Confirm rights and captions before publication",
          };
          try {
            await get(url, file);
            const original = await sharp(file).metadata();
            fs.mkdirSync("public" + path.slice(0, path.lastIndexOf("/")), {
              recursive: true,
            });
            const { width, height, size } = await sharp(file)
              .rotate()
              .resize({ width: 2200, withoutEnlargement: true })
              .webp({ quality: 91, lossless: usage === "brand" })
              .toFile("public" + path);
            records.push({
              ...item,
              width,
              height,
              size,
              ratio: width / height,
              original: [original.width, original.height],
              mime: "image/" + original.format,
              checksum: createHash("sha256")
                .update(fs.readFileSync(file))
                .digest("hex"),
              status: "ok",
            });
            console.log(path);
          } catch {
            records.push({ ...item, status: "failed" });
            console.error("failed", url);
          }
        }),
      );
    }),
  );
  await Promise.all(
    Array.from({ length: 5 }, async () => {
      while (jobs.length) {
        await jobs.shift()!();
      }
    }),
  );
  fs.writeFileSync(
    "assets/manifest.json",
    JSON.stringify(
      records.sort((a, b) =>
        JSON.stringify(a).localeCompare(JSON.stringify(b)),
      ),
      null,
      2,
    ),
  );
}
main();
