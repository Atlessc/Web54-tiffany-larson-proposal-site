import { Banner } from "@/arrival";
import { projects } from "@/content";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Schema, meta, viewportFor } from "@/seo";
import { Mark, Arrow, NumberMark } from "@/brand";
import { Gallery, Share } from "@/gallery";
import assets from "../../../../assets/manifest.json";
type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () =>
  projects.map(({ slug }) => ({ slug }));
async function find({ params }: Props) {
  const { slug } = await params;
  return projects.find((p) => p.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  return meta((await find(props)).slug);
}
export const viewport = viewportFor("project");
export default async function Page(props: Props) {
  const p = await find(props),
    i = projects.indexOf(p),
    prev = projects[(i + 5) % 6],
    next = projects[(i + 1) % 6];
  const images = assets
    .filter((a) => a.project === p.slug && a.usage === "gallery")
    .sort((a, b) => a.path.localeCompare(b.path))
    .map(({ path, width, height }, j) => ({
      path,
      width,
      height,
      alt: p.name + " — " + p.labels[j],
      caption: p.labels[j],
    }));
  const lead = i === 0 ? images[1] : null;
  return (
    <article
      className={"case " + p.slug}
      style={{ "--client": p.color } as React.CSSProperties}
    >
      <Schema slug={p.slug} />
      <div className="projectHead">
        <Link href="/#work">
          <Arrow back /> All work
        </Link>
        <h1>
          <NumberMark value={p.number} />
          {p.name}
        </h1>
        <section>
          {p.category} {p.year && " / " + p.year}
          <Share project={p} />
        </section>
      </div>
      <Banner>
        <Image
          src={lead?.path || p.cover}
          alt={lead?.alt || p.name + " cover"}
          fill
          preload
          sizes="100vw"
        />
      </Banner>
      <section className="paper">
        <div className="intro">
          <h2>
            {
              [
                "The identity",
                "In bloom",
                "The refresh",
                "On rotation",
                "From the studio",
                "The roster",
              ][i]
            }
            <Mark id="swash" />
          </h2>
          <p>{p.story}</p>
        </div>
        <Gallery images={images} />
      </section>
      <nav className="adjacent">
        <Link href={prev.path}>
          <Arrow back /> {prev.name}
        </Link>
        <Link href={next.path}>
          <Mark id="up" label="Next up" />
          {next.name} <Arrow />
        </Link>
      </nav>
    </article>
  );
}
