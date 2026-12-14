// Filmová scéna Day reelu Day 35 (14. 12. 2026): pole u vesnice, sestřelené letadlo Concordu, korespondent Wray a farmář.
// Stejné měřítko jako hra: plátno 135×240 (×8), sprity 1:1 (farmář a Wray z PixelLabu, art/cine/civ_*_<směr>.png, 32×32, voják 30 px),
// letadlo a rekvizity ze hry 1:1, terén a vesnice kreslené v kódu paletou Trench-24 s ditheringem. Žádní duchové.
import { off } from './cinema.js';
import { loadImage } from './assets.js';
const civ = import.meta.glob('../../art/cine/civ_*_*.png', { eager: true, import: 'default' });
import fenceSrc from '../../art/cine/prop_fence.png';
import haySrc from '../../art/cine/prop_haystack.png';
import sheepSrc from '../../art/cine/prop_sheep.png';
import grazeSrc from '../../art/cine/prop_sheep_graze.png';
import lambSrc from '../../art/cine/prop_lamb.png';
import churchSrc from '../../art/village/church.png';
import farmSrc from '../../art/village/farmhouse.png';

const W = 135, H = 240;
const P = { ink: '#0e0d0c', dark: '#1c1a17', mud0: '#2b2722', mud1: '#3d3730', mud2: '#524a3f', mud3: '#6b6152', sand: '#857a68', bone: '#a39782', pale: '#c4b8a0', white: '#e3d9c3',
  steel: '#666d70', grey: '#8a9295', water: '#2a3138', navy: '#141a2c', dusk: '#4b4560', rust: '#7e3b2a', rust2: '#5c2a22', fire: '#a85a36', gold: '#d98f3f', yellow: '#c9c26a', olive: '#6f7148', olive2: '#52543a' };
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
const tint = (img, color) => { if (!img) return null; const o = off(img.width, img.height), g = o.getContext('2d'); g.drawImage(img, 0, 0); if (color) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = color; g.fillRect(0, 0, img.width, img.height); } return o; };

