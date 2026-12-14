# para-choti (formerly birthday-gift)
Objective: one mobile-first birthday gift site combining the best moments of the sibling projects, smooth on a Galaxy S25.
Branch: feat/birthday-gift · Delivery: ask-on-risk (local only, no remote) · Test runner: vitest

## Specs
- S1: Flow of 6 steps: PIN → garden → memories in hearts → 3D rose → blow out candles → letter (approved by user: "dale hazlo").
- S2: "se usará en diseño mobile para celular" — portrait-first layout, touch input, safe areas.
- S3: "va correr en un S25, quisiera que no se ponga lento" — DPR cap 2, lazy-loaded 3D, one WebGL context at a time, RAF paused when hidden.
- S4: All personal content (name, PIN, photos, memories, letter) lives in one config file so the user can personalize it. (assumption: copy for her in neutral Spanish)
- S5: Blowing into the mic puts out the candles; tap fallback when mic is unavailable.
- S6: "no era necesario la configuración de HTTPS" — remove dev HTTPS; production on Vercel provides HTTPS.
- S7: "el PIN que sea 1912 porque esa fecha es su cumpleaños".
- S8: "agrega además la canción de fondo So High School, yo te comparto el MP3" — songUrl wired to public/music; file pending from user.
- S9: "Vas a configurarlo para que sea PWA, se va desplegar en Vercel".
- S10: "sería bueno que tenga 19 velas JAJA, es que ella cumple 19 años".
- S11: "Mejora el final, para que no solo diga 'Ver otra vez' sino haya un mejor final, te doy libertad creativa".

## Tasks
- [x] T1 S2-S4 scaffold (Vite, config, router, styles, perf utils) — inline
- [x] T2 S5 pure logic with tests: pin, blow detector, days together — inline
- [x] T3 S1 scenes: lock, garden, memories, letter — inline
- [x] T4 S1,S3,S5 3D scenes: rose (procedural), cake (glb + mic) — inline
- [x] T5 build check + docs (README: personalize, compress photos, HTTPS for mic, deploy)
- [x] T6 S6-S8 remove dev HTTPS, PIN 1912, song wiring — inline
- [x] T7 S9 PWA (manifest, icons, service worker) for Vercel — inline
- [x] T8 S10 19 procedural candles replacing the model's 8 — inline
- [x] T9 S11 new finale scene — inline

## Log
- L1 (2026-12-13): "Bro, acá hay varios repositorios que son detalles para su pareja, la verdad quiero que de todas estas inspiraciones hagas un detalle para mi enamorada. Es su cumpleaños y quisiera el mejor detalle de cada uno de eso, ¿qué opinas? Primera revisa los proyectos"
- L2 (2026-12-13): "dale hazlo, pero el detalle es que se usará en diseño mobile para celular, además de que va correr en un S25, quisiera que no se ponga lento, ¿o qué sugieres? Sé que React es algo pesado"
- L3: Decision: vanilla JS + Vite instead of React; three.js only in rose/cake chunks. Reason: S3; React itself is not the bottleneck, DPR and WebGL contexts are.
- L4: Evidence: vitest 10/10 (RED observed first: modules missing); vite build OK, entry JS 3.99 KB gzip, three chunk 178 KB gzip lazy; dev-only ?scene=N absent from dist.
- L5: Visual check: headless Edge (swiftshader) screenshots of all 6 scenes in a 384x832 iframe. Found+fixed: rose cropped in portrait (camera fit by width), washed-out flames (toneMapped:false + glow), black screen if a scene mount throws (router fallback).
- L6: Not verified: real mic blow on a physical S25, real photos. Next: user fills src/config.js + photos, tests on phone via `npm run dev` (HTTPS), then decides hosting.
- L7 (2026-12-13): "Me gusta bastante, sabes que no era necesario la configuración de HTTPS, el PIN que sea 1912 porque esa fecha es su cumpleaños, agrega además la canción de fondo So High School, yo te comparto el MP3. Vas a configurarlo para que sea PWA, se va desplegar en Vercel por eso decía que no era necesario el HTTPS. El pastel me gusta bastante, sería bueno que tenga 19 velas JAJA, es que ella cumple 19 años. Mejora el final, para que no solo diga 'Ver otra vez' sino haya un mejor final, te doy libertad creativa"
- L8: Tradeoff noted to user: without dev HTTPS the mic cannot be tested on the phone via LAN; test it on the Vercel deploy.
- L9: Evidence T6-T9: vitest 14/14 (candle layout RED observed first); build OK, PWA precache 28 entries (2.5 MB, song not yet added); 19 candles and finale verified with real-time CDP screenshots at 384x832 (age particles → heart → coupons flipped → closing).
- L10: Fixed during verification: crowded candles (spread over top tier), finale physics tied to frame rate (S25 is 120 Hz), resize not re-aiming particles, heart overlapping coupons.
- L11: Pending: user copies public/music/so-high-school.mp3, fills config + photos, deploys on Vercel, tests real mic blow there.
- L12: Song added: public/music/so-high-school.mp3 (MP3 VBR 44.1 kHz, 50.4 s edit, 1.2 MB). Verified decode in Edge (loadedmetadata 50.4 s), served as audio/mpeg, included in SW precache (29 entries, 3.7 MB).
- L13 (2026-12-13): "¿Puedes agregar un efecto para que el inicio de la canción sea suave y luego esté en su volumen normal? así es más profesional"
- L14: Song routed through a Web Audio GainNode (audio.volume is ignored on iOS): 3 s fade-in at start and on every loop, 2 s fade-out before looping, 0.5 s fades for mute and mic ducking. vitest 18/18 (RED observed first). Real Edge measurement: gain 0 -> 0.15 (1 s) -> 0.35 (2 s) -> 0.59 (3.2 s) -> 0.6, output RMS > 0.
- L15 (2026-12-13): user screenshot showed the letter paragraphs missing and a black band. Causes: rise-in keyframe has only "from", so .paper p (opacity:0) animated to opacity 0; class "finale" in the letter collided with the finale scene background; .paper p overrode .script font size. Fixed with an explicit reveal keyframe, renamed letter__end, scoped greeting size; progress bar hidden while reading. Verified by real hold (CDP mouse press 1.5 s) at 384x832 and 1280x800: 9/9 texts opacity 1, 0 black blocks.
- L16 (2026-12-14): "Bacan, mi novia se llama Charlotte, pero le digo Choti, puedes agregar más detalles, actualizar el nombre del proyecto en base a ello, por cierto, usa imágenes WEBP para cada tarjeta, ya más adelante voy a actualizar las imágenes pero al menos quisiera que se tenga algo"
- L17: NICK/NAME constants in config (Choti everywhere, Charlotte in letter and finale headline); finale adds a nickname particle phase (19 -> Choti -> heart); rose shows "Charlotte significa libre" note; project renamed para-choti (package, manifest, title, README, folder). 5 themed 1080x1350 WEBP placeholders (89-125 KB) drawn with Edge canvas. Fixed during verification: crescent cut erased the sky, polaroid image had placeholder padding/gradient, rose petal undersides rendered black (pink ground light + emissive), stray Edge profile written into public/ (deleted before commit).
