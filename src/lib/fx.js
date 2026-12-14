import { getDpr, prefersReducedMotion } from './perf.js';

const HEARTS = ['❤', '💗', '💖', '💕'];

/** Small burst of hearts at a screen point. Uses compositor-only animations. */
export function heartBurst(x, y, count = 10) {
  if (prefersReducedMotion()) return;
  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = 'fx-heart';
    el.textContent = HEARTS[i % HEARTS.length];
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.fontSize = `${14 + Math.random() * 16}px`;
    document.body.append(el);

    const angle = Math.random() * Math.PI * 2;
    const dist = 50 + Math.random() * 90;
    el.animate(
      [
        { transform: 'translate(-50%, -50%) scale(0.3)', opacity: 1 },
        {
          transform: `translate(calc(-50% + ${Math.cos(angle) * dist}px), calc(-50% + ${Math.sin(angle) * dist - 60}px)) scale(1) rotate(${(Math.random() - 0.5) * 60}deg)`,
          opacity: 0,
        },
      ],
      { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.3,1)' },
    ).onfinish = () => el.remove();
  }
}

/** Full-screen confetti burst on a temporary canvas, removed when finished. */
export function confetti({ duration = 3500, count = 140 } = {}) {
  if (prefersReducedMotion()) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'fx-confetti';
  document.body.append(canvas);
  const ctx = canvas.getContext('2d');
  const dpr = getDpr();
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);

  const colors = ['#ff4d6d', '#ffd27a', '#ff8fab', '#fff4ec', '#c9184a', '#ffb3c6'];
  const parts = Array.from({ length: count }, () => ({
    x: w / 2 + (Math.random() - 0.5) * 60,
    y: h * 0.45,
    vx: (Math.random() - 0.5) * 14,
    vy: -6 - Math.random() * 12,
    size: 5 + Math.random() * 7,
    rot: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.3,
    color: colors[(Math.random() * colors.length) | 0],
    heart: Math.random() < 0.25,
  }));

  const start = performance.now();
  const frame = (now) => {
    const t = now - start;
    ctx.clearRect(0, 0, w, h);
    ctx.globalAlpha = Math.max(0, 1 - Math.max(0, t - duration * 0.6) / (duration * 0.4));
    for (const p of parts) {
      p.vy += 0.32;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.heart) {
        ctx.font = `${p.size * 2}px sans-serif`;
        ctx.fillText('❤', 0, 0);
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      }
      ctx.restore();
    }
    if (t < duration) requestAnimationFrame(frame);
    else canvas.remove();
  };
  requestAnimationFrame(frame);
}

/** Creates a "next" button that fades in. */
export function nextButton(label, onClick) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn btn--next';
  btn.innerHTML = `${label} <span aria-hidden="true">→</span>`;
  btn.addEventListener('click', onClick, { once: true });
  return btn;
}
