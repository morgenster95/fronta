// Filmová scéna Day reelu Day 49 (28. 12. 2026): ráno po raidu, dvůr rozbitého statku za linií Concordu; vojín klečí u koše s ohněm, na bedně leží zavřená plechovka tabáku ze včerejška.
import { off } from './cinema.js';
import { loadImage } from './assets.js';
import { P, SNOW, NIGHT, WOOD, by, hash, vn, c01, toC, footOf } from './cinema-d44.js';
const W = 135, H = 240, BRICK = ['#1a1214', '#3a2420', '#5c352a', '#7e4a38', '#a26a50'];
export async function makeD49Scene() {
  const art = off(W, H), g = art.getContext('2d', { willReadFrequently: true }), base = off(W, H), bg = base.getContext('2d'); let c = bg;
  const px = (col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
  const man = await (await fetch('/assets/soldiers/manifest.json')).json();
  const anim = (k, a, d) => Promise.all(man[k].anims[a][d].map(async (f) => toC(await loadImage(`/assets/soldiers/${f}`))));
  const [kneel, stand] = await Promise.all([anim('concord', 'rest', 'east'), anim('concord', 'smoking', 'west').catch(() => anim('concord', 'idle', 'south'))]);
  const tone = (r, v, x, y) => { const u = c01(v) * (r.length - 1), i = Math.floor(u); return r[Math.min(r.length - 1, i + (u - i > by(x, y) ? 1 : 0))]; };
  const put = (s, cx, foot, flip) => { const y = Math.round(foot - footOf(s)), x = Math.round(cx - s.width / 2); if (flip) { g.save(); g.translate(x + s.width, y); g.scale(-1, 1); g.drawImage(s, 0, 0); g.restore(); } else g.drawImage(s, x, y); };
  const F = 150, FX = 74, FY = F + 12, SKY = ['#4d5c80', '#8d8a9c', '#d0a184', '#eab574', '#f6e0b0'];
  // obloha za svítání, vzdálené kopce, zeď statku s dírou a oknem
  for (let y = 0; y < F; y++) for (let x = 0; x < W; x++) px(tone(SKY, (y / F) ** 1.4 * 1.05 + (vn(x / 26, y / 5, 601) - 0.5) * 0.3, x, y), x, y);
  for (let x = 0; x < W; x++) { const h = 14 + Math.round(vn(x / 22, 1, 602) * 12); for (let y = 0; y < h; y++) px(y < 2 ? SNOW[2] : tone(['#4d5c80', '#667692'], 0.5, x, y), x, F - 14 - h + y + 14); }
  const topAt = (x) => 62 + Math.round(Math.abs(x - 28) * 0.55 + vn(x / 5, 3, 603) * 12) + (x > 100 ? Math.min(62, (x - 100) * 3) : 0);
  for (let x = 0; x < W; x++) for (let y = topAt(x); y < F; y++) {
    const r = Math.floor(y / 5), o = (r % 2) * 5, j = (x + o) % 10, li = Math.max(0, 1 - Math.hypot((x - FX) / 58, (y - F) / 60)), edge = y < topAt(x) + 2;
    px(edge ? SNOW[2 + (hash(x, 1, 604) > 0.5 ? 1 : 0)] : y % 5 === 0 || j === 0 ? BRICK[0] : tone(BRICK, 0.22 + li * 0.55 + (hash(Math.floor((x + o) / 10), r, 605) - 0.5) * 0.3, x, y), x, y);
  }
  for (let y = F; y < H; y++) for (let x = 0; x < W; x++) { const li = Math.max(0, 1 - Math.hypot((x - FX) / 46, (y - FY) / 26)); px(li > 0.15 + by(x, y) * 0.8 ? tone(['#a98474', '#eab574', '#f6e0b0'], li, x, y) : tone(['#667692', '#8a94a8', '#b9bfc8', '#dde2e4'], 0.55 + (vn(x / 20, y / 6, 606) - 0.5) * 0.8 - (y - F) / 260, x, y), x, y); }
  for (let i = 0; i < 26; i++) { const x = hash(i, 1, 607) * W, y = F + 1 + hash(i, 2, 607) * 10; if (x > 58 && x < 112) continue; px(BRICK[1 + (i % 3)], x, y, 4, 2); px(SNOW[3], x, y - 1, 3, 1); }
  const shade = (x, y, w) => { for (let k = 0; k < 3; k++) for (let i = -w + k * 2; i <= w - k * 2; i++) if (by((x + i) & 1023, y + k) < 0.7) px('#4d5c80', x + i, y - 1 + k); };
  // bedna s plechovkou tabáku (15×10 px bedna = 0,9 m, plechovka 7×4)
  const crate = () => { const x = 92, y = FY + 4; shade(x + 8, y, 11); px(P.ink, x - 1, y - 12, 19, 13); for (let r = 0; r < 3; r++) for (let i = 0; i < 17; i++) px(tone(WOOD, 0.62 - r * 0.12 + (vn(i / 5, r * 3, 608) - 0.5) * 0.3, x + i, y), x + i, y - 11 + r * 4, 1, 3); px(P.ink, x + 3, y - 11, 1, 11); px(P.ink, x + 13, y - 11, 1, 11); px(P.ink, x + 4, y - 17, 10, 6); px('#a5512e', x + 5, y - 16, 8, 4); px('#e0b48c', x + 5, y - 16, 8, 1); px('#c9a227', x + 7, y - 14, 4, 1); };
  crate();
  const FL = [...Array(40).keys()].map((n) => [hash(n, 3, 611) * W, hash(n, 5, 612) * H, 6 + hash(n, 7, 613) * 9, hash(n, 9, 614)]);
  const at = (A, f) => A[Math.floor(f) % A.length];
  function yard(t) {
    c = g; g.drawImage(base, 0, 0);
    // koš s ohněm
    const fl = Math.floor(t * 9); shade(FX, FY, 9);
    for (let j = -20; j < 0; j++) for (let i = -7; i <= 7; i++) { const h = 20 - Math.abs(i) * 2.2 - hash(i, fl, 615) * 6; if (-j - 8 < h - 6 && -j > 7) { const v = (-j - 8) / 12 + Math.abs(i) / 14; px(v < 0.25 ? '#fff6dc' : v < 0.6 ? P.gold : P.fire, FX + i, FY + j); } }
    px(P.ink, FX - 7, FY - 9, 15, 9); for (let i = -6; i < 7; i += 3) for (let k = 0; k < 6; k++) px((k + i + fl) % 3 ? P.fire : P.gold, FX + i, FY - 8 + k, 2, 1); for (const s of [-6, 5]) px(P.ink, FX + s, FY, 2, 3);
    for (let i = 0; i < 9; i++) { const q = (t * 0.5 + i / 9) % 1; if (by(i, Math.floor(q * 12)) < 0.8 - q * 0.6) px(i % 3 ? '#8d8a9c' : P.gold, FX + Math.sin(q * 5 + i) * 5, FY - 18 - q * 44, i % 3 ? 2 : 1, i % 3 ? 2 : 1); }
    shade(48, FY + 6, 9); put(at(kneel, t * 1.6), 48, FY + 6 - (Math.floor(t * 1.1) % 2));
    shade(19, FY - 2, 8); put(at(stand, t * 2), 19, FY - 2, true);
    for (const [x0, y0, sp, r] of FL) px(r > 0.6 ? '#ffffff' : SNOW[2], (x0 + Math.sin(t * 0.8 + r * 9) * 4 + W * 4) % W, (y0 + t * sp) % H, r > 0.86 ? 2 : 1, r > 0.86 ? 2 : 1);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((x - 67) / 92, (y - 136) / 116); if (d > 0.88 && by(x, y) < (d - 0.88) * 1.6) px(NIGHT[0], x, y); }
  }
  return { art, yard };
}
