// Generates the PWA icons (a glowing heart on the night background) as PNG files,
// with no dependencies: the heart is rasterized with 4x4 supersampling and
// encoded with node:zlib. Run: npm run icons
import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const BG = [18, 6, 12];
const TOP = [255, 143, 171];
const BOTTOM = [201, 24, 74];

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
};

function encodePng(size, rgb) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 2, 0, 0, 0], 8); // 8-bit RGB
  const raw = Buffer.alloc(size * (size * 3 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0; // filter: none
    rgb.copy(raw, y * (size * 3 + 1) + 1, y * size * 3, (y + 1) * size * 3);
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// Classic implicit heart: (x² + y² − 1)³ − x²·y³ ≤ 0
const inHeart = (x, y) => (x * x + y * y - 1) ** 3 - x * x * y ** 3 <= 0;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** `scale` is the heart size relative to the icon (smaller for maskable safe zone). */
function drawIcon(size, scale) {
  const rgb = Buffer.alloc(size * size * 3);
  const SS = 4;
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let cover = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const x = ((px + (sx + 0.5) / SS) / size - 0.5) * (2.6 / scale);
          const y = -((py + (sy + 0.5) / SS) / size - 0.54) * (2.6 / scale);
          if (inHeart(x, y)) cover++;
        }
      }
      const t = cover / (SS * SS);
      const v = py / size;
      // soft pink glow around the heart
      const dx = px / size - 0.5;
      const dy = py / size - 0.5;
      const glow = Math.max(0, 0.35 - Math.hypot(dx, dy)) * 0.9;
      const bg = mix(BG, BOTTOM, glow);
      const fg = mix(TOP, BOTTOM, Math.min(1, Math.max(0, (v - 0.25) / 0.55)));
      const c = mix(bg, fg, t);
      rgb.set(c.map(Math.round), (py * size + px) * 3);
    }
  }
  return encodePng(size, rgb);
}

mkdirSync('public/icons', { recursive: true });
const outputs = [
  ['icon-192.png', 192, 0.62],
  ['icon-512.png', 512, 0.62],
  ['icon-maskable-512.png', 512, 0.46],
  ['apple-touch-icon.png', 180, 0.62],
];
for (const [name, size, scale] of outputs) {
  writeFileSync(`public/icons/${name}`, drawIcon(size, scale));
  console.log(`public/icons/${name}`);
}
