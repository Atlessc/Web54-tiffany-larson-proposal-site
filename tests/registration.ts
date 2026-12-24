import sharp from "sharp";

// Search for high-contrast 21px patches independently on both sides of
// the midpoint. Avoid the wave, scrollbar and outermost focus edges.
export async function registration(light: Buffer, dark: Buffer, frame: Buffer) {
  const [l, d, f] = await Promise.all(
    [light, dark, frame].map((input) =>
      sharp(input).greyscale().raw().toBuffer({ resolveWithObject: true }),
    ),
  );
  const { width: w, height: h } = f.info;
  const points: number[][] = [];
  let missed = 0;
  for (let y = 20; y < h - 16; y += 27)
    for (let x = 20; x < w - 24; x += 27) {
      // The toggle changes its icon immediately to announce the new intent.
      if (y < 55 && x > w - 115) continue;
      if (Math.abs(x - w / 2) < 40) continue;
      const ref = x < w / 2 ? l.data : d.data;
      const patch: number[] = [];
      let min = 255,
        max = 0;
      for (let i = -10; i <= 10; i += 2)
        for (let j = -10; j <= 10; j += 2) {
          const n = (y + i) * w + x + j;
          patch.push(n);
          min = Math.min(min, ref[n]);
          max = Math.max(max, ref[n]);
        }
      if (max - min < 65) continue;
      // Reject ambiguous reference patches BEFORE looking at the capture.
      // A straight line can slide along itself with almost no residual.
      let separation = Infinity;
      for (let v = -3; v <= 3; v++)
        for (let u = -3; u <= 3; u++) {
          if (Math.max(Math.abs(u), Math.abs(v)) !== 3) continue;
          let error = 0;
          for (const n of patch) error += Math.abs(ref[n] - ref[n + v * w + u]);
          separation = Math.min(separation, error / patch.length);
        }
      if (separation < 5) continue;
      let best = Infinity,
        dx = 0,
        dy = 0;
      for (let v = -4; v <= 4; v++)
        for (let u = -4; u <= 4; u++) {
          let error = 0;
          for (const n of patch)
            error += Math.abs(ref[n] - f.data[n + v * w + u]);
          if (
            error < best ||
            (error === best && u * u + v * v < dx * dx + dy * dy)
          ) {
            best = error;
            dx = u;
            dy = v;
          }
        }
      if (best > patch.length * 6) {
        missed++;
        continue;
      }
      points.push([x, y, dx, dy]);
    }
  function slope(i: number) {
    const mean = points.reduce((s, p) => s + p[i], 0) / points.length;
    return (
      1 +
      points.reduce((s, p) => s + (p[i] - mean) * p[i + 2], 0) /
        points.reduce((s, p) => s + (p[i] - mean) ** 2, 0)
    );
  }
  const scaleX = slope(0),
    scaleY = slope(1),
    max = Math.max(
      ...points.map((p) => Math.max(Math.abs(p[2]), Math.abs(p[3]))),
    );
  const left = points.filter((p) => p[0] < w / 2).length,
    right = points.length - left;
  const valid =
    Math.min(left, right) > 12 &&
    missed < points.length * 0.05 &&
    max <= 2 &&
    Math.abs(scaleX - 1) <= 0.005 &&
    Math.abs(scaleY - 1) <= 0.005;
  return { valid, scaleX, scaleY, max, left, right, missed };
}
