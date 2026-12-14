// A procedural 3D rose that blooms on screen (idea from "for-her").
// Built from code instead of downloading a model: zero network, ~30 small meshes.
import { createStage, attachSpin } from '../lib/three-stage.js';
import { nextButton } from '../lib/fx.js';

const PETALS = 34;
const BLOOM_SECONDS = 4.5;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

/** Petal = subdivided plane bent into a cup, with the tip curling outward. */
function petalGeometry(THREE, width, height, cup, curl, colorBase, colorTip) {
  const geo = new THREE.PlaneGeometry(width, height, 10, 14);
  geo.translate(0, height / 2, 0); // hinge at the base
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const a = new THREE.Color(colorBase);
  const b = new THREE.Color(colorTip);
  const c = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const v = pos.getY(i) / height; // 0 base → 1 tip
    const u = pos.getX(i) / (width / 2); // -1 … 1
    const profile = Math.sqrt(Math.max(0, Math.sin(Math.PI * (0.1 + 0.82 * v)))); // narrow base, round top
    const x = u * (width / 2) * profile;
    let z = -cup * u * u * (width / 2) * profile; // edges wrap toward the center
    z += curl * Math.max(0, v - 0.55) ** 2 * height; // tip rolls outward
    pos.setXYZ(i, x, pos.getY(i), z);
    c.copy(a).lerp(b, Math.min(1, v * 1.2));
    colors.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

export async function mount(el, { config, next }) {
  el.classList.add('rose');
  el.innerHTML = `
    <div class="three-host"></div>
    <div class="petals"></div>
    <div class="overlay-text">
      <h2 class="title">${config.rose.title}</h2>
      <p class="script">${config.rose.text}</p>
      <p class="muted">${config.rose.hint}</p>
    </div>`;

  const host = el.querySelector('.three-host');
  const stage = createStage(host, { fov: 35, camera: [0, 0.25, 4.2] });
  const { THREE, scene, camera } = stage;

  // Warm the HTTP cache with the cake model (next scene) while the rose blooms.
  fetch(`${import.meta.env.BASE_URL}models/cake.glb`).catch(() => {});

  scene.add(new THREE.HemisphereLight('#ffd6e0', '#b0284c', 1.3));
  // fill light from the camera side: the inside of the open bloom faces up, away from the key light
  const fill = new THREE.DirectionalLight('#ffc2d1', 1.2);
  fill.position.set(0, 4, 3);
  scene.add(fill);
  const key = new THREE.DirectionalLight('#fff0f0', 2.2);
  key.position.set(2, 3, 2.5);
  const rim = new THREE.DirectionalLight('#ff4d6d', 2.5);
  rim.position.set(-2.5, 1, -2);
  scene.add(key, rim);

  const rose = new THREE.Group();
  scene.add(rose);

  // Velvet look: sheen is cheap enough on a flagship phone and sells the material.
  const petalMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.55,
    sheen: 0.8,
    // a little self-light, like sun through a petal: undersides never go pitch black
    emissive: new THREE.Color('#5a0a1e'),
    emissiveIntensity: 0.55,
    sheenRoughness: 0.35,
    sheenColor: new THREE.Color('#ff7a95'),
    side: THREE.DoubleSide,
  });

  const petals = [];
  for (let i = 0; i < PETALS; i++) {
    const t = i / (PETALS - 1); // 0 = inner bud, 1 = outer petals
    const size = 0.28 + t * 0.55;
    const geo = petalGeometry(THREE, size * 1.15, size, 0.9 - t * 0.4, 0.6 + t * 0.9, '#7a0c26', t < 0.3 ? '#c0173a' : '#e8234a');
    const mesh = new THREE.Mesh(geo, petalMat);
    const pivot = new THREE.Group();
    pivot.rotation.order = 'YXZ';
    const angle = i * GOLDEN;
    const r = 0.015 + t * 0.12;
    pivot.position.set(Math.sin(angle) * r, t * -0.06, Math.cos(angle) * r);
    pivot.rotation.y = angle;
    pivot.add(mesh);
    rose.add(pivot);
    petals.push({
      pivot,
      closed: 0.05 + t * 0.12,
      open: 0.08 + t ** 1.4 * 1.25,
      delay: (1 - t) * 0.15 + t * 0.55, // outer petals open later
    });
  }

  // Sepals, stem and a leaf
  const green = new THREE.MeshStandardMaterial({ color: '#2f6b2a', roughness: 0.7, side: THREE.DoubleSide });
  const greenVc = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65, side: THREE.DoubleSide });
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Mesh(petalGeometry(THREE, 0.16, 0.42, 0.3, 0.4, '#1f4d1d', '#3d8a35'), greenVc);
    const p = new THREE.Group();
    p.rotation.order = 'YXZ';
    p.rotation.set(2.1, (i / 5) * Math.PI * 2, 0);
    p.position.y = -0.04;
    p.add(s);
    rose.add(p);
  }
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.05, 0),
    new THREE.Vector3(0.04, -0.8, 0.02),
    new THREE.Vector3(-0.03, -1.6, 0),
    new THREE.Vector3(0.02, -2.6, 0),
  ]);
  rose.add(new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 40, 0.035, 8), green));
  const leaf = new THREE.Mesh(petalGeometry(THREE, 0.35, 0.6, 0.25, -0.2, '#1f4d1d', '#4a9a3e'), greenVc);
  const leafPivot = new THREE.Group();
  leafPivot.rotation.order = 'YXZ';
  leafPivot.rotation.set(1.0, 0.6, 0);
  leafPivot.position.set(0.03, -1.1, 0.01);
  leafPivot.add(leaf);
  rose.add(leafPivot);

  rose.position.y = 0.35;
  rose.rotation.x = 0.35; // tilt toward the camera so she sees the spiral

  // Portrait phones: the open bloom is ~2 units wide, so back the camera off
  // until that width fits the narrow horizontal field of view.
  const BLOOM_WIDTH = 2.3;
  stage.onResize((w, h) => {
    const halfTan = Math.tan((camera.fov * Math.PI) / 360) * (w / h);
    camera.position.z = Math.max(4.2, BLOOM_WIDTH / 2 / halfTan);
  });

  const spin = attachSpin(host, rose, { auto: 0.25 });

  // Falling CSS petals (compositor-only, nearly free)
  const petalsEl = el.querySelector('.petals');
  for (let i = 0; i < 14; i++) {
    const p = document.createElement('i');
    p.style.left = `${Math.random() * 100}%`;
    p.style.animationDuration = `${7 + Math.random() * 6}s`;
    p.style.animationDelay = `${-Math.random() * 12}s`;
    p.style.setProperty('--drift', `${(Math.random() - 0.5) * 160}px`);
    p.style.transform = `scale(${0.6 + Math.random() * 0.7})`;
    petalsEl.append(p);
  }

  let elapsed = 0;
  let shownNext = false;
  const smooth = (x) => x * x * (3 - 2 * x);

  stage.start((dt, t) => {
    elapsed += dt;
    const bloom = Math.min(1, elapsed / BLOOM_SECONDS);
    for (const p of petals) {
      const local = smooth(Math.min(1, Math.max(0, (bloom - p.delay * 0.6) / (1 - p.delay * 0.6))));
      p.pivot.rotation.x = p.closed + (p.open - p.closed) * local + Math.sin(t * 1.5 + p.delay * 9) * 0.01;
    }
    spin.update(dt);
    rose.position.y = 0.35 + Math.sin(t * 0.8) * 0.03;

    if (bloom >= 1 && !shownNext) {
      shownNext = true;
      const btn = nextButton(config.ui.next, next);
      if (config.rose.note) {
        const note = Object.assign(document.createElement('p'), { className: 'rose__note', textContent: config.rose.note });
        el.append(note);
        btn.style.animationDelay = '1.2s'; // let her read the note first
        btn.style.marginTop = '14px';
      }
      el.append(btn);
    }
  });

  return () => {
    spin.dispose();
    stage.dispose();
  };
}
