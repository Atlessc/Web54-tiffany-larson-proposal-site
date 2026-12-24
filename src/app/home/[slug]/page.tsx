import { Lettering } from "@/project-letters";
import { ProjectLink, Entrance } from "@/arrival";
import { projects } from "@/content";
import { notFound } from "next/navigation";
import { Schema, meta, viewportFor } from "@/seo";
import { Mark, Arrow } from "@/brand";
import { Gallery, Notes } from "@/gallery";
import { Meximodo, Smile, Spark, Spiral, Swoop } from "@/project-art";
import assets from "../../../../assets/manifest.json";
import "./project.css";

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

const mexCaptions = [
  "Identity",
  "Business cards",
  "Apparel",
  "Tequila bar tee",
  "Cocktail menu",
  "Restaurant menus",
  "Postcards",
  "Stickers",
  "Wax paper",
  "Takeaway bag",
  "Social posts",
  "Stories",
  "Magazine spread",
];
const direction = {
  meximodo: {
    pins: [12, 1, 9],
    initial: 2,
    title: "The brief",
    intro:
      "A visual identity for a Mexican restaurant and tequila bar in Metuchen, NJ.",
  },
  stonecrop: {
    pins: [1, 3, 2],
    initial: 0,
    title: "In bloom",
    intro:
      "A botanical identity for a friend’s counseling center in Concord, New Hampshire.",
  },
  "stepping-stones": {
    pins: [0, 0, 0],
    initial: 0,
    title: "The refresh",
    intro:
      "A colorful identity refresh for a preschool and daycare in Marlboro, New Jersey.",
  },
  logos: {
    pins: [0, 1, 2],
    initial: 3,
    title: "On rotation",
    intro:
      "Cover art for three podcasts, alongside a few favorite logos I’ve designed for friends.",
  },
  "personal-projects": {
    pins: [0, 2, 6],
    initial: 1,
    title: "From the studio",
    intro:
      "Fan merch, illustrated patterns and a little Formula 1, from my own projects and freelance work.",
  },
  blaseball: {
    pins: [0, 1, 3],
    initial: 2,
    title: "The roster",
    intro:
      "Six team identities I reimagined for the fictional leagues and very real fans of Blaseball.",
  },
};
export default async function Page(props: Props) {
  const p = await find(props),
    i = projects.indexOf(p),
    prev = projects.at(i - 1)!,
    next = projects[(i + 1) % projects.length],
    design = direction[p.slug as keyof typeof direction];
  const images = assets
    .filter((a) => a.project === p.slug && a.usage === "gallery")
    .sort((a, b) => a.path.localeCompare(b.path))
    .map(({ path, width, height }, j) => ({
      path,
      width,
      height,
      alt: p.name + " — " + p.labels[j],
      caption: i === 0 ? mexCaptions[j] : p.labels[j],
    }));
  return (
    <article className={"folio " + p.slug} key={p.slug}>
      <Schema slug={p.slug} />
      <Entrance index={i} />
      <div className="projectHead">
        <ProjectLink href="/#work" back>
          <Arrow back />
          All work
        </ProjectLink>
      </div>
      <Gallery
        key={p.slug}
        images={images}
        name={p.name}
        pins={design.pins}
        initial={design.initial}
        overview={images.length === 1 ? p.cover : undefined}
        board={
          <>
            <Spiral slug={p.slug} />
            <h1>
              <span className="sr-only">{p.name}</span>
              {i === 0 ? <Meximodo /> : <Lettering slug={p.slug} />}
              <Swoop />
            </h1>
            <Spark />
            <div className="folio-number">
              <Mark id={"index-" + p.number} />
            </div>
            <div className="folio-tag">
              {i === 0 ? "Brand identity" : p.category}
              {p.year && <> &nbsp;/&nbsp; {p.year}</>}
            </div>
            <Smile />
          </>
        }
        brief={
          <div className="folio-brief">
            <h2>
              {design.title}
              <Swoop />
            </h2>
            <p>{design.intro}</p>
          </div>
        }
      />
      <Notes project={p} />
      <nav className="adjacent" aria-label="Other projects">
        <ProjectLink href={prev.path} back>
          <Arrow back />
          Previous<span> · {prev.name}</span>
        </ProjectLink>
        <ProjectLink href={next.path}>
          <span className="sr-only">Next project </span>
          <Mark id={"index-" + next.number} />
          {next.name}
          <Arrow />
          <Spark />
        </ProjectLink>
      </nav>
    </article>
  );
}
