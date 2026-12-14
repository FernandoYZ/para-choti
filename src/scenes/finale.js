// Finale: hundreds of light particles gather into her age ("19"), then morph
// into a beating heart with fireworks. Then three "birthday coupons" she flips
// and screenshots to redeem in real life, and a last "te amo".
import { createLoop, fitCanvas, prefersReducedMotion } from '../lib/perf.js';
import { heartBurst } from '../lib/fx.js';

const PARTICLES = 900;
const FORM_AGE_AT = 0.4; // seconds: "19"
const FORM_NAME_AT = 3.2; // her nickname in script
const FORM_HEART_AT = 6.2; // beating heart
const SHOW_COUPONS_AT = 9.5;

/** Samples filled pixels of `text` drawn big, centered at (cx, cy). */
function textTargets(text, cx, cy, size, font = '600 SIZEpx Playfair, Georgia, serif') {
  const c = document.createElement('canvas');
  c.width = Math.ceil(size * Math.max(1.6, text.length * 0.75));
  c.height = Math.ceil(size * 1.1);
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = font.replace('SIZE', size);
  g.fillText(text, c.width / 2, c.height / 2);
  const { data } = g.getImageData(0, 0, c.width, c.height);
  const pts = [];
  const step = Math.max(2, Math.round(size / 70));
  for (let y = 0; y < c.height; y += step) {
    for (let x = 0; x < c.width; x += step) {
      if (data[(y * c.width + x) * 4 + 3] > 128) pts.push({ x: cx + x - c.width / 2, y: cy + y - c.height / 2 });
    }
  }
  return pts;
}

/** Points on and inside the classic parametric heart, centered at (cx, cy). */
function heartTargets(n, cx, cy, scale) {
  return Array.from({ length: n }, (_, i) => {
    const t = Math.random() * Math.PI * 2;
    const k = i % 2 === 0 ? Math.sqrt(Math.random()) : 0.92 + Math.random() * 0.08; // fill + outline
    const x = 16 * Math.sin(t) ** 3;
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    return { x: cx + x * scale * k, y: cy - y * scale * k };
  });
}

