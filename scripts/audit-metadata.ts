import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { load } from "cheerio";
import sharp from "sharp";
import { pages, theme } from "../src/content";
import { origin, indexable } from "../src/seo";
async function run() {
  const host = "http://127.0.0.1:4174",
    server = spawn(
      process.execPath,
      [
        "node_modules/next/dist/bin/next",
        "start",
        "-H",
        "127.0.0.1",
        "-p",
        "4174",
      ],
      { stdio: "inherit" },
    );
  const errors: string[] = [],
    checks: string[] = [],
    hashes = new Set<string>(),
    bots = [
      "Twitterbot",
      "facebookexternalhit",
      "LinkedInBot",
      "Slackbot-LinkExpanding",
      "Discordbot",
    ];
  function check(ok: unknown, detail: string) {
    if (!ok) errors.push(detail);
  }
  try {
    for (let i = 0; i < 60; i++) {
      if (await fetch(host).catch(() => null)) break;
      await new Promise((r) => setTimeout(r, 250));
    }
    const links = new Set<string>();
    for (const { slug, path, title, description } of pages)
      for (const bot of bots) {
        const res = await fetch(host + path, {
          headers: { "User-Agent": bot },
        });
        const $ = load(await res.text()),
          id = slug + " " + bot;
        check(
          res.ok &&
            $("html").attr("lang") === "en" &&
            $("title").length === 1 &&
            $("title").text() === title,
          id + " title/status/language",
        );
        check(
          $("link[rel=canonical]").length === 1 &&
            $("link[rel=canonical]").attr("href") ===
              (path === "/" ? origin : origin + path),
          id + " canonical",
        );
        check(
          $("link[rel=icon]").length && $("link[rel=manifest]").length === 1,
          id + " icons",
        );
        const graph = JSON.parse(
          $('script[type="application/ld+json"]').text(),
        )["@graph"];
        for (const type of [
          "WebSite",
          "Person",
          ...(slug === "home"
            ? ["ItemList"]
            : slug === "about"
              ? ["ProfilePage"]
              : slug === "contact"
                ? ["ContactPage"]
                : ["CreativeWork", "BreadcrumbList", "WebPage"]),
        ])
          check(
            graph.some(
              (node: Record<string, string>) => node["@type"] === type,
            ),
            id + " " + type,
          );
        const expected: Record<string, string> = {
          description,
          "theme-color": theme(slug),
          "og:title": title,
          "og:description": description,
          "og:url": path === "/" ? origin : origin + path,
          "og:image:width": "1200",
          "og:image:height": "630",
          "og:image:type": "image/jpeg",
          "twitter:card": "summary_large_image",
          "twitter:title": title,
          "twitter:description": description,
        };
        check(
          $("meta[name=robots]")
            .attr("content")
            ?.startsWith(indexable ? "index" : "noindex"),
          id + " robots",
        );
        for (const platform of ["og", "twitter"]) {
          const src = "/social/" + slug + "/" + platform + ".jpg";
          expected[platform + ":image"] = origin + src;
          expected[platform + ":image:alt"] = title + " — portfolio artwork";
          if (bot === bots[0]) {
            const r = await fetch(host + src),
              data = Buffer.from(await r.arrayBuffer()),
              m = await sharp(data).metadata();
            check(
              r.ok &&
                r.headers.get("content-type") === "image/jpeg" &&
                m.width === 1200 &&
                m.height === (platform === "og" ? 630 : 600),
              src,
            );
            hashes.add(createHash("sha256").update(data).digest("hex"));
          }
        }
        for (const [k, v] of Object.entries(expected)) {
          const tag = $(
            "meta[" +
              (k.startsWith("og:") ? "property" : "name") +
              '="' +
              k +
              '"]',
          );
          check(
            tag.length === 1 && tag.attr("content") === v,
            id + " " + k + " " + tag.attr("content"),
          );
        }
        $("a[href],link[rel=icon],link[rel=apple-touch-icon]").each((_, el) => {
          const href = $(el).attr("href");
          if (href?.startsWith("/")) links.add(href.split("#")[0]);
        });
        checks.push(id);
      }
    for (const l of links) check((await fetch(host + l)).ok, l);
    const manifest = await (await fetch(host + "/manifest.webmanifest")).json();
    for (const icon of manifest.icons)
      check((await fetch(host + icon.src)).ok, icon.src);
    const sitemap = await (await fetch(host + "/sitemap.xml")).text();
    for (const p of pages)
      check(
        sitemap.includes("<loc>" + origin + p.path + "</loc>"),
        p.path + " sitemap",
      );
    check(
      (await (await fetch(host + "/robots.txt")).text()).includes(
        origin + "/sitemap.xml",
      ),
      "robots",
    );
    check(hashes.size === 18, "duplicate images");
    check(
      new Set(pages.map((p) => p.description)).size === 9,
      "duplicate descriptions",
    );
    const report = { origin, indexable, checks, images: hashes.size, errors };
    fs.writeFileSync(
      "reports/metadata-audit.json",
      JSON.stringify(report, null, 2),
    );
    fs.writeFileSync(
      "reports/metadata-audit.md",
      "# Local metadata audit\n\n" +
        checks.length +
        " crawler responses, " +
        hashes.size +
        " distinct cards, " +
        errors.length +
        " errors.\n\n" +
        origin +
        " • Indexing " +
        indexable +
        "\n\n" +
        errors.join("\n"),
    );
    console.log(errors.slice(0, 5), errors.length);
    if (errors.length) process.exitCode = 1;
  } finally {
    server.kill();
  }
}
run();
