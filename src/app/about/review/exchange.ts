import type { Concept } from "../concepts";
import { brush, poseFrames, reduced } from "../motion";

// Matching treatments do not participate in the exit or entrance. React
// keeps their existing nodes, including the print deck and its focus.
const treatments = {
  scrapbook: ["instant", "scraps", "band", "centered"],
  editorial: ["editor", "selected", "column", "dramatic"],
  studio: ["cutout", "stack", "graph", "centered"],
  combined: ["instant", "stack", "band", "dramatic"],
} as const;

function readingPoint(panel: HTMLElement, from: Concept, to: Concept) {
  const scrollRange = () =>
    Math.max(0, document.documentElement.scrollHeight - innerHeight);
  const y = scrollY,
    range = scrollRange();
  const toolbar =
    document.querySelector(".r05-toolbar:not([inert])")?.getBoundingClientRect()
      .bottom ?? 0;
  const line = toolbar + (innerHeight - toolbar) * 0.42;
  const sections = Array.from(
    panel.querySelectorAll<HTMLElement>("[data-part]"),
  );
  const index = sections.findIndex(
    (s) => s.getBoundingClientRect().bottom > line,
  );
  const current = sections[index],
    box = current?.getBoundingClientRect();
  const shared = treatments[from][index] === treatments[to][index];
  return () => {
    const next =
      current &&
      panel
        .querySelector('[data-part="' + current.dataset.part + '"]')
        ?.getBoundingClientRect();
    let top = (y / Math.max(1, range)) * scrollRange();
    if (y < 2) top = 0;
    else if (range - y < 2) top = scrollRange();
    else if (next && box) {
      const offset = line - box.top;
      top =
        scrollY +
        next.top -
        line +
        (shared ? offset : (offset * next.height) / box.height);
    }
    window.scrollTo({
      top: Math.max(0, Math.min(scrollRange(), top)),
      behavior: "instant",
    });
  };
}

