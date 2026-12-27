import { useLayoutEffect, type RefObject } from "react";

export const reduced = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  !Element.prototype.animate;

// The leading edge changes angle at each pen lift. The filled ink always
// keeps its native aspect ratio. Reuse the same gesture in reverse on exit.
export const brush: Keyframe[] = [
  [-14, 0],
  [24, 0.22],
  [38, 0.36],
  [41, 0.42],
  [77, 0.74],
  [80, 0.78],
  [114, 1],
].map(([x, offset], i) => ({
  offset,
  clipPath:
    "polygon(-12% -10%, " +
    (x + 7) +
    "% -10%, " +
    (x + (i % 2 ? 5 : 1)) +
    "% 30%, " +
    x +
    "% 65%, " +
    (x - 6) +
    "% 110%, -12% 110%)",
}));

// An inset cannot interpolate continuously to the default clip-path of none.
export function poseFrames(pose: Keyframe | Keyframe[]) {
  return Array.isArray(pose)
    ? pose
    : [pose, pose.clipPath ? { clipPath: "inset(0)" } : {}];
}

export function useAssembly(root: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const page = root.current;
    if (!page || reduced() || !window.IntersectionObserver) return;
    const running = new Set<Animation>();
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    function assemble(section: Element) {
      if (document.querySelector("[data-wipe]") || media.matches) return;
      function cue(
        selector: string,
        delay: number,
        duration: number,
        from: Keyframe | Keyframe[],
        stagger = 0,
      ) {
        section.querySelectorAll(selector).forEach((el, i) => {
          const a = el.animate(poseFrames(from), {
            id: "about-assembly",
            duration,
            delay: delay + i * stagger,
            fill: "backwards",
            easing: "cubic-bezier(.2,.74,.23,1)",
          });
          running.add(a);
          a.onfinish = () => running.delete(a);
        });
      }
      const write = brush,
        rise = { opacity: 0, transform: "translateY(14px)" },
        draw = { strokeDashoffset: 1 };
      if (section.matches(".opening")) {
        cue(".ink-loop path,.pocket-loop path", 45, 710, draw);
        cue(".pen-name, .editor-photo img", 0, 620, {
          clipPath: "inset(0 0 100% 0)",
        });
        cue(
          ".salute .pen path",
          section.querySelector(".editor-photo") ? 315 : 60,
          510,
          write,
          208,
        );
        cue(".squared,.silhouette,.name-slip", 85, 525, rise, 50);
        cue(".polaroid", 120, 540, {
          opacity: 0,
          transform: "translateY(-16px) rotate(-4deg)",
        });
        cue(".masking", 355, 385, write);
        cue(
          ".album,.folio-smile,.ink-heart,.burst,.folio-star",
          425,
          385,
          { opacity: 0, transform: "translateY(-9px) rotate(10deg)" },
          30,
        );
        cue(".vinyl", 510, 415, { transform: "translateX(-35px)" });
        cue(".sweep", 540, 518, draw);
        cue(".pen-signature", 410, 540, write);
        cue(".lead-in, .biography", 215, 450, rise, 65);
      } else {
        if (section.matches(".closing")) {
          cue(".belief,.pen-quote", 0, 370, rise);
          cue(".pen-motto", 125, 670, write);
          cue(".sweep", 465, 460, draw);
          cue(".end-quote", 590, 215, { opacity: 0 });
          cue("p,.daub", 555, 388, rise, 90);
          return;
        }
        cue("h2", 0, 390, rise);
        cue(".pen-little,.pen-peek", 155, 510, write);
        cue(".sweep", 125, 505, draw);
        cue("p,.categories,.stack,.print-pair a,.decal", 80, 460, rise, 48);
        cue(".note-arrow path", 220, 485, draw);
        cue(".daub", 280, 400, rise);
      }
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            observer.unobserve(entry.target);
            assemble(entry.target);
          }
      },
      { rootMargin: "0px 0px 4% 0px" },
    );
    for (const section of page.children) {
      if (section.matches(".opening")) assemble(section);
      else observer.observe(section);
    }
    // Only the work section may be replaced while this article stays mounted.
    const changes = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.removedNodes)
          if (node instanceof Element) observer.unobserve(node);
        for (const node of record.addedNodes)
          if (
            node instanceof Element &&
            node.getBoundingClientRect().top > innerHeight
          )
            observer.observe(node);
      }
    });
    changes.observe(page, { childList: true });
    const settle = () => {
      page.getAnimations({ subtree: true }).forEach((a) => {
        if (a instanceof CSSTransition) a.finish();
      });

      running.forEach((a) => a.cancel());
      running.clear();
    };
    const stop = () => {
      observer.disconnect();
      changes.disconnect();
      settle();
    };
    window.addEventListener("work-settle", settle);
    window.addEventListener("about-settle", settle);
    media.addEventListener("change", stop);
    return () => {
      stop();
      window.removeEventListener("work-settle", settle);
      window.removeEventListener("about-settle", settle);
      media.removeEventListener("change", stop);
    };
  }, [root]);
}
