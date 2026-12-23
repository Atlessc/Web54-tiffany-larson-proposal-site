"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Arrow, NumberMark, Mark } from "./brand";
import { projects } from "./content";
import { event } from "./events";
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
