// Filmová scéna Day reelu Day 36 (15. 12. 2026): „Dig in“ — řez zákopem, který se kope a opravuje (jedna scéna pro obě strany, Concord zrcadlově).
// Stejné měřítko jako hra: plátno 135×240 (×8), sprity vojáků ze hry 1:1 (lopata art/cine/anim/shovel_*.png, chůze a práce soldiers/*@walk|work_east),
// terén, jáma, pytle a drát kreslené v kódu paletou Trench-24 s ditheringem. Žádné malby z PixelLabu, žádní duchové.
import { off } from './cinema.js';
import { loadImage } from './assets.js';

const shov = import.meta.glob('../../art/cine/anim/shovel_*.png', { eager: true, import: 'default' });
const W = 135, H = 240;
const P = { ink: '#0e0d0c', dark: '#1c1a17', mud0: '#2b2722', mud1: '#3d3730', mud2: '#524a3f', mud3: '#6b6152', sand: '#857a68', bone: '#a39782', pale: '#c4b8a0', white: '#e3d9c3',
  steel: '#666d70', grey: '#8a9295', navy: '#141a2c', dusk: '#4b4560', rust: '#7e3b2a', rust2: '#5c2a22', fire: '#a85a36', gold: '#d98f3f', yellow: '#c9c26a', olive: '#6f7148', olive2: '#52543a' };
const B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const by = (x, y) => (B[y & 3][x & 3] + 0.5) / 16;
const hash = (x, y, s = 0) => { let n = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
function footOf(c) {
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  for (let y = c.height - 1; y >= 0; y--) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) return y + 1;
  return c.height;
}
const load = (s) => loadImage(s).catch(() => null);
const toCanvas = (img) => { if (!img) return null; const c = off(img.width, img.height); c.getContext('2d').drawImage(img, 0, 0); return c; };

