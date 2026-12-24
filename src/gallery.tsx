"use client";
import {
  useRef,
  useLayoutEffect,
  useEffect,
  useState,
  type ReactNode,
  type PointerEvent,
} from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import { Arrow, Mark } from "./brand";
import type { Project } from "./content";
import { event } from "./events";
import { finishWipe } from "./hero-swap";
import { flight } from "./viewer-motion";

type Piece = {
  path: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
};
type Props = {
  images: Piece[];
  initial: number;
  name: string;
  pins: number[];
  board: ReactNode;
  brief: ReactNode;
  overview?: string;
};
type Source = { button: HTMLButtonElement; index: number };
const number = (i: number) => String(i).padStart(2, "0");
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// A pending image stays mounted through its reveal. A later request retires
// only its predecessor, leaving the last decoded layer on the page.
function Artwork({
  images,
  index,
  request,
  commit,
}: {
  images: Piece[];
  index: number;
  request: { to: number; dir: number };
  commit: (i: number) => void;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const { to, dir } = request;
  const [error, setError] = useState<number | null>(null);
  const [attempts, setAttempts] = useState<Record<number, number>>({});
  const retry = attempts[to];
  useLayoutEffect(() => {
    const root = ref.current!;
    const incoming = root.querySelector<HTMLImageElement>(
      '[data-image="' + to + '"]',
    )!;
    const old = root.querySelector("img")!;
    let alive = true;
    const animations: Animation[] = [];
    function settle() {
      if (!animations.length || !alive) return;
      flushSync(() => commit(to));
    }
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    async function reveal() {
      try {
        await incoming.decode();
      } catch {
        if (!alive) return;
        if (!incoming.naturalWidth) {
          setError(to);
          return;
        }
      }
      if (!alive) return;
      setError(null);
      if (to === index) return;
      finishWipe();
      if (!media.matches && incoming.animate) {
        const timing = {
          duration: 320,
          easing: "cubic-bezier(.22,1,.36,1)",
          fill: "both" as const,
          id: "folio-slide",
        };
        animations.push(
          old.animate(
            [
              { opacity: 1, translate: "0" },
              { opacity: 0, translate: -dir * 18 + "px" },
            ],
            timing,
          ),
          incoming.animate(
            [
              { opacity: 0, translate: dir * 22 + "px" },
              { opacity: 1, translate: "0" },
            ],
            timing,
          ),
        );
        await animations[1].finished.catch(() => {});
      }
      if (alive) {
        finishWipe();
        commit(to);
      }
    }
    window.addEventListener("work-settle", settle);
    media.addEventListener("change", settle);
    if (incoming.complete) void reveal();
    else incoming.addEventListener("load", reveal);
    const fail = () => setError(to);
    incoming.addEventListener("error", fail);
    return () => {
      alive = false;
      animations.forEach((a) => a.cancel());
      window.removeEventListener("work-settle", settle);
      media.removeEventListener("change", settle);
      incoming.removeEventListener("load", reveal);
      incoming.removeEventListener("error", fail);
    };
  }, [index, to, dir, commit, retry]);
  return (
    <span className="art-stack" ref={ref}>
      {(to === index ? [index] : [index, to]).map((i) => {
        const a = images[i];
        return (
          <Image
            key={a.path + (attempts[i] ?? "")}
            data-image={i}
            aria-hidden={i !== index}
            className={i === index ? "shown" : "incoming"}
            src={attempts[i] ? a.path + "?retry=" + attempts[i] : a.path}
            width={a.width}
            height={a.height}
            alt={a.alt}
            unoptimized
            loading="eager"
            draggable={false}
          />
        );
      })}
      {error === to && (
        <span role="alert" className="art-error">
          Artwork couldn’t load.{" "}
          <button
            onClick={() => {
              // Failed URLs can stay cached in WebKit. Only re-request the failed layer.
              setError(null);
              setAttempts((last) => ({ ...last, [to]: (last[to] ?? 0) + 1 }));
            }}
          >
            Retry
          </button>
        </span>
      )}
    </span>
  );
}
function Controls({
  images,
  index,
  step,
}: {
  images: Piece[];
  index: number;
  step: (n: number, i?: number) => void;
}) {
  const n = images.length;
  const strip = useRef<HTMLDivElement>(null);
  const prev = useRef(index);
  useLayoutEffect(() => {
    const delta = (index - prev.current + n) % n;
    prev.current = index;
    if (!strip.current || !delta || reduced()) return;
    const d = delta > n / 2 ? -1 : 1;
    for (const el of strip.current.children) {
      el.animate(
        [
          { translate: d * 33 + "px", opacity: 0.65 },
          { translate: "0", opacity: 1 },
        ],
        {
          duration: 305,
          easing: "cubic-bezier(.22,1,.36,1)",
          id: "folio-strip",
        },
      );
    }
  }, [index, n]);
  if (n === 1) return null;
  return (
    <>
      <div className="art-controls">
        <span aria-live="polite" aria-atomic="true">
          <span key={index}>
            {number(index + 1)} / {number(n)}
            <b>{images[index].caption}</b>
          </span>
        </span>
        <button aria-label="Previous artwork" onClick={() => step(-1)}>
          <Arrow back />
        </button>
        <button aria-label="Next artwork" onClick={() => step(1)}>
          <Arrow />
        </button>
      </div>
      <div ref={strip} className="filmstrip">
        {Array.from({ length: Math.min(n, 5) }, (_, k) => {
          const offset = k - Math.min(2, Math.floor(n / 2)),
            i = (index + n + offset) % n;
          const a = images[i];
          return (
            <button
              key={a.path}
              data-thumb={i}
              aria-label={"Show " + number(i + 1) + " " + a.caption}
              aria-pressed={i === index}
              onClick={() => step(Math.sign(offset), i)}
            >
              <Image
                src={a.path}
                width={a.width}
                height={a.height}
                loading="eager"
                sizes="(max-width:700px) 17vw, (max-width:1600px) 18vw, 300px"
                alt=""
                draggable={false}
              />
              {i === index && (
                <svg
                  aria-hidden
                  viewBox="0 0 230 196"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M159 6C104 -8 26 29 8 91C-11 163 49 208 122 190C189 174 241 117 222 56C209 10 156 -6 105 9"
                    fill="none"
                    pathLength="1"
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}

export function Gallery({
  images,
  initial,
  name,
  pins,
  board,
  brief,
  overview,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null),
    feature = useRef<HTMLDivElement>(null);
  const [inline, setInline] = useState(initial),
    [viewed, setViewed] = useState(initial);
  const [source, setSource] = useState<Source | null>(null);
  const [request, ask] = useState({ to: initial, dir: 0 });
  const [zoom, setZoom] = useState(0);
  const closing = useRef(false);
  const single = images.length === 1;
  function step(dir: number, target?: number) {
    if (single || closing.current) return;
    if (source)
      for (const a of dialog.current!.getAnimations({ subtree: true }))
        if (a.id === "flight") a.finish();
    ask((last) => ({
      to: target ?? (last.to + dir + images.length) % images.length,
      dir,
    }));
  }
  function open(button: HTMLButtonElement, i: number) {
    if (source) return;
    finishWipe();
    button.focus({ preventScroll: true });
    setSource({ button, index: i });
    setViewed(i);
    ask({ to: i, dir: 0 });
    event("Project Gallery Opened");
  }
  useLayoutEffect(() => {
    if (!source) return;
    const el = dialog.current!;
    // Retain the pre-modal content width on systems with scrollbar gutters.
    const root = document.documentElement;
    const gutter = root.style.scrollbarGutter;
    if (innerWidth > root.clientWidth) root.style.scrollbarGutter = "stable";
    el.showModal();
    const entry = flight(el, source.button, false);
    return () => {
      entry?.cancel();
      el.close();
      root.style.scrollbarGutter = gutter;
      source.button.focus({ preventScroll: true });
      closing.current = false;
    };
  }, [source]);
  async function close() {
    if (!source || closing.current) return;
    closing.current = true;
    const el = dialog.current!;
    const same = viewed === source.index;
    const update = !same || feature.current!.contains(source.button);
    flushSync(() => {
      setZoom(0);
      ask({ to: viewed, dir: 0 });
      if (update) setInline(viewed);
    });
    const dest = same ? source.button : feature.current!;
    const leaving = flight(el, dest, true);
    if (leaving) await leaving.finished.catch(() => {});
    if (el.isConnected) {
      setSource(null);
      ask({ to: update ? viewed : inline, dir: 0 });
    }
  }
  const down = useRef<{ x: number; y: number } | null>(null),
    suppress = useRef(false);
  const gestures = {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      suppress.current = false;
      down.current =
        e.isPrimary && e.button === 0 ? { x: e.clientX, y: e.clientY } : null;
      if (down.current && !single && e.target instanceof Element)
        e.target.setPointerCapture(e.pointerId);
    },
    onPointerCancel() {
      down.current = null;
    },
    onPointerUp(e: PointerEvent<HTMLElement>) {
      const start = down.current;
      down.current = null;
      if (!start || single) return;
      const x = start.x - e.clientX,
        y = start.y - e.clientY;
      if (Math.abs(x) > 46 && Math.abs(x) > Math.abs(y) * 1.55) {
        suppress.current = true;
        step(Math.sign(x));
      }
    },
  };
  const wheelTime = useRef(0);
  function keys(e: React.KeyboardEvent) {
    if (single || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    const dir = e.key === "ArrowLeft" ? -1 : 1;
    // Keep keyboard focus inside the rotating five-print window.
    if (e.target instanceof Element && e.target.closest(".filmstrip")) {
      const index = source ? viewed : inline;
      e.currentTarget
        .querySelector<HTMLButtonElement>(
          '[data-thumb="' +
            ((index + dir + images.length) % images.length) +
            '"]',
        )
        ?.focus({ preventScroll: true });
    }
    step(dir);
  }
  function wheel(e: React.WheelEvent) {
    if (
      single ||
      e.ctrlKey ||
      Math.abs(e.deltaX) < 16 ||
      Math.abs(e.deltaX) < 1.6 * Math.abs(e.deltaY)
    )
      return;
    const now = performance.now();
    if (now - wheelTime.current > 230) step(Math.sign(e.deltaX));
    wheelTime.current = now;
  }
  useEffect(() => {
    const el = dialog.current!;
    function settle() {
      for (const a of el.getAnimations({ subtree: true })) a.finish();
    }
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    window.addEventListener("resize", settle);
    media.addEventListener("change", settle);
    return () => {
      window.removeEventListener("resize", settle);
      media.removeEventListener("change", settle);
    };
  }, []);
  return (
    <>
      <div className="pinwall">
        {board}
        {pins.map((i, k) => {
          const a = images[i],
            cover = overview && k === 0;
          return (
            <div
              className={"pinned pin-" + k}
              key={k}
              data-cover={
                cover ||
                (k === 0 &&
                  ["logos", "personal-projects"].some((slug) =>
                    a.path.includes("/" + slug + "/"),
                  )) ||
                a.path.endsWith("blaseball/01.webp")
                  ? true
                  : undefined
              }
            >
              <button
                className="piece"
                data-pin={i}
                aria-label={
                  "Open " +
                  (single
                    ? ["identity board", "footprint detail", "palette detail"][
                        k
                      ]
                    : a.caption) +
                  " in gallery"
                }
                aria-haspopup="dialog"
                onClick={(e) => open(e.currentTarget, i)}
              >
                <span className="pin-photo">
                  <Image
                    src={cover ? overview : a.path}
                    alt={cover ? name : a.alt}
                    fill
                    unoptimized
                    loading="eager"
                    fetchPriority={k === 0 ? "high" : "auto"}
                    draggable={false}
                  />
                </span>
              </button>
            </div>
          );
        })}
      </div>
      {brief}
      <section
        className={"art-gallery" + (single ? " one-board" : "")}
        aria-label="Project artwork"
        onKeyDown={keys}
        onWheel={wheel}
      >
        <div ref={feature} className="art-feature">
          <Artwork
            images={images}
            index={inline}
            request={source ? { to: inline, dir: 0 } : request}
            commit={setInline}
          />
          <button
            aria-label={"Expand " + images[inline].caption}
            aria-haspopup="dialog"
            className="art-expand"
            {...gestures}
            onClick={(e) => {
              if (!suppress.current || !e.detail) open(e.currentTarget, inline);
              suppress.current = false;
            }}
          >
            <Mark id="expand" />
          </button>
        </div>
        <Controls images={images} index={inline} step={step} />
      </section>
      <dialog
        className="lightbox"
        ref={dialog}
        aria-label={name + " artwork viewer"}
        onCancel={(e) => {
          e.preventDefault();
          void close();
        }}
        onKeyDown={keys}
        onClick={(e) => {
          if (e.target === e.currentTarget) void close();
        }}
      >
        {source && (
          <>
            <div className="viewer-head">
              <button onClick={close}>
                <Arrow back />
                Back to project
              </button>
              <strong>{name}</strong>
              <button aria-label="Close gallery" onClick={close}>
                <Mark id="close" />
              </button>
            </div>
            <div
              className={"art-focus" + (zoom ? " zoomed" : "")}
              style={{ "--zoom": zoom } as React.CSSProperties}
              onWheel={wheel}
              {...gestures}
              onClick={(e) => {
                if (e.target === e.currentTarget && !suppress.current && !zoom)
                  void close();
                suppress.current = false;
              }}
            >
              <Artwork
                images={images}
                index={viewed}
                request={request}
                commit={setViewed}
              />
            </div>
            {single ? (
              <div className="board-zoom">
                <button aria-pressed={zoom === 0} onClick={() => setZoom(0)}>
                  Fit screen
                </button>
                <button aria-pressed={zoom === 1} onClick={() => setZoom(1)}>
                  Fit width
                </button>
                <button
                  aria-label="Zoom out"
                  onClick={() => setZoom(zoom <= 1 ? 0 : zoom - 0.5)}
                >
                  −
                </button>
                <button
                  aria-label="Zoom in"
                  onClick={() => setZoom(zoom ? Math.min(5, zoom + 0.5) : 1)}
                >
                  +
                </button>
                <button onClick={() => setZoom(0)}>Reset</button>
              </div>
            ) : (
              <Controls images={images} index={viewed} step={step} />
            )}
          </>
        )}
      </dialog>
    </>
  );
}
export function Notes({ project }: { project: Project }) {
  const [expanded, toggle] = useState(false);
  return (
    <div className="folio-notes">
      <h2>
        <button
          aria-expanded={expanded}
          aria-controls="story"
          onClick={() => toggle(!expanded)}
        >
          Project notes
          <svg viewBox="0 0 32 32" aria-hidden>
            <path
              fill="currentColor"
              d="M2 14Q3 11 29 12Q33 15 29 19L3 20Q0 18 2 14"
            />
            <path fill="currentColor" d="M13 2Q17 0 20 3L19 29Q14 33 12 28Z" />
          </svg>
        </button>
      </h2>
      <div id="story" aria-hidden={!expanded}>
        <div>
          <p>{project.story}</p>
          <small>
            {project.category}
            {project.year && " / " + project.year}
          </small>
        </div>
      </div>
      <Share project={project} />
    </div>
  );
}
export function Share({ project: p }: { project: Project }) {
  const [status, set] = useState("");
  useEffect(() => {
    if (status !== "Link copied") return;
    const timer = window.setTimeout(() => set(""), 2400);
    return () => clearTimeout(timer);
  }, [status]);
  async function share() {
    set("");
    const url = new URL(p.path, location.origin).href;
    event("Project Share Selected", p.slug);
    try {
      if (navigator.share) {
        await navigator.share({ title: p.title, text: p.description, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      set("Link copied");
    } catch (e) {
      if ((e as Error).name !== "AbortError") set("Copy this link: " + url);
    }
  }
  return (
    <div>
      <button onClick={share}>
        Share project{" "}
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          aria-hidden
          fill="currentColor"
        >
          <path d="M8 11L17 5C16 -1 25 1 22 7Q20 10 17 8L9 13L17 17C22 13 26 22 19 23Q15 23 16 19L7 15C0 19 -1 7 6 9Z" />
        </svg>
      </button>
      <span role="status">{status}</span>
    </div>
  );
}
