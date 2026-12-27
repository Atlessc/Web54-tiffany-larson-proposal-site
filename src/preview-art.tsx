import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { projects } from "./content";

// Keep the same decoded element when the incoming layer becomes current.
// A superseded request owns only its own node, timer and reveal.
export function PreviewArt({ index }: { index: number }) {
  const [displayed, commit] = useState<number | null>(null);
  const lastReady = useRef<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const requested = projects[index];
  useLayoutEffect(() => {
    const frame = root.current!;
    const layer = frame.querySelector<HTMLElement>(
      '[data-cover="' + index + '"]',
    )!;
    const image = layer.querySelector("img")!;
    // Reversing a pending request reuses the already-visible keyed layer.
    if (lastReady.current === index && image.complete && image.naturalWidth) {
      frame.dataset.status = "ready";
      return;
    }
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let active = true,
      started = false,
      animation: Animation | undefined;
    const timeout = window.setTimeout(fail, 12000);
    const displayed = lastReady.current;
    const direction =
      displayed === null
        ? 0
        : (index - displayed + projects.length) % projects.length;
    const reverse = direction > projects.length / 2;
    function finish() {
      if (!active) return;
      clearTimeout(timeout);
      frame.dataset.status = "ready";
      layer.style.clipPath = "none";
      animation?.cancel();
      // A subsequent work-settle must not finish this canceled animation
      // again and re-announce readiness during a theme wipe.
      animation = undefined;
      lastReady.current = index;
      commit(index);
    }
    function fail() {
      if (!active) return;
      clearTimeout(timeout);
      active = false;
      lastReady.current = null;
      frame.dataset.status = "error";
      animation?.cancel();
      commit(null);
    }
    async function reveal() {
      if (started || !image.complete || !image.naturalWidth) return;
      started = true;
      try {
        await image.decode?.();
      } catch {
        if (!image.naturalWidth) {
          fail();
          return;
        }
      }
      if (!active) return;
      clearTimeout(timeout);
      if (
        !direction ||
        motion.matches ||
        !layer.animate ||
        document.documentElement.dataset.intent
      ) {
        finish();
        return;
      }
      frame.dataset.status = "revealing";
      const edge = (x: number) => {
        const point = (v: number) => (reverse ? 100 - v : v) + "%";
        const origin = point(0);
        return `polygon(${origin} 0,${point(x)} 0,${point(x + 3)} 32%,${point(x - 2)} 71%,${point(x + 1)} 100%,${origin} 100%)`;
      };
      animation = layer.animate(
        [{ clipPath: edge(-4) }, { clipPath: edge(104) }],
        {
          id: "preview",
          duration: 410,
          easing: "cubic-bezier(.38,.04,.22,1)",
          fill: "both",
        },
      );
      animation.onfinish = finish;
    }
    const settle = () => animation?.finish();
    frame.dataset.status = "loading";
    layer.style.clipPath = "inset(0 100% 0 0)";
    image.addEventListener("load", reveal);
    image.addEventListener("error", fail);
    motion.addEventListener("change", settle);
    window.addEventListener("work-settle", settle);
    if (image.complete)
      queueMicrotask(() => {
        if (active) {
          if (image.naturalWidth) void reveal();
          else fail();
        }
      });
    return () => {
      active = false;
      clearTimeout(timeout);
      animation?.cancel();
      image.removeEventListener("load", reveal);
      image.removeEventListener("error", fail);
      motion.removeEventListener("change", settle);
      window.removeEventListener("work-settle", settle);
    };
  }, [index]);
  const layers =
    displayed === null || displayed === index ? [index] : [displayed, index];
  return (
    <div ref={root} className="previewFrame" data-request={requested.slug}>
      {layers.map((n) => (
        <div key={n} data-cover={n} aria-hidden={n !== index}>
          <Image
            src={projects[n].cover}
            alt={projects[n].name}
            fill
            loading="eager"
            sizes="(max-width:700px) 88vw,51vw"
          />
        </div>
      ))}
      <span className="loadingNote" key={index}>
        Loading {requested.name}…
      </span>
      <span className="unavailable">
        {requested.name} · Preview unavailable ↗
      </span>
    </div>
  );
}