// vrstva terénu a jámy (kreslí se jednou na stranu)
function background(seed) {
  const c = off(W, H), g = c.getContext('2d');
  const px = (col, x, y, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const field = (y0, y1, cols, f, x0 = 0, x1 = W) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const v = Math.max(0, Math.min(0.999, f(x, y))); const u = v * (cols.length - 1), i = Math.floor(u); px(u - i > by(x, y) ? cols[Math.min(cols.length - 1, i + 1)] : cols[i], x, y); } };
  const frost = (y0, y1, dens, s) => { for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) { const n = vnoise(x / 9, y / 4, s) * 0.75 + vnoise(x / 3, y / 2, s + 7) * 0.25, th = 1 - dens; if (n > th + 0.06) px(n > th + 0.16 ? P.white : P.pale, x, y); else if (n > th && (n - th) / 0.06 > by(x, y)) px(P.bone, x, y); } };
  // obloha za soumraku, na obzoru záře děl
  field(0, 64, [P.navy, P.dusk, P.rust2, P.fire], (x, y) => (y / 64) ** 1.6 * 0.95 + 0.05 * hash(x >> 1, y >> 1, seed));
  // dálka: kopce, zničené stromy a kouř
  for (let x = 0; x < W; x++) { const hy = 60 + Math.round(5 * vnoise(x / 13, 0, seed + 1)); px(P.mud0, x, hy, 1, 66 - hy); }
  for (const tx of [12, 31, 58, 83, 109, 126]) { const th = 6 + Math.round(hash(tx, 1, seed) * 5); px(P.ink, tx, 60 - th + 6, 1, th); if (hash(tx, 2, seed) > 0.4) { px(P.ink, tx - 2, 60 - th + 8, 2, 1); px(P.ink, tx + 1, 60 - th + 10, 2, 1); } }
  // pole před jámou: sníh s jinovatkou, hrbolky
  field(66, 128, [P.mud2, P.sand, P.pale, P.white], (x, y) => 0.18 + ((y - 66) / 62) * 0.62 + 0.14 * (vnoise(x / 8, y / 4, seed + 3) - 0.5) + 0.04 * hash(x, y, seed + 4));
  frost(66, 128, 0.3, seed + 9);
  // drát na tyčích v dálce (zítra ho tank rozdrtí)
  for (let x = 4; x < W; x += 15) { px(P.ink, x, 94, 1, 9); px(P.mud2, x, 94, 1, 1); }
  for (let x = 4; x < W - 1; x++) { const yy = 97 + Math.round(1.4 * Math.sin(x * 0.55)); if ((x & 1) === 0) px(P.ink, x, yy); if ((x % 5) === 2) px(P.ink, x, yy - 1); }
  // řez zemí: hlína po vrstvách, kameny, kořínky
  field(128, H, [P.mud2, P.mud1, P.mud0], (x, y) => 0.1 + ((y - 128) / 112) * 0.85 + 0.1 * (vnoise(x / 6, y / 3, seed + 5) - 0.5));
  for (let i = 0; i < 70; i++) { const x = Math.floor(hash(i, 1, seed) * W), y = 168 + Math.floor(hash(i, 2, seed) * 70); px(hash(i, 3, seed) > 0.5 ? P.mud3 : P.sand, x, y, 2, 1); }
  for (const ly of [176, 204, 226]) { for (let x = 0; x < W; x++) if (((x + ly) & 3) < 3) px(P.ink, x, ly + Math.round(1.2 * Math.sin(x / 7 + ly))); }
  // jáma: vnitřek v řezu, bedněné stěny (svislá prkna) a trámy
  const X0 = 8, X1 = 127, T = 128, F = 160;
  field(T, F + 4, [P.mud1, P.mud0, P.dark], (x, y) => 0.15 + ((y - T) / (F - T)) * 0.55 + 0.1 * hash(x >> 1, y >> 2, seed + 6), X0, X1);
  for (let x = X0; x < X1; x += 5) { px(P.mud1, x, T + 6, 4, F - T - 6); px(P.ink, x + 4, T + 6, 1, F - T - 6); px(P.mud2, x, T + 6, 1, F - T - 6); }
  px(P.ink, X0, T + 5, X1 - X0, 1); px(P.mud3, X0, T + 6, X1 - X0, 2); px(P.ink, X0, T + 8, X1 - X0, 1);
  px(P.ink, X0, F - 8, X1 - X0, 1); px(P.mud3, X0, F - 7, X1 - X0, 2); px(P.ink, X0, F - 5, X1 - X0, 1);
  for (const bx of [X0 + 22, X0 + 60, X0 + 98]) { px(P.ink, bx - 1, T + 5, 5, F - T - 4); px(P.mud2, bx, T + 5, 3, F - T - 4); px(P.mud3, bx, T + 5, 1, F - T - 4); }
  // dno: prkna, led v kalužích
  px(P.ink, X0, F, X1 - X0, 1);
  for (let x = X0; x < X1; x++) { px(((x >> 3) & 1) ? P.mud2 : P.mud1, x, F + 1, 1, 3); if ((x & 7) === 0) px(P.ink, x, F + 1, 1, 3); }
  for (const [bx, bw] of [[20, 9], [52, 12], [96, 8]]) { px(P.grey, bx, F + 1, bw, 1); px(P.white, bx + 2, F + 1, bw - 5, 1); }
  // okraje řezu
  px(P.ink, X0 - 1, T, 1, F - T + 4); px(P.ink, X1, T, 1, F - T + 4);
  px(P.ink, 0, T - 1, W, 1); // linie povrchu
  return c;
}

