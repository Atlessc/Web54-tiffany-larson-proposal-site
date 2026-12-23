import { startWipe } from "./theme-wipe";
type Theme = "dark" | "light";
const settle = "cubic-bezier(.22,1,.36,1)";
const reduce = () => matchMedia("(prefers-reduced-motion: reduce)");
const light = () => document.documentElement.dataset.theme === "light";
let current: ReturnType<typeof controller> | undefined;
let visited = false;

function controller(hero: HTMLElement) {
  const header = document.querySelector<HTMLElement>("#top")!;
  const one = (selector: string) => hero.querySelector<HTMLElement>(selector)!;
  const run = one(".printRun");
  const motion = reduce();
  const tracks = new Set<Animation>();
  let id = "hero-enter",
    speed = 1;
  let pending: (() => void) | undefined;
  let deadline: number | undefined;
  let wipe: ReturnType<typeof startWipe> | undefined;
  function stop() {
    wipe?.finish();
    wipe = undefined;
    clearTimeout(deadline);
    pending = undefined;
    tracks.forEach((track) => track.cancel());
    tracks.clear();
    run.removeAttribute("mask");
  }
  function play(
    node: Element,
    frames: Keyframe[],
    at: number,
    duration: number,
    easing = settle,
  ) {
    const a = node.animate(frames, {
      id,
      delay: at * speed,
      duration: duration * speed,
      easing,
      fill: "backwards",
    });
    tracks.add(a);
    a.onfinish = () => {
      if (a.id !== "hero-exit") tracks.delete(a);
    };
    return a;
  }
  function from(node: Element, frame: Keyframe, at: number, duration: number) {
    return play(node, [frame, {}], at, duration);
  }
  function stroke(kind: string, at: number, duration: number, draw = true) {
    const brush = one("." + kind);
    const offsets = draw ? [1, 0] : [0, 1];
    play(
      brush.querySelector(".nib")!,
      offsets.map((v) => ({ strokeDashoffset: String(v) })),
      at,
      duration,
      "cubic-bezier(.4,.05,.28,1)",
    );
    if (!draw)
      play(
        brush,
        [{ opacity: 1 }, { opacity: 1 }, { opacity: 0 }],
        at + duration - 65,
        65,
      );
  }
  function headerIn() {
    Array.from(header.children).forEach((item, i) =>
      from(item, { translate: "0 -7px", opacity: 0.55 }, i * 30, 295),
    );
  }
  function stars(at: number, draw: boolean) {
    hero.querySelectorAll(".spark").forEach((node, i) => {
      const small = { opacity: 0, scale: 0.32, rotate: "-19deg" },
        normal = { opacity: 1, scale: 1, rotate: "0deg" };
      play(
        node,
        draw
          ? [small, { opacity: 1, scale: 1.055, rotate: "2deg" }, normal]
          : [normal, small],
        at + i * 75,
        draw ? 265 : 165,
      );
    });
  }
  function printIn(at: number) {
    from(one(".rule"), { clipPath: "inset(0 100% 0 0)" }, at, 350);
    from(
      one(".stock"),
      { opacity: 0, transform: "translate(-12%, 14%) rotate(10deg)" },
      at,
      535,
    );
    from(
      one(".tape"),
      { opacity: 0, transform: "translate(8%,-24%) rotate(12deg) scaleY(.7)" },
      at + 515,
      310,
    );
    stroke("rear", at + 110, 660);
    stroke("front", at + 605, 645);
    from(one(".screen"), { opacity: 0 }, at + 310, 355);
    play(
      one(".registration"),
      [
        { transform: "translate(0,0)" },
        { transform: "translate(0,0)", offset: 0.18 },
        { transform: "translate(var(--offset-x),var(--offset-y))" },
      ],
      at + 470,
      480,
    );
  }
  function inkIn() {
    stroke("night", 95, 820);
    from(
      one(".discipline"),
      { clipPath: "inset(0 0 100% 0)", translate: "0 6px", opacity: 0 },
      600,
      435,
    );
    stars(590, true);
    stroke("arrow", 685, 655);
  }
  function enter() {
    if (
      motion.matches ||
      location.hash === "#work" ||
      hero.getBoundingClientRect().bottom <= 0
    )
      return;
    speed = visited ? 0.54 : 1;
    id = visited ? "hero-return" : "hero-enter";
    headerIn();
    const print = light();
    from(
      one(".cutout"),
      {
        opacity: 0.24,
        transform: print
          ? "translate(3%,4%) rotate(2deg)"
          : "translate(-3%,1%) scale(1.035)",
      },
      print ? 120 : 20,
      640,
    );
    run.setAttribute("mask", run.dataset.mask!);
    const paths = Array.from(hero.querySelectorAll(".letterTrace"));
    paths.forEach((path, i) => {
      const a = play(
        path,
        [{ strokeDashoffset: "1" }, { strokeDashoffset: "0" }],
        (print ? 170 : 115) + i * 52 + (i >= 8 ? 36 : 0),
        i === paths.length - 1 ? 265 : 286,
        "ease-in-out",
      );
      if (i === paths.length - 1)
        a.addEventListener("finish", () => run.removeAttribute("mask"));
    });
    if (print) {
      printIn(65);
      from(
        one(".keyInk"),
        { opacity: 0, clipPath: "inset(0 100% 0 0)" },
        248,
        685,
      );
    } else inkIn();
  }
  function withdraw(print: boolean) {
    const time = 235;
    if (print) {
      stroke("front", 0, time, false);
      stroke("rear", 58, time, false);
      play(
        one(".tape"),
        [
          { opacity: 0.8, transform: "none" },
          { opacity: 0, transform: "translateY(-23%) rotate(10deg)" },
        ],
        0,
        175,
      );
      play(
        one(".stock"),
        [
          { opacity: 1, transform: "none" },
          { opacity: 0, transform: "translate(-12%,12%) rotate(9deg)" },
        ],
        35,
        time,
      );
      play(
        one(".rule"),
        [
          { opacity: 1, clipPath: "inset(0)" },
          { opacity: 0, clipPath: "inset(0 85% 0 0)" },
        ],
        0,
        time,
      );
      play(one(".screen"), [{ opacity: 0.3 }, { opacity: 0 }], 0, 180);
    } else {
      stroke("arrow", 0, time, false);
      stroke("night", 65, time, false);
      stars(28, false);
      play(
        one(".discipline"),
        [
          { opacity: 1, clipPath: "inset(0)" },
          { opacity: 0, clipPath: "inset(0 0 100% 0)" },
        ],
        0,
        165,
      );
    }
  }
  function exchange(theme: Theme, sync: () => void) {
    if (wipe?.active) {
      wipe.reverse(theme);
      return;
    }
    stop();
    const box = hero.getBoundingClientRect();
    if (
      motion.matches ||
      box.bottom <= 0 ||
      !document.startViewTransition ||
      !CSS.supports("clip-path", 'path("M0 0 H1 V1 Z")')
    ) {
      document.documentElement.dataset.theme = theme;
      if (box.bottom <= 0)
        window.scrollBy({
          top: hero.getBoundingClientRect().bottom - box.bottom,
          behavior: "instant",
        });
      sync();
      return;
    }
    wipe = startWipe(theme, sync);
  }
  function leave(go: () => void) {
    if (motion.matches || hero.getBoundingClientRect().bottom < 48)
      return false;
    stop();
    speed = 1;
    id = "hero-exit";
    pending = go;
    const print = light();
    withdraw(print);
    if (print) {
      play(one(".registration"), [{}, { transform: "none" }], 0, 155);
      play(one(".keyInk"), [{}, { opacity: 0 }], 125, 205);
    }
    play(
      one(".signatureHover"),
      [
        { clipPath: "polygon(-20% -10%,125% -10%,105% 120%,-40% 120%)" },
        {
          translate: print ? "-6% 2%" : "6% -2%",
          clipPath: "polygon(-20% -10%,-10% -10%,-30% 120%,-40% 120%)",
          opacity: 0.18,
        },
      ],
      35,
      340,
      "cubic-bezier(.48,.04,.67,.93)",
    );
    play(
      one(".cutout"),
      [
        { clipPath: "ellipse(95% 98% at 50% 0%)" },
        {
          clipPath: "ellipse(35% 12% at 50% 0%)",
          opacity: 0.2,
          translate: print ? "4% 0" : "-4% 0",
        },
      ],
      20,
      355,
      "ease-in",
    );
    play(header, [{}, { translate: "0 -5px", opacity: 0.65 }], 65, 255);
    for (const track of tracks) track.effect?.updateTiming({ fill: "both" });
    deadline = window.setTimeout(complete, 375);
    return true;
  }
  function complete() {
    const go = pending;
    pending = undefined;
    go?.();
    // A rejected or cancelled route must not leave the old page masked.
    deadline = window.setTimeout(stop, 650);
  }
  function settleNow() {
    const go = pending;
    stop();
    go?.();
  }
  function resize() {
    if (!pending) stop();
  }
  function mount() {
    const frame = requestAnimationFrame(() => {
      visited = true;
    });
    const root = document.documentElement;
    // If hydration missed the first-frame window, leave the static poster intact.
    const late = root.dataset.opening === "expired";
    delete root.dataset.opening;
    try {
      if (!late) enter();
    } catch {
      stop();
    }
    motion.addEventListener("change", settleNow);
    window.addEventListener("resize", resize);
    window.addEventListener("popstate", stop);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", settleNow);
      window.removeEventListener("resize", resize);
      window.removeEventListener("popstate", stop);
      stop();
    };
  }
  return {
    mount,
    exchange,
    leave,
    stop,
    cancel: () => {
      if (id === "hero-exit") stop();
    },
  };
}
export function mountHero(hero: HTMLElement) {
  const instance = controller(hero);
  current = instance;
  const cleanup = instance.mount();
  return () => {
    cleanup();
    if (current === instance) current = undefined;
  };
}
export function swapTheme(theme: Theme, sync: () => void) {
  if (current)
    try {
      current.exchange(theme, sync);
      return;
    } catch {
      current.stop();
    }
  document.documentElement.dataset.theme = theme;
  sync();
}
export function exitHome(go: () => void) {
  try {
    return current?.leave(go) ?? false;
  } catch {
    current?.stop();
    return false;
  }
}
export function cancelExit() {
  current?.cancel();
}
