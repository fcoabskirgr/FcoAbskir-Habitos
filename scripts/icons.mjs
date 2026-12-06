// Genera los íconos de la app (PNG) a partir de un SVG con la marca Metrics Sphere.
// Uso: node scripts/icons.mjs
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const svg = (size, padded) => {
  const pad = padded ? 0.12 : 0;
  const s = 512;
  const inner = s * (1 - pad * 2);
  const cx = s / 2;
  const r = inner * 0.3;
  const circ = 2 * Math.PI * r;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${s} ${s}">
  <rect width="${s}" height="${s}" fill="#0A1A2F"/>
  <circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="#1F3A5C" stroke-width="${inner * 0.075}"/>
  <circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="#1F6FEB" stroke-width="${inner * 0.075}"
    stroke-linecap="round" stroke-dasharray="${circ * 0.78} ${circ}" transform="rotate(-90 ${cx} ${cx})"/>
  <path d="M${cx - r * 0.45} ${cx + r * 0.02} L${cx - r * 0.1} ${cx + r * 0.36} L${cx + r * 0.5} ${cx - r * 0.32}"
    fill="none" stroke="#FFFFFF" stroke-width="${inner * 0.07}" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="${cx + r * Math.cos(-Math.PI / 2 + 2 * Math.PI * 0.78)}" cy="${cx + r * Math.sin(-Math.PI / 2 + 2 * Math.PI * 0.78)}"
    r="${inner * 0.05}" fill="#2ECC71"/>
</svg>`;
};

await mkdir('public/icons', { recursive: true });
const jobs = [
  ['public/icons/apple-touch-icon.png', 180, false],
  ['public/icons/icon-192.png', 192, false],
  ['public/icons/icon-512.png', 512, false],
  ['public/icons/icon-maskable-512.png', 512, true],
];
for (const [file, size, padded] of jobs) {
  await sharp(Buffer.from(svg(size, padded))).png().toFile(file);
}
await sharp(Buffer.from(svg(64, false))).png().toFile('public/icons/favicon.png');
console.log('Íconos generados');
