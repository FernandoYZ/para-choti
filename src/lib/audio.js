// Background music. Either an mp3 from config.songUrl, or a soft ambient pad
// synthesized with the Web Audio API (no download at all).
// Must be started from a user gesture (tap), as mobile browsers block autoplay.

const CHORDS = [
  [130.81, 195.99, 261.63, 329.63, 392.0], // Cmaj
  [174.61, 261.63, 349.23, 440.0, 523.25], // Fmaj
  [196.0, 293.66, 392.0, 493.88, 587.33], // G
  [164.81, 246.94, 329.63, 392.0, 493.88], // Em7
];
const PAD_VOLUME = 0.07;

// The song goes through a Web Audio gain node instead of audio.volume:
// iOS ignores audio.volume, and gain ramps are sample-accurate on every phone.
export const SONG_VOLUME = 0.6;
export const SONG_FADE_IN = 3; // seconds, at the start and on every loop
export const SONG_FADE_OUT = 2; // seconds, before the song loops
const SOFT_FADE = 0.5; // seconds, for mute/unmute and ducking

export class Music {
  constructor(songUrl) {
    this.songUrl = songUrl;
    this.ctx = null;
    this.master = null;
    this.audioEl = null;
    this.songGain = null;
    this.fadingOut = false;
    this.pauseTimer = null;
    this.playing = false;
    this.ducked = false;
    this.chord = 0;
    this.timer = null;
    this.listeners = new Set();
  }

  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  #emit() {
    this.listeners.forEach((fn) => fn(this.playing));
  }

  #ensureContext() {
    if (this.ctx) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = PAD_VOLUME;

    const delay = this.ctx.createDelay(1);
    delay.delayTime.value = 0.45;
    const feedback = this.ctx.createGain();
    feedback.gain.value = 0.35;
    delay.connect(feedback).connect(delay);
    delay.connect(this.ctx.destination);
    this.master.connect(this.ctx.destination);
    this.master.connect(delay);
  }

  start() {
    this.#ensureContext();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (this.playing) return;
    this.playing = true;

    if (this.songUrl) {
      clearTimeout(this.pauseTimer);
      this.#ensureSong();
      this.audioEl.play().catch(() => {});
      this.#fadeInSong();
    } else {
      this.#playChord();
    }
    this.#emit();
  }

  stop() {
    this.playing = false;
    clearTimeout(this.timer);
    if (this.audioEl) {
      this.#rampSong(0, SOFT_FADE);
      clearTimeout(this.pauseTimer);
      this.pauseTimer = setTimeout(() => this.audioEl?.pause(), SOFT_FADE * 1000);
    }
    this.#emit();
  }

  toggle() {
    this.playing ? this.stop() : this.start();
  }

  /** Silence the music temporarily (e.g. while the mic listens for a blow). */
  duck(on) {
    this.ducked = on;
    if (this.audioEl && this.playing) this.#rampSong(on ? 0 : SONG_VOLUME, SOFT_FADE);
    if (this.master) {
      this.master.gain.setTargetAtTime(on ? 0 : PAD_VOLUME, this.ctx.currentTime, 0.15);
    }
  }

  #ensureSong() {
    if (this.audioEl) return;
    const el = new Audio(this.songUrl);
    el.preload = 'auto';
    this.audioEl = el;
    this.songGain = this.ctx.createGain();
    this.songGain.gain.value = 0;
    this.ctx.createMediaElementSource(el).connect(this.songGain).connect(this.ctx.destination);

    // Missing or broken mp3: fall back to the generated music instead of silence.
    el.addEventListener('error', () => {
      this.songUrl = '';
      this.audioEl = null;
      if (this.playing) this.#playChord();
    }, { once: true });

    // Manual loop (instead of el.loop) so each lap fades out and back in.
    el.addEventListener('timeupdate', () => {
      if (this.fadingOut || !el.duration) return;
      const left = el.duration - el.currentTime;
      if (left <= SONG_FADE_OUT) {
        this.fadingOut = true;
        this.#rampSong(0, Math.max(0.05, left));
      }
    });
    el.addEventListener('ended', () => {
      if (!this.playing) return;
      el.currentTime = 0;
      el.play().catch(() => {});
      this.#fadeInSong();
    });
  }

  #fadeInSong() {
    this.fadingOut = false;
    const now = this.ctx.currentTime;
    const g = this.songGain.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(0, now);
    g.linearRampToValueAtTime(this.ducked ? 0 : SONG_VOLUME, now + SONG_FADE_IN);
  }

  #rampSong(target, seconds) {
    const now = this.ctx.currentTime;
    const g = this.songGain.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now); // start from wherever the current ramp is
    g.linearRampToValueAtTime(target, now + seconds);
  }

  #playChord() {
    if (!this.playing || this.songUrl) return;
    const notes = CHORDS[this.chord];
    this.chord = (this.chord + 1) % CHORDS.length;
    const now = this.ctx.currentTime;
    notes.forEach((freq, i) => this.#tone(freq, now + i * 0.16, 5 - i * 0.16));
    this.timer = setTimeout(() => this.#playChord(), 4500);
  }

  #tone(freq, start, duration) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(0.9, start + 1.2);
    gain.gain.setValueAtTime(0.9, start + duration - 1.5);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(this.master);
    osc.start(start);
    osc.stop(start + duration);
  }

  /** Short sparkly arpeggio for "success" moments. */
  chime() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const t = now + i * 0.06;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.05, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }
}
