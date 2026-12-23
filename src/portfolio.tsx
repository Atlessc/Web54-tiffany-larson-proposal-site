"use client";
import Image from "next/image";
import Link from "next/link";
import { useSyncExternalStore, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Arrow, Mark } from "./brand";
import { projects } from "./content";
import { event } from "./events";
import { Details, Drawing, Print } from "./pinboard";
import {
  initialProject,
  reflow,
  enterBoard,
  remember,
  restore,
} from "./work-motion";

function Preview({ i, select }: { i: number; select: (j: number) => void }) {
  const p = projects[i],
    [loaded, show] = useState(i);
  return (
    <div className="preview">
      <Link
        href={p.path}
        aria-label={"View " + p.name}
        onNavigate={() => remember(i)}
      >
        <div>
          <Image
            src={projects[loaded].cover}
            alt={projects[loaded].name}
            fill
            sizes="(max-width:700px) 94vw,51vw"
          />
        </div>
        {i !== loaded && (
          <div key={i} className="incoming">
            <Image
              src={p.cover}
              alt=""
              fill
              sizes="(max-width:700px) 94vw,51vw"
              onLoad={(e) => {
                const el = e.currentTarget.parentElement!;
                if (!el.animate || document.documentElement.dataset.intent) {
                  show(i);
                  return;
                }
                const a = el.animate(
                  [
                    { clipPath: "polygon(0 0,0 0,0 100%,0 100%)" },
                    { clipPath: "polygon(0 0,126% 0,100% 100%,0 100%)" },
                  ],
                  {
                    id: "preview",
                    duration: matchMedia("(prefers-reduced-motion:reduce)")
                      .matches
                      ? 0
                      : 390,
                    easing: "ease-out",
                    fill: "both",
                  },
                );
                a.onfinish = () => {
                  if (el.isConnected) show(i);
                };
              }}
            />
          </div>
        )}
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
        <button aria-label="Next preview" onClick={() => select((i + 1) % 6)}>
          <Arrow />
        </button>
        <Link href={p.path} onNavigate={() => remember(i)}>
          View project <Mark id="outbound" />
        </Link>
      </div>
      {p.labels.length >= 3 ? (
        <div className="samples">
          {(i ? [0, 1, 2] : [1, 2, 5]).map((n) => (
            <Image
              key={n}
              src={p.cover.replace("cover", "0" + n)}
              width={250}
              height={160}
              sizes="16vw"
              alt={p.labels[n]}
            />
          ))}
        </div>
      ) : (
        <div className="samples" aria-hidden />
      )}
    </div>
  );
}
function subscribe(onView: () => void) {
  window.addEventListener("work-view", onView);
  return () => window.removeEventListener("work-view", onView);
}
export function Work() {
  const grid = useSyncExternalStore(
      subscribe,
      () => document.documentElement.dataset.view !== "index",
      () => true,
    ),
    [i, select] = useState(initialProject),
    [previewSession, restartPreview] = useState(0),
    root = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = root.current!;
    const saved = restore(el, select);

    return enterBoard(el, saved);
  }, []);
  function change(next: boolean) {
    if (next === grid) return;
    const name = next ? "Grid" : "Index";
    reflow(root.current!, i, () => {
      document.documentElement.dataset.view = name.toLowerCase();
      flushSync(() => {
        window.dispatchEvent(new Event("work-view"));
      });
    });
    try {
      localStorage.view = name.toLowerCase();
    } catch {}
    event("Portfolio View Changed", name);
  }
  return (
    <section id="work" ref={root} className={grid ? "gridMode" : "indexMode"}>
      <div className="studio">
        <Drawing />
        <div className="workHead">
          <h2>
            <Mark id="work" label="Work" />
            <svg width="0" height="0" aria-hidden style={{ width: 0 }}>
              <mask
                id="work-script"
                maskUnits="userSpaceOnUse"
                x="-15"
                y="-15"
                width="360"
                height="170"
              >
                <path
                  d="M0 48Q65 -35 25 117L125 12L79 124L151 34L113 113L196 25L162 113L230 21L215 128L319 13L226 74L318 120"
                  fill="none"
                  stroke="white"
                  strokeWidth="71"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  pathLength="1"
                  strokeDasharray="1 1"
                />
              </mask>
            </svg>
            <sup>
              (<Mark id="index-06" />)
            </sup>
            <svg aria-hidden viewBox="0 0 335 42">
              <path
                fill="currentColor"
                d="M0 41C49 13 269 -6 335 6C232 5 94 23 0 41"
              />
            </svg>
          </h2>
          <div className="modes">
            {["Index", "Grid"].map((name, j) => (
              <button
                key={name}
                aria-label={name}
                aria-pressed={grid === !!j}
                onClick={() => change(!!j)}
              >
                <Mark id={j ? "grid" : "list"} />
                {name}
              </button>
            ))}
            <svg aria-hidden className="viewRing" viewBox="0 0 140 70">
              <path
                fill="currentColor"
                d="M97 4C47 1 -11 34 5 58C22 83 130 56 137 24C144 -5 67 10 41 28C83 10 136 4 128 25C118 51 23 79 16 53C10 32 66 8 97 7Z"
              />
            </svg>
          </div>
        </div>
        <div className="rows">
          {projects.map((p, j) => (
            <Link
              href={p.path}
              key={p.slug}
              aria-label={p.number + " " + p.name}
              className={j === i ? "active" : ""}
              onNavigate={() => {
                remember(j);
                // A cached route can retain the previous decoded image when
                // navigation interrupts a row reveal. Seed a fresh preview.
                flushSync(() => {
                  select(j);
                  if (!grid) restartPreview((n) => n + 1);
                });
              }}
              onFocus={() => select(j)}
              onMouseEnter={() => {
                if (!grid) select(j);
              }}
            >
              <Print index={j} />
              <Details index={j} />
            </Link>
          ))}
        </div>
        {!grid && <Preview key={previewSession} i={i} select={select} />}
      </div>
    </section>
  );
}
