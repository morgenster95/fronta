// Scéna „balíčky v zákopu“ pro reel share1 (20. 12. 2026): dva zákopy (Hegemonie, Concord) kreslené v kódu v pixelové mřížce hry (plátno 135×240, ×8),
// sprity vojáků ze hry 1:1 (chůze a stání), balíček z hnědého papíru s provázkem kreslený po pixelech v cílové velikosti (14×10 px ≈ 80×58 cm). Paleta Trench-24.
import { off } from './cinema.js';
import { loadImage } from './assets.js';

const W = 135, H = 240;
const P = { ink: '#0e0d0c', dark: '#1c1a17', mud0: '#2b2722', mud1: '#3d3730', mud2: '#524a3f', mud3: '#6b6152', sand: '#857a68', bone: '#a39782', pale: '#c4b8a0', white: '#e3d9c3',
  steel: '#666d70', grey: '#8a9295', rust: '#7e3b2a', fire: '#a85a36', gold: '#d98f3f', yellow: '#c9c26a', olive: '#6f7148' };
const B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const by = (x, y) => (B[y & 3][x & 3] + 0.5) / 16;
const hash = (x, y, s = 0) => { let n = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const load = (s) => loadImage(s).catch(() => null);
const toCanvas = (img) => { if (!img) return null; const o = off(img.width, img.height); o.getContext('2d').drawImage(img, 0, 0); return o; };
const flipped = (c) => { if (!c) return null; const o = off(c.width, c.height), g = o.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return o; };
function footOf(c) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let y = c.height - 1; y >= 0; y--) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 40) return y + 1; return c.height; }

