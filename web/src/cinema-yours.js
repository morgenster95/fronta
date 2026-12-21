// Filmové scény reelu „YOUR SOLDIER“ (21. 12. 2026; nábor pro nové hráče): horská vesnice Kaltmark za úsvitu (farmář z reelu o spadlém letadle jde ulicí, komentář ho
// promění ve vojáka Hegemonie) a brána výcvikového města Hardenberg (nováček projde branou, důstojník odškrtne jméno). Plátno 135×240 (×8), sprity ze hry 1:1
// (voják 32×32, postava ~30 px), budovy z art/village, rekvizity art/cine; terén kreslený v kódu paletou Trench-24 s ditheringem. Žádní duchové (alpha < 1 jen u kouře).
import { off } from './cinema.js';
import { loadImage } from './assets.js';
const civ = import.meta.glob('../../art/cine/civ_farmer_*.png', { eager: true, import: 'default' });
import cottageSrc from '../../art/village/cottage_well.png';
import cottage2Src from '../../art/village/cottage.png';
import innSrc from '../../art/village/inn.png';
import churchSrc from '../../art/village/church.png';
import lanternSrc from '../../art/cine/prop_lantern_post.png';
import fenceSrc from '../../art/cine/prop_fence.png';
import signSrc from '../../art/cine/prop_signpost.png';
import tableSrc from '../../art/cine/prop_recruit_table.png';
import boardSrc from '../../art/cine/prop_notice_board.png';
import rackSrc from '../../art/cine/prop_rifle_rack.png';
import cratesSrc from '../../art/cine/prop_crates.png';
import barrelsSrc from '../../art/cine/prop_barrels.png';

export const W = 135, H = 240;
const P = { ink: '#0e0d0c', dark: '#1c1a17', mud0: '#2b2722', mud1: '#3d3730', mud2: '#524a3f', mud3: '#6b6152', sand: '#857a68', bone: '#a39782', pale: '#c4b8a0', white: '#e3d9c3',
  steel: '#666d70', grey: '#8a9295', water: '#2a3138', navy: '#141a2c', dusk: '#4b4560', rust: '#7e3b2a', rust2: '#5c2a22', fire: '#a85a36', gold: '#d98f3f', yellow: '#c9c26a', olive: '#6f7148', olive2: '#52543a' };
const B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const by = (x, y) => (B[y & 3][x & 3] + 0.5) / 16;
const hash = (x, y, s = 0) => { let n = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const load = (s) => loadImage(s).catch(() => null);
function footOf(c) {
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  for (let y = c.height - 1; y >= 0; y--) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) return y + 1;
  return c.height;
}
const toCanvas = (img) => { if (!img) return null; const o = off(img.width, img.height); o.getContext('2d').drawImage(img, 0, 0); return o; };

