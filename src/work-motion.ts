import { projects } from "./content";
import { event } from "./events";
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const easing = "cubic-bezier(.22,.74,.18,1)";
function play(el: Element, frames: Keyframe[], duration = 600, delay = 0) {
  if (
    typeof el.animate === "function" &&
    !reduced() &&
    !document.documentElement.dataset.intent
  )
    return el.animate(frames, {
      id: "work",
      duration,
      delay,
      easing,
      fill: "backwards",
    });
}
function settle(root: Element) {
  root.querySelector(".work svg")?.removeAttribute("mask");
  root.querySelectorAll(".transfer").forEach((el) => el.remove());
  root.getAnimations?.({ subtree: true }).forEach((a) => {
    if (a.id === "preview") a.finish();
    if (a.id === "work") a.cancel();
  });
}
function move(el: Element | null, from?: DOMRect) {
  if (!el || !from || !from.width) return;
  const r = el.getBoundingClientRect();
  if (!r.width) return;
  const x = from.left - r.left + (from.width - r.width) / 2,
    y = from.top - r.top + (from.height - r.height) / 2;
  play(
    el,
    [
      { transform: `translate(${x}px,${y}px) scale(${from.width / r.width})` },
      { transform: "none" },
    ],
    680,
  );
}
function decorate(root: Element, skip = -1) {
  for (const [j, a] of root.querySelectorAll(".rows a").entries()) {
    const delay = j * 55;
    for (const [n, item] of a
      .querySelectorAll(".stockPiece,.printFace,.tapeStrip,.sticker,.caption")
      .entries())
      if (skip === -1 || (n < 3 && (n !== 1 || j !== skip)))
        play(
          item,
          [
            {
              transform:
                n === 2
                  ? "scaleX(.02)"
                  : "translateY(20px) rotate(-4deg) scale(.968)",
              opacity: 0,
            },
            { transform: "none", opacity: 1 },
          ],
          [430, 460, 240, 290, 330][n],
          delay + n * 70,
        );
  }
}
function face(root: Element, i: number) {
  return (
    root.querySelector(".preview>a") || root.querySelectorAll(".printFace")[i]
  );
}
// Carry only already-decoded pixels. No cloned links, ids or additional image variants.
function capture(el: Element) {
  const image = el.querySelector("img");
  if (!image?.naturalWidth || reduced() || !el.animate) return;
  const rect = el.getBoundingClientRect();
  if (rect.bottom < 0 || rect.top > innerHeight) return;
  return { rect, src: image.currentSrc, angle: getComputedStyle(el).rotate };
}
function transfer(
  root: HTMLElement,
  source: ReturnType<typeof capture>,
  target?: DOMRect,
) {
  if (!source) return;
  const { rect, src, angle } = source;
  const img = new Image();
  img.src = src;
  img.alt = "";
  img.inert = true;
  img.setAttribute("aria-hidden", "true");
  img.className = "transfer";
  Object.assign(img.style, {
    position: "fixed",
    left: rect.left + "px",
    top: rect.top + "px",
    width: rect.width + "px",
    height: rect.height + "px",
    maxWidth: "none",
    objectFit: "cover",
    pointerEvents: "none",
    zIndex: 3,
  });
  root.append(img);
  const dx = target
    ? target.left - rect.left + (target.width - rect.width) / 2
    : 0;
  const dy = target
    ? target.top - rect.top + (target.height - rect.height) / 2
    : -30;
  const end = target ? target.width / rect.width : 0.76;
  const animation = play(
    img,
    [
      {
        transform: "rotate(" + (angle === "none" ? "0deg" : angle) + ")",
        opacity: 1,
      },
      { transform: `translate(${dx}px,${dy}px) scale(${end})`, opacity: 0 },
    ],
    target ? 620 : 340,
  );
  if (animation) animation.onfinish = animation.oncancel = () => img.remove();
  else img.remove();
}
export function reflow(root: HTMLElement, i: number, change: () => void) {
  const selector = ".workHead h2,.viewRing,.sticker,.titleText";
  const rects = Array.from(root.querySelectorAll(selector), (e) =>
    e.getBoundingClientRect(),
  );
  const from = face(root, i)?.getBoundingClientRect();
  const opening = !root.querySelector(".preview");
  const prints = Array.from(
    root.querySelectorAll(opening ? ".printFace" : ".preview>a"),
    capture,
  );

  settle(root);
  change();
  if (root.querySelector(".preview"))
    play(
      root.querySelector(".legend")!,
      [
        { opacity: 0, transform: "translateY(16px)" },
        { opacity: 1, transform: "none" },
      ],
      340,
      250,
    );
  else decorate(root, i);
  const to = face(root, i)?.getBoundingClientRect();
  prints.forEach((source, j) =>
    transfer(root, source, !opening || j === i ? to : undefined),
  );

  root.querySelectorAll(selector).forEach((el, j) => move(el, rects[j]));
  move(face(root, i), from);
}
let previous:
  | {
      i: number;
      y: number;
      from: DOMRect;
      back?: DOMRect;
      source: ReturnType<typeof capture>;
    }
  | undefined;
