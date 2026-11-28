// Filmová scéna Day reelu Day 19 (28. 11. 2026): „brazier“, noc u sudu s ohněm. Silas Zeaglermkt čte nahlas dopisy pro muže, kteří žádné nedostávají; nahoře hvězdy (píše bratrům o hvězdách).
// Pravidla (CLAUDE.md): měřítko 1:1 jako hra (voják 19×30 px), terén a obloha v kódu s ditheringem, rekvizity z PixelLabu zmenšené podle skutečné velikosti (barikáda, bedny), žádná průhlednost postav.
import { off } from './cinema.js';
import { loadImage } from './assets.js';
import crateSrc from '../../art/cine/prop_ammo_crates.png';
import barrSrc from '../../art/cine/prop_barricade.png';
import barrelsSrc from '../../art/cine/prop_barrels.png';

let W = 90, H = 160;
const SIZE = { brazier: [90, 160] };
const P = { ink: '#0e0d0c', dark: '#1c1a17', mud0: '#2b2722', mud1: '#3d3730', mud2: '#524a3f', mud3: '#6b6152', sand: '#857a68', bone: '#a39782', pale: '#c4b8a0', white: '#e3d9c3',
  steel: '#666d70', grey: '#8a9295', water: '#2a3138', navy: '#141a2c', dusk: '#4b4560', rust: '#7e3b2a', rust2: '#5c2a22', fire: '#a85a36', gold: '#d98f3f', yellow: '#c9c26a', olive: '#6f7148', olive2: '#52543a', olive3: '#8c8a5c', olive4: '#3f4230' };
const B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const by = (x, y) => (B[y & 3][x & 3] + 0.5) / 16;
const hash = (x, y, s = 0) => { let n = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const clamp = (v) => Math.max(0, Math.min(1, v));

function sprite(tx, tint) {
  if (!tx?.source?.resource) return null;
  const f = tx.frame, o = off(f.width, f.height), g = o.getContext('2d');
  g.drawImage(tx.source.resource, f.x, f.y, f.width, f.height, 0, 0, f.width, f.height);
  if (tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(0, 0, f.width, f.height); }
  return o;
}
function tinted(img, tint) {
  if (!img) return null;
  const o = off(img.width, img.height), g = o.getContext('2d');
  g.drawImage(img, 0, 0);
  if (tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(0, 0, img.width, img.height); }
  return o;
}
function footOf(c) {
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  for (let y = c.height - 1; y >= 0; y--) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) return y + 1;
  return c.height;
}
const loadAny = (src) => loadImage(src).catch(() => null);

