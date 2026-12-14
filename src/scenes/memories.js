// Floating hearts, each one hides a memory (photo + text) — idea from "bouquet".
import { heartBurst, nextButton } from '../lib/fx.js';

const HEART_EMOJI = ['💗', '💖', '💝', '❤️', '💕', '💘'];

/** Spreads n points over the field in a loose zig-zag so hearts never overlap. */
function layout(n) {
  return Array.from({ length: n }, (_, i) => ({
    x: n === 1 ? 50 : 22 + (i % 2) * 56 + (Math.random() - 0.5) * 10,
    y: 12 + (i * 76) / Math.max(1, n - 1) + (Math.random() - 0.5) * 4,
  }));
}

export function mount(el, { config, music, next }) {
  const { items, title, hint } = config.memories;
  el.classList.add('memories');
  el.innerHTML = `
    <div class="overlay-text">
      <h2 class="title">${title}</h2>
      <p class="muted">${hint} · <span class="memories__count">0/${items.length}</span></p>
    </div>
    <div class="memories__field"></div>`;

  const field = el.querySelector('.memories__field');
  const count = el.querySelector('.memories__count');
  const opened = new Set();

  layout(items.length).forEach((pos, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'memory-heart';
    btn.dataset.index = String(i);
    btn.textContent = HEART_EMOJI[i % HEART_EMOJI.length];
    btn.setAttribute('aria-label', items[i].title);
    btn.style.left = `${pos.x}%`;
    btn.style.top = `${pos.y}%`;
    btn.style.animationDelay = `${-i * 0.7}s`;
    field.append(btn);
  });

  // Decode photos ahead of time so the polaroid appears instantly.
  items.forEach((m) => { const img = new Image(); img.decoding = 'async'; img.src = m.photo; });

  function openMemory(i, btn) {
    const m = items[i];
    const r = btn.getBoundingClientRect();
    heartBurst(r.left + r.width / 2, r.top + r.height / 2, 8);
    music.chime();

    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
      <figure class="polaroid">
        <img class="polaroid__photo" alt="" decoding="async" />
        <figcaption>
          <time>${m.date}</time>
          <h3>${m.title}</h3>
          <p>${m.text}</p>
        </figcaption>
      </figure>`;
    const img = modal.querySelector('img');
    img.onerror = () => {
      const ph = document.createElement('div');
      ph.className = 'polaroid__photo';
      ph.textContent = '📷';
      img.replaceWith(ph);
    };
    img.src = m.photo;
    modal.addEventListener('click', () => {
      modal.remove();
      btn.classList.add('is-open');
      opened.add(i);
      count.textContent = `${opened.size}/${items.length}`;
      if (opened.size === items.length && !el.querySelector('.btn--next')) {
        el.append(nextButton(config.ui.next, next));
      }
    }, { once: true });
    document.body.append(modal);
  }

  const onClick = (e) => {
    const btn = e.target.closest('.memory-heart');
    if (btn) openMemory(Number(btn.dataset.index), btn);
  };
  field.addEventListener('click', onClick);

  return () => {
    field.removeEventListener('click', onClick);
    document.querySelectorAll('.modal').forEach((m) => m.remove());
  };
}