// Seed the returning preview before its first image mounts.
export function initialProject() {
  return previous?.i ?? 0;
}
export function remember(i: number) {
  event("Portfolio Project Opened", projects[i].slug);
  previous = {
    i,
    y: scrollY,
    from: face(document.body, i).getBoundingClientRect(),
    source: capture(face(document.body, i)),
  };
}
export function arrive(banner: HTMLElement) {
  const item = previous;
  if (!item) return;
  transfer(banner.parentElement!, item.source, banner.getBoundingClientRect());
  move(banner, item.from);
  const heading = banner.parentElement?.querySelector(".projectHead");
  if (heading)
    play(
      heading,
      [
        { opacity: 0, transform: "translateY(14px)" },
        { opacity: 1, transform: "none" },
      ],
      350,
      100,
    );
  return () => {
    item.back = banner.getBoundingClientRect();
    item.source = capture(banner);
  };
}
export function restore(root: HTMLElement, select: (i: number) => void) {
  const item = previous;
  if (!item?.back) return false;
  previous = undefined;
  select(item.i);
  requestAnimationFrame(() => {
    if (!root.isConnected) return;
    window.scrollTo({ top: item.y, behavior: "instant" });
    root.querySelectorAll("a")[item.i]?.focus({ preventScroll: true });
    const destination = face(root, item.i);
    transfer(root, item.source, destination.getBoundingClientRect());
    move(destination, item.back);
  });
  return true;
}
export function enterBoard(root: HTMLElement, saved: boolean) {
  const end = () => settle(root);
  const html = document.documentElement;
  const late = html.dataset.board === "expired";
  delete html.dataset.board;
  if (!window.IntersectionObserver) return;
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) draw();
  });
  function draw() {
    observer.disconnect();
    if (late || saved || html.dataset.view === "index" || location.hash) return;
    const lettering = root.querySelector(".work svg")!;
    const pen = play(
      root.querySelector("#work-script path")!,
      [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
      560,
    );
    if (pen) {
      lettering.setAttribute("mask", "url(#work-script)");
      pen.onfinish = pen.oncancel = () => lettering.removeAttribute("mask");
    }
    play(
      root.querySelector(".workHead sup")!,
      [
        { opacity: 0, transform: "rotate(-12deg) scale(.8)" },
        { opacity: 1, transform: "none" },
      ],
      310,
      290,
    );
    play(
      root.querySelector(".workHead h2>svg:last-child")!,
      [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
      470,
      230,
    );
    root
      .querySelectorAll(".sweeps>path")
      .forEach((path, j) =>
        play(
          path,
          [
            { clipPath: j === 1 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" },
            { clipPath: "inset(0 0 0 0)" },
          ],
          720,
          100 + j * 85,
        ),
      );
    decorate(root);
  }
  const box = root.getBoundingClientRect();
  if (box.top < innerHeight && box.bottom > 0) draw();
  else observer.observe(root);
  function clearTilt(e: PointerEvent) {
    const el = (e.target as Element).closest<HTMLElement>(".boardArt");
    if (el && !el.contains(e.relatedTarget as Node | null))
      el.style.removeProperty("--tilt");
  }
  function tilt(e: PointerEvent) {
    if (e.pointerType !== "mouse" || reduced()) return;
    const print = (e.target as Element).closest<HTMLElement>(".boardArt");
    if (!print) return;
    const r = print.getBoundingClientRect();
    print.style.setProperty(
      "--tilt",
      ((e.clientX - r.left) / r.width - 0.5) * 7 + "deg",
    );
  }
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", end);
  root.addEventListener("pointermove", tilt);
  root.addEventListener("pointerout", clearTilt);
  window.addEventListener("work-settle", end);
  window.addEventListener("resize", end);
  return () => {
    observer.disconnect();
    media.removeEventListener("change", end);
    root.removeEventListener("pointermove", tilt);
    root.removeEventListener("pointerout", clearTilt);
    end();
    window.removeEventListener("work-settle", end);
    window.removeEventListener("resize", end);
  };
}
