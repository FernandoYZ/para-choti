// Envelope that opens with a press-and-hold (idea from infinite-garden),
// then the letter unfolds full screen and its paragraphs appear one by one.
import { heartBurst } from '../lib/fx.js';

const HOLD_MS = 1200;
const RING = 245; // circumference of the progress ring (r = 39)

export function mount(el, { config, music, next }) {
  const L = config.letter;
  el.classList.add('letter');
  el.innerHTML = `
    <div class="envelope">
      <div class="envelope__body"></div>
      <div class="envelope__flap"></div>
      <div class="envelope__seal">💌</div>
    </div>
    <button type="button" class="hold-btn" aria-label="${L.hold}">
      <svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="39"/></svg>💗
    </button>
    <p class="muted">${L.hold}</p>`;

  const envelope = el.querySelector('.envelope');
  const holdBtn = el.querySelector('.hold-btn');
  const ring = holdBtn.querySelector('circle');
  let start = 0;
  let raf = 0;
  let opened = false;

  const setRing = (p) => { ring.style.strokeDashoffset = String(RING * (1 - p)); };

  const tick = () => {
    const p = Math.min(1, (performance.now() - start) / HOLD_MS);
    setRing(p);
    if (p >= 1) return open();
    raf = requestAnimationFrame(tick);
  };

  const press = (e) => {
    if (opened) return;
    e.preventDefault();
    holdBtn.setPointerCapture?.(e.pointerId);
    start = performance.now();
    navigator.vibrate?.(15);
    raf = requestAnimationFrame(tick);
  };

  const release = () => {
    if (opened) return;
    cancelAnimationFrame(raf);
    setRing(0);
  };

  function open() {
    opened = true;
    navigator.vibrate?.([20, 30, 60]);
    music.chime();
    envelope.classList.add('is-open');
    const r = envelope.getBoundingClientRect();
    heartBurst(r.left + r.width / 2, r.top + r.height / 3, 16);
    setTimeout(showPaper, 900);
  }

  function showPaper() {
    const paper = document.createElement('article');
    paper.className = 'paper';
    paper.innerHTML = `
      <p class="script" style="opacity:1;animation:none">${L.greeting}</p>
      ${L.paragraphs.map((p, i) => `<p style="animation-delay:${0.8 + i * 1.4}s">${p}</p>`).join('')}
      <p class="signature" style="animation-delay:${0.8 + L.paragraphs.length * 1.4}s">${config.signature}</p>
      <div class="letter__end">
        <p class="script" style="animation-delay:${1.6 + L.paragraphs.length * 1.4}s">${L.finale} 💗</p>
        <button type="button" class="btn" style="animation:rise-in .8s ${2.4 + L.paragraphs.length * 1.4}s both">${L.nextCta} <span aria-hidden="true">→</span></button>
      </div>`;
    paper.querySelector('.btn').addEventListener('click', next, { once: true });
    el.append(paper);
    progress?.classList.add('is-hidden'); // the fixed progress bar would float over the text while scrolling
  }

  const progress = document.querySelector('.progress');
  holdBtn.addEventListener('pointerdown', press);
  holdBtn.addEventListener('pointerup', release);
  holdBtn.addEventListener('pointercancel', release);
  holdBtn.addEventListener('contextmenu', (e) => e.preventDefault());

  return () => {
    cancelAnimationFrame(raf);
    progress?.classList.remove('is-hidden');
  };
}