export async function makeShareScenes() {
  const art = off(W, H), g = art.getContext('2d');
  g.imageSmoothingEnabled = false;
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const walk = {};
  for (const [f, d] of [['hegemony', 'east'], ['concord', 'west']]) walk[f] = (await Promise.all([...Array(8).keys()].map((i) => load(`/assets/soldiers/${f}@walk_${d}_${i}.png`)))).filter(Boolean).map(toCanvas);
  const idle = {}, salute = {};
  for (const f of ['hegemony', 'concord']) {
    idle[f] = (await Promise.all([...Array(8).keys()].map((i) => load(`/assets/soldiers/${f}@idle_south_${i}.png`)))).filter(Boolean).map(toCanvas);
    salute[f] = (await Promise.all([...Array(8).keys()].map((i) => load(`/assets/soldiers/${f}@salute_south_${i}.png`)))).filter(Boolean).map(toCanvas);
  }
  const feet = new Map();
  const put = (c, cx, foot) => { if (!c) return; if (!feet.has(c)) feet.set(c, footOf(c)); g.drawImage(c, Math.round(cx - c.width / 2), Math.round(foot - feet.get(c))); };

  // balíček: hnědý papír, provázek do kříže, štítek; 14×10 px, světlo shora zleva
  const parcel = (x, y, v = 0) => {
    px(P.ink, x, y, 14, 10);
    px(P.bone, x + 1, y + 1, 12, 8); px(P.pale, x + 1, y + 1, 12, 1); px(P.pale, x + 1, y + 1, 1, 8);
    px(P.sand, x + 1, y + 8, 12, 1); px(P.sand, x + 12, y + 2, 1, 7); px(P.mud3, x + 10, y + 3, 2, 4);
    px(P.rust, x + 6, y + 1, 1, 8); px(P.rust, x + 1, y + 4, 12, 1); px(P.fire, x + 6, y + 4, 1, 1);
    if (v % 2) { px(P.white, x + 2, y + 2, 3, 2); px(P.ink, x + 3, y + 3, 1, 1); } else { px(P.white, x + 8, y + 5, 3, 2); px(P.ink, x + 9, y + 6, 1, 1); }
    px(P.gold, x + 6, y + 0, 1, 1);
  };

  // zákop (pásek 130 px široký × 62 px vysoký): sníh na okraji, pytle, hliněná stěna, rošt z prken
  const strip = (y0, side) => {
    const sky = (x, y) => px(hash(x, y, 4) > 0.5 ? P.mud2 : P.mud1, x, y);
    for (let y = 0; y < 62; y++) for (let x = 0; x < W; x++) {
      const yy = y0 + y; let c;
      if (y < 3) c = (y === 0 ? P.white : by(x, y) < 0.5 ? P.pale : P.white);
      else if (y < 15) { // val z pytlů: kulaté pytle s odlesky, nestejně velké, sníh navrchu
        const row = (y - 3) / 4 | 0, ox = row % 2 ? 5 : 0, lx = (x + ox) % 11, ly = (y - 3) & 3, id = ((x + ox) / 11 | 0) + row * 7;
        const corner = (lx === 0 || lx === 10) && (ly === 0 || ly === 3);
        c = corner || lx === 0 || ly === 3 ? P.mud1 : (ly === 0 ? P.pale : (lx < 4 && ly === 1 ? P.pale : hash(id, 1, 5) > 0.5 ? P.bone : P.sand));
        if (y > 12) c = P.mud0;
        if (y < 5 && by(x, y) < 0.35) c = P.white;
      } else if (y < 33) { // stěna zákopu: svislá prkna s trámem
        const pl = (x / 5 | 0), seam = x % 5 === 0;
        c = seam ? P.mud0 : (hash(pl, 2, 6) > 0.5 ? P.mud2 : P.mud3);
        if (!seam && by(x, y) < 0.18 && hash(x, y, 7) > 0.5) c = P.mud1;
        if (y === 15 || y === 16) c = P.mud1; if (y === 31 || y === 32) c = P.mud1;
      } else { // dno zákopu: tmavé bláto, uprostřed rošt z prken
        c = by(x, y) < 0.4 + 0.25 * hash(x >> 1, y >> 1, 9) ? P.mud0 : P.mud1;
        if (y >= 48 && y < 56) { const r = (y - 48) >> 1; c = ((y - 48) & 1) === 1 ? P.mud1 : (((x + r * 5) % 13) === 0 ? P.ink : (r % 2 ? P.sand : P.bone)); if (y === 48) c = P.pale; }
        if (y === 56) c = P.ink;
      }
      px(c, x, yy);
    }
    px(P.ink, 0, y0 + 14, W, 1); px(P.ink, 0, y0 + 33, W, 1); px(P.ink, 0, y0 + 61, W, 1);
    // lucerna na stěně a police s lahví (drobný detail)
    const lx = side ? 14 : 118; px(P.ink, lx, y0 + 18, 5, 7); px(P.gold, lx + 1, y0 + 19, 3, 4); px(P.yellow, lx + 2, y0 + 20, 1, 2); px(P.ink, lx + 2, y0 + 16, 1, 2);
    return y0 + 52;
  };
  // pozice vojáků a balíčků: Hegemonie jde zleva doprava, Concord zprava doleva; balíček u nohou před vojákem
  const X_H = [84, 56, 28], X_C = X_H.map((x) => W - x);
  const Y0 = [58, 122];
  const FOOT = Y0.map((y) => y + 52);
  const lerp = (a, b, u) => a + (b - a) * u;

  // stojící voják: jen idle (čelem k divákovi), občas salut nebo cigareta (kouř a žhavý konec kreslené v kódu); žádné otáčení na bok
  const standing = (f, x, foot, side, i, t) => {
    const kind = (i + side) % 3, cyc = 12, ph = (t + side * 3.7 + i * 4.3) % cyc;
    if (kind === 0 && ph > 5 && ph < 6.7 && salute[f].length) { put(salute[f][Math.min(7, Math.floor((ph - 5) * 8 / 1.7))], x, foot); return; }
    put(idle[f][Math.floor(t * 3 + i) % idle[f].length], x, foot);
    if (kind === 1 && ph > 4 && ph < 10) {
      const cx = Math.round(x), my = foot - 24, a = clamp01((10 - ph) / 0.8) * clamp01((ph - 4) / 0.4);
      px(P.pale, cx + 1, my, 3, 1); px(ph % 1.6 < 0.9 ? P.fire : P.gold, cx + 4, my, 1, 1);
      for (let k = 0; k < 6; k++) { const u = ((t * 5 + k * 2.7) % 16), yy = my - 1 - u, xx = cx + 4 + Math.round(Math.sin(u * 0.6 + k) * 2 + u * 0.12); if (a > 0.3 && yy > my - 15) px(u > 9 ? P.mud3 : P.grey, xx, yy); }
    }
  };

  // t = čas v sekci, o.drops = časy dopadu balíčků, o.full = vše hotové (druhá půlka příběhu)
  const trench = (t, o = {}) => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H);
    Y0.forEach((y0, side) => strip(y0, side));
    const drops = o.drops || [];
    [0, 1].forEach((side) => {
      const f = side ? 'concord' : 'hegemony', xs = side ? X_C : X_H, dir = side ? -1 : 1, foot = FOOT[side];
      // nejdřív balíčky (pod vojáky), pak vojáci
      drops.forEach((dt, i) => { const u = (t - dt) / 0.45; if (u < 0) return; const gx = xs[i] + dir * 14 - 7, gy = foot - 8, fall = u < 1 ? (1 - u) * (1 - u) * 18 : 0; parcel(gx, gy - Math.round(fall), i + side); if (u >= 1 && u < 1.5) { px(P.white, gx - 2, gy + 8, 1, 1); px(P.white, gx + 15, gy + 8, 1, 1); px(P.pale, gx - 3, gy + 6, 1, 1); px(P.pale, gx + 16, gy + 6, 1, 1); } });
      drops.forEach((dt, i) => {
        const w0 = dt - 1.25, u = clamp01((t - w0) / 1.0); if (t < w0 || !walk[f].length) return;
        const x = lerp(side ? W + 18 : -18, xs[i], u);
        if (u < 1) put(walk[f][Math.floor(t * 9) % walk[f].length], x, foot);
        else standing(f, x, foot, side, i, t);
      });
    });
    // sníh přes celou scénu
    for (let i = 0; i < 46; i++) { const x = (hash(i, 1, 40) * W - t * 2.5 + W * 4) % W, y = ((t * (10 + hash(i, 3, 40) * 8) + hash(i, 2, 40) * H) % H); px(P.white, x, y, 1, 1); }
    return {};
  };
  return { art, trench, W, H, Y0, X_H, X_C, FOOT };
}