export async function makeYoursScenes() {
  const art = off(W, H), g = art.getContext('2d');
  const farmer = {};
  for (const d of ['south', 'east', 'west', 'north', 'south-east', 'south-west']) farmer[d] = toCanvas(await load(civ[`../../art/cine/civ_farmer_${d}.png`]));
  const sol = (n) => load(`/assets/soldiers/${n}.png`).then(toCanvas);
  const walkE = await Promise.all([0, 1, 2, 3, 4, 5].map((i) => sol(`hegemony@walk_east_${i}`)));
  const walkN = await Promise.all([0, 1, 2, 3, 4, 5].map((i) => sol(`hegemony@walk_north_${i}`)));
  const salute = await Promise.all([0, 1, 2, 3, 4, 5, 6, 7].map((i) => sol(`hegemony@salute_south_${i}`)));
  const idleS = await sol('hegemony@idle_south_0');
  const officer = await sol('hegemony_officer_south');
  const R = {};
  for (const [k, s] of Object.entries({ cottage: cottageSrc, cottage2: cottage2Src, inn: innSrc, church: churchSrc, lantern: lanternSrc, fence: fenceSrc, sign: signSrc, table: tableSrc, board: boardSrc, rack: rackSrc, crates: cratesSrc, barrels: barrelsSrc })) R[k] = toCanvas(await load(s));
  const feet = new Map();
  const put = (c, cx, foot) => { if (!c) return; if (!feet.has(c)) feet.set(c, footOf(c)); g.drawImage(c, Math.round(cx - c.width / 2), Math.round(foot - feet.get(c))); };
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const field = (y0, y1, cols, f) => { for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) { const v = Math.max(0, Math.min(0.999, f(x, y))); const u = v * (cols.length - 1), i = Math.floor(u); px(u - i > by(x, y) ? cols[Math.min(cols.length - 1, i + 1)] : cols[i], x, y); } };
  const snow = (y0, y1, dens, seed) => { for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) { const n = vnoise(x / 9, y / 4, seed) * 0.75 + vnoise(x / 3, y / 2, seed + 7) * 0.25, th = 1 - dens; if (n > th + 0.06) px(n > th + 0.16 ? P.white : P.pale, x, y); else if (n > th && by(x, y) < 0.5) px(P.pale, x, y); } };
  const smoke = (t, x, y0, n = 4) => { for (let k = 0; k < n; k++) { const a = (t * 0.25 + k / n) % 1, cx = x + Math.sin(a * 5 + k) * 2 + a * 6, cy = y0 - a * 36, r = 2 + Math.round(a * 4); g.fillStyle = `rgba(${a < 0.35 ? '60,56,50' : '110,105,98'},${(0.5 * (1 - a)).toFixed(2)})`; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); } };
  const bob = (t, k = 6) => (Math.floor(t * k) % 2);
  const text = (s, x, y, col, size = 8) => { g.font = `${size}px Silkscreen, monospace`; g.textBaseline = 'top'; g.fillStyle = P.ink; g.fillText(s, x + 1, y + 1); g.fillStyle = col; g.fillText(s, x, y); };

  // ---- vesnice Kaltmark: mode 'farmer' (jde ulicí, pak stojí) nebo 'soldier' (salut); t = čas od začátku scény, x0 = kde farmář stojí
  const STOP = 70;
  const village = (t, mode = 'farmer', ts = 0) => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; feet.clear();
    field(0, 70, [P.navy, P.dusk, P.rust2, P.fire, P.sand], (x, y) => 0.05 + (y / 70) * 0.9 + 0.05 * hash(x >> 2, y >> 1, 3));
    // hory: dvě řady siluet s čepičkami sněhu
    for (let x = 0; x < W; x++) { const h1 = 58 - Math.round(26 * vnoise(x / 22, 1, 4) + 9 * vnoise(x / 7, 2, 5)), h2 = 66 - Math.round(14 * vnoise(x / 15, 3, 6)); px(P.mud1, x, h1, 1, 70 - h1); if (hash(x, 1, 2) > 0.1) px(P.pale, x, h1, 1, 2 + (x & 1)); px(P.mud2, x, h2, 1, 74 - h2); }
    // pás domů, ulice
    px(P.mud2, 0, 72, W, 3);
    field(75, H, [P.mud2, P.mud3, P.sand, P.pale], (x, y) => 0.12 + ((y - 75) / (H - 75)) * 0.5 + 0.1 * hash(x >> 1, y >> 2, 8));
    snow(75, H, 0.3, 4);
    put(R.church, 24, 112); put(R.cottage, 74, 112); put(R.inn, 118, 112);
    smoke(t, 76, 84); smoke(t + 1.6, 114, 82); smoke(t + 0.7, 66, 86, 3);
    px(P.mud0, 0, 113, W, 2);
    put(R.lantern, 100, 150); put(R.fence, 14, 150); put(R.fence, 34, 150);
    put(R.sign, 118, 205);
    // lidé
    const fy = 190;
    if (mode === 'farmer') {
      const x = Math.min(STOP, -10 + t * 11), moving = x < STOP;
      put(farmer[moving ? 'east' : (Math.floor(t / 1.8) % 2 ? 'south' : 'south-east')], x, fy + (moving ? bob(t, 7) : -(Math.floor(t * 1.3) % 2)));
      return { x: STOP };
    }
    const k = Math.min(7, Math.floor(ts * 9));
    put(salute[k], STOP, fy);
    return { x: STOP };
  };

  // ---- brána Hardenbergu: kamenná zeď s obloukem, otevřená vrata, lucerny, cedule; nováček přijde zleva, projde a stojí, důstojník s listinou
  const gate = (t) => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; feet.clear();
    field(0, 40, [P.dusk, P.rust2, P.fire, P.sand], (x, y) => 0.05 + (y / 40) * 0.95 + 0.05 * hash(x >> 2, y >> 1, 9));
    // kamenná zeď
    for (let y = 30; y < 150; y++) for (let x = 0; x < W; x++) { const row = Math.floor((y - 30) / 6), off2 = row & 1 ? 6 : 0, edgeX = (x + off2) % 12 === 0, edgeY = (y - 30) % 6 === 0; px(edgeX || edgeY ? P.mud1 : (hash(x >> 2, row, 3) > 0.6 ? P.mud3 : P.mud2), x, y); }
    px(P.ink, 0, 30, W, 2); px(P.pale, 0, 32, W, 1);
    // oblouk a vrata (otevřená, tma uvnitř s nádvořím)
    const ax = 67, aw = 44, ay = 66;
    for (let y = ay; y < 150; y++) for (let x = ax - aw / 2; x < ax + aw / 2; x++) { const inArch = y >= ay + 16 || ((x - ax) ** 2 / (aw / 2) ** 2 + (y - (ay + 16)) ** 2 / 256) < 1; if (inArch) px((y > ay + 6 && hash(x, y, 4) > 0.97) ? P.mud2 : P.dark, x, y); }
    for (let x = ax - aw / 2 - 2; x <= ax + aw / 2 + 1; x++) { px(P.ink, x, ay - 2 + Math.round(Math.max(0, 16 - Math.sqrt(Math.max(0, 256 - 256 * ((x - ax) / (aw / 2)) ** 2)))), 1, 1); }
    // otevřená křídla vrat po stranách
    px(P.mud1, ax - aw / 2 - 8, ay + 14, 7, 70); px(P.ink, ax - aw / 2 - 8, ay + 14, 1, 70); px(P.mud1, ax + aw / 2 + 1, ay + 14, 7, 70); px(P.ink, ax + aw / 2 + 7, ay + 14, 1, 70);
    for (let k = 0; k < 8; k++) { px(P.steel, ax - aw / 2 - 7, ay + 20 + k * 8, 5, 1); px(P.steel, ax + aw / 2 + 2, ay + 20 + k * 8, 5, 1); }
    // cedule HARDENBERG nad obloukem
    px(P.ink, 38, 44, 58, 13); px(P.mud3, 39, 45, 56, 11); text('HARDENBERG', 41, 46, P.white, 8);
    // lucerny (světlo)
    for (const lx of [22, 112]) { px(P.ink, lx - 1, 74, 4, 8); px(P.yellow, lx, 75, 2, 6); g.fillStyle = 'rgba(217,143,63,0.20)'; g.beginPath(); g.arc(lx + 1, 78, 9 + (Math.floor(t * 6) % 2), 0, 7); g.fill(); }
    // dlažba před branou
    field(150, H, [P.mud1, P.mud2, P.mud3, P.sand], (x, y) => 0.2 + ((y - 150) / 90) * 0.45 + 0.12 * hash(x >> 1, y >> 1, 6));
    for (let y = 150; y < H; y += 6) for (let x = (y / 6 & 1) * 5; x < W; x += 10) px(P.mud0, x, y, 1, 6);
    snow(150, H, 0.12, 11);
    put(R.rack, 20, 200); put(R.crates, 112, 202); put(R.barrels, 126, 214);
    put(R.table, 100, 190); put(officer, 96, 196);
    // nováček: přijde zleva po dlažbě, u stolu zastaví a zasalutuje
    const fy = 214, x = Math.min(60, -8 + t * 13), moving = x < 60;
    const fr = Math.floor(t * 8) % 6;
    if (moving) put(walkE[fr], x, fy + 0); else put(salute[Math.min(7, Math.floor((t - 6.0) * 9) + 0)] || idleS, 60, fy);
    return {};
  };
  return { art, village, gate, W, H };
}
