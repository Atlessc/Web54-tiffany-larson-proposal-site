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

export function startWipe(theme: Theme, sync: () => void, release: () => void) {
  const root = document.documentElement;
  let animation: Animation | undefined;
  let active = true;
  const transition = document.startViewTransition(() => {
    if (!active) return;
    root.dataset.theme = theme;
    sync();
  });
  root.dataset.intent = theme;

  // Chromium can retarget a real pointer click to the snapshot root.
  // Only relay a missed, unmodified activation inside a live header or portfolio control.
  function hitControl(event: MouseEvent) {
    if (
      event.target !== root ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    for (const control of document.querySelectorAll<HTMLElement>(
      "#top a, #top button, #work button, #work a",
    )) {
      const { left, top, right, bottom, width } =
        control.getBoundingClientRect();
      if (
        width &&
        event.clientX >= left &&
        event.clientX < right &&
        event.clientY >= top &&
        event.clientY < bottom
      ) {
        if (!control.matches(".themeButton")) finish();
        control.focus({ preventScroll: true });
        control.click();
        return;
      }
    }
  }
  root.addEventListener("click", hitControl);

  function finish() {
    if (!active) return;
    active = false;
    root.removeEventListener("click", hitControl);
    root.dataset.theme = root.dataset.intent;
    delete root.dataset.intent;
    transition.skipTransition();
    animation?.cancel();
    release();
    sync();
  }

  transition.ready
    .then(() => {
      if (!active) return;
      animation = root.animate(edgeFrames(theme === "light"), {
        id: "hero-wipe",
        duration: 900,
        easing: "cubic-bezier(.37,.04,.63,.96)",
        pseudoElement: "::view-transition-new(root)",
        fill: "both",
      });
      animation.onfinish = finish;
    })
    .catch(finish);
  transition.finished.then(finish, finish);
  return {
    get active() {
      return active;
    },
    finish,
    reverse(next: Theme) {
      root.dataset.intent = next;
      if (!animation || animation.playState === "finished") return finish();
      animation.updatePlaybackRate(next === theme ? 1 : -1);
    },
  };
}
