"use client";
import { useRef } from "react";
import Link from "next/link";
import { Arrow, Mark } from "@/brand";
import { Spark } from "@/project-art";
import {
  Burst,
  Cutout,
  EditorialPhoto,
  Ink,
  Instant,
  Loop,
  Swipe,
} from "./art";
import { Stickers } from "./stickers";
import { SmallPrints, WorkStack } from "./work";
import { useAssembly } from "./motion";

export type Concept = "scrapbook" | "editorial" | "studio" | "combined";

function Biography() {
  return (
    <p className="biography">
      I’m a Southern transplant. I’ve been designing both personally and
      professionally since high school, from marketing to mobile app UX/UI
      design, with countless personal projects in between like branding,
      t-shirts and podcast cover art.
    </p>
  );
}
function Opening({ concept }: { concept: Concept }) {
  const studio = concept === "studio",
    editorial = concept === "editorial";
  return (
    <section data-part="intro" className="opening">
      {editorial ? (
        <>
          <p className="eyebrow">The designer &nbsp; / &nbsp; New Jersey</p>
          <h1>
            <Ink word="name" />
            <Spark />
            <Swipe />
          </h1>
        </>
      ) : (
        <>
          <Loop studio={studio} extra={concept === "scrapbook"} />
          <h1 className="salute" aria-label="Hi there! I’m Tiffany Larson">
            <Ink word="greet" />
            <Swipe />
            {studio ? <Burst /> : <Spark />}
          </h1>
        </>
      )}
      <p className="lead-in">
        I’m Tiffany, a graphic designer and creative director based in
        New&nbsp;Jersey.
      </p>
      {editorial ? (
        <>
          <Biography />
          <EditorialPhoto />
        </>
      ) : studio ? (
        <Cutout />
      ) : (
        <Instant />
      )}
    </section>
  );
}
function Featured({ editorial }: { editorial: boolean }) {
  return (
    <section
      data-part="work"
      className={editorial ? "selected-projects ruled" : "scraps"}
    >
      {editorial ? (
        <h2>
          <Ink word="selected" />
        </h2>
      ) : (
        <Biography />
      )}
      <Link href="/#work" className={editorial ? "all-projects" : "daub"}>
        {editorial ? (
          <>
            All work <Arrow />
          </>
        ) : (
          <>
            View work <Mark id="outbound" />
          </>
        )}
      </Link>
      <SmallPrints editorial={editorial} />
    </section>
  );
}
function Interests({ style }: { style: "band" | "graph" | "column" }) {
  return (
    <section
      data-part="personal"
      className={"interests " + style + (style === "band" ? "" : " ruled")}
    >
      <h2>
        <Ink word="off" />
        <Swipe />
        {style === "column" && <Spark />}
      </h2>
      <p>
        You can find me watching way too many YouTube video essays, traveling
        the country to see my favorite musicians with my best friends, or going
        to arts &amp; oddities fairs around New Jersey.
      </p>
      {style !== "column" && <Stickers graph={style === "graph"} />}
    </section>
  );
}
function Closing({ editorial }: { editorial: boolean }) {
  return (
    <section
      data-part="closing"
      className={"closing " + (editorial ? "dramatic ruled" : "centered")}
    >
      <blockquote>
        {editorial ? (
          <Ink word="quote" />
        ) : (
          <span className="belief">
            I’m just happy to make the world a little more beautiful,
          </span>
        )}{" "}
        <Ink word="motto" />
        {editorial ? <span className="end-quote">”</span> : <Swipe />}
      </blockquote>
      <p>
        I’m always down to work on freelance projects that capture my interest.
      </p>
      <Link className="daub" href="/contact">
        Let’s talk <Mark id="outbound" />
      </Link>
    </section>
  );
}
export function Composition({ concept }: { concept: Concept }) {
  const root = useRef<HTMLElement>(null);
  useAssembly(root);
  const editorial = concept === "editorial",
    studio = concept === "studio";
  return (
    <article ref={root} className={"about-page about-" + concept}>
      <Opening concept={concept} />
      {studio || concept === "combined" ? (
        <WorkStack>
          <Biography />
        </WorkStack>
      ) : (
        <Featured editorial={editorial} />
      )}
      <Interests style={editorial ? "column" : studio ? "graph" : "band"} />
      <Closing editorial={editorial || concept === "combined"} />
    </article>
  );
}
