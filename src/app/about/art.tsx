import Image from "next/image";
import { useId } from "react";
import { Smile, Spark } from "@/project-art";
import letters from "./lettering.json";

// Individual pen shapes and display words outlined from the supplied R05
// specimens. Accessible copy remains in the document at every viewport.
const text = {
  name: "Tiffany Larson",
  greet: "Hi there!",
  signature: "Tiffany Larson",
  motto: "one good logo at a time.",
  peek: "A peek at the work",
  little: "A little of my work",
  what: "What I do",
  off: "Off the clock",
  selected: "Selected work",
  quote: "“I’m just happy to make the world a little more beautiful,",
};
export function Ink({
  word,
  decorative = false,
}: {
  word: keyof typeof text;
  decorative?: boolean;
}) {
  const { box, d } = letters[word];
  return (
    <span className={"pen pen-" + word} aria-hidden={decorative || undefined}>
      {!decorative && <span className="sr-only">{text[word]}</span>}
      <svg aria-hidden viewBox={box} fill="currentColor" fillRule="evenodd">
        {word === "greet" && <path d={letters.hello.d} />}
        <path d={d} />
      </svg>
    </span>
  );
}
export function Swipe() {
  const id = useId();
  return (
    <svg className="pen-line" viewBox="0 0 602 58" aria-hidden>
      <defs>
        <mask
          id={id}
          maskUnits="userSpaceOnUse"
          x="-12"
          y="-12"
          width="630"
          height="90"
        >
          <path
            className="sweep"
            d="M-6 54C162 16 532 -14 590 23Q614 33 548 58"
            pathLength="1"
            strokeDasharray="1 1"
            stroke="white"
            strokeWidth="42"
            fill="none"
            strokeLinecap="round"
          />
        </mask>
      </defs>
      <path
        fill="currentColor"
        mask={"url(#" + id + ")"}
        d="M4 46C136 17 520 -13 588 17Q625 33 558 55Q542 57 562 47C688 -5 221 19 10 58Q-3 60 4 46"
      />
    </svg>
  );
}
export function Loop({
  studio = false,
  extra = false,
}: {
  studio?: boolean;
  extra?: boolean;
}) {
  return (
    <svg aria-hidden className="ink-loop" viewBox="0 0 580 520">
      <path
        pathLength="1"
        strokeDasharray="1 1"
        fill="none"
        stroke="currentColor"
        strokeWidth="8"
        strokeLinecap="round"
        d={
          studio
            ? "M-8 246C54 81 322 3 227 46S-75 177 57 292C140 399 320 159 279 199S258 329 133 241"
            : "M-8 121C115 66 167 45 103 107S37 190 150 155C386 84 601 8 565 134Q540 236 331 278" +
              (extra ? "C220 407 533 388 611 288" : "")
        }
      />
    </svg>
  );
}
export function NoteArrow({ little = false }: { little?: boolean }) {
  return (
    <svg
      aria-hidden
      className="note-arrow"
      viewBox="0 0 110 72"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        pathLength="1"
        strokeDasharray="1 1"
        d={
          little
            ? "M4 25C21 69 72 41 56 27C40 12 23 89 104 34M86 29L105 34 97 50"
            : "M21 4C6 56 70 50 51 32S10 51 77 62M68 49L78 62 63 66"
        }
      />
    </svg>
  );
}
export function Burst() {
  return (
    <svg className="burst" viewBox="0 0 58 64" aria-hidden fill="currentColor">
      <path d="M4 34Q-4 -4 10 1Q20 2 8 34Q5 39 4 34M12 40Q32 9 40 19Q47 27 15 43Q9 46 12 40M18 52Q58 38 54 53Q51 58 18 55Z" />
    </svg>
  );
}
export function Instant() {
  return (
    <figure className="instant">
      <svg aria-hidden className="pocket-loop" viewBox="0 0 300 324">
        <path
          stroke="currentColor"
          pathLength="1"
          strokeDasharray="1 1"
          fill="none"
          strokeWidth="6"
          d="M-60 167C25 52 388 -32 304 80S58 260 42 292Q30 320 408 230"
        />
      </svg>
      <div className="dots" />
      <div className="squared" />
      <div className="polaroid">
        <Image
          src="/images/portrait/about.webp"
          alt="Tiffany resting her chin on her hand"
          width={2200}
          height={1238}
          loading="eager"
          fetchPriority="high"
          unoptimized
        />
        <Ink word="signature" decorative />
        <i className="masking" />
      </div>
      <Smile />
      <svg className="ink-heart" aria-hidden viewBox="0 0 100 92">
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="M51 38C-18 -26 -11 31 13 53L46 88C125 -6 104 -21 51 38ZM49 56C91 2 81 29 45 72C3 23 9 16 49 56Z"
        />
      </svg>
      <Burst />
    </figure>
  );
}
export function EditorialPhoto() {
  return (
    <figure className="editor-photo">
      <Image
        src="/images/portrait/about.webp"
        alt="Tiffany Larson in black and white"
        width={2200}
        height={1238}
        loading="eager"
        fetchPriority="high"
        unoptimized
      />
      <div className="salute">
        <Ink word="greet" decorative />
        <Swipe />
        <Spark />
      </div>
    </figure>
  );
}
const silhouette =
  "M232 419 C234 380 216 343 212 293 C210 274 214 269 210 249 C206 220 218 193 249 186 C265 182 283 183 296 175 C302 171 296 158 296 148 C295 133 298 126 307 121 C314 117 309 112 310 101 C310 83 315 71 325 59 C332 51 330 42 342 33 C355 22 365 27 374 20 C387 9 401 7 418 11 C438 12 452 14 467 27 C476 35 489 35 494 51 C503 72 490 101 494 123 C495 135 506 148 501 170 C499 180 500 181 510 185 C535 193 545 218 546 243 C546 258 550 261 558 277 C577 312 586 351 600 415 Z";
