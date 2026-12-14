# Birthday gift 💗

A mobile-first birthday experience in six steps:

1. **Lock** — she types a PIN (a date that means something to you two).
2. **Garden** — every tap plants a flower that grows, with fireflies and love notes.
3. **Memories** — floating hearts; each one opens a polaroid with a photo and a note.
4. **Rose** — a 3D rose blooms on screen; she can spin it with a finger.
5. **Cake** — she blows into the microphone and the candles go out one by one.
6. **Letter** — press and hold to open the envelope; the letter unfolds.

Built with Vite + vanilla JS. three.js is loaded only for the rose and the cake.
First load is ~8 KB of JS (gzip); the 3D chunk (~178 KB gzip) is prefetched in the background.

## Personalize

Everything personal lives in **`src/config.js`**: her name, your signature, PIN and hint,
the date you started dating, garden notes, memories and the letter.

- **Photos:** `public/photos/1.jpg` … `5.jpg` (see `public/photos/README.txt`).
  Keep each under ~300 KB (portrait, ~1080 px wide). https://squoosh.app works well.
- **Your song (optional):** put an mp3 in `public/music/` and set `songUrl`.
  Without it, soft ambient music is generated in the browser.

## Run it

```bash
npm install
npm run dev        # https://localhost:5173 and https://<your-lan-ip>:5173
npm test           # unit tests for PIN, blow detection and date logic
npm run build      # production build in dist/
```

While developing, `?scene=N` (0–5) jumps straight to a scene. It is disabled in production builds.

### Test it on the phone

`npm run dev` prints a **Network** URL. Open it on the phone (same Wi-Fi), accept the
self-signed certificate warning, and go through the flow.

**The microphone needs HTTPS.** Browsers block mic access on plain `http://` pages, which is
why the dev server uses a self-signed certificate. When you publish the site, use a host
that serves HTTPS (GitHub Pages, Netlify, Vercel, Cloudflare Pages all do).
If the mic is denied or does not react, after a few seconds she can tap the candles instead.

## Performance notes (Galaxy S25)

- Canvas and WebGL render at most at 2x pixel density (the S25 reports ~3x; 2x looks the same and is ~2.25x cheaper).
- Only one WebGL context exists at a time; each 3D scene frees its GPU memory when it ends.
- Animation loops pause when the tab is hidden.
- The garden caps the number of flowers and uses gradients instead of costly canvas shadows.
- `prefers-reduced-motion` is respected.

## Credits

Ideas adapted from the sibling projects in this folder (GirlFriendBirthdayWebsite, infinite-garden,
for-her, bouquet). The cake model `public/models/cake.glb` comes from GirlFriendBirthdayWebsite.
