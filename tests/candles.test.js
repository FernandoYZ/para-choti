import { describe, it, expect } from 'vitest';
import { candleLayout } from '../src/lib/candles.js';

const minDistance = (pts) => {
  let min = Infinity;
  for (let i = 0; i < pts.length; i++)
    for (let j = i + 1; j < pts.length; j++)
      min = Math.min(min, Math.hypot(pts[i].x - pts[j].x, pts[i].z - pts[j].z));
  return min;
};

describe('candleLayout', () => {
  it('places exactly 19 candles for her 19th birthday', () => {
    expect(candleLayout(19, 1)).toHaveLength(19);
  });
  it('keeps every candle inside the given radius', () => {
    for (const p of candleLayout(19, 1)) expect(Math.hypot(p.x, p.z)).toBeLessThanOrEqual(1 + 1e-9);
  });
  it('never crowds two candles together', () => {
    expect(minDistance(candleLayout(19, 1))).toBeGreaterThan(0.45);
  });
  it('still works for other ages', () => {
    expect(candleLayout(1, 1)).toEqual([{ x: 0, z: 0 }]);
    expect(candleLayout(8, 1)).toHaveLength(8);
    expect(minDistance(candleLayout(30, 1))).toBeGreaterThan(0.25);
  });
});
