# Para Choti 💗

A birthday gift for Charlotte ("Choti") on her 19th birthday.

A mobile-first birthday experience in seven steps, installable as a PWA:

1. **Lock** — she types a PIN (her birthday, DDMM).
2. **Garden** — every tap plants a flower that grows, with fireflies and love notes.
3. **Memories** — floating hearts; each one opens a polaroid with a photo and a note.
4. **Rose** — a 3D rose blooms on screen; she can spin it with a finger.
5. **Cake** — one candle per year (`age` in the config); she blows into the microphone and they go out.
6. **Letter** — press and hold to open the envelope; the letter unfolds.
7. **Finale** — light particles form her age, then her nickname, then a beating heart with fireworks (tap the sky
   to launch more). Then three birthday coupons she flips and screenshots to redeem in real life.

Built with Vite + vanilla JS. three.js is loaded only for the rose and the cake.
First load is ~8 KB of JS (gzip); the 3D chunk (~178 KB gzip) is prefetched in the background.

## Personalize

Everything personal lives in **`src/config.js`**: her name, your signature, PIN and hint,
her age, the date you started dating, garden notes, memories, the letter and the finale coupons.

- **Photos:** `public/photos/1.webp` … `5.webp` (see `public/photos/README.txt`).
  They ship with themed illustrations; replace them with real photos as WEBP,
  portrait 4:5 (1080×1350), under ~300 KB each. https://squoosh.app exports WEBP.
- **Song:** copy the mp3 to `public/music/so-high-school.mp3` (the name `songUrl` expects).
  If the file is missing, soft ambient music is generated in the browser instead.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173 and http://<your-lan-ip>:5173
npm test           # unit tests: PIN, blow detection, dates, candle layout
npm run build      # production build + service worker in dist/
npm run icons      # regenerate the PWA icons in public/icons
```

While developing, `?scene=N` (0–6) jumps straight to a scene. It is disabled in production builds.

### Test it on the phone

`npm run dev` prints a **Network** URL. Open it on the phone (same Wi-Fi) to check the flow and layout.

**The microphone only works on HTTPS** (or localhost). On the LAN URL the browser blocks it, so
the cake falls back to "tap the candles" there. Test the real blow on the Vercel deployment.

## Deploy (Vercel)

Import the repository in Vercel; it detects Vite automatically (build `npm run build`, output `dist`).
Vercel serves HTTPS, so the microphone and the PWA install prompt both work there.

On her phone: open the link, then **Add to Home screen**. It installs as "Para Choti" with the heart icon,
opens full screen, and after the first visit works offline (the song, photos and cake model are precached).

## Performance notes (Galaxy S25)

- Canvas and WebGL render at most at 2x pixel density (the S25 reports ~3x; 2x looks the same and is ~2.25x cheaper).
- Only one WebGL context exists at a time; each 3D scene frees its GPU memory when it ends.
- Animation loops pause when the tab is hidden.
- The garden caps the number of flowers and uses gradients instead of costly canvas shadows.
- The finale's particle physics is frame-rate independent (the S25 screen runs at 120 Hz).
- `prefers-reduced-motion` is respected.

## Credits

Ideas adapted from the sibling projects in this folder (GirlFriendBirthdayWebsite, infinite-garden,
for-her, bouquet). The cake model `public/models/cake.glb` comes from GirlFriendBirthdayWebsite.
