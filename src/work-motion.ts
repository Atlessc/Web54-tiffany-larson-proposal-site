import { projects } from "./content";
import { event } from "./events";
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const easing = "cubic-bezier(.22,.74,.18,1)";
function play(
  el: Element,
  frames: Keyframe[],
  duration = 600,
  delay = 0,
  curve = easing,
) {
  if (
    typeof el.animate === "function" &&
    !reduced() &&
    !document.documentElement.dataset.intent
  )
    return el.animate(frames, {
      id: "work",
      duration,
      delay,
      easing: curve,
      fill: "backwards",
    });
}
function settle(root: Element) {
  root.querySelector(".work svg")?.removeAttribute("mask");
  root.querySelectorAll(".transfer,.departure").forEach((el) => el.remove());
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
      {
        transform: el.matches(".pinned")
          ? getComputedStyle(el).transform
          : "none",
      },
    ],
    680,
  );
}
function decorate(root: Element) {
  for (const [j, a] of root.querySelectorAll(".rows a").entries()) {
    const delay = j * 55;
    for (const [n, item] of a
      .querySelectorAll(
        ".stockPiece,.printFace,.tapeStrip,.smile,.sticker,.caption",
      )
      .entries())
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
        [430, 460, 240, 290, 330, 320][n],
        delay + n * 58,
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
  const image =
    el.querySelector(".previewFrame [aria-hidden=false] img") ||
    el.querySelector("img");
  if (!(image instanceof HTMLImageElement)) return;
  if (!image?.naturalWidth || reduced() || !el.animate) return;
  const rect = el.getBoundingClientRect();
  if (rect.bottom < 0 || rect.top > innerHeight) return;
  return { rect, src: image.currentSrc, angle: getComputedStyle(el).rotate };
}
// The route's old artwork travels inside the destination frame. A single
// transform owns both layers, and the top layer peels away once.
function handoff(target: Element, source: ReturnType<typeof capture>) {
  if (!source || reduced()) return;
  const img = new Image();
  img.className = "transfer";
  img.alt = "";
  img.inert = true;
  img.setAttribute("aria-hidden", "true");
  img.src = source.src;
  Object.assign(img.style, {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    pointerEvents: "none",
  });
  target.append(img);
  const peel = play(
    img,
    [{ clipPath: "inset(0)" }, { clipPath: "inset(0 0 0 101%)" }],
    300,
    205,
  );
  if (peel) peel.oncancel = peel.onfinish = () => img.remove();
  else img.remove();
}
// Only the selected print crosses columns. Other identities leave or arrive
// as whole rows, so no title can drift away from its number or paper.
function reveal(node: Element, delay: number, ms = 300) {
  play(
    node,
    [
      { clipPath: "inset(-10% 101% -10% -8%)" },
      { clipPath: "inset(-10% -8% -10% -8%)" },
    ],
    ms,
    delay,
  );
}

function depart(root: HTMLElement, index: number, grid: boolean) {
  const rows = root.querySelector<HTMLElement>(".studio .rows")!;
  const bounds = rows.getBoundingClientRect();
  const layer = document.createElement("div");
  layer.className = "departure " + (grid ? "gridMode" : "indexMode");
  layer.inert = true;
  layer.setAttribute("aria-hidden", "true");
  const board = root.getBoundingClientRect();
  Object.assign(layer.style, {
    left: bounds.left - board.left + "px",
    top: bounds.top - board.top + "px",
    width: bounds.width + "px",
  });
  const copy = rows.cloneNode(true) as HTMLElement;
  copy.className = "leaves projectList";
  copy.querySelectorAll("a").forEach((link, j) => {
    link.removeAttribute("href");
    link.removeAttribute("aria-label");
    if (!grid) link.querySelector(".boardArt")?.remove();
    if (grid && j === index) link.querySelector(".printFace")?.remove();
  });
  layer.append(copy);
  root.append(layer);
  const fade = play(layer, [{ opacity: 1 }, { opacity: 0 }], grid ? 230 : 160);
  if (!fade) {
    layer.remove();
    return;
  }
  fade.oncancel = fade.onfinish = () => layer.remove();
  copy.querySelectorAll("a").forEach((leaf, j) => {
    play(
      leaf,
      [
        { transform: "none" },
        {
          transform: grid ? "translateY(-6px) scale(.976)" : "translateX(-8px)",
          opacity: 0,
        },
      ],
      190,
      8 * j,
    );
  });
}

function carry(
  root: HTMLElement,
  source: NonNullable<ReturnType<typeof capture>>,
  target: Element,
) {
  const board = root.getBoundingClientRect();
  const end = target.getBoundingClientRect();
  const img = new Image();
  img.alt = "";
  img.src = source.src;
  img.className = "transfer carry";
  img.inert = true;
  img.setAttribute("aria-hidden", "true");
  root.append(img);
  // The frame changes shape, the picture always uses its native aspect ratio.
  const pose = (r: DOMRect, angle: string) => ({
    transform: `translate(${r.left - board.left}px,${r.top - board.top}px) rotate(${angle === "none" ? "0deg" : angle})`,
    width: r.width + "px",
    height: r.height + "px",
  });
  const finish = pose(end, getComputedStyle(target).rotate);
  const flight = play(
    img,
    [
      {
        ...pose(source.rect, source.angle),
        clipPath: "inset(0)",
        offset: 0,
        easing,
      },
      { ...finish, clipPath: "inset(0)", offset: 0.69, easing: "ease-in-out" },
      { ...finish, clipPath: "inset(0 0 0 101%)", offset: 1 },
    ],
    660,
    0,
    "linear",
  );
  if (!flight) {
    img.remove();
    return;
  }
  flight.oncancel = flight.onfinish = () => img.remove();
  play(target, [{ opacity: 0 }, { opacity: 1 }], 40, 404);
}

export function reflow(root: HTMLElement, i: number, change: () => void) {
  const studio = root.querySelector<HTMLElement>(".studio")!;
  const grid = !studio.querySelector(".preview");
  const head = studio.querySelector(".workHead h2")!;
  const buttons = studio.querySelector(".modes")!;
  const heading = head.getBoundingClientRect(),
    controls = buttons.getBoundingClientRect();
  const height = root.offsetHeight;
  const active = root.querySelector<HTMLImageElement>(".carry");
  const source = active
    ? { src: active.src, angle: "none", rect: active.getBoundingClientRect() }
    : capture(face(studio, i));
  const moving = !!active;
  settle(root);
  if (reduced() || !root.animate || document.documentElement.dataset.intent) {
    change();
    return;
  }
  if (!moving) depart(root, i, grid);
  // Reserve the current document height only until the shorter layout can
  // take over. The browser clamps scroll gradually at its natural limit.
  root.style.minHeight = height + "px";
  change();
  const natural = studio.offsetHeight;
  if (height > natural)
    play(
      root,
      [{ minHeight: height + "px" }, { minHeight: natural + "px" }],
      680,
    );
  root.style.removeProperty("min-height");
  const target = face(studio, i);
  move(head, heading);
  move(buttons, controls);
  reveal(buttons.querySelector(".viewRing")!, 390, 330);
  if (source) carry(root, source, target);
  else if (grid) reveal(target, 110, 410);
  const rows = studio.querySelectorAll(".rows a");
  if (grid) {
    rows.forEach((row, j) => {
      reveal(row, 250 + j * 40, 290);
      if (i === j)
        play(
          row,
          [{ backgroundSize: "0% 100%" }, { backgroundSize: "100% 100%" }],
          260,
          535,
        );
    });
    const legend = studio.querySelector(".legend")!;
    play(
      legend,
      [
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "none" },
      ],
      290,
      425,
    );
    studio.querySelectorAll(".samples img").forEach((img, j) =>
      play(
        img,
        [
          { opacity: 0, translate: "0 10px" },
          { opacity: 1, translate: "none" },
        ],
        280,
        480 + j * 42,
      ),
    );
  } else {
    reveal(studio.querySelector(".sweeps")!, 125, 610);
    rows.forEach((row, j) => {
      const at = 160 + j * 32;
      if (j !== i || !source)
        play(
          row.querySelector(".printFace")!,
          [
            { opacity: 0, transform: "translateY(-11px) scale(1.012)" },
            { opacity: 1, transform: "none" },
          ],
          375,
          at,
        );
      for (const part of row.querySelectorAll(
        ".stockPiece,.tapeStrip,.smile,.sticker,.caption",
      )) {
        const caption = part.matches(".caption");
        const delay = part.matches(".stockPiece")
          ? at
          : caption
            ? at + 165
            : at + 290;
        play(
          part,
          [
            {
              opacity: 0,
              transform: caption
                ? "translateY(9px)"
                : "scale(.955) rotate(-2deg)",
            },
            { opacity: 1, transform: "none" },
          ],
          caption ? 325 : 245,
          delay,
        );
      }
    });
  }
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
export function arrive(page: HTMLElement, index: number) {
  const item = previous;
  const shared = page.querySelector<HTMLElement>('[data-cover="true"]');
  const primary = shared ?? page.querySelector<HTMLElement>(".pin-0")!;
  const same = item && item.i === index && !item.back;
  if (same) {
    if (shared) move(primary, item.from);
    else
      play(
        primary,
        [{ clipPath: "inset(0 98% 0 0)" }, { clipPath: "inset(0)" }],
        480,
      );
  }
  return () => {
    if (item && !item.back) {
      item.back = primary.getBoundingClientRect();
      if (!shared) item.source = undefined;
    }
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
    if (item.source) {
      handoff(destination, item.source);
      move(destination, item.back);
    } else reveal(destination, 0, 315);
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
      ((e.clientX - r.left) / r.width - 0.5) * 3 + "deg",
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
