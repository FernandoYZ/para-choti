const DAY_MS = 86_400_000;

/** Whole days elapsed since `start` (YYYY-MM-DD, local time). Never negative. */
export function daysTogether(start, now = new Date()) {
  const [y, m, d] = start.split('-').map(Number);
  const from = new Date(y, m - 1, d);
  return Math.max(0, Math.floor((now - from) / DAY_MS));
}
