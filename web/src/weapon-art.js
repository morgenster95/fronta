// Rodová puška na kartě vojáka: sprite z PixelLabu (web/public/assets/weapons) + zářezy kills kreslené v kódu (tally po pěti).
// Zářezy sledují sklon pažby (svislý posun podél osy pažby) a kreslí se jen tam, kde je celé místo uvnitř spritu (nic nepřečuje přes okraj).
import { BASE } from './assets.js';
const NAMES = [['brown', 'grey', 'rust', 'black'], ['beech', 'ash', 'olive', 'walnut']]; // [Hegemonie, Concord]
const INK = '#0e0d0c', BONE = '#e3d9c3';
const lum = (r, g, b) => 0.3 * r + 0.59 * g + 0.11 * b;
const cache = new Map();
const load = (url) => cache.get(url) || cache.set(url, new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = no; i.src = url; })).get(url);

const GW = 8, GH = 5; // skupina po pěti: 4 čárky + šikmá přes ně
// pixely skupiny `n` ve tvaru [u, v] vůči levému hornímu rohu; čárky jsou lehce nakloněné (horní konec o 1 px vpravo)
function groupPixels(n) {
  const p = [];
  for (let k = 0; k < Math.min(n, 4); k++) for (let v = 0; v < GH; v++) p.push([k * 2 + (v < 2 ? 1 : 0), v]);
  if (n === 5) for (let i = 0; i < 8; i++) p.push([i, GH - 1 - Math.round(i * (GH - 1) / 7)]);
  return p;
}
// pozice skupin: kolem osy pažby (lineární průběh středu), řady nad sebou; pozice, kam skupina celá nevejde, se vynechají
function slots(a, w, h) {
  const opaque = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 0;
  const xs = [], cs = [];
  for (let x = 14; x < Math.min(70, w); x++) {
    let t = -1, b = -1; for (let y = 0; y < h; y++) if (opaque(x, y)) { if (t < 0) t = y; b = y; }
    if (t >= 0 && b - t >= 10) { xs.push(x); cs.push((t + b) / 2); }
  }
  if (xs.length < 12) return [];
  const n = xs.length, mx = xs.reduce((s, v) => s + v, 0) / n, my = cs.reduce((s, v) => s + v, 0) / n;
  let sxy = 0, sxx = 0; for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (cs[i] - my); sxx += (xs[i] - mx) ** 2; }
  const k = sxx ? sxy / sxx : 0, y0 = my - k * mx;
  const out = [];
  for (const v of [-10, -3, 4, 11]) for (let x = xs[0] + 2; x + GW < Math.min(xs[n - 1], 58); x += GW + 2) {
    const yc = Math.round(y0 + k * x + v - GH / 2);
    let ok = true;
    for (let u = -2; u <= GW + 1 && ok; u++) for (let vv = -1; vv <= GH && ok; vv++) if (!opaque(x + u, Math.round(y0 + k * (x + u) + v - GH / 2) + vv)) ok = false;
    if (ok) out.push({ x, y: yc, dy: (u) => Math.round(y0 + k * (x + u) + v - GH / 2) - yc });
  }
  return out;
}

// vrátí počet zářezů, které se vešly (zbytek je „+N“ v textu)
export async function drawWeapon(canvas, faction, variant, kills) {
  const nm = NAMES[faction === 0 ? 0 : 1][variant % 4];
  const img = await load(`${BASE}/assets/weapons/${faction === 0 ? 'heg' : 'con'}_${nm}.png`);
  const w = img.width, h = img.height;
  canvas.width = w; canvas.height = h;
  const c = canvas.getContext('2d', { willReadFrequently: true });
  c.imageSmoothingEnabled = false; c.drawImage(img, 0, 0);
  const a = c.getImageData(0, 0, w, h).data;
  const sl = slots(a, w, h);
  let shown = 0;
  for (let g = 0, left = kills; left > 0 && g < sl.length; g++) {
    const n = Math.min(5, left), s = sl[g];
    const i = ((s.y + 2) * w + s.x + 1) * 4;
    c.fillStyle = lum(a[i], a[i + 1], a[i + 2]) < 110 ? BONE : INK;
    for (const [u, v] of groupPixels(n)) c.fillRect(s.x + u, s.y + v + s.dy(u), 1, 1);
    left -= n; shown += n;
  }
  canvas.dataset.capacity = String(sl.length * 5);
  return shown;
}
