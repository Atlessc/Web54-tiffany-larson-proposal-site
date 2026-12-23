// Measure the actual breakpoints so a theme change never needs duplicate layout coordinates.
export function swapTheme(theme: "light" | "dark") {
  const root = document.documentElement;
  const hero = document.querySelector<HTMLElement>(".hero");
  if (!hero || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    root.dataset.theme = theme;
    return;
  }

  const pieces = Array.from(
    hero.querySelectorAll<HTMLElement | SVGElement>(
      ".photo, h1, .orbit, .gesture, .spark",
    ),
  );
  // Sample the current frame before reversing an unfinished swap.
  const start = pieces.map((piece) => piece.getBoundingClientRect());
  for (const piece of pieces) {
    for (const animation of piece.getAnimations()) {
      if (animation.id === "hero-swap") animation.cancel();
    }
  }
  root.dataset.theme = theme;
  const end = pieces.map((piece) => piece.getBoundingClientRect());
  pieces.forEach((piece, i) => {
    const dx =
      start[i].left - end[i].left + (start[i].width - end[i].width) / 2;
    const dy =
      start[i].top - end[i].top + (start[i].height - end[i].height) / 2;
    const portrait = piece.classList.contains("photo");
    const logo = piece.matches("h1");
    const distance = Math.hypot(dx, dy);
    if (distance < 1) return;
    // Keep the portrait flush with the top edge. Tuck the signature
    // below the face on wide screens and arc around it on narrow ones.
    const vertical = Math.abs(dy) > Math.abs(dx);
    const bendX = vertical
      ? distance * (portrait ? 0.24 : logo ? -0.24 : 0)
      : 0;
    const bendY = !vertical && logo ? distance * 0.18 : 0;
    const scale = logo ? start[i].width / end[i].width : 1;
    const middleScale = logo
      ? Math.min(scale, 1 - Math.min(0.46, (distance / end[i].width) * 0.48))
      : 1;
    piece.animate(
      [
        { translate: dx + "px " + dy + "px", scale },
        {
          translate: dx / 2 + bendX + "px " + (dy / 2 + bendY) + "px",
          scale: middleScale,
        },
        { translate: "0px 0px", scale: 1 },
      ],
      { id: "hero-swap", duration: 720, easing: "cubic-bezier(.65,0,.22,1)" },
    );
  });
}
