import './style.css';
import { config } from './config.js';
import { Music } from './lib/audio.js';

// Each scene is its own chunk, so the phone only downloads what is on screen.
// three.js lives only in the rose and cake chunks.
const SCENES = [
  () => import('./scenes/lock.js'),
  () => import('./scenes/garden.js'),
  () => import('./scenes/memories.js'),
  () => import('./scenes/rose.js'),
  () => import('./scenes/cake.js'),
  () => import('./scenes/letter.js'),
  () => import('./scenes/finale.js'),
];
const FADE_MS = 500;

const stage = document.getElementById('stage');
const progress = document.querySelector('.progress');
const musicBtn = document.getElementById('music');
const music = new Music(config.songUrl);

let index = -1;
let current = null; // { el, unmount }
let busy = false;

progress.innerHTML = SCENES.map(() => '<i></i>').join('');

music.onChange((playing) => {
  musicBtn.hidden = false;
  musicBtn.classList.toggle('is-off', !playing);
  musicBtn.setAttribute('aria-label', playing ? config.ui.musicOn : config.ui.musicOff);
});
musicBtn.addEventListener('click', () => music.toggle());

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function show(next) {
  if (busy || next === index || next < 0 || next >= SCENES.length) return;
  busy = true;

  // Tear down the previous scene first: never keep two WebGL contexts alive.
  if (current) {
    current.el.classList.remove('is-in');
    await wait(FADE_MS);
    current.unmount?.();
    current.el.remove();
    current = null;
  }

  index = next;
  [...progress.children].forEach((dot, i) => dot.classList.toggle('is-done', i <= index));

  const el = document.createElement('section');
  el.className = 'scene';
  stage.append(el);

  const ctx = { config, music, next: () => show(index + 1), goTo: show };
  let unmount;
  try {
    const mod = await SCENES[index]();
    unmount = await mod.mount(el, ctx);
  } catch (err) {
    // Never leave her stuck on a black screen (e.g. WebGL unavailable, chunk failed).
    console.error(`Scene ${index} failed`, err);
    el.className = 'scene';
    el.style.justifyContent = 'center';
    el.innerHTML = `<p class="script">💗</p>`;
    const btn = document.createElement('button');
    btn.className = 'btn btn--next';
    btn.textContent = config.ui.next;
    btn.addEventListener('click', ctx.next, { once: true });
    el.append(btn);
  }
  current = { el, unmount };

  requestAnimationFrame(() => el.classList.add('is-in'));
  busy = false;

  // Warm up the next chunk while she enjoys the current scene.
  SCENES[index + 1]?.().catch(() => {});
}

// Dev only: jump to a scene with ?scene=N to tune it. Stripped from production builds.
const devStart = import.meta.env.DEV ? Number(new URLSearchParams(location.search).get('scene')) || 0 : 0;
show(devStart);