export async function makeDay35Scenes() {
  const canvas = off(W, H);
  const g = canvas.getContext('2d');
  const DAWN = 'rgba(110,70,40,0.10)';
  const people = {};
  for (const who of ['farmer', 'wray']) {
    people[who] = {};
    for (const d of ['south', 'east', 'north', 'west', 'north-east', 'south-east', 'north-west', 'south-west']) people[who][d] = tint(await load(civ[`../../art/cine/civ_${who}_${d}.png`]), DAWN);
  }
  const R = { fence: tint(await load(fenceSrc), DAWN), hay: tint(await load(haySrc), DAWN), sheep: tint(await load(sheepSrc), DAWN), graze: tint(await load(grazeSrc), DAWN), lamb: tint(await load(lambSrc), DAWN), tree: tint(await load('/assets/props/tree.png'), DAWN), church: tint(await load(churchSrc), DAWN), farm: tint(await load(farmSrc), DAWN), plane: tint(await load('/assets/props/plane_con_1.png'), 'rgba(14,13,12,0.18)') };
  const feet = new Map();
  const put = (c, cx, foot) => { if (!c) return; if (!feet.has(c)) feet.set(c, footOf(c)); g.drawImage(c, Math.round(cx - c.width / 2), Math.round(foot - feet.get(c))); };
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const field = (y0, y1, cols, f) => { for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) { const v = Math.max(0, Math.min(0.999, f(x, y))); const u = v * (cols.length - 1), i = Math.floor(u); px(u - i > by(x, y) ? cols[Math.min(cols.length - 1, i + 1)] : cols[i], x, y); } };
  const frost = (y0, y1, dens, seed) => { for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) { const n = vnoise(x / 9, y / 4, seed) * 0.75 + vnoise(x / 3, y / 2, seed + 7) * 0.25, th = 1 - dens; if (n > th + 0.06) px(n > th + 0.16 ? P.white : P.pale, x, y); else if (n > th && (n - th) / 0.06 > by(x, y)) px(P.bone, x, y); } };
  const house = (x, y, w, h, roofC, wallC) => { // domek zepředu: stěna, sedlová střecha, okna, dveře
    px(P.ink, x - 1, y - 1, w + 2, h + 1); px(wallC, x, y, w, h); px(P.pale, x, y, w, 1);
    for (let r = 0; r < 5; r++) { px(P.ink, x - 2 + r, y - 6 + r, w + 4 - 2 * r, 1); px(roofC, x - 1 + r, y - 5 + r, w + 2 - 2 * r, 1); }
    px(roofC, x - 1, y - 1, w + 2, 1);
    for (let k = 3; k < w - 3; k += 6) { px(P.ink, x + k, y + 3, 3, 3); px(P.gold, x + k + 1, y + 4, 1, 1); }
    px(P.ink, x + (w >> 1) - 1, y + h - 5, 3, 5);
  };
  const smoke = (t, x, y0, n = 5) => { for (let k = 0; k < n; k++) { const a = (t * 0.25 + k / n) % 1, cx = x + Math.sin(a * 5 + k) * 2 + a * 6, cy = y0 - a * 40, r = 2 + Math.round(a * 4); g.fillStyle = `rgba(${a < 0.35 ? '42,39,34' : '120,112,100'},${0.85 * (1 - a * 0.8)})`; g.fillRect(Math.round(cx - r), Math.round(cy - r), 2 * r, 2 * r); } };
  const bob = (t, k = 6) => (Math.floor(t * k) % 2);
  const draw = (t, o = {}) => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; feet.clear();
    field(0, 60, [P.dusk, P.mud3, P.sand, P.pale], (x, y) => 0.15 + (y / 60) * 0.85 + 0.06 * hash(x >> 2, y >> 1, 3));
    // vesnice na obzoru: naše budovy z města (art/village: kostel a statek), kouř z komínů
    px(P.mud2, 0, 58, W, 4);
    put(R.church, 24, 63); put(R.farm, 92, 63);
    smoke(t, 66, 20, 4); smoke(t + 1.3, 89, 20, 4);
    // pole: brázdy v perspektivě, jinovatka
    field(58, H, [P.mud1, P.mud2, P.mud3], (x, y) => 0.3 + 0.32 * ((((y - 58) * (y - 58)) / 160 | 0) & 1) + 0.18 * hash(x >> 1, y >> 2, 5) + (y - 58) / 800);
    frost(58, H, 0.22, 9);
    put(R.tree, 9, 90);
    put(R.hay, 122, 108);
    put(Math.floor(t / 2.2) % 2 ? R.sheep : R.graze, 26, 88); put(Math.floor(t / 2.7 + 1) % 2 ? R.sheep : R.graze, 44, 94); put(R.graze, 14, 98); put(R.lamb, 54, 90);
    // rýha po dopadu letadla a spálená zem
    for (let k = 0; k < 40; k++) { const yy = 66 + k * 1.1, xx = 54 + (k * 0.12); px(P.mud0, Math.round(xx), Math.round(yy), 3 + (k % 3), 1); }
    for (let y = 100; y < 156; y++) for (let x = 14; x < 106; x++) { const d = ((x - 60) / 46) ** 2 + ((y - 128) / 26) ** 2; if (d < 1 && (1 - d) > by(x, y) * 1.1) px(P.mud0, x, y); }
    if (R.plane) g.drawImage(R.plane, 60 - 48, 112 - 48);
    // oheň a hustý kouř z motoru
    const fl = bob(t, 8); px(P.fire, 71, 104, 3, 3); px(P.gold, 72, 104 - fl, 1, 2); px(P.yellow, 72, 103 - fl, 1, 1);
    smoke(t, 72, 102, 10);
    // lidé: Wray přijde zleva a zůstane, farmář stojí a po otázce odejde domů pro lopatu
    const u = Math.max(0, t), leave = o.leave ?? 9999;
    const wx = Math.min(30, 10 + u * 12), wmoving = wx < 30;
    const wd = wmoving ? 'east' : (u > leave ? 'south-east' : (Math.floor(t / 1.4) % 2 ? 'south-east' : 'east'));
    put(people.wray[wd], wx, 178 + (wmoving ? bob(t, 7) : -(Math.floor(t * 1.6) % 2)));
    let fx = 112, fy = 178, fd = 'west';
    if (u > leave) { const w = u - leave; fd = w < 0.7 ? 'north-west' : 'north-east'; if (w >= 0.7) { fx = 112 + (w - 0.7) * 15; fy = 178 - (w - 0.7) * 6; } }
    put(people.farmer[fd], fx, fy + (u > leave + 0.7 ? bob(t, 7) : -(Math.floor(t * 1.3) % 2)));
    return { wx, fx, fy };
  };
  return { canvas, draw };
}
