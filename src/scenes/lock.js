import { nextPinState } from '../lib/pin.js';
import { heartBurst } from '../lib/fx.js';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];

export function mount(el, { config, music, next }) {
  el.classList.add('lock');
  el.innerHTML = `
    <svg class="lock__heart" viewBox="0 0 100 100" aria-hidden="true">
      <defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ff8fab"/><stop offset="1" stop-color="#c9184a"/></linearGradient></defs>
      <path fill="url(#lg)" d="M50 88 C20 66 6 50 6 32 6 18 17 8 30 8c9 0 16 5 20 12 4-7 11-12 20-12 13 0 24 10 24 24 0 18-14 34-44 56z"/>
      <circle cx="50" cy="40" r="7" fill="#3b0d1c"/><path d="M46 44h8l3 18H43z" fill="#3b0d1c"/>
    </svg>
    <h1 class="title">${config.lock.title}</h1>
    <p class="muted">${config.pinHint}</p>
    <div class="pin-dots" role="status">${'<i></i>'.repeat(config.pin.length)}</div>
    <div class="keypad">
      ${KEYS.map((k) => `<button type="button" data-key="${k}" class="${k ? '' : 'is-blank'}" aria-label="${k === '⌫' ? 'Borrar' : k}">${k}</button>`).join('')}
    </div>`;

  const dots = el.querySelector('.pin-dots');
  let value = '';
  let done = false;

  const render = () => [...dots.children].forEach((d, i) => d.classList.toggle('is-on', i < value.length));

  const onKey = (e) => {
    const btn = e.target.closest('button[data-key]');
    if (!btn || done) return;
    music.start(); // first tap is the user gesture that unlocks audio on mobile
    const key = btn.dataset.key;

    if (key === '⌫') {
      value = value.slice(0, -1);
      return render();
    }

    const state = nextPinState(value, key, config.pin);
    value = state.value;
    render();

    if (state.status === 'wrong') {
      navigator.vibrate?.(120);
      dots.classList.remove('is-wrong');
      void dots.offsetWidth; // restart the shake animation
      dots.classList.add('is-wrong');
    } else if (state.status === 'ok') {
      done = true;
      music.chime();
      navigator.vibrate?.([30, 40, 30]);
      const r = el.querySelector('.lock__heart').getBoundingClientRect();
      heartBurst(r.left + r.width / 2, r.top + r.height / 2, 18);
      setTimeout(next, 900);
    }
  };

  el.addEventListener('click', onKey);
  return () => el.removeEventListener('click', onKey);
}
