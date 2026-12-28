// Birthday cake in 3D: she blows into the microphone and the candles go out
// one by one (idea from GirlFriendBirthdayWebsite, rewritten without React).
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { createStage, attachSpin } from '../lib/three-stage.js';
import { rms, createBlowDetector } from '../lib/blow.js';
import { confetti, heartBurst, nextButton } from '../lib/fx.js';
import { candleLayout } from '../lib/candles.js';

const MODEL_URL = `${import.meta.env.BASE_URL}models/cake.glb`;
const PUT_OUT_EVERY_MS = 90; // a sustained blow puts out one candle per interval (19 in ~1.7 s)
const TAP_FALLBACK_AFTER_MS = 8000;

function radialTexture(THREE, rgb, alpha = 0.9) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, `rgba(${rgb},${alpha})`);
  grad.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export async function mount(el, { config, music, next }) {
  const C = config.cake;
  el.classList.add('cake');
  el.innerHTML = `
    <div class="three-host"><p class="loading">${config.ui.loading}</p></div>
    <div class="overlay-text">
      <h2 class="title">${C.title(config.herName)}</h2>
      <p class="muted">${C.hint}</p>
    </div>
    <div class="stack">
      <button type="button" class="btn js-mic">🎤 ${C.micButton}</button>
      <p class="muted js-tap" hidden>${C.tapFallback}</p>
    </div>`;

  const host = el.querySelector('.three-host');
  const micBtn = el.querySelector('.js-mic');
  const tapHint = el.querySelector('.js-tap');
  const stage = createStage(host, { fov: 35, camera: [0, 1.4, 6] });
  const { THREE, scene, camera } = stage;

  scene.add(new THREE.HemisphereLight('#fff1e6', '#3b1420', 1.4));
  const sun = new THREE.DirectionalLight('#ffffff', 1.6);
  sun.position.set(3, 5, 4);
  scene.add(sun);
  const candleLight = new THREE.PointLight('#ff9a3c', 0, 6, 1.5);
  scene.add(candleLight);

  const cake = new THREE.Group();
  scene.add(cake);
  const spin = attachSpin(host, cake, { auto: 0.15 });

  const flames = [];
  const smokes = [];
  const smokeTex = radialTexture(THREE, '230,230,230');
  const glowTex = radialTexture(THREE, '255,150,60', 0.75);
  let alive = true;
  let modelSettled = false; // loaded or failed: until then there is nothing to blow out

  stage.onResize((w, h) => {
    // keep the whole cake in frame on narrow portrait screens
    const halfTan = Math.tan((camera.fov * Math.PI) / 360) * (w / h);
    camera.position.z = Math.max(5, 1.5 / halfTan);
    camera.position.y = camera.position.z * 0.34; // a bit from above, to show all candles
    camera.lookAt(0, -0.2, 0);
  });

  /* ── model (loads in the background; the scene is visible meanwhile) ── */
  const loadModel = async () => {
    try {
      const gltf = await new GLTFLoader().loadAsync(MODEL_URL);
      if (!alive) return;
      host.querySelector('.loading')?.remove();
      const model = gltf.scene;

      // Normalize size: fit the cake to ~2.4 units wide, sitting on y = 0.
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const s = 2.4 / Math.max(size.x, size.z);
      model.scale.setScalar(s);
      const fitted = new THREE.Box3().setFromObject(model);
      const center = fitted.getCenter(new THREE.Vector3());
      model.position.set(-center.x, -fitted.min.y, -center.z);
      model.updateMatrixWorld(true);

      // Measure the model's own candles (in cake-local space, before the cake
      // starts spinning), hide them, and plant one procedural candle per year.
      const waxBoxes = [];
      model.traverse((o) => {
        if (!o.isMesh || !/wax|wick|fire/i.test(o.name)) return;
        if (/wax/i.test(o.name)) waxBoxes.push(new THREE.Box3().setFromObject(o));
        o.visible = false;
      });
      cake.add(model);
      cake.position.y = -0.9;
      buildCandles(waxBoxes, fitted);
    } catch (err) {
      console.error('Cake model failed to load', err);
      const loading = host.querySelector('.loading');
      if (loading) loading.textContent = '🎂';
    } finally {
      modelSettled = true;
    }
  };
  loadModel();

  /* ── 19 candles (one per year) ──────────── */
  function buildCandles(waxBoxes, cakeBox) {
    const avg = (fn) => waxBoxes.reduce((sum, b) => sum + fn(b), 0) / Math.max(1, waxBoxes.length);
    const size = (b) => b.getSize(new THREE.Vector3());
    const ctr = (b) => b.getCenter(new THREE.Vector3());
    // Fallbacks keep the scene usable if the model ever changes.
    const height = waxBoxes.length ? avg((b) => size(b).y) : 0.35;
    const radius = (waxBoxes.length ? avg((b) => size(b).x / 2) : 0.04) * 0.7;
    const baseY = waxBoxes.length ? avg((b) => b.min.y) : cakeBox.max.y;
    const cx = waxBoxes.length ? avg((b) => ctr(b).x) : 0;
    const cz = waxBoxes.length ? avg((b) => ctr(b).z) : 0;
    // The model's 8 candles sit in a small cluster; 19 need the whole top tier.
    const cakeWidth = cakeBox.max.x - cakeBox.min.x;
    const original = waxBoxes.length
      ? Math.max(...waxBoxes.map((b) => Math.hypot(ctr(b).x - cx, ctr(b).z - cz)))
      : 0;
    const spread = Math.max(original, cakeWidth * 0.25);

    const waxGeo = new THREE.CylinderGeometry(radius, radius, 1, 14);
    waxGeo.translate(0, 0.5, 0); // origin at the base, scaled per candle in Y
    const wickGeo = new THREE.CylinderGeometry(radius * 0.14, radius * 0.14, height * 0.12, 6);
    const waxColors = ['#f9a8d4', '#c4b5fd', '#fde68a', '#fbcfe8', '#a5f3fc'];
    const waxMats = waxColors.map((color) => new THREE.MeshStandardMaterial({ color, roughness: 0.45 }));
    const wickMat = new THREE.MeshStandardMaterial({ color: '#2b2118' });

    const flameGeo = new THREE.SphereGeometry(radius * 0.8, 12, 10);
    flameGeo.scale(1, 1.8, 1);
    // toneMapped:false keeps the flames saturated instead of washed out by ACES
    const flameMat = new THREE.MeshBasicMaterial({ color: '#ff8a1f', toneMapped: false });
    const coreMat = new THREE.MeshBasicMaterial({ color: '#fff2a8', toneMapped: false });
    const glowMat = new THREE.SpriteMaterial({
      map: glowTex,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });

    candleLayout(config.age, spread).forEach((p, i) => {
      const h = height * (0.88 + ((i * 37) % 10) / 40); // small, deterministic height variety
      const x = cx + p.x;
      const z = cz + p.z;
      const wax = new THREE.Mesh(waxGeo, waxMats[i % waxMats.length]);
      wax.scale.y = h;
      wax.position.set(x, baseY, z);
      const wick = new THREE.Mesh(wickGeo, wickMat);
      wick.position.set(x, baseY + h + height * 0.05, z);
      cake.add(wax, wick);

      const flame = new THREE.Group();
      flame.add(new THREE.Mesh(flameGeo, flameMat));
      const core = new THREE.Mesh(flameGeo, coreMat);
      core.scale.setScalar(0.5);
      core.position.y = -radius * 0.4;
      flame.add(core);
      const glow = new THREE.Sprite(glowMat);
      glow.scale.setScalar(radius * 4.5);
      flame.add(glow);
      flame.position.set(x, baseY + h + height * 0.12 + radius * 1.4, z);
      cake.add(flame);
      flames.push({ group: flame, lit: true, fade: 1, seed: Math.random() * 10 });
    });

    candleLight.position.set(cx, cake.position.y + baseY + height * 1.6, cz + 0.3);
  }

  /* ── candles ───────────────────────────── */
  const litCount = () => flames.filter((f) => f.lit).length;

  function putOutOne() {
    if (!modelSettled) return;
    const f = flames.find((x) => x.lit);
    if (!f) {
      if (!flames.length) celebrate(); // model without candles: never get stuck here
      return;
    }
    f.lit = false;
    navigator.vibrate?.(25);
    const pos = f.group.getWorldPosition(new THREE.Vector3());
    for (let i = 0; i < 3; i++) {
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false }),
      );
      sprite.position.copy(pos);
      sprite.scale.setScalar(0.12);
      scene.add(sprite);
      smokes.push({ sprite, life: 0, delay: i * 0.15, vx: (Math.random() - 0.5) * 0.15 });
    }
    if (litCount() === 0) celebrate();
  }

  let celebrated = false;
  function celebrate() {
    if (celebrated) return;
    celebrated = true;
    stopMic();
    music.duck(false);
    music.chime();
    navigator.vibrate?.([40, 60, 40, 60, 120]);
    confetti();
    heartBurst(window.innerWidth / 2, window.innerHeight * 0.4, 20);
    const stack = el.querySelector('.stack');
    stack.innerHTML = `<p class="script happy">${C.happy(config.herName, config.age)}</p>`;
    setTimeout(() => stack.append(nextButton(config.ui.next, next)), 1800);
  }

  /* ── microphone ────────────────────────── */
  let mic = null; // { stream, ctx, analyser, data }
  const detector = createBlowDetector();
  let lastPutOut = 0;
  let tapEnabled = false;
  let tapTimer = 0;

  function enableTap() {
    tapEnabled = true;
    tapHint.hidden = false;
  }

  async function startMic() {
    micBtn.disabled = true;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        // Phones filter out "noise" by default, and a blow IS noise. Turn it off.
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      if (!alive) return stream.getTracks().forEach((t) => t.stop());
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(analyser);
      mic = { stream, ctx, analyser, data: new Uint8Array(analyser.fftSize) };
      music.duck(true); // the speaker must not trigger the mic
      micBtn.textContent = `🌬️ ${C.listening}`;
      tapTimer = setTimeout(enableTap, TAP_FALLBACK_AFTER_MS);
    } catch (err) {
      console.warn('Microphone unavailable', err);
      micBtn.hidden = true;
      enableTap();
    }
  }

  function stopMic() {
    clearTimeout(tapTimer);
    if (!mic) return;
    mic.stream.getTracks().forEach((t) => t.stop());
    mic.ctx.close();
    mic = null;
  }

  micBtn.addEventListener('click', startMic);
  const onTap = () => {
    if (tapEnabled && !celebrated) putOutOne();
  };
  host.addEventListener('click', onTap);

  /* ── frame ─────────────────────────────── */
  stage.start((dt, t) => {
    spin.update(dt);

    if (mic && !celebrated) {
      mic.analyser.getByteTimeDomainData(mic.data);
      const blowing = detector.update(rms(mic.data));
      const now = performance.now();
      if (blowing && now - lastPutOut > PUT_OUT_EVERY_MS) {
        lastPutOut = now;
        putOutOne();
      }
    }

    for (const f of flames) {
      f.fade += ((f.lit ? 1 : 0) - f.fade) * Math.min(1, dt * 10);
      const flicker = 1 + Math.sin(t * 22 + f.seed) * 0.08 + Math.sin(t * 13 + f.seed * 2) * 0.06;
      f.group.scale.set(f.fade, f.fade * flicker, f.fade);
      f.group.visible = f.fade > 0.02;
    }
    candleLight.intensity = (litCount() / Math.max(1, flames.length)) * (2.2 + Math.sin(t * 17) * 0.3);

    for (let i = smokes.length - 1; i >= 0; i--) {
      const s = smokes[i];
      s.life += dt;
      const k = Math.max(0, s.life - s.delay);
      s.sprite.position.y += dt * 0.35 * (k > 0 ? 1 : 0);
      s.sprite.position.x += s.vx * dt;
      s.sprite.scale.setScalar(0.12 + k * 0.25);
      s.sprite.material.opacity = Math.max(0, 0.6 - k * 0.5);
      if (k > 1.2) {
        scene.remove(s.sprite);
        s.sprite.material.dispose();
        smokes.splice(i, 1);
      }
    }
  });

  return () => {
    alive = false;
    stopMic();
    music.duck(false);
    spin.dispose();
    host.removeEventListener('click', onTap);
    smokeTex.dispose();
    stage.dispose();
  };
}
