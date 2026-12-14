/**
 * Spreads `count` candles over a disc of `radius` using hexagonal rings:
 * 1 in the center, then rings of 6, 12, 18… (1 + 6 + 12 = 19 fits perfectly).
 * The outermost ring takes whatever remains, evenly spaced.
 * @returns {{ x: number, z: number }[]}
 */
export function candleLayout(count, radius) {
  if (count <= 0) return [];
  let rings = 0;
  while (1 + 3 * rings * (rings + 1) < count) rings++; // capacity of k rings = 1 + 3k(k+1)

  const points = [{ x: 0, z: 0 }];
  for (let k = 1; k <= rings && points.length < count; k++) {
    const n = Math.min(6 * k, count - points.length);
    const r = (radius * k) / rings;
    const offset = (k % 2) * (Math.PI / n); // stagger rings so candles do not line up
    for (let i = 0; i < n; i++) {
      const a = offset + (i / n) * Math.PI * 2;
      points.push({ x: Math.cos(a) * r, z: Math.sin(a) * r });
    }
  }
  return points;
}