function stage(
  panel: HTMLElement,
  from: Concept,
  to: Concept,
  sign: number,
  enter: boolean,
) {
  const here = treatments[enter ? to : from],
    other = treatments[enter ? from : to];
  const actions: Animation[] = [];
  // Measure before creating any effects. Only choreograph the visible spread.
  const visible = Array.from(panel.querySelectorAll("[data-part]")).map(
    (section) => {
      const box = section.getBoundingClientRect();
      return box.bottom > 0 && box.top < innerHeight ? section : null;
    },
  );
  const dx = (enter ? sign : -sign) * (innerWidth < 701 ? 10 : 22);
  const paper = {
    translate: dx + "px " + (enter ? 12 : -10) + "px",
    opacity: 0.23,
  };
  const rise = { translate: "0 " + (enter ? 12 : -9) + "px", opacity: 0.32 };
  const retract = { clipPath: "inset(0 0 78% 0)", opacity: 0.35 };
  function run(
    index: number,
    selector: string,
    pose: Keyframe | Keyframe[],
    delay = 0,
    stagger = 0,
  ) {
    visible[index]?.querySelectorAll(selector).forEach((el, i) => {
      const frames = poseFrames(pose);
      // Keep explicit pen-lift offsets monotonic on the return stroke.
      const reversed = () =>
        [...frames]
          .reverse()
          .map((frame) =>
            frame.offset == null
              ? frame
              : { ...frame, offset: 1 - frame.offset },
          );
      const a = el.animate(enter ? frames : reversed(), {
        id: enter ? "about-enter" : "about-exit",
        duration: enter ? 335 : 174,
        delay: Math.round((delay + i * stagger) * (enter ? 1 : 0.24)),
        easing: enter
          ? "cubic-bezier(.17,.77,.22,1)"
          : "cubic-bezier(.45,0,.72,.46)",
        fill: enter ? "backwards" : "both",
      });
      actions.push(a);
    });
  }
  if (here[0] !== other[0]) {
    const magazine = here[0] === "editor" || other[0] === "editor";
    run(0, ".ink-loop path", { strokeDashoffset: 0.85 });
    run(0, ".lead-in,.biography", rise, 42, 28);
    run(0, ".sweep", { strokeDashoffset: 1 }, 92);
    run(
      0,
      ".salute .pen",
      magazine ? brush : { translate: dx * 1.6 + "px 0", opacity: 0.28 },
      38,
    );
    if (here[0] === "instant") {
      run(0, ".squared", { ...paper, rotate: "-4deg" });
      run(
        0,
        ".polaroid",
        { ...paper, transform: magazine ? "rotate(-6deg)" : "rotate(2deg)" },
        22,
      );
      run(0, ".masking", brush, 68);
      run(
        0,
        ".folio-smile,.ink-heart,.burst,.folio-star",
        { ...rise, transform: "rotate(-7deg)" },
        54,
        12,
      );
    } else if (here[0] === "cutout") {
      run(
        0,
        ".silhouette",
        magazine ? { clipPath: "inset(0 0 70% 0)", opacity: 0.4 } : paper,
      );
      run(
        0,
        ".name-slip,.album",
        { ...rise, transform: "rotate(-4deg)" },
        32,
        18,
      );
      run(0, ".vinyl", { transform: "translateX(-26%)" }, 96);
      run(0, ".burst,.folio-star", rise, 52);
    } else {
      run(0, ".pen-name", retract);
      run(0, ".eyebrow,.folio-star", rise, 30);
      run(
        0,
        ".editor-photo img",
        other[0] === "cutout"
          ? retract
          : { ...retract, opacity: 0.3, translate: "0 12px" },
      );
    }
  }
  if (here[1] !== other[1]) {
    run(1, ".biography,.categories,.daub,.all-projects", rise, 42, 18);
    run(1, "h2", retract);
    run(1, ".sweep", { strokeDashoffset: 1 }, 68);
    run(1, ".pen-little,.pen-peek", brush, 76);
    run(1, ".note-arrow path", { strokeDashoffset: 1 }, 94);
    if (here[1] === "scraps")
      run(
        1,
        ".print-pair a",
        { ...paper, translate: "0 -18px", transform: "rotate(-3deg)" },
        14,
        32,
      );
    else if (here[1] === "selected") run(1, ".print-pair a", rise, 18, 44);
    else run(1, ".stack,.dots", paper, 24);
  }
  if (here[2] !== other[2]) {
    run(2, "h2,p", rise, 0, 18);
    run(2, ".squared", paper);
    run(
      2,
      ".decal",
      { ...paper, transform: "rotate(" + sign * (enter ? -4 : 4) + "deg)" },
      30,
      20,
    );
    run(2, ".sweep", { strokeDashoffset: 1 }, 78);
  }
  if (here[3] !== other[3]) {
    run(3, ".belief,.pen-quote", rise);
    run(3, ".pen-motto", brush, 40);
    run(3, ".sweep", { strokeDashoffset: 1 }, 76);
    run(3, ".end-quote,p,.daub", rise, 62, 24);
  }
  return actions;
}

export function exchange(
  panel: HTMLElement,
  from: Concept,
  to: Concept,
  sign: number,
  commit: () => void,
) {
  let settled = false;
  let effects: Animation[] = [];
  let phase: "exit" | "enter" | "done" = "exit";
  let restore: (() => void) | undefined;
  const initialY = scrollY;
  function cancel() {
    effects.forEach((a) => a.cancel());
    effects = [];
  }
  function swap() {
    if (phase !== "exit") return;
    cancel();
    // A wheel or touch scroll during departure supersedes automatic anchoring.
    if (Math.abs(scrollY - initialY) < 2)
      restore = readingPoint(panel, from, to);
    phase = "enter";
    commit();
  }
  if (!reduced()) effects = stage(panel, from, to, sign, false);
  if (!effects.length) swap();
  else Promise.all(effects.map((a) => a.finished)).then(swap, () => {});
  return {
    enter() {
      if (phase !== "enter") return;
      restore?.();
      restore = undefined;
      if (!settled && !reduced() && !document.documentElement.dataset.intent)
        effects = stage(panel, from, to, sign, true);
      phase = "done";
    },
    settle() {
      settled = true;
      swap();
      cancel();
    },
    cancel() {
      phase = "done";
      cancel();
    },
  };
}
