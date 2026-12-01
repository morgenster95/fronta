// Filmová scéna Day reelu Day 22 (1. 12. 2026): telegrafní kancelář v noci, dvě depeše o plynu. Kreslená v kódu, 90×160, sprity ze hry 1:1, žádná okna.
//  • telegraph – dřevěná kancelář: telegrafní klíč a lampa na stole, pásky papíru na podlaze, na zdi dvě připíchnuté depeše (ocelová Hegemonie, olivová Concord)
import { off } from './cinema.js';
import { P, hash, by, clamp, sprite } from './cinema-leaders.js';

export async function makeFront22Scenes(tex = {}, anims = {}) {
  const W = 90, H = 160;
  const canvas = off(W, H);
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const glow = (x, y, r, a, rgb) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const field = (x0, y0, x1, y1, cols, f) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const v = clamp(f(x, y)) * 0.999, u = v * (cols.length - 1), i = Math.floor(u); px(u - i > by(x, y) ? cols[Math.min(cols.length - 1, i + 1)] : cols[i], x, y); } };
  const S = (k, d) => sprite(tex[k]?.[d], null);
  const A = (k, a, d) => (anims[k]?.[a]?.[d] || []).map((t) => sprite(t, null)).filter(Boolean);
  const feet = new Map();
  const footOf = (c) => { if (!feet.has(c)) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let f = c.height; for (let y = c.height - 1; y >= 0; y--) { let hit = false; for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) { hit = true; break; } if (hit) { f = y + 1; break; } } feet.set(c, f); } return feet.get(c); };
  const put = (c, cx, foot) => { if (c) g.drawImage(c, Math.round(cx - c.width / 2), Math.round(foot - footOf(c))); };
  const op = S('concord', 'north'), opW = A('concord', 'work', 'north');
  const letters = (x, y, s, col) => { // pixelový text 3×5 (jen velká písmena a číslice, co potřebujeme)
    const F = { G: ['111', '100', '101', '101', '111'], A: ['111', '101', '111', '101', '101'], S: ['111', '100', '111', '001', '111'], '!': ['010', '010', '010', '000', '010'] };
    let cx = x; for (const ch of s) { const r = F[ch]; if (r) r.forEach((row, j) => [...row].forEach((v, i) => { if (v === '1') px(col, cx + i, y + j); })); cx += 4; }
  };
  return {
    canvas,
    draw(name, t) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
      // zdi z prken (tmavé), dole obklad, podlaha z prken
      field(0, 0, W, 104, [P.mud0, P.mud1, P.mud0], (x, y) => 0.22 + 0.28 * ((x % 9) < 1 ? 0 : 1) * hash((x / 9) | 0, y >> 3, 61) + 0.07 * hash(x >> 1, y >> 1, 4));
      for (let x = 0; x < W; x += 9) px(P.ink, x, 0, 1, 104);
      px(P.mud3, 0, 14, W, 2); px(P.ink, 0, 16, W, 1);
      for (let y = 104; y < H; y++) for (let x = 0; x < W; x++) { const pl = (x / 9) | 0, n = hash(pl, (y >> 4) + pl, 77); px(x % 9 === 0 ? P.ink : n < 0.33 ? P.mud2 : n < 0.66 ? P.mud1 : P.mud3, x, y); }
      px(P.ink, 0, 104, W, 2);
      // nástěnka s dvěma depešemi (Hegemonie ocelová, Concord olivová), každá s nápisem GAS!
      px(P.ink, 8, 24, 74, 42); px(P.mud2, 9, 25, 72, 40);
      const pin = (x, col, col2, flap) => { px(P.ink, x, 28, 30, 34); px(col, x + 1, 29, 28, 32); px(col2, x + 1, 29, 28, 4); letters(x + 6, 40, 'GAS!', P.white); px(P.ink, x + 4, 49, 22, 1); px(P.ink, x + 4, 52, 18, 1); px(P.ink, x + 4, 55, 20, 1); px(P.rust, x + 13, 26, 3, 3); if (flap) px(P.mud1, x + 27, 28 + ((t * 8) % 2 | 0), 2, 2); };
      pin(12, P.steel, P.grey, true); pin(48, P.olive, P.olive3, false);
      // stůl s klíčem a lampou, operátor zády k nám (pracuje), pásek papíru vylézá a padá na podlahu
      px(P.ink, 14, 100, 62, 4); px(P.mud3, 14, 101, 62, 2); px(P.ink, 16, 104, 58, 22); px(P.mud1, 17, 105, 56, 20); px(P.ink, 18, 126, 4, 10); px(P.ink, 68, 126, 4, 10);
      px(P.ink, 52, 92, 12, 9); px(P.steel, 53, 93, 10, 7); px(P.gold, 56, 91, 3, 2);
      const tap = Math.floor(t * 7) % 2; px(P.gold, 57, tap ? 92 : 91, 1, 1);
      for (let k = 0; k < 6; k++) px(P.white, 38 + k * 2, 102 + ((k + Math.floor(t * 3)) % 3), 1, 1); // vystupující páska
      put(opW.length ? opW[Math.floor(t * 4) % opW.length] : op, 42, 118);
      for (let k = 0; k < 5; k++) { const wob = Math.sin(k * 1.7 + t) * 2; px(P.pale, 28 + k * 8 + wob, 138 + (k % 2) * 6, 6, 1); px(P.bone, 28 + k * 8 + wob, 139 + (k % 2) * 6, 3, 1); } // pásky na podlaze
      // lucerna visící ze stropu
      px(P.ink, 44, 0, 1, 10); px(P.ink, 41, 10, 7, 8); px(P.gold, 42, 11, 5, 6);
      glow(44, 14, 46 + 3 * Math.sin(t * 11), 0.34, '250,200,110');
      const gr = g.createRadialGradient(45, 90, 25, 45, 90, 100); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.55)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    },
  };
}
