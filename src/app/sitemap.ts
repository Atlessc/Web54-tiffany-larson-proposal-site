import { origin } from "@/seo";
import { pages } from "@/content";
export default function sitemap() {
  return pages.map((p) => ({ url: origin + p.path }));
}