export async function mount(el, { config, music, goTo }) {
  const F = config.finale;
  el.classList.add('finale');
  el.innerHTML = `
    <canvas class="fullscreen-canvas"></canvas>
    <div class="overlay-text finale__lines">
      ${F.lines.map((l, i) => `<p class="${i === 0 ? 'title' : 'script finale__sub'} finale__line">${l}</p>`).join('')}
      <p class="muted finale__line">${F.tapHint}</p>
    </div>
    <section class="coupons" hidden>
      <h3 class="title coupons__title">${F.couponsTitle}</h3>
      <p class="muted">${F.couponsHint}</p>
      <div class="coupons__list">
        ${F.coupons.map((c, i) => `
          <button type="button" class="coupon" data-i="${i}" aria-label="${c.title}">
            <span class="coupon__face coupon__front"><b>${c.icon}</b> Vale #${i + 1} <i>✦</i></span>
            <span class="coupon__face coupon__back"><strong>${c.title}</strong><small>${c.text}</small></span>
          </button>`).join('')}
      </div>
      <div class="coupons__end" hidden>
        <p class="muted">${F.redeem}</p>
        <p class="script">${F.closing(config.herName)} 💗</p>
        <button type="button" class="link-btn">${F.replay}</button>
      </div>
    </section>`;

  // The age is drawn with the title font: make sure it is loaded first.
  await Promise.all([
    document.fonts?.load('600 100px Playfair'),
    document.fonts?.load('100px Vibes'),
  ]).catch(() => {});

  const canvas = el.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const lines = [...el.querySelectorAll('.finale__line')];
  const coupons = el.querySelector('.coupons');
  let W = 0;
  let H = 0;
  let ageTargets = [];
  let nameTargets = [];
  let heartPts = [];
  let heartCenter = { x: 0, y: 0 };

  const particles = Array.from({ length: PARTICLES }, () => ({
    x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0,
    size: 1 + Math.random() * 1.8, hue: 335 + Math.random() * 40, tw: Math.random() * 6,
  }));
  const sparks = [];

  let phase = 'stars';
  let heartRaised = false; // the heart moves up when the coupons appear

  const aim = (targets) => {
    particles.forEach((p, i) => {
      const t = targets[(i * 7919) % targets.length]; // spread particles over all targets
      p.tx = t.x; p.ty = t.y;
    });
  };

  const layout = () => {
    ({ width: W, height: H } = fitCanvas(canvas, ctx));
    const size = Math.min(W * 0.75, H * 0.32);
    heartCenter = { x: W / 2, y: H * (heartRaised ? 0.29 : 0.37) };
    ageTargets = textTargets(String(config.age), W / 2, H * 0.4, size);
    // the nickname in the script font, sized to fit the width
    const nameSize = Math.min(H * 0.2, (W * 0.95) / Math.max(2, config.herName.length * 0.5));
    nameTargets = textTargets(config.herName, W / 2, H * 0.4, nameSize, 'SIZEpx Vibes, cursive');
    heartPts = heartTargets(PARTICLES, heartCenter.x, heartCenter.y, Math.min(W, H) * (heartRaised ? 0.015 : 0.017));
    if (phase === 'age') aim(ageTargets);
    if (phase === 'name') aim(nameTargets);
    if (phase === 'heart') aim(heartPts);
  };
  layout();
  particles.forEach((p) => { p.x = Math.random() * W; p.y = Math.random() * H; });
  window.addEventListener('resize', layout);

  function firework(x, y, count = 46) {
    const hue = 320 + Math.random() * 60;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const v = 1.5 + Math.random() * 2.5;
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, hue: hue + Math.random() * 20 });
    }
  }

  const onTap = (e) => {
    if (e.target.closest('.coupons')) return;
    firework(e.clientX - canvas.getBoundingClientRect().left, e.clientY - canvas.getBoundingClientRect().top);
    navigator.vibrate?.(12);
  };
  el.addEventListener('pointerdown', onTap);

  // Story timeline
  const show = (i) => lines[i]?.classList.add('is-in');
  const timers = [
    setTimeout(() => { phase = 'age'; aim(ageTargets); }, FORM_AGE_AT * 1000),
    setTimeout(() => show(0), 1400),
    setTimeout(() => { phase = 'name'; aim(nameTargets); music.chime(); }, FORM_NAME_AT * 1000),
    setTimeout(() => {
      phase = 'heart';
      aim(heartPts);
      navigator.vibrate?.([30, 50, 30]);
      music.chime();
    }, FORM_HEART_AT * 1000),
    setTimeout(() => show(1), (FORM_HEART_AT + 0.8) * 1000),
    setTimeout(() => show(2), (FORM_HEART_AT + 2) * 1000),
    setTimeout(() => {
      lines[lines.length - 1]?.classList.remove('is-in'); // hide the "tap the sky" hint
      heartRaised = true;
      layout();
      coupons.hidden = false;
    }, SHOW_COUPONS_AT * 1000),
  ];
  let nextAutoFirework = FORM_HEART_AT + 0.3;

  // Coupons
  const flipped = new Set();
  const onCoupon = (e) => {
    const card = e.target.closest('.coupon');
    if (!card || flipped.has(card.dataset.i)) return;
    flipped.add(card.dataset.i);
    card.classList.add('is-flipped');
    const r = card.getBoundingClientRect();
    heartBurst(r.left + r.width / 2, r.top + r.height / 2, 8);
    music.chime();
    if (flipped.size === F.coupons.length) {
      setTimeout(() => {
        el.querySelector('.coupons__end').hidden = false;
        firework(W / 2, H * 0.25, 70);
      }, 600);
    }
  };
  coupons.addEventListener('click', onCoupon);
  el.querySelector('.link-btn').addEventListener('click', () => goTo(1), { once: true });

  const reduced = prefersReducedMotion();
  const loop = createLoop((dt, t) => {
    ctx.fillStyle = `rgba(8, 2, 5, ${Math.min(1, 0.35 * dt * 60)})`; // short trails, same length at any Hz
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';

    // Physics is tuned per 60 Hz frame; scale it so 120 Hz screens (S25) look the same.
    const f = Math.min(3, dt * 60);
    const damp = 0.86 ** f;

    // heartbeat: two quick pulses per second
    const beat = phase === 'heart' && !reduced ? 1 + 0.06 * Math.max(0, Math.sin(t * 7.5)) ** 8 : 1;

    for (const p of particles) {
      if (phase === 'stars') {
        p.tw += dt * 2;
      } else {
        const tx = heartCenter.x + (p.tx - heartCenter.x) * (phase === 'heart' ? beat : 1);
        const ty = heartCenter.y + (p.ty - heartCenter.y) * (phase === 'heart' ? beat : 1);
        p.vx = (p.vx + (tx - p.x) * 0.012 * f) * damp;
        p.vy = (p.vy + (ty - p.y) * 0.012 * f) * damp;
        p.x += p.vx * f;
        p.y += p.vy * f;
      }
      const a = phase === 'stars' ? 0.3 + 0.4 * Math.abs(Math.sin(p.tw)) : 0.85;
      ctx.fillStyle = `hsla(${p.hue},100%,72%,${a})`;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }

    if (phase === 'heart') {
      nextAutoFirework -= dt;
      if (nextAutoFirework <= 0 && !reduced) {
        nextAutoFirework = 1.4 + Math.random() * 1.2;
        firework(W * (0.15 + Math.random() * 0.7), H * (0.08 + Math.random() * 0.25));
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx * f; s.y += s.vy * f; s.vy += 0.035 * f; s.vx *= 0.985 ** f; s.life -= 0.012 * f;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.fillStyle = `hsla(${s.hue},100%,70%,${s.life})`;
      ctx.fillRect(s.x, s.y, 2.2, 2.2);
    }
    ctx.globalCompositeOperation = 'source-over';
  });
  ctx.fillStyle = '#080205';
  ctx.fillRect(0, 0, W, H);
  loop.start();

  return () => {
    loop.stop();
    timers.forEach(clearTimeout);
    window.removeEventListener('resize', layout);
    el.removeEventListener('pointerdown', onTap);
    coupons.removeEventListener('click', onCoupon);
  };
}
