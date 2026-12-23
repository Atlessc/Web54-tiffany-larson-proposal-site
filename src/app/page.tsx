import { meta, Schema, viewportFor } from "@/seo";
import { Hero } from "@/hero";
import { Work } from "@/portfolio";
export const metadata = meta("home"),
  viewport = viewportFor("home");
export default function Home() {
  return (
    <>
      <Schema slug="home" />
      <Hero />
      <Work />
    </>
  );
}
