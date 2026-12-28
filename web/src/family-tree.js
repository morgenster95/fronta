// Rodokmen rodu (28. 12.): jeden obrázek pro stránku „House of …“ i ke sdílení. Pixelová vrstva 216 px široká ×5, text ostrý v plném rozlišení.
// Nahoře nejstarší generace, dole dnešní voják; u každého je napsáno, kým byl dnešnímu vojákovi (engine/family.js familyTree). Nikdo se nevymýšlí.
import { familyTree } from '../../engine/family.js';
import { loadImage } from './assets.js';
import { dayNo } from './day.js';

const GW = 216, K = 5, W = GW * K;
const C = { ink: '#0e0d0c', dark: '#1c1a17', paper: '#c4b08a', paper2: '#b39d76', paper3: '#9a845f', card: '#e3d9c3', photo: '#8f8468', photoD: '#6d6552', bark: '#4a3524', barkL: '#6b4a2a', barkD: '#2e2118', leaf: '#545639', leafL: '#7a7c45', leafD: '#3a3d28', gold: '#d98f3f', rust: '#7e3b2a', bone: '#a39782', white: '#e3d9c3' };
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const HEAD = (up, first) => (up >= 3 ? 'THE ELDERS' : up === 2 ? "GRANDFATHER'S GENERATION" : up === 1 ? "FATHER'S GENERATION" : `${first.toUpperCase()}'S GENERATION`);

