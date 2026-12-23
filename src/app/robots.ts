import { origin, indexable } from "@/seo";
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: indexable ? ["/api/"] : ["/api/", "/assets/"],
    },
    sitemap: origin + "/sitemap.xml",
  };
}
