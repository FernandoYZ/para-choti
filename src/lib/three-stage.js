import * as THREE from 'three';
import { createLoop, getDpr } from './perf.js';

/**
 * One renderer + camera + scene bound to a host element, with a paused-when-hidden
 * loop and a dispose() that frees every GPU resource and the WebGL context itself.
 */
export function createStage(host, { fov = 40, camera: camPos = [0, 0, 5] } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(getDpr());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.05, 100);
  camera.position.set(...camPos);

  const listeners = new Set();
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    listeners.forEach((fn) => fn(w, h));
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  let onFrame = () => {};
  const loop = createLoop((dt, t) => {
    onFrame(dt, t);
    renderer.render(scene, camera);
  });

  return {
    THREE,
    renderer,
    scene,
    camera,
    onResize(fn) { listeners.add(fn); resize(); },
    start(fn) { onFrame = fn; loop.start(); },
    dispose() {
      loop.stop();
      ro.disconnect();
      scene.traverse((obj) => {
        obj.geometry?.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (!m) return;
          Object.values(m).forEach((v) => v?.isTexture && v.dispose());
          m.dispose();
        });
      });
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}

/** Simple one-finger drag to spin an object around Y, with inertia. */
export function attachSpin(el, target, { auto = 0.25 } = {}) {
  let dragging = false;
  let lastX = 0;
  let velocity = 0;
  const down = (e) => { dragging = true; lastX = e.clientX; velocity = 0; };
  const move = (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    velocity = dx * 0.01;
    target.rotation.y += velocity;
  };
  const up = () => { dragging = false; };
  el.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  return {
    update(dt) {
      if (dragging) return;
      velocity *= 0.94;
      target.rotation.y += velocity + auto * dt;
    },
    dispose() {
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    },
  };
}
