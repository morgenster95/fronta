// Filmové scény Day reelu Day 48 (27. 12. 2026): hřiště s plechovkami pod prvními granáty, kancelář maršála a Haleova pracovna, seznam jmen v zákopu Hegemonie, vojín Concordu s tabákem, noční raid kolem plechovky a světlice.
// Plátno 135×240 (×8), sprity ze hry 1:1 (nic se k postavám nedokresluje), paleta Trench-24 s ditheringem. Hegemonie je vzadu (sever), Concord vpředu (jih).
import { off } from './cinema.js';
import { loadImage } from './assets.js';
import { P, SNOW, NIGHT, WOOD, by, hash, vn, c01, toC, footOf } from './cinema-d44.js';

const PROP = import.meta.glob('../../art/cine/prop_{desk_heg,desk_con,flag_heg,flag_con,notice_board,rifle_rack,lantern_post,ammo_crates,wallmap}.png', { eager: true, import: 'default' });
const W = 135, H = 240, DEEP = ['#0b0d16', ...NIGHT], STONE = ['#1c1a20', '#2f3338', '#4a4f54', '#6d7276', '#8f9494'];
export async function makeD48Scenes() {
  const art = off(W, H), g = art.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false;
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const img = async (s) => toC(await loadImage(s)), man = await (await fetch('/assets/soldiers/manifest.json')).json();
  const anim = (k, a, d) => Promise.all(man[k].anims[a][d].map((f) => img(`/assets/soldiers/${f}`)));
  const A = {}; await Promise.all([['h_point', 'hegemony', 'point', 'east'], ['h_sal', 'hegemony', 'salute', 'west'], ['h_rest', 'hegemony', 'rest', 'west'], ['h_talk', 'hegemony', 'talk', 'west'], ['c_smoke', 'concord', 'smoking', 'west'], ['c_crawl', 'concord', 'crawl', 'north'], ['h_watch', 'hegemony', 'smoke', 'south']].map(async ([n, k, a, d]) => { A[n] = await anim(k, a, d); }));
  const [vane, hale] = await Promise.all(['vane', 'hale'].map((k) => img(`/assets/soldiers/leader_${k}_south.png`)));
  const R = Object.fromEntries(await Promise.all(Object.entries(PROP).map(async ([k, u]) => [k.match(/prop_(.+)\.png/)[1], await img(u)])));
  const feet = new Map();
  const put = (c, cx, foot, flip = false) => { if (!feet.has(c)) feet.set(c, footOf(c)); const x = Math.round(cx - c.width / 2), y = Math.round(foot - feet.get(c)); if (flip) { g.save(); g.translate(x + c.width, y); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore(); } else g.drawImage(c, x, y); };
  const shadow = (cx, y, w) => { for (let k = 0; k < 3; k++) for (let x = -w + k * 2; x <= w - k * 2; x++) if (by((cx + x) & 1023, y + k) < 0.7) px('rgba(14,16,30,0.5)', cx + x, y - 1 + k); };
  const tone = (ramp, v, x, y) => { const u = c01(v) * (ramp.length - 1), i = Math.floor(u); return ramp[Math.min(ramp.length - 1, i + (u - i > by(x, y) ? 1 : 0))]; };
  const vig = (cx, cy, rx, ry, k = 1.8, a = 0.86) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((x - cx) / rx, (y - cy) / ry); if (d > a && by(x, y) < (d - a) * k) px('#0b0d16', x, y); } };
  const FL = [...Array(56).keys()].map((n) => [hash(n, 3, 511) * W, hash(n, 5, 512) * H, 7 + hash(n, 7, 513) * 11, hash(n, 9, 514)]);
  const snow = (t) => { for (const [x0, y0, sp, r] of FL) px(r > 0.7 ? SNOW[3] : SNOW[1], (x0 + Math.sin(t * 0.8 + r * 9) * 4 + W * 4) % W, (y0 + t * sp) % H, r > 0.86 ? 2 : 1, r > 0.86 ? 2 : 1); };
  const glow = (x, y, rx, ry, k, c1 = '#e0b48c', c2 = '#a98514') => { x = Math.round(x); y = Math.round(y); for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) { const d = Math.hypot(i / rx, j / ry); if (d < 1 && by((x + i) & 1023, (y + j) & 1023) < (1 - d) * k) px(d < 0.45 ? c1 : c2, x + i, y + j); } };
  const bob = (t, s) => (Math.floor(t * 1.2 + s) % 2 ? 1 : 0);
  const at = (F, f) => F[((Math.floor(f) % F.length) + F.length) % F.length], once = (F, f) => F[Math.max(0, Math.min(F.length - 1, Math.floor(f)))];
  const field = (hz, ramp, base, L = null) => { for (let y = hz; y < H; y++) for (let x = 0; x < W; x++) { const n = (vn(x / 22, y / 6, 521) * 0.7 + vn(x / 7, y / 2.4, 522) * 0.3 - 0.5) * 0.7, li = L ? Math.max(0, 1 - Math.hypot((x - L[0]) / L[2], (y - L[1]) / (L[2] * 0.5))) : 0; px(tone(ramp, base + n + li * 0.5 - (y - hz) / 480, x, y), x, y); } };
  const hills = (hz, s, c, top, a = 12) => { for (let x = 0; x < W; x++) { const h = 5 + Math.round(vn(x / 24, 2, s) * a); for (let y = 0; y < h; y++) px(y ? c : top, x, hz - h + y); } };
  const sky = (hz, ramp, s, pow = 1.3, sx = 67) => { for (let y = 0; y < hz; y++) for (let x = 0; x < W; x++) px(tone(ramp, (y / hz) ** pow * 0.96 - Math.abs(x - sx) / 520 + (vn(x / 30, y / 6, s) - 0.5) * 0.24, x, y), x, y); };
  const stump = (x, y, h, s, c) => { for (let k = 0; k < h; k++) px(c, x + Math.round(Math.sin(k / 9) * 1.2), y - k, k < h * 0.6 ? 3 : 2, 1); for (let k = 0; k < 8; k++) px(c, x + s * k + 1, y - Math.round(h * 0.6) - k, 2, 1); for (let k = 0; k < 5; k++) px(c, x - s * k + 1, y - Math.round(h * 0.8) - k); };
  const wire = (y, k, c = P.ink) => { for (let i = -1; i < 9; i++) for (let j = -7 * k; j < 4; j++) px(c, i * 19 + 6 + Math.round(j * 0.12), y + j, k, 1); for (let x = 0; x < W; x++) { const q = y - 4 * k + Math.round(Math.sin(x / 9.5 * Math.PI) * 1.6 * k); px(c, x, q); if (x % 6 === 0) { px(c, x - 1, q - 1); px(c, x + 1, q + 1); } } };
  const tin = (x, y) => { shadow(x + 1, y, 4); px(P.ink, x - 3, y - 9, 7, 10); px('#8f9494', x - 2, y - 8, 5, 8); px('#c3cad0', x - 2, y - 8, 1, 8); px('#a5512e', x - 2, y - 6, 5, 3); px('#e3d9c3', x - 1, y - 5, 3, 1); px('#4a4f54', x - 2, y - 8, 5, 1); };
  const tinDown = (x, y) => { shadow(x, y, 5); px(P.ink, x - 5, y - 6, 11, 7); px('#8f9494', x - 4, y - 5, 9, 5); px('#c3cad0', x - 4, y - 5, 9, 1); px('#a5512e', x - 1, y - 5, 3, 5); px('#4a4f54', x + 4, y - 5, 1, 5); };
  // výbuch: záblesk, sloup hlíny a sněhu, hroudy po oblouku, kouř
  const blast = (x, y, q, s = 1, seed = 0) => {
    if (q < 0 || q > 2.6) return;
    if (q < 0.14) glow(x, y - 8, 30 * s, 24 * s, 1, '#fff6dc', P.gold); else if (q < 0.3) glow(x, y - 8, 22 * s, 18 * s, 0.7, P.gold, P.rust);
    for (let i = 0; i < 150 * s; i++) { const a = -Math.PI / 2 + (hash(i, 1, seed) - 0.5) * 1.5, v = (30 + hash(i, 2, seed) * 85) * s, tx = x + Math.cos(a) * v * q, ty = y + Math.sin(a) * v * q + 62 * q * q; if (ty > y + (hash(i, 4, seed) - 0.5) * 10) continue; const k = hash(i, 3, seed); px(k < 0.35 ? P.ink : k < 0.6 ? P.mud1 : k < 0.8 ? P.mud3 : SNOW[2], tx, ty, k < 0.25 ? 2 : 1, k < 0.25 ? 2 : 1); }
    const sm = c01(q / 0.4) * (1 - c01((q - 0.9) / 1.7)); for (let j = -34; j < 4; j++) for (let i = -16; i <= 16; i++) { const r = Math.hypot(i / (9 + q * 5), (j + 14 + q * 6) / 17); if (r < 1 && by(x + i, y + j) < sm * (1.15 - r) * (0.6 + vn((x + i) / 5, (y + j) / 5 + q * 2, 530 + seed) * 0.8)) px(tone([P.mud0, P.mud2, P.sand], 0.75 - r * 0.5, i, j), x + i * s, y + j * s); }
  };
  const crater = (x, y, w) => { for (let j = -w; j <= w; j++) for (let i = -w * 2; i <= w * 2; i++) { const r = Math.hypot(i / (w * 2), j / w); if (r < 1 && by(x + i, y + j) < 1.6 - r * 1.3) px(r > 0.78 ? P.mud3 : j < 0 ? P.mud0 : P.mud1, x + i, y + j); } };

  // ---- hřiště za svítání, plechovky z minulého dne; granáty dopadají čím dál blíž, stojící plechovka se otřese a zůstane
  const strip = (t, hits) => {
    const HZ = 78, fl = hits.some(([q]) => t - q > 0 && t - q < 0.12); sky(HZ, [NIGHT[2], '#5d5a78', '#8d7480', '#c98a5a', P.gold], 541, 1.5, 96); hills(HZ, 503, '#2b2a3e', '#8d7480', 10); stump(20, HZ + 6, 44, 1, '#1a1826'); stump(114, HZ + 6, 36, -1, '#1a1826');
    // záblesky děl za obzorem
    for (let i = 0; i < 9; i++) { const q = t - 0.35 - i * 0.62; if (q > 0 && q < 0.13) glow(18 + hash(i, 1, 542) * 100, HZ - 6, 22, 13, 0.9, '#fff6dc', P.gold); }
    field(HZ, fl ? ['#8a94a8', '#b9a7a0', '#e0c4a4', '#f6e8cb'] : ['#4d5c80', '#667692', '#8d8a9c', '#c3b4ac'], 0.5);
    for (let i = 0; i < 90; i++) { const x = 14 + hash(i, 1, 504) * 107, y = 112 + hash(i, 2, 504) * 62; px('#4d5c80', x, y, 2, 1); px('#b9b0b4', x, y + 1, 2, 1); }
    for (const [q, x, y, s] of hits) if (t > q + 0.1) crater(x, y, Math.round(6 * s));
    const near = hits.find(([q, , , , k]) => k && t > q && t < q + 0.6), sh = near ? (Math.floor(t * 24) % 2 ? 1 : -1) : 0;
    const L = [...hits.map((h, i) => [h[2], () => blast(h[1], h[2], t - h[0], h[3], i)]), [158, () => tin(46 + sh, 158)], [159, () => tinDown(91, 159)]]; for (const [, f] of L.sort((a, b) => a[0] - b[0])) f();
    snow(t); vig(67, 124, 94, 130, 1.5, 0.9);
    return near ? sh : 0;
  };

  // ---- pracovny: Dornstein (kámen, obloukové okno do hor) a Aldermere (obložení, okno do přístavu)
  const room = (t, side) => {
    const F = 152, T0 = 66; px(P.ink, 0, 0, W, H);
    for (let y = 0; y < F; y++) for (let x = 0; x < W; x++) {
      const li = Math.max(0, 1 - Math.hypot((x - 67) / 80, (y - 118) / 62)); let v;
      if (side) { const j = x % 17, rail = y === 116 || y === 117; v = 0.26 + li * 0.42 + (y > 117 ? (j === 0 ? -0.2 : j === 1 ? 0.12 : 0) : (vn(x / 6, y / 6, 551) - 0.5) * 0.06) + (rail ? 0.2 : 0); px(tone(y > 115 ? WOOD : [P.ink, '#1d2620', '#2c3a2c', '#44533a', '#5f6138'], v, x, y), x, y); }
      else { const r = Math.floor(y / 9), o = (r % 2) * 9, j = (x + o) % 18; v = 0.22 + li * 0.5 + (hash(Math.floor((x + o) / 18), r, 552) - 0.5) * 0.12 + (y % 9 === 0 || j === 0 ? -0.18 : y % 9 === 1 ? 0.07 : 0); px(tone(STONE, v, x, y), x, y); }
    }
    for (let x = 0; x < W; x += 34) for (let y = 0; y < T0 - 30; y++) for (let k = 0; k < 7; k++) px(tone(WOOD, 0.22 + k * 0.03 + y / 260, x + k, y), x + 10 + k, y);
    for (let x = 0; x < W; x++) for (let k = 0; k < 6; k++) px(tone(WOOD, 0.36 - k * 0.03, x, k), x, T0 - 30 + k);
    // okno
    const wx = 67, wy = 48, ww = 21, wh = 50; for (let y = 0; y < wh; y++) for (let x = -ww; x <= ww; x++) {
      if (!side && Math.hypot(x / ww, Math.min(0, y - 17) / 17) > 1) continue;
      const X = wx + x, Y = wy + y; let c = tone(['#5d6880', '#8a94a8', '#b4b2ae', '#dcd9cc'], y / wh + (vn(X / 12, Y / 5, 553 + side) - 0.5) * 0.4, X, Y);
      if (side) { if (y > 34) c = tone(['#2c3a58', '#4a5872', '#8a94a8'], 0.35 + (vn(X / 5, Y / 1.5 + t * 0.5, 554) - 0.5) * 0.9, X, Y); for (const [m, h] of [[-13, 27], [-3, 22], [9, 30]]) { if (Math.abs(x - m) < 1 && y > 36 - h && y < 36) c = '#23262e'; if (y > 32 && y < 37 && Math.abs(x - m) < 7 - (y - 32)) c = y === 33 ? '#a5512e' : '#23262e'; if ((y === 36 - h + 6 || y === 36 - h + 13) && Math.abs(x - m) < 5) c = '#23262e'; if (y > 36 - h + 6 && y < 32 && x > m && x - m < (y - (36 - h + 6)) * 0.3) c = '#6d7276'; } }
      else { const m = 14 + Math.abs(((x + 60) % 24) - 12) * 1.1 + vn(X / 4, 1, 555) * 5, n = 28 + vn(X / 7, 2, 556) * 10; if (y > m) c = y < m + 3 + vn(X / 3, Y / 3, 557) * 4 ? '#e8ecee' : '#46536e'; if (y > n) c = '#2f3b52'; }
      px(c, X, Y);
    }
    for (let i = 0; i < 16; i++) { const x = wx - ww + 1 + ((hash(i, 1, 558) * 40 + t * 3) % 40), y = wy + ((hash(i, 2, 558) * wh + t * 11) % wh); if (side || Math.hypot((x - wx) / ww, Math.min(0, y - wy - 17) / 17) < 0.95) px('#e8ecee', x, y); }
    for (let y = -2; y < wh + 2; y++) { const e = !side && y < 17 ? Math.round(ww * Math.sqrt(Math.max(0, 1 - ((17 - y) / 19) ** 2))) : ww; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) px(k === 1 ? P.mud2 : P.ink, wx + s * (e + k), wy + y); if (y >= 0 && y < wh) { px(P.ink, wx, wy + y); if (y === 17 || y === 34) px(P.ink, wx - e, wy + y, e * 2, 1); } }
    px(P.ink, wx - ww - 4, wy + wh, ww * 2 + 9, 4); px(P.mud3, wx - ww - 3, wy + wh, ww * 2 + 7, 1);
    if (side) for (const s of [-1, 1]) for (let y = -4; y < wh + 14; y++) for (let k = 0; k < 9; k++) px(tone([P.ink, P.rust2, P.rust, P.fire], 0.35 + Math.sin(k * 1.7) * 0.25 - y / 200, wx + k, wy + y), wx + s * (ww + 3 + k), wy + y);
    // podlaha a koberec
    for (let y = F; y < H; y++) for (let x = 0; x < W; x++) { const li = Math.max(0, 1 - Math.hypot((x - 67) / 74, (y - 160) / 44)), ru = y > F + 6 && y < F + 44 && Math.abs(x - 67) < 46 + (y - F) * 0.3; px(ru ? tone(side ? [P.ink, '#1d2620', '#33351f', '#5f6138'] : [P.ink, P.rust2, P.rust, P.fire], 0.24 + li * 0.45 + (y === F + 8 || y === F + 42 ? 0.3 : 0), x, y) : tone(WOOD, 0.16 + li * 0.42 + (y % 9 === 0 ? -0.14 : 0) + (vn(x / 14, y / 2, 559) - 0.5) * 0.12, x, y), x, y); }
    const fl = side ? R.flag_con : R.flag_heg; shadow(31, F + 4, 8); put(fl, 36, F + 4); shadow(100, F + 4, 8); put(fl, 104, F + 4);
    const who = side ? hale : vane; shadow(67, F + 5, 10); put(who, 67, F + 5 - bob(t, 0)); shadow(67, F + 28, 17); put(side ? R.desk_con : R.desk_heg, 67, F + 27);
    // lampa na stole
    const lx = 79, ly = F + 10; px(P.ink, lx - 1, ly - 6, 3, 7); px('#c9a227', lx, ly - 5, 1, 5); glow(lx, ly - 7, 13, 10, 0.55, P.gold, P.rust); px('#fff6dc', lx, ly - 8, 1, 2);
    vig(67, 126, 76, 104, 1.7, 0.82);
  };

  // ---- zákop zevnitř: prkna, opěry, pytle na okraji, laťová podlaha
  const trench = (t, side) => {
    const F = 156, WT = 112; sky(WT, side ? DEEP : [...DEEP, '#5d5a78', '#a98474'], 561 + side, 1.7, 40);
    for (let i = 0; i < 34; i++) px((Math.floor(t * 2 + i * 1.7) % 6) ? SNOW[1] : SNOW[3], Math.floor(hash(i, 1, 562 + side) * W), Math.floor(hash(i, 2, 562) * 60));
    for (let i = 0; i < 6; i++) { const q = (t + 0.7 - i * 1.3) ; if (q > 0 && q < 0.14) glow(20 + hash(i, 3, 563 + side) * 95, WT - 8, 26, 16, 0.8, P.gold, P.rust); }
    wire(WT - 12, 1, '#14121c');
    const lx = side ? 86 : 48, ly = side ? 126 : 126;
    for (let y = WT; y < F; y++) for (let x = 0; x < W; x++) { const li = Math.max(0, 1 - Math.hypot((x - lx) / 62, (y - ly) / 46)); px(tone(WOOD, 0.14 + li * 0.5 + (y % 8 === 0 ? -0.14 : y % 8 === 1 ? 0.06 : 0) + (vn(x / 16, y / 2, 564) - 0.5) * 0.16, x, y), x, y); }
    for (const x of [6, 64, 124]) for (let y = WT - 4; y < F + 2; y++) for (let k = 0; k < 5; k++) px(tone(WOOD, k === 0 ? 0.05 : 0.5 - k * 0.09 - Math.abs(x - lx) / 260, x + k, y), x + k, y);
    for (let r = 0; r < 2; r++) for (let i = -1; i < 11; i++) { const X = i * 14 + (r ? 7 : 0) + Math.round(hash(i, r, 565) * 2), Y = WT - 7 + r * 6; for (let y = 0; y < 7; y++) for (let x = 0; x < 14; x++) { if ((x === 0 || x === 13) && (y === 0 || y === 6)) continue; const e = y === 6 || x === 0 || x === 13; px(e ? P.ink : tone([P.mud0, P.mud2, P.sand, P.bone], 0.62 - y / 9 - Math.abs(X - lx) / 190, X + x, Y + y), X + x, Y + y); } if (!r) for (let x = 2; x < 12; x++) px(SNOW[by(X + x, Y) < 0.5 ? 1 : 2], X + x, Y); }
    for (let y = F; y < H; y++) for (let x = 0; x < W; x++) { const li = Math.max(0, 1 - Math.hypot((x - lx) / 70, (y - F - 6) / 40)), sl = (x + Math.floor((y - F) / 40) * 3) % 8, db = y > F + 2 && y < F + 34; px(db ? tone(WOOD, 0.2 + li * 0.45 + (sl === 0 ? -0.2 : sl === 1 ? 0.08 : 0), x, y) : tone([P.ink, P.dark, P.mud0, P.mud2, '#667692'], 0.3 + li * 0.2 + (vn(x / 9, y / 3, 566) - 0.5) * 0.5, x, y), x, y); }
    if (side) {
      shadow(84, F + 6, 9); put(R.ammo_crates, 24, F + 6); glow(90, F - 12, 24, 22, 0.6, P.gold, P.rust); put(R.lantern_post, 92, F + 6); px('#fff6dc', 89, F - 13, 3, 4);
      shadow(56, F + 14, 9); put(at(A.c_smoke, t * 2.2), 56, F + 14); for (let i = 0; i < 5; i++) { const q = (t * 0.4 + i / 5) % 1; if (by(i, Math.floor(q * 9)) < 0.9 - q * 0.8) px(SNOW[1], 52 + Math.sin(q * 5 + i) * 2, F - 12 - q * 16); }
    } else {
      put(R.notice_board, 24, F + 4); glow(48, F - 24, 18, 14, 0.5, P.gold, P.rust); px(P.ink, 47, F - 29, 4, 6); px(P.gold, 48, F - 28, 2, 4); px('#fff6dc', 48, F - 27, 2, 2);
      const n = Math.floor(t / 1.25) % 3; shadow(46, F + 12, 9); put(at(A.h_point, Math.min(8, (t % 1.25) * 9)), 46, F + 12);
      [[78, 12], [98, 16], [118, 11]].forEach(([x, y], i) => { shadow(x, F + y, 9); put(i === n && t > 0.3 ? once(A.h_sal, (t % 1.25) * 9) : at(A.h_rest, t * 1.5 + i), x, F + y - (i === n ? 0 : bob(t, i))); });
    }
    snow(t); vig(67, 130, 86, 112, 1.7, 0.84);
  };

  // ---- noční raid: muži Concordu se plazí na sever kolem plechovky, na valu Hegemonie hlídka kouří; vyletí světlice a všichni ztuhnou
  const raid = (t, flare) => {
    const q = t - flare, lit = q > 0.5 ? c01((q - 0.5) / 0.3) : 0, HZ = 82; sky(HZ, lit > 0.5 ? [NIGHT[1], NIGHT[3], '#8a94a8'] : [...DEEP], 571, 1.8);
    for (let i = 0; i < 40; i++) px((Math.floor(t * 2 + i * 1.7) % 6) ? SNOW[1] : SNOW[3], Math.floor(hash(i, 1, 572) * W), Math.floor(hash(i, 2, 572) * 50));
    hills(HZ, 573, lit > 0.5 ? '#3a4560' : '#14172a', lit > 0.5 ? SNOW[2] : SNOW[0], 9);
    field(HZ, lit > 0.5 ? ['#667692', '#8a94a8', '#c3cad0', '#eef0ee'] : [NIGHT[1], NIGHT[2], NIGHT[3], '#4d5c80'], 0.46, lit > 0.5 ? null : [92, 104, 50]);
    // hlídka za valem (nohy kryjí pytle, hlava a ramena volná)
    glow(108, 101, 16, 12, 0.6, P.gold, P.rust); shadow(92, 113, 9); put(at(A.h_watch, q > 0.4 ? 0 : t * 4), 92, 113); px(P.ink, 107, 98, 4, 7); px(P.gold, 108, 99, 2, 5); px('#fff6dc', 108, 100, 2, 2);
    for (let r = 0; r < 2; r++) for (let i = -1; i < 12; i++) { const X = i * 13 + (r ? 6 : 0), Y = 106 + r * 5; for (let y = 0; y < 6; y++) for (let x = 0; x < 13; x++) { if ((x === 0 || x === 12) && (y === 0 || y === 5)) continue; px(y === 5 || x === 0 || x === 12 ? P.ink : tone([P.dark, P.mud1, P.mud3, P.bone], 0.55 + lit * 0.3 - y / 10 - Math.abs(X - 98) / 170 * (1 - lit), X + x, Y + y), X + x, Y + y); } if (!r) for (let x = 2; x < 11; x++) px(lit ? SNOW[3] : SNOW[0], X + x, Y); }
    wire(130, 1, lit ? '#2b2722' : '#0b0d16'); for (let y = 121; y < 135; y++) for (let x = 34; x < 58; x++) px(tone(lit > 0.5 ? ['#8a94a8', '#c3cad0', '#eef0ee'] : [NIGHT[1], NIGHT[2], NIGHT[3]], 0.5 + (vn(x / 9, y / 3, 574) - 0.5) * 0.8, x, y), x, y); // mezera v drátu
    const k = Math.min(t, flare + 0.45), M = [[46, 148, 1.15, 0], [70, 156, 1.1, 2], [24, 158, 1.2, 5]];
    const L = [[148, () => tin(98, 148)], ...M.map(([x, y0, v, s]) => { const y = y0 - k * v; return [y, () => { const c = at(A.c_crawl, k * 4.5 + s); shadow(x, y + 3, 7); const X = Math.round(x - c.width / 2), Y = Math.round(y - c.height / 2); g.save(); g.translate(X, Y + c.height); g.scale(1, -1); g.drawImage(c, 0, 0); g.restore(); }]; })];
    for (const [, f] of L.sort((a, b) => a[0] - b[0])) f();
    // světlice
    if (q > 0) { const fy = q < 0.5 ? 100 - q * 150 : 26 + (q - 0.5) * 5, fx = 70 + q * 3; if (q > 0.5) glow(fx, fy, 34, 26, 0.9, '#fff6dc', SNOW[3]); for (let i = 0; i < 12; i++) if (by(i, i * 3) < 0.7) px(SNOW[2], fx - i * 0.3, fy + i * 3); px('#fff6dc', fx - 1, fy - 1, 3, 3); }
    snow(t); vig(67, 130, 92, 120, 1.6 - lit * 0.6, 0.86 + lit * 0.1);
  };
  return { art, strip, room, trench, raid };
}