export function Cutout() {
  const id = useId();
  return (
    <figure className="color-cut">
      <div className="dots" />
      <Spark />
      <div className="silhouette">
        <svg viewBox="0 0 800 450" aria-hidden>
          <defs>
            <clipPath id={id} clipPathUnits="objectBoundingBox">
              <path transform="scale(.00125 .002222222)" d={silhouette} />
            </clipPath>
          </defs>
          <path
            fill="#fff9e9"
            stroke="#fff9e9"
            strokeWidth="11"
            strokeLinejoin="round"
            d={silhouette}
          />
        </svg>
        <Image
          src="/images/portrait/about.webp"
          width={2200}
          height={1238}
          alt="Tiffany Larson, graphic designer and creative director"
          unoptimized
          fetchPriority="high"
          loading="eager"
          style={{ clipPath: "url(#" + id + ")" }}
        />
      </div>
      <div className="name-slip">
        <span>Tiffany Larson</span>
        <i className="masking" />
      </div>
      <Album />
    </figure>
  );
}
function Album() {
  return (
    <svg
      className="album decal"
      viewBox="0 0 238 178"
      stroke="#180d20"
      strokeWidth="3"
      strokeLinejoin="round"
      aria-hidden
    >
      <g className="vinyl">
        <circle cx="151" cy="90" r="76" stroke="#fff8e8" strokeWidth="11" />
        <circle cx="151" cy="90" r="76" fill="#170b1f" />
        {[60, 48, 36, 24, 12, 0].map((a) => (
          <path
            key={a}
            d="M167 16Q216 28 225 78L216 64 217 73Q210 40 167 16"
            transform={"rotate(" + a * 0.36 + " 151 90)"}
            fill="#fff6de"
            stroke="none"
          />
        ))}
        <path
          d="M184 154Q217 133 222 105Q221 143 184 154M180 148Q205 134 214 115Q204 140 180 148"
          stroke="none"
          fill="#fff8e9"
        />
        <circle cx="151" cy="90" r="33" fill="#d5ff25" />
        <circle cx="155" cy="90" r="4" />
      </g>
      <path d="M14 9L160 5L158 168L8 166Z" stroke="#fff8e9" strokeWidth="14" />
      <path d="M14 9L160 5L158 168L8 166Z" fill="#c477da" strokeWidth="5" />
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i} strokeWidth="1.7" fill="none">
          <path
            d={`M${18 + i * 17} 9q-10 18 -8 38t0 58t-4 60M12 ${16 + i * 18} q26 4 55 -3t92 2`}
          />
        </g>
      ))}
      <g fill="#d7fa1f">
        {Array.from({ length: 8 }, (_, i) => (
          <path
            key={i}
            transform={"rotate(" + i * 45 + " 85 88)"}
            d="M68 71C45 20 110 6 99 66L85 84Z"
          />
        ))}
      </g>
      <circle cx="85" cy="88" r="25" fill="#1c0a29" />
      <path
        stroke="#dcff21"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        d="M79 77v9m12-9v8M70 91Q85 115 100 91"
      />
    </svg>
  );
}
