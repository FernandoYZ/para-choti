# birthday-gift
Objective: one mobile-first birthday gift site combining the best moments of the sibling projects, smooth on a Galaxy S25.
Branch: feat/birthday-gift · Delivery: ask-on-risk (local only, no remote) · Test runner: vitest

## Specs
- S1: Flow of 6 steps: PIN → garden → memories in hearts → 3D rose → blow out candles → letter (approved by user: "dale hazlo").
- S2: "se usará en diseño mobile para celular" — portrait-first layout, touch input, safe areas.
- S3: "va correr en un S25, quisiera que no se ponga lento" — DPR cap 2, lazy-loaded 3D, one WebGL context at a time, RAF paused when hidden.
- S4: All personal content (name, PIN, photos, memories, letter) lives in one config file so the user can personalize it. (assumption: copy for her in neutral Spanish)
- S5: Blowing into the mic puts out the candles; tap fallback when mic is unavailable.

## Tasks
- [x] T1 S2-S4 scaffold (Vite, config, router, styles, perf utils) — inline
- [x] T2 S5 pure logic with tests: pin, blow detector, days together — inline
- [x] T3 S1 scenes: lock, garden, memories, letter — inline
- [x] T4 S1,S3,S5 3D scenes: rose (procedural), cake (glb + mic) — inline
- [x] T5 build check + docs (README: personalize, compress photos, HTTPS for mic, deploy)

## Log
- L1 (2026-12-13): "Bro, acá hay varios repositorios que son detalles para su pareja, la verdad quiero que de todas estas inspiraciones hagas un detalle para mi enamorada. Es su cumpleaños y quisiera el mejor detalle de cada uno de eso, ¿qué opinas? Primera revisa los proyectos"
- L2 (2026-12-13): "dale hazlo, pero el detalle es que se usará en diseño mobile para celular, además de que va correr en un S25, quisiera que no se ponga lento, ¿o qué sugieres? Sé que React es algo pesado"
- L3: Decision: vanilla JS + Vite instead of React; three.js only in rose/cake chunks. Reason: S3; React itself is not the bottleneck, DPR and WebGL contexts are.
- L4: Evidence: vitest 10/10 (RED observed first: modules missing); vite build OK, entry JS 3.99 KB gzip, three chunk 178 KB gzip lazy; dev-only ?scene=N absent from dist.
- L5: Visual check: headless Edge (swiftshader) screenshots of all 6 scenes in a 384x832 iframe. Found+fixed: rose cropped in portrait (camera fit by width), washed-out flames (toneMapped:false + glow), black screen if a scene mount throws (router fallback).
- L6: Not verified: real mic blow on a physical S25, real photos. Next: user fills src/config.js + photos, tests on phone via `npm run dev` (HTTPS), then decides hosting.
