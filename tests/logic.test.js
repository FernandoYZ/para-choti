import { describe, it, expect } from 'vitest';
import { nextPinState } from '../src/lib/pin.js';
import { rms, createBlowDetector } from '../src/lib/blow.js';
import { daysTogether } from '../src/lib/dates.js';

describe('nextPinState', () => {
  it('keeps typing until the expected length is reached', () => {
    expect(nextPinState('1', '4', '1402')).toEqual({ value: '14', status: 'typing' });
  });
  it('unlocks with the right pin', () => {
    expect(nextPinState('140', '2', '1402')).toEqual({ value: '1402', status: 'ok' });
  });
  it('resets the value with a wrong pin', () => {
    expect(nextPinState('140', '9', '1402')).toEqual({ value: '', status: 'wrong' });
  });
  it('ignores non-digit input', () => {
    expect(nextPinState('14', 'x', '1402')).toEqual({ value: '14', status: 'typing' });
  });
});

describe('rms', () => {
  it('is 0 for silence (128 is the zero line of byte time-domain data)', () => {
    expect(rms(new Uint8Array(64).fill(128))).toBe(0);
  });
  it('is close to 1 for a full-scale square wave', () => {
    const data = Uint8Array.from({ length: 64 }, (_, i) => (i % 2 ? 0 : 255));
    expect(rms(data)).toBeGreaterThan(0.99);
  });
});

describe('createBlowDetector', () => {
  it('fires only after the level stays above threshold for sustainFrames', () => {
    const d = createBlowDetector({ threshold: 0.2, sustainFrames: 3 });
    expect([0.5, 0.5, 0.5, 0.5].map(d.update)).toEqual([false, false, true, true]);
  });
  it('resets the streak when the level drops (speech spikes do not count)', () => {
    const d = createBlowDetector({ threshold: 0.2, sustainFrames: 3 });
    expect([0.5, 0.5, 0.1, 0.5, 0.5].map(d.update)).toEqual([false, false, false, false, false]);
  });
});

describe('daysTogether', () => {
  it('counts whole days since the start date', () => {
    expect(daysTogether('2024-02-14', new Date('2024-02-24T12:00:00'))).toBe(10);
  });
  it('never goes negative', () => {
    expect(daysTogether('2030-01-01', new Date('2024-01-01'))).toBe(0);
  });
});
