type Theme = "light" | "dark";

// Sample a moving ink edge into matching cubic paths. The browser interpolates
// the curves between poses, including when playback changes direction.
function edgeFrames(toLight: boolean) {
  const w = innerWidth,
    h = innerHeight;
  const amplitude = Math.min(24, w * 0.036);
  const bands = Math.max(5, Math.round(h / 104));
  const step = h / bands;
  const anchor = toLight ? -2 : w + 2;
  return Array.from({ length: 25 }, (_, frame) => {
    const t = frame / 24;
    const x = (w + 4 * amplitude) * (toLight ? t : 1 - t) - 2 * amplitude;
    const edge = (i: number) =>
      x +
      amplitude *
        (0.78 * Math.sin(i * 2.14 + 7 * t) +
          0.42 * Math.sin(i * 3.65 - 10 * t + 0.6) +
          0.23 * Math.cos(i * 1.19 - 5 * t));
    let path = `M${anchor} 0 H${edge(0)}`;
    for (let i = 0; i < bands; i++) {
      const a = edge(i),
        b = edge(i + 1);
      path += ` C${a + (b - edge(i - 1)) / 6} ${(i + 1 / 3) * step} ${b - (edge(i + 2) - a) / 6} ${(i + 2 / 3) * step} ${b} ${(i + 1) * step}`;
    }
    return { clipPath: `path("${path} H${anchor} Z")` };
  });
}

export function startWipe(theme: Theme, sync: () => void) {
  const root = document.documentElement;
  let animation: Animation | undefined;
  let active = true;
  const transition = document.startViewTransition(() => {
    if (!active) return;
    root.dataset.theme = theme;
    sync();
  });
  root.dataset.intent = theme;

  // Some engines hit-test the captured viewport as <html>. Route only those
  // clicks in the toggle's live hit area back to the existing button.
  const button =
    document.querySelector<HTMLButtonElement>("#top .themeButton")!;
  function hitToggle(event: MouseEvent) {
    if (event.target !== root) return;
    const { left, top, right, bottom } = button.getBoundingClientRect();
    if (
      event.clientX >= left &&
      event.clientX <= right &&
      event.clientY >= top &&
      event.clientY <= bottom
    )
      button.click();
  }
  root.addEventListener("click", hitToggle);

  function finish() {
    if (!active) return;
    active = false;
    root.removeEventListener("click", hitToggle);
    root.dataset.theme = root.dataset.intent;
    delete root.dataset.intent;
    transition.skipTransition();
    animation?.cancel();
    sync();
  }

  transition.ready
    .then(() => {
      if (!active) return;
      animation = root.animate(edgeFrames(theme === "light"), {
        id: "hero-wipe",
        duration: 900,
        easing: "cubic-bezier(.42,0,.32,1)",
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