export async function makeFront19Scenes(tex = {}, anims = {}) {
  const canvas = off(W, H);
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  const A = (k, a, d, tint) => (anims[k]?.[a]?.[d] || []).map((t) => sprite(t, tint));
  const prop = async (src, tint) => tinted(await loadAny(src), tint);
  const DAWN = 'rgba(120,80,70,0.07)', FROST = 'rgba(150,170,200,0.10)';
  const NIGHT = 'rgba(30,38,70,0.10)';
  const S = { stand: sprite(tex.hegemony?.south, NIGHT), standE: sprite(tex.hegemony?.east, NIGHT), standW: sprite(tex.hegemony?.west, NIGHT), standN: sprite(tex.hegemony?.north, NIGHT),
    walkE: A('hegemony', 'walk', 'east', NIGHT), walkW: A('hegemony', 'walk', 'west', NIGHT), med: sprite(tex.hegemony_medic?.south, NIGHT) };
  const R = { crates: await prop(crateSrc, NIGHT), barr: await prop(barrSrc, NIGHT), barrels: await prop(barrelsSrc, NIGHT) };
  const feet = new Map();
  const at = (arr, t, fps) => (arr?.length ? arr[Math.floor(t * fps) % arr.length] : null);
  const put = (c, cx, foot, flip = false) => {
    if (!c) return;
    if (!feet.has(c)) feet.set(c, footOf(c));
    const x = Math.round(cx - c.width / 2), y = Math.round(foot - feet.get(c));
    if (flip) { g.save(); g.translate(x + c.width, y); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore(); } else g.drawImage(c, x, y);
  };
  const tl = (c, x, y) => { if (c) g.drawImage(c, Math.round(x), Math.round(y)); };
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const glow = (x, y, r, a, rgb) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const field = (y0, y1, cols, f) => { for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) { const v = clamp(f(x, y)) * 0.999; const u = v * (cols.length - 1); const i = Math.floor(u); px(u - i > by(x, y) ? cols[Math.min(cols.length - 1, i + 1)] : cols[i], x, y); } };
  const scenes = {
    brazier(t) {
      // noc: hvězdy (blikají), silueta zničené zdi, sníh se závějemi, sud s ohněm uprostřed; Silas stojí u ohně a čte nahlas, tři muži přijdou a zůstanou stát
      field(0, 78, ['#0e0d0c', '#141a2c', '#2a3138', '#4b4560'], (x, y) => 0.15 + (y / 78) * 0.7);
      for (let k = 0; k < 46; k++) { const sx = Math.floor(hash(k, 1, 3) * W), sy = Math.floor(hash(k, 2, 3) * 62), tw = (Math.sin(t * (1.5 + (k % 5) * 0.4) + k) + 1) / 2; px(tw > 0.45 ? P.white : P.grey, sx, sy); if (k % 9 === 0 && tw > 0.6) { px(P.pale, sx - 1, sy); px(P.pale, sx + 1, sy); px(P.pale, sx, sy - 1); px(P.pale, sx, sy + 1); } }
      // zničená zeď v dálce (zubatá silueta) a ruina komína
      for (let x = 0; x < W; x++) { const h = 8 + Math.floor(5 * hash(x >> 2, 4, 9)) + (x > 48 && x < 62 ? 8 : 0); for (let y = 78 - h; y < 82; y++) px(y < 78 - h + 2 ? P.mud0 : P.dark, x, y); }
      field(82, 160, [P.mud0, P.mud1, P.mud2, P.sand], (x, y) => 0.1 + 0.5 * ((y - 82) / 78) + 0.15 * hash(x >> 1, y >> 1, 21)); // sníh a bláto
      for (let k = 0; k < 70; k++) px(k % 3 ? P.pale : P.white, Math.floor(hash(k, 3, 8) * W), 86 + Math.floor(hash(k, 4, 8) * 70));
      tl(R.barr, -2, 92); tl(R.barr, 52, 92);
      put(R.crates, 14, 128); put(R.barrels, 78, 128);
      // sud s ohněm: tělo (kov), rozžhavený okraj, plameny blikají, jiskry stoupají, záře na zem a postavy
      const bx = 45, by0 = 118;
      px(P.ink, bx - 7, by0 - 2, 14, 17); px(P.steel, bx - 6, by0 - 1, 12, 15); px(P.grey, bx - 6, by0 - 1, 2, 15); px(P.mud1, bx + 2, by0 - 1, 4, 15);
      px(P.ink, bx - 7, by0 + 4, 14, 1); px(P.ink, bx - 7, by0 + 10, 14, 1); px(P.fire, bx - 6, by0 - 2, 12, 1);
      for (let k = 0; k < 7; k++) { const fh = 5 + Math.floor((Math.sin(t * 9 + k * 1.7) + 1) * 3 + hash(k, Math.floor(t * 8), 5) * 3); px(k % 2 ? P.fire : P.gold, bx - 5 + k * 1.6 | 0, by0 - 2 - fh, 2, fh); px(P.yellow, bx - 4 + k * 1.6 | 0, by0 - 2 - (fh >> 1), 1, fh >> 1); }
      for (let k = 0; k < 5; k++) { const u = (t * 0.5 + k * 0.2) % 1; px(P.gold, bx - 4 + k * 2 + Math.sin(t * 3 + k) * 2 | 0, by0 - 12 - u * 22, 1, 1); }
      glow(bx, by0 - 6, 52, 0.42 + 0.06 * Math.sin(t * 11), '217,143,63'); glow(bx, by0 - 8, 16, 0.4, '250,215,130');
      // Silas (medik) stojí vlevo od ohně a čte; muži přijdou zleva a zprava a zůstanou stát v půlkruhu
      put(S.med, 28, 134);
      const arrive = (delay, from, to, key) => { const u = clamp((t - delay) / 2.2); const x = from + (to - from) * u; if (u < 1) put(at(from < to ? S.walkE : S.walkW, t, 7), x, 144); else put(key, to, 144); };
      arrive(0.4, -8, 12, S.standE); arrive(1.4, 98, 66, S.standW); arrive(2.6, 98, 78, S.standW);
      // dopis v Silasově ruce: papírek (světlý), přeskočí na další po vteřině
      px(P.ink, 33, 118, 7, 9); px(P.white, 34, 119, 5, 7); for (let k = 0; k < 3; k++) px(P.bone, 35, 120 + k * 2, 3, 1);
      g.fillStyle = 'rgba(20,24,44,0.10)'; g.fillRect(0, 0, W, H);
    },
  };
  return { canvas, draw(name, t) { const sz = SIZE[name] || [90, 160]; if (canvas.width !== sz[0]) { canvas.width = sz[0]; canvas.height = sz[1]; } W = sz[0]; H = sz[1]; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; scenes[name]?.(Math.max(0, t)); } };
}
