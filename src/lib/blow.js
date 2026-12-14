/** Root mean square of byte time-domain audio data (128 = silence). Range 0..1. */
export function rms(data) {
  let sum = 0;
  for (let i = 0; i < data.length; i++) {
    const v = (data[i] - 128) / 128;
    sum += v * v;
  }
  return Math.sqrt(sum / data.length);
}

/**
 * Detects a sustained blow: the level must stay above `threshold` for
 * `sustainFrames` consecutive frames, which filters out short speech peaks.
 */
export function createBlowDetector({ threshold = 0.18, sustainFrames = 4 } = {}) {
  let streak = 0;
  return {
    update(level) {
      streak = level > threshold ? streak + 1 : 0;
      return streak >= sustainFrames;
    },
  };
}
