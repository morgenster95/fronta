// Rodová puška na kartě vojáka: sprite z PixelLabu (web/public/assets/weapons) + zářezy kills kreslené v kódu (tally po pěti).
import { BASE } from './assets.js';
const NAMES = [['brown', 'grey', 'rust', 'black'], ['beech', 'ash', 'olive', 'walnut']]; // [Hegemonie, Concord]
const INK = '#0e0d0c', BONE = '#e3d9c3';
const lum = (r, g, b) => 0.3 * r + 0.59 * g + 0.11 * b;
const cache = new Map();
const load = (url) => cache.get(url) || cache.set(url, new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = no; i.src = url; })).get(url);

// vrátí počet zářezů, které se vešly (zbytek je „+N“ v textu)
export async function drawWeapon(canvas, faction, variant, kills) {
  const nm = NAMES[faction === 0 ? 0 : 1][variant % 4];
  const img = await load(`${BASE}/assets/weapons/${faction === 0 ? 'heg' : 'con'}_${nm}.png`);
  const w = img.width, h = img.height;
  canvas.width = w; canvas.height = h;
  const c = canvas.getContext('2d', { willReadFrequently: true });
  c.imageSmoothingEnabled = false; c.drawImage(img, 0, 0);
  const px = c.getImageData(0, 0, w, h).data;
  const x0 = 16, x1 = 46;
  const ys = []; for (let y = 0; y < h; y++) { let n = 0; for (let x = x0; x < x1; x++) if (px[(y * w + x) * 4 + 3] > 0) n++; if (n >= 0.7 * (x1 - x0)) ys.push(y); }
  if (!ys.length) return 0;
  const top = ys[0] + 2, bottom = ys[ys.length - 1] - 2, perRow = Math.floor((x1 - x0) / 9);
  let shown = 0, g = 0;
  for (let left = Math.min(kills, 999); left > 0; g++) {
    const n = Math.min(5, left), r = Math.floor(g / perRow), cg = g % perRow, ox = x0 + 2 + cg * 9, oy = top + r * 7;
    if (oy + 5 > bottom) break;
    const i = ((oy + 2) * w + ox + 1) * 4;
    c.fillStyle = lum(px[i], px[i + 1], px[i + 2]) < 110 ? BONE : INK;
    for (let k = 0; k < Math.min(n, 4); k++) c.fillRect(ox + k * 2, oy, 1, 5);
    if (n === 5) { c.fillRect(ox - 1, oy + 4, 1, 1); c.fillRect(ox + 1, oy + 3, 1, 1); c.fillRect(ox + 3, oy + 2, 1, 1); c.fillRect(ox + 5, oy + 1, 1, 1); c.fillRect(ox + 7, oy, 1, 1); }
    left -= n; shown += n;
  }
  return shown;
}
