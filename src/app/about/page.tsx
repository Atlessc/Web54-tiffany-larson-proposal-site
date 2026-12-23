import { Schema, meta, viewportFor } from "@/seo";
import { Mark } from "@/brand";
import Link from "next/link";
import Image from "next/image";
export const metadata = meta("about"),
  viewport = viewportFor("about");
export default function About() {
  return (
    <article className="bio">
      <Schema slug="about" />
      <div>
        <h1>
          <Mark id="hi" label="Hi there!" />
        </h1>
        <h2>
          I’m Tiffany, a graphic designer and creative director based in New
          Jersey.
        </h2>
        <p>
          I’m a Southern transplant. I’ve been designing both personally and
          professionally since high school, from marketing to mobile app UX/UI
          design, with countless personal projects in between like branding,
          t-shirts and podcast cover art.
        </p>
        <Link className="highlight" href="/contact">
          Let’s talk <Mark id="outbound" />
        </Link>
      </div>
      <div>
        <figure>
          <Image
            src="/images/portrait/about.webp"
            alt="Tiffany resting her chin on her hand"
            fill
            preload
            sizes="(max-width:700px) 100vw, 55vw"
          />
          <svg viewBox="0 0 500 500" aria-hidden>
            <path
              fill="#baff42"
              fillRule="evenodd"
              d="M15 345C33 101 500 -143 493 122C489 397 -9 647 15 345Z M47 346C19 542 452 368 468 133C481 -51 74 139 47 346Z"
            />
          </svg>
        </figure>
        <h3>Off the clock</h3>
        <p>
          You can find me watching way too many YouTube video essays, traveling
          the country to see my favorite musicians with my best friends, or
          going to arts &amp; oddities fairs around New Jersey.
        </p>
        <p>
          I’m always down to work on freelance projects that capture my
          interest. I’m just happy to make the world a little more beautiful,
          one good logo at a time.
        </p>
      </div>
    </article>
  );
}
