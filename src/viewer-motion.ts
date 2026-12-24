// Transform the complete, correctly proportioned image. Clip the parts of
// the source print that were outside its crop instead of changing its ratio.
export function flight(
  dialog: HTMLDialogElement,
  origin: HTMLElement,
  returning: boolean,
) {
  for (const a of dialog.getAnimations({ subtree: true }))
    if (a.id === "flight") a.cancel();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !dialog.animate)
    return;
  const target = dialog.querySelector<HTMLImageElement>(".art-focus .shown")!;
  const source =
    origin.closest(".art-feature")?.querySelector<HTMLImageElement>(".shown") ??
    origin.querySelector("img")!;
  const r = source.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const duration = returning ? 390 : 465;
  const timing = {
    id: "flight",
    duration,
    easing: "cubic-bezier(.2,.72,.22,1)",
    fill: "both" as const,
  };
  const fade = returning
    ? [{ opacity: 1 }, { opacity: 0 }]
    : [{ opacity: 0 }, { opacity: 1 }];
  const disjoint =
    r.top >= innerHeight ||
    r.bottom <= 0 ||
    !to.width ||
    !to.height ||
    origin.closest(".stepping-stones .pin-0") ||
    !source.naturalWidth;
  if (disjoint)
    return dialog.animate(fade, {
      ...timing,
      duration: 190,
      fill: "backwards",
    });
  const pin = origin.closest(".pinned");
  const matrix = pin
    ? new DOMMatrix(getComputedStyle(pin).transform)
    : new DOMMatrix();
  const angle = Math.atan2(matrix.b, matrix.a);
  const scale = Math.hypot(matrix.a, matrix.b);
  const w = source.clientWidth * scale,
    h = source.clientHeight * scale;
  const style = getComputedStyle(source);
  const k = (style.objectFit === "contain" ? Math.min : Math.max)(
    w / to.width,
    h / to.height,
  );
  const [x, y] = style.objectPosition
    .split(" ")
    .map((s) => parseFloat(s) / 100);
  const dx = (w - to.width * k) * (x - 0.5),
    dy = (h - to.height * k) * (y - 0.5);
  const left =
    r.left +
    r.width / 2 -
    to.left -
    to.width / 2 +
    dx * Math.cos(angle) -
    dy * Math.sin(angle);
  const top =
    r.top +
    r.height / 2 -
    to.top -
    to.height / 2 +
    dy * Math.cos(angle) +
    dx * Math.sin(angle);
  const a = Math.max(0, to.width - w / k),
    b = Math.max(0, to.height - h / k);
  const crop = [b * y, a * (1 - x), b * (1 - y), a * x];
  // A detail enlarged beyond the paper frame has an extra crop.
  const paper = source.closest<HTMLElement>(".pin-photo");
  if (paper && (source.offsetLeft < 0 || source.offsetTop < 0)) {
    const left = -source.offsetLeft,
      top = -source.offsetTop;
    const edges = [
      top,
      source.clientWidth - left - paper.clientWidth,
      source.clientHeight - top - paper.clientHeight,
      left,
    ];
    edges.forEach((edge, i) => {
      crop[i] += (Math.max(0, edge) * scale) / k;
    });
  }
  const frames = [
    {
      transform:
        "translate(" +
        left +
        "px," +
        top +
        "px) rotate(" +
        angle +
        "rad) scale(" +
        k +
        ")",
      clipPath: "inset(" + crop.join("px ") + "px)",
    },
    { transform: "none", clipPath: "inset(0px)" },
  ];
  dialog.animate(
    [
      { backgroundColor: "transparent" },
      { backgroundColor: getComputedStyle(dialog).backgroundColor },
    ],
    {
      ...timing,
      direction: returning ? "reverse" : "normal",
      fill: "backwards",
    },
  );
  dialog
    .querySelectorAll(".viewer-head,.art-controls,.filmstrip,.board-zoom")
    .forEach((e, i) =>
      e.animate(fade, {
        ...timing,
        duration: 155,
        delay: returning ? 0 : 200 + 30 * i,
        fill: returning ? "forwards" : "backwards",
      }),
    );
  return target.animate(returning ? frames.reverse() : frames, {
    ...timing,
    fill: "backwards",
  });
}
