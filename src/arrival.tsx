"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { arrive } from "./work-motion";
import { finishWipe } from "./hero-swap";

const ease = "cubic-bezier(.22,1,.36,1)";
// The server-rendered artwork is the resting frame. Animate once and retire
// transient effects before the global wipe samples the actual composition.
export function Entrance({ index }: { index: number }) {
  const marker = useRef<HTMLSpanElement>(null);
  // Arm after React's passive effects. In development a layout effect
  // can be cleaned up at time zero, even after the first animation frame.
  useEffect(() => {
    const page = marker.current!.parentElement!;
    const frame = requestAnimationFrame(() => {
      page.dataset.arrived = "true";
    });
    return () => cancelAnimationFrame(frame);
  }, [index]);
  useLayoutEffect(() => {
    const page = marker.current!.parentElement!;
    const primer = page
      .querySelector(".pinwall")!
      .getAnimations()
      .find(
        (a) => a instanceof CSSAnimation && a.animationName === "paper-ready",
      );
    // Never rewind a poster already shown by the no-JS fallback.
    const late = Number(primer?.currentTime) > 150;
    const leave = arrive(page, index);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          observer.unobserve(entry.target);
          if (motion.matches || document.documentElement.dataset.intent)
            continue;
          const el = entry.target;
          animate(
            el,
            [
              { opacity: 0.55, translate: "0 12px" },
              { opacity: 1, translate: "0" },
            ],
            340,
          );
          if (el.matches(".folio-brief")) draw(".folio-brief .folio-swoop", 80);
          if (el.matches(".filmstrip"))
            Array.from(el.children).forEach((button, i) =>
              animate(
                button,
                [{ translate: "0 9px" }, { translate: "0" }],
                280,
                40 * i,
              ),
            );
        }
    });
    function animate(
      el: Element,
      frames: Keyframe[],
      duration: number,
      delay = 0,
    ) {
      el.animate(frames, {
        id: "folio-entry",
        duration,
        delay,
        fill: "backwards",
        easing: ease,
      });
    }
    function draw(selector: string, delay: number) {
      const el = page.querySelector(selector)!;
      animate(
        el,
        [
          { clipPath: "polygon(-8% -20%,-8% -20%,-18% 120%,-18% 120%)" },
          { clipPath: "polygon(-8% -20%,130% -20%,115% 120%,-18% 120%)" },
        ],
        475,
        delay,
      );
    }
    function settle() {
      for (const a of page.getAnimations({ subtree: true })) {
        if (
          ["folio-entry", "work", "folio-strip"].includes(a.id) ||
          a instanceof CSSTransition
        )
          a.finish();
      }
    }
    if (
      !late &&
      !motion.matches &&
      typeof page.animate === "function" &&
      !page.dataset.arrived &&
      !document.documentElement.dataset.intent
    ) {
      draw(".folio-word", 65);
      draw("h1 .folio-swoop", 145);
      animate(
        page.querySelector(".folio-spiral path")!,
        [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
        760,
        85,
      );
      for (const el of page.querySelectorAll(
        ".folio-number,.folio-tag,.folio-smile,.pinwall .folio-star",
      )) {
        animate(
          el,
          [
            { scale: 0.91, rotate: "-8deg", opacity: 0.4 },
            { scale: 1, rotate: "0deg", opacity: 1 },
          ],
          340,
          el.matches(".folio-number") ? 55 : 325,
        );
      }
      page.querySelectorAll(".pinned").forEach((el, i) => {
        animate(
          el,
          [
            {
              translate: "0 20px",
              rotate: i === 1 ? "3deg" : "-2deg",
              opacity: 0,
            },
            { translate: "0", rotate: "0deg", opacity: 1 },
          ],
          440,
          125 + 66 * i,
        );
      });
      page
        .querySelectorAll(".folio-brief,.art-controls,.filmstrip")
        .forEach((el) => observer.observe(el));
    }
    motion.addEventListener("change", settle);
    window.addEventListener("work-settle", settle);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", settle);
      window.removeEventListener("work-settle", settle);
      settle();
      if (page.dataset.arrived || motion.matches) leave();
    };
  }, [index]);
  return <span ref={marker} hidden />;
}

export function ProjectLink({
  href,
  back,
  children,
}: {
  href: string;
  back?: boolean;
  children: ReactNode;
}) {
  const router = useRouter();
  return (
    <Link
      href={href}
      onNavigate={(e) => {
        const page = document.querySelector(".folio");
        const motion = matchMedia("(prefers-reduced-motion: reduce)");
        if (!page?.animate || motion.matches) return;
        finishWipe();
        e.preventDefault();
        // Only Next's unmodified, same-origin navigation waits for the exit.
        const controller = new AbortController();
        const stop = () => {
          controller.abort();
          exit.cancel();
        };
        const exit = page.animate(
          [
            { translate: "0", opacity: 1 },
            { translate: (back ? 18 : -18) + "px", opacity: 0.5 },
          ],
          {
            id: "folio-exit",
            duration: 185,
            fill: "forwards",
            easing: "ease-in",
          },
        );
        for (const type of ["popstate", "pagehide", "click"])
          window.addEventListener(type, stop, {
            capture: true,
            signal: controller.signal,
          });
        motion.addEventListener("change", () => exit.finish(), {
          signal: controller.signal,
        });
        exit.onfinish = () => {
          if (!page.isConnected || controller.signal.aborted) return stop();
          router.push(href);
          window.setTimeout(stop, 520);
        };
      }}
    >
      {children}
    </Link>
  );
}