export async function makeDay36Scenes() {
  const canvas = off(W, H);
  const g = canvas.getContext('2d');
  const R = {};
  const frames = (urls) => Promise.all(urls.map(async (u) => toCanvas(await load(u)))).then((a) => a.filter(Boolean));
  for (const [side, key] of [['heg', 'hegemony'], ['con', 'concord']]) {
    const sh = Object.keys(shov).filter((k) => k.includes(`shovel_${key}_`)).sort().map((k) => shov[k]);
    R[side] = {
      dig: (await frames(sh)).slice(3, 9),
      walk: await frames([...Array(8).keys()].map((i) => `/assets/soldiers/${key}@walk_east_${i}.png`)),
      work: await frames([...Array(9).keys()].map((i) => `/assets/soldiers/${key}@work_east_${i}.png`)),
      bg: background(side === 'heg' ? 5 : 11),
    };
  }
  const feet = new Map();
  const put = (c, cx, foot) => { if (!c) return; if (!feet.has(c)) feet.set(c, footOf(c)); g.drawImage(c, Math.round(cx - c.width / 2), Math.round(foot - feet.get(c))); };
  const px = (col, x, y, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const bag = (x, y, w, h) => { px(P.ink, x, y, w, h); px(P.sand, x + 1, y + 1, w - 2, h - 2); px(P.pale, x + 1, y + 1, w - 2, 1); px(P.mud3, x + 1, y + h - 2, w - 2, 1); };

  // side: 'heg' | 'con' (Concord je zrcadlově); t = čas od začátku záběru
  const draw = (t, { side = 'heg' } = {}) => {
    const S = R[side];
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; feet.clear();
    if (side === 'con') g.setTransform(-1, 0, 0, 1, W, 0);
    g.drawImage(S.bg, 0, 0);
    const T = 128, F = 160;
    // vyhozená hlína na pravém okraji: s časem roste (barvy 3 tónů, nahoře sníh)
    const mh = Math.min(20, 8 + t * 0.9);
    for (let y = 0; y < mh; y++) { const half = Math.round(30 * (1 - y / (mh + 2))); for (let x = 98 - half; x < 98 + half + 4; x++) { const v = y / mh; px(((x * 3 + y * 5) & 7) < 2 ? P.mud3 : v < 0.3 ? P.sand : P.mud2, x, T - 1 - y); } }
    for (let x = 80; x < 120; x++) if (hash(x, 9, 3) > 0.6) px(P.pale, x, T - Math.round(mh) - (x & 1));
    // pytle na levém okraji: řady přibývají (kulaté, nestejně velké)
    const rows = Math.min(4, 1 + Math.floor(t / 2.4));
    for (let r = 0; r < rows; r++) for (let k = 0; k < 6; k++) { const bx = 14 + k * 8 + (r & 1) * 4, by2 = T - 5 - r * 5; if (bx + 8 < 62) bag(bx, by2, 8 - (k & 1), 5); }
    // drát opravuje voják u tyče na okraji (kladivo), nová tyč a smotek
    px(P.ink, 72, T - 12, 3, 12); px(P.mud3, 73, T - 12, 1, 12);
    for (let x = 60; x < 96; x++) { if ((x & 1) === 0) px(P.ink, x, T - 10 + Math.round(1.2 * Math.sin(x * 0.7))); }
    put(S.work[Math.floor(t * 7) % S.work.length], 66, T);
    // kopáči v jámě: lopata (snímky zvednutí a úderu), různé fáze; vyhazují hlínu na hromadu
    const diggers = [[28, 0.0], [58, 0.37], [90, 0.71]];
    for (const [dx, ph] of diggers) {
      const fr = S.dig[Math.floor(t * 5.5 + ph * 6) % S.dig.length];
      put(fr, dx, F + 3);
      for (let k = 0; k < 3; k++) { // létající hlína obloukem z lopaty na hromadu
        const p = (t * 0.9 + ph + k / 3) % 1, sx = dx + 9, mx = 96 + (k - 1) * 8 + (dx > 70 ? -6 : 0);
        const x = Math.round(sx + (mx - sx) * p), y = Math.round(F - 22 - 36 * 4 * p * (1 - p) * 0.6 + (T - (F - 22)) * p);
        px(k === 1 ? P.mud3 : P.mud2, x, y, 2, 2); if (k === 0) px(P.sand, x, y, 1, 1);
      }
    }
    // nosič: jde po okraji se zásobou (chůze ze hry, bez zastavení), předává se jinam podél linie
    const wx = ((t * 10 + 120) % (W + 60)) - 30;
    put(S.walk[Math.floor(t * 8) % S.walk.length], wx, T + 1);
    // pára od dechu (jemné světlé tečky)
    for (const [dx, ph] of diggers) { const a = (t * 0.7 + ph) % 1; if (a < 0.6) { const r = 1 + Math.floor(a * 3); px(P.pale, dx + 12 + Math.round(a * 6), F - 34 - Math.round(a * 9), r, r); } }
    g.setTransform(1, 0, 0, 1, 0, 0);
    return {};
  };
  return { canvas, draw };
}
