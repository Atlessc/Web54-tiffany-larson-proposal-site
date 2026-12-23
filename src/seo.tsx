import { pages, projects, instagram, theme } from "./content";
import type { Metadata } from "next";
const preview = process.env.VERCEL_ENV === "preview";
const host = process.env.VERCEL_URL;
export const origin = new URL(
  (preview && host ? "https://" + host : process.env.NEXT_PUBLIC_SITE_URL) ||
    (host
      ? "https://" + host
      : "http://127.0.0.1:" + (process.env.PORT || 4154)),
).origin;
export const indexable =
  !preview &&
  origin.startsWith("https://") &&
  process.env.SITE_INDEXING_ENABLED === "true";
export const viewportFor = (slug: string) => ({ themeColor: theme(slug) });
export function meta(slug: string): Metadata {
  const { path, title, description } = pages.find((p) => p.slug === slug)!;
  const url = origin + path;
  const card = (platform: string, height: number) => ({
    url: origin + "/social/" + slug + "/" + platform + ".jpg",
    type: "image/jpeg",
    width: 1200,
    height,
    alt: title + " — portfolio artwork",
  });
  return {
    metadataBase: new URL(origin),
    title,
    description,
    authors: [{ name: "Tiffany Larson" }],
    creator: "Tiffany Larson",
    alternates: { canonical: url },
    robots: { index: indexable, follow: indexable },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      locale: "en_US",
      siteName: "Tiffany Larson",
      images: [card("og", 630)],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [card("twitter", 600)],
      site: process.env.NEXT_PUBLIC_TWITTER_SITE || undefined,
      creator: process.env.NEXT_PUBLIC_TWITTER_CREATOR || undefined,
    },
  };
}
export function Schema({ slug }: { slug: string }) {
  const {
    path,
    title: name,
    description,
  } = pages.find((p) => p.slug === slug)!;
  const url = origin + path,
    person = { "@id": origin + "/#person" },
    website = { "@id": origin + "/#website" },
    p = projects.find((p) => p.slug === slug);
  const graph = [
    {
      ...person,
      "@type": "Person",
      name: "Tiffany Larson",
      jobTitle: "Graphic Designer",
      sameAs: [instagram],
      image: origin + "/images/portrait/about.webp",
    },
    {
      ...website,
      "@type": "WebSite",
      url: origin + "/",
      name: "Tiffany Larson",
      author: person,
    },
    {
      "@type":
        slug === "about"
          ? "ProfilePage"
          : slug === "contact"
            ? "ContactPage"
            : "WebPage",
      url,
      name,
      description,
      isPartOf: website,
      mainEntity: p ? { "@id": url + "#work" } : person,
    },
    ...(slug === "home"
      ? [
          {
            "@type": "ItemList",
            itemListElement: projects.map((item, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: origin + item.path,
              name: item.name,
            })),
          },
        ]
      : []),
    ...(p
      ? [
          {
            "@id": url + "#work",
            "@type": "CreativeWork",
            name: p.name,
            description,
            creator: person,
            image: { "@type": "ImageObject", contentUrl: origin + p.cover },
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                name: "Work",
                position: 1,
                item: origin + "/",
              },
              { "@type": "ListItem", name: p.name, position: 2, item: url },
            ],
          },
        ]
      : []),
  ];
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": graph,
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
