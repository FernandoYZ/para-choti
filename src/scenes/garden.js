// Night garden: every tap plants a flower whose stem grows along a bezier curve.
// Ported and slimmed down from infinite-garden, tuned for phones:
// capped DPR, capped flower count, fewer shadows, loop paused when hidden.
import { createLoop, fitCanvas } from '../lib/perf.js';
import { nextButton } from '../lib/fx.js';
import { daysTogether } from '../lib/dates.js';

const MAX_FLOWERS = 28;
const TYPES = ['rose', 'tulip', 'sunflower', 'lily'];
const LEAVES = { rose: [0.45], tulip: [0.25, 0.45], sunflower: [0.3, 0.6], lily: [0.2, 0.55] };
const STEM = { rose: '#1b6522', tulip: '#365e47', sunflower: '#1f5a1f', lily: '#2d5e20' };

const easeOut = (t) => 1 - (1 - t) ** 3;
const bez = (p0, p1, p2, p3, t) => {
  const u = 1 - t;
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
};

export function mount(el, { config, music, next }) {
  const text = config.garden;
  el.classList.add('garden');
  el.innerHTML = `
    <canvas class="fullscreen-canvas"></canvas>
    <div class="overlay-text">
      <p class="garden__count">${text.daysLabel(daysTogether(config.togetherSince))}</p>
      <h2 class="title">${text.title}</h2>
      <p class="muted">${text.hint}</p>
    </div>`;

  const canvas = el.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  let W = 0;
  let H = 0;
  let ground = 0;
  let scale = 1;
  let stars = [];
  let fireflies = [];
  const flowers = [];
  const sparks = [];
  let planted = 0;
  let shownNext = false;

  const resize = () => {
    ({ width: W, height: H } = fitCanvas(canvas, ctx));
    ground = H * 0.97;
    scale = Math.min(1.25, Math.max(0.8, W / 400));
    stars = Array.from({ length: 90 }, () => ({
      x: Math.random() * W, y: Math.random() * H * 0.7, r: Math.random() * 1.1 + 0.2,
      p: Math.random() * 6, s: 0.6 + Math.random() * 1.4, gold: Math.random() < 0.2,
    }));
    fireflies = Array.from({ length: 18 }, () => ({
      x: Math.random() * W, y: H * (0.3 + Math.random() * 0.65),
      tx: Math.random() * W, ty: H * (0.3 + Math.random() * 0.65),
      p: Math.random() * 6, size: 1.5 + Math.random() * 2,
    }));
  };
  resize();
  window.addEventListener('resize', resize);

  function plant(x, y) {
    const type = TYPES[(Math.random() * TYPES.length) | 0];
    const size = (26 + Math.random() * 18) * scale;
    const ty = Math.min(y, ground - 110 * scale);
    const tx = Math.min(W - 30, Math.max(30, x));
    const bx = W / 2 + (tx / W - 0.5) * W * 0.55;
    const h = ground - ty;
    flowers.push({
      type, size, tx, ty, bx, by: ground,
      c1x: bx, c1y: ground - h * 0.4, c2x: tx - (tx - bx) * 0.2, c2y: ty + h * 0.4,
      thick: (2.6 + Math.random()) * scale,
      born: performance.now(), dur: 2200 + Math.random() * 1200,
      wobble: Math.random() * 6, dir: Math.random() < 0.5 ? 1 : -1,
    });
    if (flowers.length > MAX_FLOWERS) flowers.shift();
    for (let i = 0; i < 14; i++) {
      sparks.push({ x: tx, y: ty, vx: (Math.random() - 0.5) * 3, vy: -1 - Math.random() * 3, life: 1, hue: 330 + Math.random() * 40 });
    }
  }

  function floatText(x, y) {
    const msg = text.messages[(Math.random() * text.messages.length) | 0];
    const span = Object.assign(document.createElement('span'), { className: 'float-text', textContent: msg });
    span.style.left = `${Math.min(W - 90, Math.max(90, x))}px`;
    span.style.top = `${y - 40}px`;
    el.append(span);
    span.animate(
      [{ opacity: 0, translate: '0 10px' }, { opacity: 1, translate: '0 -20px', offset: 0.2 }, { opacity: 0, translate: '0 -90px' }],
      { duration: 2600, easing: 'ease-out' },
    ).onfinish = () => span.remove();
  }

  const onTap = (e) => {
    if (e.target.closest('button')) return;
    music.start();
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    plant(x, y);
    floatText(x, y);
    navigator.vibrate?.(10);
    planted++;
    if (planted >= text.flowersToContinue && !shownNext) {
      shownNext = true;
      el.append(nextButton(config.ui.next, next));
    }
  };
  el.addEventListener('pointerdown', onTap);

  // Plant a few flowers automatically so the garden is not empty at first.
  const autoTimers = [0.3, 0.5, 0.7].map((fx, i) =>
    setTimeout(() => plant(W * fx, H * (0.6 + (i % 2) * 0.08)), 500 + i * 450),
  );

  /* ── drawing ─────────────────────────── */
  function drawSky(t) {
    const bg = ctx.createRadialGradient(W / 2, H * 0.45, 10, W / 2, H * 0.35, H * 0.9);
    bg.addColorStop(0, '#221118');
    bg.addColorStop(0.45, '#0e0508');
    bg.addColorStop(1, '#000');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    for (const s of stars) {
      const a = 0.15 + 0.5 * Math.abs(Math.sin(s.p + t * s.s));
      ctx.fillStyle = s.gold ? `rgba(255,215,120,${a})` : `rgba(255,230,230,${a})`;
      ctx.fillRect(s.x, s.y, s.r * 1.6, s.r * 1.6);
    }

    const hill = ctx.createLinearGradient(0, ground - 40, 0, H);
    hill.addColorStop(0, 'rgba(30,10,16,0)');
    hill.addColorStop(1, 'rgba(40,14,20,0.9)');
    ctx.fillStyle = hill;
    ctx.fillRect(0, ground - 40, W, H);
  }

  function drawFireflies(t) {
    ctx.globalCompositeOperation = 'lighter';
    for (const f of fireflies) {
      f.x += (f.tx - f.x) * 0.004;
      f.y += (f.ty - f.y) * 0.004;
      if (Math.random() < 0.004) { f.tx = Math.random() * W; f.ty = H * (0.3 + Math.random() * 0.65); }
      const glow = 0.3 + 0.7 * Math.abs(Math.sin(f.p + t * 1.8));
      // radial gradient instead of shadowBlur: much cheaper on mobile GPUs
      const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.size * 7);
      g.addColorStop(0, `rgba(255,250,200,${0.8 * glow})`);
      g.addColorStop(0.25, `rgba(255,120,160,${0.25 * glow})`);
      g.addColorStop(1, 'rgba(255,80,120,0)');
      ctx.fillStyle = g;
      ctx.fillRect(f.x - f.size * 7, f.y - f.size * 7, f.size * 14, f.size * 14);
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawStem(f, prog) {
    ctx.beginPath();
    const steps = 36;
    for (let i = 0; i <= steps * prog; i++) {
      const s = i / steps;
      const x = bez(f.bx, f.c1x, f.c2x, f.tx, s);
      const y = bez(f.by, f.c1y, f.c2y, f.ty, s);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = STEM[f.type];
    ctx.lineWidth = f.thick;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  function drawLeaf(x, y, rot, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(size * 0.35, size * 0.28, size, 0);
    ctx.quadraticCurveTo(size * 0.35, -size * 0.28, 0, 0);
    const g = ctx.createLinearGradient(0, 0, size, 0);
    g.addColorStop(0, '#1f5a24');
    g.addColorStop(1, '#3f9a3c');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
  }

  const heads = {
    rose(s) {
      ctx.fillStyle = '#4a000c';
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-s * 0.5, -s * 0.1, -s * 0.6, -s * 0.8, -s * 0.35, -s * 1.1);
      ctx.quadraticCurveTo(0, -s * 1.05, s * 0.35, -s * 1.1);
      ctx.bezierCurveTo(s * 0.6, -s * 0.8, s * 0.5, -s * 0.1, 0, 0); ctx.fill();
      ctx.fillStyle = '#730017';
      ctx.beginPath(); ctx.moveTo(-s * 0.25, -s * 0.3); ctx.lineTo(-s * 0.25, -s * 0.95);
      ctx.quadraticCurveTo(0, -s * 1.1, s * 0.25, -s * 0.95); ctx.lineTo(s * 0.25, -s * 0.3); ctx.fill();
      ctx.fillStyle = '#a60022';
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-s * 0.5, 0, -s * 0.6, -s * 0.7, -s * 0.3, -s);
      ctx.bezierCurveTo(-s * 0.1, -s * 0.8, 0, -s * 0.5, 0, -s * 0.2); ctx.fill();
      ctx.fillStyle = '#d9002d';
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.bezierCurveTo(s * 0.5, 0, s * 0.6, -s * 0.7, s * 0.3, -s);
      ctx.bezierCurveTo(s * 0.1, -s * 0.8, 0, -s * 0.5, 0, -s * 0.2); ctx.fill();
      ctx.fillStyle = '#ff4d6d';
      ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.38);
      ctx.quadraticCurveTo(0, -s * 0.15, s * 0.3, -s * 0.38);
      ctx.quadraticCurveTo(0, s * 0.05, -s * 0.3, -s * 0.38); ctx.fill();
      ctx.fillStyle = '#1b6522';
      ctx.beginPath(); ctx.moveTo(0, s * 0.05); ctx.lineTo(-s * 0.35, -s * 0.18); ctx.lineTo(0, -s * 0.06);
      ctx.lineTo(s * 0.35, -s * 0.18); ctx.closePath(); ctx.fill();
    },
    tulip(s) {
      const g = ctx.createLinearGradient(0, -s, 0, 0);
      g.addColorStop(0, '#fce4ec'); g.addColorStop(0.35, '#f48fb1'); g.addColorStop(0.8, '#d81b60'); g.addColorStop(1, '#7a9650');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(-s * 0.1, 0);
      ctx.bezierCurveTo(-s * 0.35, -s * 0.4, -s * 0.25, -s * 0.95, 0, -s * 1.05);
      ctx.bezierCurveTo(s * 0.25, -s * 0.95, s * 0.35, -s * 0.4, s * 0.1, 0); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-s * 0.45, -s * 0.3, -s * 0.45, -s * 0.85, -s * 0.12, -s);
      ctx.bezierCurveTo(0, -s * 0.8, s * 0.1, -s * 0.3, 0, 0); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.bezierCurveTo(s * 0.45, -s * 0.3, s * 0.45, -s * 0.85, s * 0.12, -s);
      ctx.bezierCurveTo(0, -s * 0.8, -s * 0.1, -s * 0.3, 0, 0); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = s * 0.02; ctx.stroke();
    },
    sunflower(s) {
      const ring = (rad, n, col, off) => {
        ctx.fillStyle = col;
        for (let i = 0; i < n; i++) {
          ctx.save(); ctx.rotate((i / n) * Math.PI * 2 + off);
          ctx.beginPath(); ctx.moveTo(0, -rad * 0.1);
          ctx.quadraticCurveTo(rad * 0.2, -rad * 0.5, 0, -rad);
          ctx.quadraticCurveTo(-rad * 0.2, -rad * 0.5, 0, -rad * 0.1); ctx.fill();
          ctx.restore();
        }
      };
      ring(s * 0.95, 22, '#ffaa00', 0);
      ring(s * 0.85, 22, '#ffd700', Math.PI / 22);
      ctx.fillStyle = '#4a2511'; ctx.beginPath(); ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6b4412';
      for (let i = 0; i < 90; i++) {
        const r = Math.sqrt(i) * s * 0.04;
        if (r > s * 0.38) break;
        const a = i * 2.39996;
        ctx.fillRect(Math.cos(a) * r, Math.sin(a) * r, s * 0.03, s * 0.03);
      }
    },
    lily(s) {
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 0.9);
      g.addColorStop(0, '#b8e69c'); g.addColorStop(0.3, '#f5fceb'); g.addColorStop(1, '#ffffff');
      ctx.fillStyle = g;
      const petal = (rad, w) => {
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-rad * 0.3 * w, -rad * 0.3, -rad * 0.2 * w, -rad * 0.8, 0, -rad);
        ctx.bezierCurveTo(rad * 0.2 * w, -rad * 0.8, rad * 0.3 * w, -rad * 0.3, 0, 0); ctx.fill();
      };
      for (let i = 0; i < 6; i++) { ctx.save(); ctx.rotate((i * Math.PI) / 3); petal(s * (i % 2 ? 1 : 0.9), 0.9); ctx.restore(); }
      ctx.fillStyle = '#9c3d03';
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + Math.PI / 6;
        ctx.beginPath(); ctx.arc(Math.sin(a) * s * 0.45, -Math.cos(a) * s * 0.45, s * 0.05, 0, Math.PI * 2); ctx.fill();
      }
    },
  };

  function drawFlower(f, now, t) {
    const prog = easeOut(Math.min(1, (now - f.born) / f.dur));
    const stemProg = Math.min(1, prog * 1.35);
    drawStem(f, stemProg);

    LEAVES[f.type].forEach((at, i) => {
      if (stemProg < at) return;
      const lp = Math.min(1, (stemProg - at) * 4);
      const x = bez(f.bx, f.c1x, f.c2x, f.tx, at);
      const y = bez(f.by, f.c1y, f.c2y, f.ty, at);
      const side = i % 2 ? -f.dir : f.dir; // alternate sides up the stem
      drawLeaf(x, y, side > 0 ? -0.5 : Math.PI + 0.5, f.size * 0.9 * lp);
    });

    const headProg = Math.max(0, (prog - 0.45) / 0.55);
    if (headProg <= 0) return;
    // angle of the stem at its tip, so the head follows the curve
    const ang = Math.atan2(f.ty - f.c2y, f.tx - f.c2x) + Math.PI / 2;
    const wob = Math.sin(t * 1.3 + f.wobble) * 0.06;
    ctx.save();
    ctx.translate(f.tx, f.ty);
    ctx.rotate(ang * 0.4 + wob);
    heads[f.type](f.size * headProg * (f.type === 'sunflower' || f.type === 'lily' ? 1.1 : 1.3));
    ctx.restore();
  }

  function drawSparks() {
    ctx.globalCompositeOperation = 'lighter';
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.life -= 0.02;
      if (p.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.fillStyle = `hsla(${p.hue},100%,75%,${p.life})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.2 * p.life + 0.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  const loop = createLoop((dt, t) => {
    const now = performance.now();
    drawSky(t);
    for (const f of flowers) drawFlower(f, now, t);
    drawFireflies(t);
    drawSparks();
  });
  loop.start();

  return () => {
    loop.stop();
    autoTimers.forEach(clearTimeout);
    window.removeEventListener('resize', resize);
    el.removeEventListener('pointerdown', onTap);
  };
}