// gens = [{ first, archetype, enlisted, day, days, alive, relation }] od zakladatele po dnešního; sprite(archetype) → adresa obrázku
// Vrací { canvas, spots: [{ i, x, y, w, h }] v podílech obrázku (klikací místa) }
export async function drawFamilyTree({ gens, family, factionName, faction, site, sprite }) {
  await Promise.all([document.fonts.load("40px 'Silkscreen'"), document.fonts.load("40px 'VT323'")]).catch(() => {});
  const nodes = familyTree(gens), me = gens.length - 1, mine = gens[me];
  const rows = [];
  for (const up of [...new Set(nodes.map((n) => n.up))].sort((a, b) => b - a)) {
    const list = nodes.filter((n) => n.up === up && n.i !== me);
    if (!list.length) continue;
    const per = list.length > 6 || list.length === 4 ? 4 : 3;
    const lines = []; for (let k = 0; k < list.length; k += per) lines.push(list.slice(k, k + per));
    rows.push({ up, per, lines });
  }
  const CH = 66, GAP = 10, HD = 14; // výška karty, mezera, nadpis řady
  let y = 48; const placed = [];
  for (const r of rows) {
    r.y = y; y += HD;
    for (const l of r.lines) {
      const cw = r.per === 4 ? 45 : 58, step = r.per === 4 ? 47 : 63, x0 = Math.round(GW / 2 - ((l.length - 1) * step + cw) / 2);
      l.forEach((n, k) => placed.push({ ...n, x: x0 + k * step, y, w: cw, h: CH }));
      y += CH + GAP;
    }
    y += 4;
  }
  const meBox = { i: me, x: 63, y: y + 6, w: 90, h: 104, me: true };
  const need = meBox.y + meBox.h + 44, GH = Math.max(270, need), shift = Math.floor((GH - need) / 2);
  for (const p of placed) p.y += shift; for (const r of rows) r.y += shift; meBox.y += shift;

  const px = Object.assign(document.createElement('canvas'), { width: GW, height: GH }), p = px.getContext('2d');
  p.imageSmoothingEnabled = false;
  const R = (c, x, yy, w, h) => { p.fillStyle = c; p.fillRect(x, yy, w, h); };
  // pergamen: okraje tmavší přes dithering, skvrny a vlákna
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const e = Math.min(i, j, GW - 1 - i, GH - 1 - j), v = Math.max(0, 1 - e / 26) + (hash(i >> 3, j >> 3) - 0.5) * 0.16;
    p.fillStyle = v > 0.62 + bay(i, j) * 0.5 ? C.paper3 : v > bay(i, j) * 0.62 + 0.06 ? C.paper2 : C.paper; p.fillRect(i, j, 1, 1);
  }
  for (const [x, yy, w, h] of [[0, 0, GW, 4], [0, GH - 4, GW, 4], [0, 0, 4, GH], [GW - 4, 0, 4, GH]]) R(C.barkD, x, yy, w, h);
  for (const [x, yy, w, h] of [[6, 6, GW - 12, 1], [6, GH - 7, GW - 12, 1], [6, 6, 1, GH - 12], [GW - 7, 6, 1, GH - 12]]) R(C.rust, x, yy, w, h);
  for (const [x, yy] of [[4, 4], [GW - 9, 4], [4, GH - 9], [GW - 9, GH - 9]]) { R(C.rust, x, yy, 5, 5); R(C.gold, x + 2, yy + 2, 1, 1); }
  // strom: kmen od dnešního vojáka vzhůru, z něj větev pod každou řadu karet, na koncích listí
  const lineYs = [...new Set(placed.map((q) => q.y))].sort((a, b) => a - b), top = lineYs.length ? lineYs[0] + 40 : meBox.y - 14, foot = meBox.y + 90;
  const half = (yy) => 3 + ((yy - top) / Math.max(1, foot - top)) * 5;
  const barkDot = (x, yy, d) => R(d < -0.45 ? C.barkL : d > 0.5 ? C.barkD : hash(x, yy >> 2) > 0.8 ? C.barkD : C.bark, x, yy, 1, 1);
  const sway = (yy) => Math.round(Math.sin(yy / 23) * 2);
  if (rows.length) for (let yy = top; yy < foot; yy++) { const h = half(yy), cx = GW / 2 + sway(yy); for (let x = Math.round(cx - h); x <= cx + h; x++) barkDot(x, yy, (x - cx) / h); }
  const leaves = (cx, cy, r, seed) => {
    for (let j = -r; j <= r; j++) for (let i = -r - 2; i <= r + 2; i++) {
      const d = Math.hypot(i / (r + 2), j / r) + (hash(cx + i + seed, cy + j) - 0.5) * 0.5; if (d > 0.95) continue;
      R(j < -r * 0.25 && bay(i & 3, j & 3) > 0.45 ? C.leafL : j > r * 0.35 ? C.leafD : C.leaf, cx + i, cy + j, 1, 1);
    }
  };
  for (const ly of lineYs) {
    const q = placed.filter((n) => n.y === ly), by = ly + 42, l = Math.max(11, q[0].x - 7), r = Math.min(GW - 11, q.at(-1).x + q.at(-1).w + 7);
    for (const [s, end] of [[-1, l], [1, r]]) {
      const len = Math.abs(end - GW / 2);
      for (let k = 0; k <= len; k++) { const x = Math.round(GW / 2 + s * k), t = k / len, cy = by + 12 - Math.round(Math.sin(t * 1.5) * 12), th = 4 - t * 2.4; for (let j = -Math.round(th); j <= th; j++) barkDot(x, cy + j, j / th); }
      leaves(end, by - 3, 8, 7); leaves(end - s * 3, by - 13, 6, 19); leaves(end - s * 2, by + 9, 5, 31);
    }
  }
  if (rows.length) for (const s of [-1, 1]) for (let k = 0; k < 36; k++) { const x = Math.round(GW / 2 + s * (6 + k * 1.6)), cy = foot - 4 + Math.round(k * 0.5); R(C.bark, x, cy, 2, Math.max(1, 5 - Math.floor(k / 6))); } // kořeny
  // karty: fotografie na papíře, padlí šedí s černou páskou
  const all = [...placed, meBox];
  const imgs = await Promise.all(all.map((n) => loadImage(sprite(gens[n.i].archetype)).catch(() => null)));
  all.forEach((n, k) => {
    const g = gens[n.i], big = n.me, ph = big ? 68 : 36;
    R(C.ink, n.x - 1, n.y, n.w + 3, n.h + 2); R(big ? C.gold : C.paper3, n.x - 1, n.y - 1, n.w + 2, n.h + 2); R(C.card, n.x, n.y, n.w, n.h);
    const fx = n.x + 3, fy = n.y + 3, fw = n.w - 6;
    R(C.ink, fx, fy, fw, ph); for (let j = 1; j < ph - 1; j++) for (let i = 1; i < fw - 1; i++) R(j / ph + (hash(i >> 2, j >> 2) - 0.5) * 0.2 > 0.35 + bay(i, j) * 0.5 ? C.photoD : C.photo, fx + i, fy + j, 1, 1);
    R(C.barkD, fx + 1, fy + ph - 5, fw - 2, 4);
    if (imgs[k]) {
      const t = Object.assign(document.createElement('canvas'), { width: 32, height: 32 }), tc = t.getContext('2d', { willReadFrequently: true });
      tc.drawImage(imgs[k], 0, 0);
      if (!g.alive) { const d = tc.getImageData(0, 0, 32, 32); for (let i = 0; i < d.data.length; i += 4) { const v = d.data[i] * 0.3 + d.data[i + 1] * 0.59 + d.data[i + 2] * 0.11; d.data[i] = v * 0.98; d.data[i + 1] = v * 0.92; d.data[i + 2] = v * 0.8; } tc.putImageData(d, 0, 0); }
      const s = big ? 2 : 1; p.drawImage(t, n.x + Math.round(n.w / 2) - 16 * s, fy + ph - 3 - 31 * s, 32 * s, 32 * s);
    }
    if (!g.alive) { for (let j = 0; j < 11; j++) for (let i = 0; i < 11; i++) if (Math.abs(i + j - 9) < 2) R(C.ink, fx + i, fy + j, 1, 1); } // smuteční páska v rohu fotografie
  });

  const canvas = Object.assign(document.createElement('canvas'), { width: W, height: GH * K }), c = canvas.getContext('2d');
  c.imageSmoothingEnabled = false; c.drawImage(px, 0, 0, W, GH * K); c.textAlign = 'center'; c.textBaseline = 'top';
  const T = (s, x, yy, size, col, font = 'VT323', maxW = W - 120) => { let z = size; do c.font = `${z}px '${font}', monospace`; while (c.measureText(s).width > maxW && (z -= 2) > 14); c.fillStyle = col; c.fillText(s, x, yy + (size - z) / 2); return c.measureText(s).width; };
  T(`HOUSE OF ${family.toUpperCase()}`, W / 2, 62, 62, C.dark, 'Silkscreen');
  T(`${factionName.toUpperCase()} · ${gens.length} WHO SERVED`, W / 2, 140, 30, C.rust, 'Silkscreen');
  for (const r of rows) { // nadpis řady na stužce
    const s = HEAD(r.up, mine.first), yy = r.y * K; c.font = "28px 'Silkscreen', monospace"; const w = Math.min(W - 120, c.measureText(s).width + 50);
    c.fillStyle = C.barkD; c.fillRect(Math.round((W - w) / 10) * 5, yy, Math.round(w / 10) * 10, 45); T(s, W / 2, yy + 6, 28, C.white, 'Silkscreen', w - 20);
  }
  for (const n of placed) {
    const g = gens[n.i], cx = (n.x + n.w / 2) * K, mw = n.w * K - 16;
    T(g.first, cx, (n.y + 39) * K, 48, C.dark, 'VT323', mw);
    T((n.kin || 'kin').toUpperCase(), cx, (n.y + 48.4) * K, 30, C.rust, 'Silkscreen', mw);
    T(`DAY ${Math.max(1, dayNo(g.enlisted))}–${dayNo(g.day)}`, cx, (n.y + 55) * K, 36, '#4a4f3a', 'VT323', mw);
  }
  { const cx = W / 2, mw = meBox.w * K - 20; T(mine.name || mine.first, cx, (meBox.y + 71) * K, 58, C.dark, 'VT323', mw); T(mine.alive ? 'SERVING TODAY' : 'FELL AT THE FRONT', cx, (meBox.y + 83) * K, 34, C.rust, 'Silkscreen', mw); T(`AT THE FRONT SINCE DAY ${Math.max(1, dayNo(mine.enlisted))}`, cx, (meBox.y + 92) * K, 38, '#4a4f3a', 'VT323', mw); }
  T(site.toUpperCase(), W / 2, (GH - 29) * K, 40, C.dark, 'Silkscreen');
  return { canvas, spots: all.map((n) => ({ i: n.i, x: n.x / GW, y: n.y / GH, w: n.w / GW, h: n.h / GH })) };
}
