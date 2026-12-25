type Theme = "light" | "dark";

// Uneven knot spacing gives the edge long sweeps between tighter bends.
// Use light coverage as the phase so either direction traces the same path.
function edgeFrames(toLight: boolean) {
  const w = innerWidth,
    h = innerHeight;
  const amplitude = Math.min(22, 7 + 0.011 * w);
  const bands = Math.max(3, Math.round(h / 131));
  const y = Array.from(
    { length: bands + 1 },
    (_, i) =>
      (h * (i === 0 || i === bands ? i : i + 0.145 * Math.sin(i * 2.31))) /
      bands,
  );
  const anchor = toLight ? -2 : w + 2;
  return Array.from({ length: 31 }, (_, frame) => {
    const t = toLight ? frame / 30 : 1 - frame / 30;
    const pressure = amplitude * (0.78 + 0.22 * Math.sin(Math.PI * t));
    const center = (w + 4 * amplitude) * t - 2 * amplitude;
    const x = y.map((height, i) => {
      const phase = (height / h) * bands;
      const weight = 0.86 + 0.18 * Math.sin(i * 1.77);
      return (
        center +
        pressure *
          weight *
          (0.88 * Math.sin(phase * 2.13 + t * 5.6) +
            0.36 * Math.sin(phase * 1.32 - t * 6.4 + 0.58) +
            0.14 * Math.cos(phase * 3.03 + t * 3.9))
      );
    });
    // Match dx/dy at every join, including across unequal intervals.
    const slopes = x.map((_, i) => {
      const a = Math.max(i - 1, 0),
        b = Math.min(i + 1, bands);
      return (x[b] - x[a]) / (y[b] - y[a]);
    });
    let path = `M${anchor} 0 H${x[0]}`;
    for (let i = 0; i < bands; i++) {
      const third = (y[i + 1] - y[i]) / 3;
      path += ` C${x[i] + third * slopes[i]} ${y[i] + third} ${x[i + 1] - third * slopes[i + 1]} ${y[i + 1] - third} ${x[i + 1]} ${y[i + 1]}`;
    }
    return { clipPath: `path("${path} H${anchor} Z")` };
  });
}

// Each shadow tree has its own SVG fragment namespace. Share immutable rules
// between wipes, while letting development stylesheet edits take effect.
const copies = new WeakMap<CSSStyleSheet, CSSStyleSheet>();
function presentationStyles(sheet: CSSStyleSheet) {
  const cached = copies.get(sheet);
  if (cached && process.env.NODE_ENV === "production") return cached;
  const copy = new CSSStyleSheet({ media: sheet.media.mediaText });
  copy.replaceSync(
    // Fonts are already registered on the document. Replaying relative
    // font URLs from an inline sheet resolves them against the page.
    Array.from(sheet.cssRules)
      .filter((rule) => rule.type !== CSSRule.FONT_FACE_RULE)
      .map((rule) => rule.cssText)
      .join("\n")
      .replaceAll(":root", "html"),
  );
  copies.set(sheet, copy);
  return copy;
}

function present(host: HTMLElement, theme: Theme, x: number, y: number) {
  const root = document.documentElement;
  const tree = host.attachShadow({ mode: "closed" });
  // Mounting the presentation must never replay the page and sample entrances.
  const still = new CSSStyleSheet();
  still.replaceSync(
    "*, *::before, *::after { animation: none !important; transition: none !important }",
  );
  tree.adoptedStyleSheets = Array.from(document.styleSheets)
    .filter((s) => !s.disabled)
    .map(presentationStyles)
    .concat(still);
  const html = root.cloneNode(false) as HTMLElement;
  html.dataset.theme = theme;
  delete html.dataset.intent;
  html.style.cssText = `display:block;position:absolute;left:${-x}px;top:${-y}px;width:${root.clientWidth}px`;
  const body = document.body.cloneNode(false) as HTMLElement;
  const pending: Promise<void>[] = [];
  // Stay within the prepared portion of a long gallery. A scroll past
  // this range hands off to the live page before unloaded art enters.
  let minY = -Infinity,
    maxY = Infinity;
  // Copy only the layout's content and footer wrappers, excluding runtime
  // siblings. Native cloning carries input values without React listeners.
  for (const selector of ["#main", "body > div > footer"]) {
    const source = document.querySelector(selector)!.parentElement!;
    const copy = source.cloneNode(true) as HTMLElement;
    // cloneNode copies responsive markup, not the selected image or its
    // decoded pixels. Pin the actual resource before connecting the host.
    const images = copy.querySelectorAll("img");
    source.querySelectorAll("img").forEach((live, i) => {
      const image = images[i];
      const rect = live.getBoundingClientRect();
      if (!rect.width || !rect.height || live.closest("dialog,.transfer"))
        return;
      const selected = live.currentSrc;
      const visible = rect.bottom > 0 && rect.top < innerHeight;
      if (
        !visible &&
        (!selected ||
          !live.naturalWidth ||
          rect.top > 2 * innerHeight ||
          rect.bottom < -innerHeight)
      ) {
        if (rect.bottom <= 0) minY = Math.max(minY, y + rect.bottom);
        else maxY = Math.min(maxY, y + rect.top - innerHeight);
        return;
      }
      if (selected && live.naturalWidth) {
        image.src = selected;
        image.removeAttribute("srcset");
        image.removeAttribute("sizes");
      }
      image.loading = "eager";
      pending.push(image.decode());
    });
    copy
      .querySelectorAll(
        "script,style,link,iframe,object,embed,dialog,.transfer,[autofocus]",
      )
      .forEach((e) => e.remove());
    copy.querySelectorAll("form").forEach((f) => (f.onsubmit = () => false));
    body.append(copy);
  }
  html.append(body);
  tree.append(html);
  document.body.append(host);
  host.style.backgroundColor = getComputedStyle(body).backgroundColor;
  const fields = document.querySelectorAll("textarea,select");
  body.querySelectorAll("textarea,select").forEach((el, i) => {
    el.scrollTop = fields[i].scrollTop;
    if (el instanceof HTMLSelectElement)
      el.selectedIndex = (fields[i] as HTMLSelectElement).selectedIndex;
  });
  return { html, minY, maxY, ready: Promise.all(pending) };
}

