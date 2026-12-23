"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Arrow, NumberMark, Mark, Signature } from "./brand";
import { projects } from "./content";
import { event } from "./events";
export function Hero() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    let stale = false,
      release = () => {};
    try {
      if (sessionStorage.getItem("seenSignature")) return;
      sessionStorage.setItem("seenSignature", "1");
    } catch {}
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      import("gsap").then(({ gsap }) => {
        if (stale) return;
        const ctx = gsap.context(() => {
          gsap
            .timeline()
            .from(".wipe", {
              scaleX: 0,
              transformOrigin: "left",
              duration: 0.78,
              stagger: 0.08,
              ease: "power3.out",
            })
            .from(".sweep", { strokeDashoffset: 1, duration: 0.52 }, 0.38);
        }, root);
        release = () => ctx.revert();
      });
    return () => {
      stale = true;
      release();
    };
  }, []);
  return (
    <section ref={root} className="hero">
      <svg className="orbit" viewBox="0 0 660 320" aria-hidden="true">
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="M4 233C17 88 658 -78 655 74C648 213 1 401 4 233Z M10 234C9 356 640 209 649 73C658 -63 22 96 10 234Z"
        />
      </svg>
      <div className="photo">
        <Image
          src="/images/portrait/tiffany.svg"
          unoptimized
          alt="Tiffany looking over her hand"
          fill
          preload
        />
      </div>
      <h1>
        <svg width="0" height="0" aria-hidden>
          <clipPath id="reveal" clipPathUnits="objectBoundingBox">
            {[0, 0.32, 0.64].map((y) => (
              <rect
                key={y}
                className="wipe"
                y={y}
                width="1"
                height=".37"
                rx=".045"
              />
            ))}
          </clipPath>
        </svg>
        <Signature large />
        <span>
          Graphic
          <br />
          Designer
        </span>
      </h1>
      <svg aria-hidden className="gesture" viewBox="0 0 500 180">
        <path
          className="sweep"
          d="M449 35 C560 151 207 104 138 165 M152 135 L134 169 L180 161"
          pathLength="1"
          strokeDasharray="1"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </svg>
      <svg className="spark" viewBox="0 0 80 80" aria-hidden>
        <path
          fill="currentColor"
          d="M32 0Q25 29 53 26Q26 30 21 58Q26 29 0 35Q26 29 32 0M64 29Q58 51 79 48Q57 53 53 76Q59 51 38 56Q58 52 64 29"
        />
      </svg>
    </section>
  );
}
export function Work() {
  const [changed, change] = useState(false);
  const [grid, set] = useState(false),
    [i, update] = useState(0),
    p = projects[i],
    reduce = useReducedMotion();
  useEffect(() => {
    try {
      if (localStorage.view === "grid") requestAnimationFrame(() => set(true));
    } catch {}
  }, []);
  function select(value: number) {
    if (i !== value) {
      change(true);
      update(value);
    }
  }
  const controls = (
    <div className="modes">
      {["Grid", "Index"].map((name, j) => (
        <button
          key={name}
          aria-label={name}
          aria-pressed={grid === (j === 0)}
          onClick={() => {
            set(!j);
            try {
              localStorage.view = name.toLowerCase();
            } catch {}
            event("Portfolio View Changed", name);
          }}
        >
          <Mark id={j ? "list" : "grid"} />
        </button>
      ))}
    </div>
  );
  return (
    <section id="work" className={grid ? "gridMode" : "indexMode"}>
      <div className="workHead">
        <h2>
          <Mark id="work" label="Work" />{" "}
          <sup>
            (<NumberMark value="06" />)
          </sup>
        </h2>
        {controls}
      </div>
      <div className="rows">
        {projects.map((q, j) => (
          <Link
            href={q.path}
            key={q.slug}
            onClick={() => event("Portfolio Project Opened", q.slug)}
            className={i === j ? "active" : ""}
            onMouseEnter={() => select(j)}
            onFocus={() => select(j)}
          >
            {grid && (
              <Image
                src={q.cover}
                alt=""
                width={900}
                height={650}
                sizes="(max-width:700px) 92vw, 50vw"
              />
            )}
            <span>
              <NumberMark value={q.number} />
              {q.name}
              <Arrow />
            </span>
            {grid && <small>{q.category}</small>}
          </Link>
        ))}
      </div>
      {!grid && (
        <div className="preview">
          <Link href={p.path} aria-label={"View " + p.name}>
            <motion.div
              key={i}
              initial={
                reduce || !changed
                  ? false
                  : { clipPath: "ellipse(45% 100% at 25% 50%)" }
              }
              animate={{ clipPath: "ellipse(120% 100% at 25% 50%)" }}
              transition={{ duration: 0.36 }}
            >
              <Image
                src={p.cover}
                alt={p.name}
                fill
                sizes="(max-width:700px) 94vw, 51vw"
              />
            </motion.div>
          </Link>
          <div className="legend">
            <span aria-live="polite">
              {p.number} / {p.name}
              <br />
              {p.category}
            </span>
            <button
              aria-label="Previous preview"
              onClick={() => select((i + 5) % 6)}
            >
              <Arrow back />
            </button>
            <button
              aria-label="Next preview"
              onClick={() => select((i + 1) % 6)}
            >
              <Arrow />
            </button>
            <Link href={p.path}>
              View project <Mark id="outbound" />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
