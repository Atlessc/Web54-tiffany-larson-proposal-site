"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { finishWipe } from "@/hero-swap";
import { Composition, type Concept } from "../concepts";
import { reduced } from "../motion";
import { flushSync } from "react-dom";
import { exchange } from "./exchange";
import "./review.css";

const concepts = ["scrapbook", "editorial", "studio", "combined"] as const;
const key = "about.r05";
function toggleTheme() {
  document.querySelector<HTMLButtonElement>("#top .themeButton")?.click();
}

function store(choice: Concept) {
  try {
    sessionStorage.setItem(key, choice);
  } catch {}
}
export function AboutReview({ initial }: { initial: Concept }) {
  // A stored choice replaces the server default once. Subsequent tab changes
  // keep the same article so the full entrance only plays on page entry.
  const [entryConcept, setEntryConcept] = useState(initial);
  const [shown, setShown] = useState(initial);
  const [picked, setPicked] = useState(initial);
  const [clean, setClean] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const move = useRef<ReturnType<typeof exchange> | null>(null);
  const current = concepts.indexOf(picked);
  useEffect(() => {
    let saved: Concept | null = null;
    try {
      saved = sessionStorage.getItem(key) as Concept | null;
    } catch {}
    if (saved && concepts.includes(saved)) {
      const choice = saved;
      const frame = requestAnimationFrame(() => {
        setEntryConcept(choice);
        setPicked(choice);
        setShown(choice);
      });
      return () => cancelAnimationFrame(frame);
    }
  }, []);
  useLayoutEffect(() => move.current?.enter(), [shown]);
  function choose(next: Concept) {
    if (next === picked || !panel.current) return;
    finishWipe();
    move.current?.cancel();
    move.current = null;
    setPicked(next);
    store(next);
    if (shown === next) return;
    window.dispatchEvent(new Event("about-settle"));
    const sign = Math.sign(concepts.indexOf(next) - concepts.indexOf(shown));
    move.current = exchange(panel.current, shown, next, sign, () =>
      setShown(next),
    );
  }
  const presentationScroll = useRef<{ y: number; top: number } | null>(null);
  function present() {
    finishWipe();
    if (!clean && bar.current?.contains(document.activeElement))
      panel.current?.focus({ preventScroll: true });
    presentationScroll.current = {
      y: scrollY,
      top: document.querySelector("#top")!.getBoundingClientRect().top,
    };
    setClean(!clean);
  }
  useLayoutEffect(() => {
    const before = presentationScroll.current;
    const header = document.querySelector<HTMLElement>("#top");
    if (!before || !header || !bar.current) return;
    presentationScroll.current = null;
    const delta = bar.current.offsetHeight * (clean ? -1 : 1);
    const targets = [header, panel.current!];
    targets.forEach((el) =>
      el
        .getAnimations()
        .filter((a) => a.id === "about-space")
        .forEach((a) => a.cancel()),
    );
    window.scrollTo({
      top: before.y < 2 ? 0 : before.y + delta,
      behavior: "instant",
    });
    const offset = before.top - header.getBoundingClientRect().top;
    if (Math.abs(offset) > 1 && !reduced()) {
      targets.forEach((el) =>
        el.animate([{ translate: "0 " + offset + "px" }, {}], {
          id: "about-space",
          duration: 350,
          easing: "cubic-bezier(.22,.75,.2,1)",
        }),
      );
    }
    if (!clean)
      bar.current
        .querySelector<HTMLElement>("[aria-selected=true]")
        ?.focus({ preventScroll: true });
  }, [clean]);
  useEffect(
    () => () => {
      move.current?.cancel();
      move.current = null;
    },
    [],
  );
  useEffect(() => {
    function settle() {
      // Finish the requested layout before the global wipe clones the page.
      if (move.current) flushSync(() => move.current?.settle());
      document
        .querySelector("#main")
        ?.parentElement?.getAnimations({ subtree: true })
        .forEach((animation) => {
          if (
            animation.id === "about-space" ||
            animation instanceof CSSTransition
          )
            animation.finish();
        });
    }
    function keys(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.repeat ||
        e.isComposing ||
        document.querySelector("dialog[open]") ||
        (e.target instanceof HTMLElement &&
          (e.target.isContentEditable ||
            e.target.closest("input,textarea,select,[role=textbox]")))
      )
        return;
      const k = e.key.toLowerCase();
      if (/^[1-4]$/.test(k)) {
        choose(concepts[+k - 1]);
        if (bar.current?.contains(document.activeElement))
          bar.current
            .querySelectorAll("button")
            [+k - 1].focus({ preventScroll: true });
      } else if (k === "h" || (clean && k === "escape")) present();
      else if (k === "t") toggleTheme();
      else return;
      e.preventDefault();
    }
    let start = 0;
    function touch(e: TouchEvent) {
      start = e.touches.length === 2 ? performance.now() : 0;
    }
    function release() {
      if (start && performance.now() - start < 280) {
        start = 0;
        present();
      }
    }
    const listeners = new AbortController();
    const options = { signal: listeners.signal, passive: true };
    window.addEventListener("keydown", keys, { signal: listeners.signal });
    window.addEventListener("work-settle", settle, options);
    window.addEventListener("resize", settle, options);
    matchMedia("(prefers-reduced-motion: reduce)").addEventListener(
      "change",
      settle,
      options,
    );
    if (clean) {
      window.addEventListener("touchstart", touch, options);
      window.addEventListener(
        "touchmove",
        () => {
          start = 0;
        },
        options,
      );
      window.addEventListener("touchend", release, options);
    }
    return () => listeners.abort();
  });
  return (
    <div className="about-review" data-clean={clean}>
      <div ref={bar} className="r05-toolbar" inert={clean}>
        <div>
          About <small>R05.1</small>
        </div>
        <div
          role="tablist"
          aria-label="About design"
          onKeyDown={(e) => {
            const index = (
              {
                ArrowRight: (current + 1) % 4,
                ArrowLeft: (current + 3) % 4,
                Home: 0,
                End: 3,
              } as Record<string, number>
            )[e.key];
            if (
              typeof index !== "number" ||
              e.altKey ||
              e.metaKey ||
              e.ctrlKey ||
              e.shiftKey
            )
              return;
            e.preventDefault();
            e.currentTarget
              .querySelectorAll("button")
              [index].focus({ preventScroll: true });
            choose(concepts[index]);
          }}
        >
          <div
            aria-hidden
            className="selection"
            style={{
              clipPath:
                "inset(3px calc(" +
                (3 - current) * 25 +
                "% + 3px) 3px calc(" +
                current * 25 +
                "% + 3px) round 8px)",
            }}
          >
            {concepts.map((c, i) => (
              <b key={c}>
                <span>0{i + 1}</span>
                {c}
              </b>
            ))}
          </div>
          {concepts.map((c, i) => (
            <button
              type="button"
              role="tab"
              key={c}
              id={"tab-" + c}
              aria-controls="about-design"
              aria-selected={picked === c}
              tabIndex={picked === c ? 0 : -1}
              onClick={() => choose(c)}
            >
              <span>0{i + 1}</span>
              {c}
            </button>
          ))}
        </div>
        <div>
          <button
            type="button"
            data-theme-toggle=""
            title="Toggle theme (T)"
            aria-label="Toggle theme (T)"
            onClick={toggleTheme}
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden
            >
              <circle
                cx="10"
                cy="10"
                r="8"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path d="M10 2a8 8 0 0 1 0 16Z" fill="currentColor" />
            </svg>
          </button>
          <button
            type="button"
            className="present-action"
            aria-label="Present without review controls"
            title="Hide review controls. H, Escape or a two-finger tap to restore."
            onClick={present}
          >
            <svg
              aria-hidden
              width="16"
              height="16"
              viewBox="0 0 20 20"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
            >
              {["M2 8V2H8", "M12 2H18V8", "M18 12V18H12", "M8 18H2V12"].map(
                (d) => (
                  <path key={d} d={d} />
                ),
              )}
            </svg>
            Present
          </button>
        </div>
      </div>
      {clean && (
        <button
          type="button"
          className="restore-review"
          onClick={present}
          aria-label="Restore review controls"
        >
          Review
        </button>
      )}
      <div
        id="about-design"
        ref={panel}
        role={clean ? undefined : "tabpanel"}
        aria-labelledby={clean ? undefined : "tab-" + picked}
        tabIndex={0}
      >
        <Composition key={entryConcept} concept={shown} />
      </div>
    </div>
  );
}
