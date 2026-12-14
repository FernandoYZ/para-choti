import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Music, SONG_VOLUME, SONG_FADE_IN, SONG_FADE_OUT } from '../src/lib/audio.js';

// Minimal Web Audio + HTMLAudioElement fakes that record gain automation.
class FakeParam {
  constructor() { this.value = 1; this.calls = []; }
  setValueAtTime(v, t) { this.calls.push(['set', v, t]); this.value = v; }
  linearRampToValueAtTime(v, t) { this.calls.push(['ramp', v, t]); this.value = v; }
  cancelScheduledValues(t) { this.calls.push(['cancel', t]); }
  setTargetAtTime(v, t) { this.calls.push(['target', v, t]); }
  exponentialRampToValueAtTime() {}
}
const node = () => ({ gain: new FakeParam(), delayTime: new FakeParam(), connect(n) { return n; } });
let gains;
class FakeContext {
  constructor() { this.currentTime = 10; this.state = 'running'; this.destination = {}; }
  createGain() { const g = node(); gains.push(g); return g; }
  createDelay() { return node(); }
  createMediaElementSource() { return node(); }
  resume() {}
}
let audios;
class FakeAudio {
  constructor(src) { this.src = src; this.listeners = {}; this.currentTime = 0; this.duration = 50; this.paused = true; audios.push(this); }
  addEventListener(type, fn) { (this.listeners[type] ??= []).push(fn); }
  emit(type) { (this.listeners[type] ?? []).forEach((fn) => fn()); }
  play() { this.paused = false; return Promise.resolve(); }
  pause() { this.paused = true; }
}

const lastRamp = (param) => param.calls.filter((c) => c[0] === 'ramp').at(-1);

describe('Music song fades', () => {
  let music;
  let songGain;

  beforeEach(() => {
    gains = [];
    audios = [];
    vi.useFakeTimers();
    globalThis.window = { AudioContext: FakeContext };
    globalThis.Audio = FakeAudio;
    music = new Music('music/song.mp3');
    music.start();
    songGain = gains.at(-1).gain; // the song's own gain node is created last
  });
  afterEach(() => {
    vi.useRealTimers();
    delete globalThis.window;
    delete globalThis.Audio;
  });

  it('starts the song from silence and fades in to the normal volume', () => {
    expect(songGain.calls).toContainEqual(['set', 0, 10]);
    expect(lastRamp(songGain)).toEqual(['ramp', SONG_VOLUME, 10 + SONG_FADE_IN]);
    expect(audios[0].paused).toBe(false);
  });

  it('fades out just before the end, then restarts the song with a fade-in', () => {
    const audio = audios[0];
    audio.currentTime = audio.duration - SONG_FADE_OUT + 0.1;
    audio.emit('timeupdate');
    expect(lastRamp(songGain)[1]).toBe(0);

    audio.emit('ended');
    expect(audio.currentTime).toBe(0);
    expect(audio.paused).toBe(false);
    expect(lastRamp(songGain)).toEqual(['ramp', SONG_VOLUME, 10 + SONG_FADE_IN]);
  });

  it('ducks smoothly to silence for the microphone and comes back', () => {
    music.duck(true);
    expect(lastRamp(songGain)[1]).toBe(0);
    music.duck(false);
    expect(lastRamp(songGain)[1]).toBe(SONG_VOLUME);
  });

  it('fades out before pausing when the music is turned off', () => {
    music.stop();
    expect(lastRamp(songGain)[1]).toBe(0);
    expect(audios[0].paused).toBe(false); // still fading
    vi.runAllTimers();
    expect(audios[0].paused).toBe(true);
  });
});
