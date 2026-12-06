// Filmové scény Day reelu Day 27 (6. 12. 2026). Kreslené v kódu, sprity ze hry 1:1 (voják 19×30 px).
//  • tunnel – řez zemí (90×160): ženisti Hegemonie kopou, Concord naslouchá, nikdo nezná výsledek
//  • hum – píseň přes drát; shovel – nájezd v zákopu; shot – poslední výstřel (hrdina i soused stojí od 1. snímku)
import { off } from './cinema.js';
import { P, hash, by, clamp, sprite, loadAny } from './cinema-leaders.js';

export async function makeFront27Scenes(tex = {}, anims = {}) {
  const canvas = off(90, 160);
  let g = canvas.getContext('2d'), W = 90, H = 160;
  const size = (w, h) => { if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } W = w; H = h; g = canvas.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; };
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const glow = (x, y, r, a, rgb) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const field = (x0, y0, x1, y1, cols, f) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const v = clamp(f(x, y)) * 0.999, u = v * (cols.length - 1), i = Math.floor(u); px(u - i > by(x, y) ? cols[Math.min(cols.length - 1, i + 1)] : cols[i], x, y); } };
  const vignette = (a) => { const gr = g.createRadialGradient(W / 2, H * 0.55, W * 0.3, W / 2, H * 0.55, W * 1.1); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
  const S = async (k, d) => sprite(tex[k]?.[d], null) || (await loadAny(`/assets/soldiers/${k}_${d}.png`).then((i) => { if (!i) return null; const c = off(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); return c; }));
  const A = (k, a, d) => (anims[k]?.[a]?.[d] || []).map((t) => sprite(t, null)).filter(Boolean);
  const feet = new Map();
  const footOf = (c) => { if (!feet.has(c)) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let f = c.height; for (let y = c.height - 1; y >= 0; y--) { let hit = false; for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) { hit = true; break; } if (hit) { f = y + 1; break; } } feet.set(c, f); } return feet.get(c); };
  const put = (c, cx, foot) => { if (c) g.drawImage(c, Math.round(cx - c.width / 2), Math.round(foot - footOf(c))); };
  const at = (arr, t, fps, off0 = 0) => (arr?.length ? arr[Math.floor(t * fps + off0) % arr.length] : null);
  const toCanvas = async (src) => { const i = await loadAny(src); if (!i) return null; const c = off(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); return c; };

  const sp = { snipS: await S('hegemony_sniper', 'south'), sapE: await S('hegemony_sapper', 'east'),
    fallH: A('hegemony', 'fall', 'south'), duckH: A('hegemony', 'duck', 'south'), idleC: A('concord', 'idle', 'north'), workC: A('concord', 'work', 'north'), idleH: A('hegemony', 'idle', 'south') };
  const note = (x, y, c) => { px(c, x, y + 4, 2, 1); px(c, x + 2, y, 1, 5); px(c, x + 2, y, 3, 1); };
  const trench = (y, steelCol) => { px(P.ink, 0, y, W, 14); px(P.dark, 0, y + 2, W, 10); px(steelCol, 0, y - 2, W, 2); for (let x = 0; x < W; x += 8) px(P.ink, x, y - 4, 5, 3); };

  const scenes = {
    tunnel(t) {
      size(90, 160);
      field(0, 0, W, 30, [P.navy, P.dusk, P.mud0], (x, y) => 0.2 + 0.5 * (y / 30) + 0.1 * hash(x >> 2, y >> 1, 41));
      for (let k = 0; k < 4; k++) px(P.dusk, ((t * 3 + k * 25) % 110) - 10, 20 + k * 2, 22, 2);
      field(0, 30, W, H, [P.mud1, P.mud2, P.mud1, P.mud0], (x, y) => 0.25 + 0.4 * hash(x >> 1, y >> 1, 42) + 0.1 * Math.sin(y / 7 + x / 9));
      px(P.sand, 0, 30, W, 2);
      px(P.ink, 3, 30, 17, 14); px(P.dark, 5, 32, 13, 12); px(P.ink, 66, 30, 20, 14); px(P.dark, 68, 32, 16, 12);
      put(sp.snipS, 11, 44); put(at(sp.idleC, t, 4), 76, 44);
      px(P.ink, 8, 44, 6, 94); px(P.dark, 9, 44, 4, 94);
      const u = clamp(t / 12), face = 20 + Math.round(u * 34);
      px(P.ink, 8, 104, face - 6, 36); px(P.dark, 8, 106, face - 6, 32);
      for (let x = 16; x < face; x += 8) { px(P.mud3, x, 104, 2, 36); px(P.mud3, x, 104, 8, 2); }
      glow(face - 10, 122, 30 + 2 * Math.sin(t * 9), 0.3, '240,170,70');
      put(sp.sapE, face - 8, 138); put(sp.sapE, Math.max(18, face - 26), 138);
      for (let k = 0; k < 6; k++) px(P.sand, face + Math.round(hash(k, Math.floor(t * 4), 5) * 4), 110 + Math.round(hash(k, 3, 5) * 26), 1, 1);
      for (let k = 0; k < 3; k++) { const r = ((t * 14 + k * 12) % 36); if (face + r < 66) px(P.pale, face + 2 + r, 118 - Math.round(r / 3), 1, 12 + Math.round(r / 3)); }
      if (Math.sin(t * 2.2) > -0.3) { px(P.yellow, 73, 14, 5, 1); px(P.yellow, 77, 15, 1, 3); px(P.yellow, 75, 18, 2, 1); px(P.yellow, 74, 19, 1, 1); px(P.yellow, 74, 22, 1, 1); }
      vignette(0.55);
    },
    hum(t) {
      size(90, 160);
      field(0, 0, W, H, [P.ink, P.navy, P.mud0, P.mud1], (x, y) => 0.15 + 0.25 * hash(x >> 1, y >> 1, 51) + 0.05 * Math.sin(y / 9));
      trench(52, P.steel); trench(124, P.mud3);
      for (let x = 4; x < W; x += 13) { px(P.ink, x, 82, 1, 12); for (let k = 0; k < 6; k++) px(P.steel, x + k * 2, 86 + Math.round(Math.sin(k + x) * 2), 1, 1); }
      px(P.ink, 0, 88, W, 1);
      put(sp.snipS, 34, 66); put(at(sp.idleC, t, 4), 56, 138);
      note(38 + Math.round(Math.sin(t * 2) * 3), 56 + (t * 9) % 40, P.pale);
      if (t > 3) note(52 + Math.round(Math.sin(t * 2) * 3), 128 - ((t - 3) * 9) % 40, P.gold);
      for (let k = 0; k < 3; k++) px(P.dusk, ((t * 4 + k * 40) % 120) - 15, 76 + k * 9, 26, 2);
      vignette(0.5);
    },
    shovel(t) {
      size(90, 160);
      field(0, 0, W, 70, [P.ink, P.navy, P.mud0], (x, y) => 0.2 + 0.3 * hash(x >> 1, y >> 1, 61));
      field(0, 70, W, H, [P.mud1, P.mud2, P.mud1, P.mud0], (x, y) => 0.3 + 0.4 * hash(x >> 1, y >> 1, 62) + 0.05 * Math.sin(y / 5));
      px(P.ink, 0, 70, W, 2); for (let x = 0; x < W; x += 10) px(P.mud3, x, 78, 2, 50);
      for (let y = 86; y < 130; y += 14) px(P.ink, 0, y, W, 1);
      px(P.dark, 0, 128, W, 32);
      glow(46, 94, 40, 0.18, '240,170,70');
      const hit = t > 2.3 && t < 3.0;
      put(at(sp.duckH, t, hit ? 14 : 5), 30, 132);
      put(at(sp.workC, t, 6), 56, 132);
      if (hit) { px(P.white, 38, 112, 3, 3); px(P.white, 40, 110, 1, 7); px(P.gold, 36, 114, 7, 1); }
      vignette(0.5);
    },
    shot(t) {
      size(90, 160);
      field(0, 0, W, 72, [P.dusk, P.mud3, P.sand], (x, y) => 0.2 + 0.6 * (y / 72) + 0.06 * hash(x >> 2, y >> 1, 71));
      field(0, 72, W, H, [P.mud1, P.mud2, P.mud1], (x, y) => 0.3 + 0.4 * hash(x >> 1, y >> 1, 72));
      px(P.ink, 0, 72, W, 3); for (let x = 0; x < W; x += 9) px(P.mud3, x, 66, 6, 6);
      px(P.dark, 0, 112, W, 48);
      const fall = t > 2.6, ft = Math.max(0, t - 2.6), idx = Math.min(sp.fallH.length - 1, Math.floor(ft * 6));
      if (fall && sp.fallH.length) put(sp.fallH[idx], 32, 116); else put(sp.snipS, 32, 116);
      put(at(sp.idleH, t, 3), 56, 116);
      if (t > 2.5 && t < 2.65) { px(P.gold, 22, 150, 3, 2); px(P.white, 23, 150, 1, 1); }
      if (fall) { const hx = 32 + Math.min(14, ft * 8), hy = 100 + Math.min(12, ft * ft * 6); px(P.steel, Math.round(hx), Math.round(hy), 5, 3); px(P.grey, Math.round(hx) + 1, Math.round(hy), 3, 1); }
      vignette(0.5);
    },
  };
  return { canvas, draw(name, t, a, b) { scenes[name](t, a, b); } };
}