export function startWipe(theme: Theme, sync: () => void, release: () => void) {
  const root = document.documentElement;
  const host = document.createElement("div");
  host.dataset.wipe = "";
  host.inert = true;
  host.setAttribute("aria-hidden", "true");
  host.style.cssText =
    "position:fixed;inset:0;overflow:hidden;overflow-anchor:none;contain:strict;pointer-events:none;z-index:2147483647";
  const events = new AbortController();
  const signal = events.signal;
  const x = scrollX,
    y = scrollY;
  let animation: Animation | undefined;
  function finish() {
    if (signal.aborted) return;
    events.abort();
    root.dataset.theme = root.dataset.intent ?? theme;
    delete root.dataset.intent;
    host.remove();
    animation?.cancel();
    release();
    sync();
  }
  try {
    host.style.visibility = "hidden";
    const layer = present(host, theme, x, y);
    // Preview decoding remains owned by the live application. Retire the
    // captured layout if its displayed artwork changes during the wipe.
    const preview = document.querySelector(".previewFrame");
    if (preview) {
      const observer = new MutationObserver(finish);
      observer.observe(preview, {
        attributeFilter: ["data-status", "data-request"],
      });
      signal.addEventListener("abort", () => observer.disconnect(), {
        once: true,
      });
    }
    root.dataset.intent = theme;
    // Keep the live page uncovered until the incoming artwork can paint.
    // A failed or stalled decode commits the requested theme on the live DOM.
    const deadline = window.setTimeout(finish, 300);
    signal.addEventListener("abort", () => clearTimeout(deadline), {
      once: true,
    });
    layer.ready
      .then(() => {
        if (signal.aborted) return;
        clearTimeout(deadline);
        animation = host.animate(edgeFrames(theme === "light"), {
          id: "hero-wipe",
          duration: 900,
          easing: "cubic-bezier(.37,.04,.63,.96)",
          fill: "both",
        });
        host.style.visibility = "visible";
        for (const name of ["finish", "cancel"])
          animation.addEventListener(name, finish, { signal });
      })
      .catch(finish);
    for (const name of ["resize", "orientationchange", "pagehide", "popstate"])
      window.addEventListener(name, finish, { signal });
    for (const name of ["resize", "scroll"])
      visualViewport?.addEventListener(name, finish, { signal });
    window.addEventListener(
      "scroll",
      () => {
        if (scrollX !== x || scrollY < layer.minY || scrollY > layer.maxY)
          return finish();
        // WebKit can reset an initial scrollTop when the clipped host
        // first paints. Keep the original document origin until the
        // first actual scroll, then mirror only the native offset.
        if (!animation) return finish();
        layer.html.style.top = "0px";
        host.scrollTop = scrollY;
        if (Math.abs(host.scrollTop - scrollY) > 1) finish();
      },
      { signal, passive: true },
    );
    document.addEventListener("visibilitychange", finish, { signal });
    matchMedia("(prefers-reduced-motion: reduce)").addEventListener(
      "change",
      finish,
      { signal },
    );
    for (const name of ["click", "input", "focusin"])
      document.addEventListener(
        name,
        (e) => {
          if (!(
            e.target instanceof Element &&
            e.target.closest(".themeButton,[data-theme-toggle]")
          ))
            finish();
        },
        { capture: true, signal },
      );
  } catch (error) {
    finish();
    throw error;
  }
  return {
    get active() {
      return !signal.aborted;
    },
    finish,
    reverse(next: Theme) {
      root.dataset.intent = next;
      if (!animation || animation.playState === "finished") return finish();
      animation.updatePlaybackRate(next === theme ? 1 : -1);
    },
  };
}
