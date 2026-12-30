// Filmové scény Day reelu Den 51 (30. 12. 2026): márnice v Aldermere, detaily kabátu, bot a uzlu, cedulka se jménem, veslice v mlze, zátaras v přístavu, šedá loď.
// Vše v kódu v pixelové mřížce hry (1 px = 5,8 cm u scén s lidmi); lidé z art/cine/film50 (herní sprity). Kamera shoot() vybere výřez a zvětší ho na 1080×1920.
import { off } from './cinema.js';
import { loadImage } from './assets.js';
import { P, SNOW, WOOD, by, hash, vn, c01, toC, footOf } from './cinema-d44.js';

const SRC = import.meta.glob('../../art/cine/film50/{b_ship,s_guard_4,s_guard_7,clerkread,walk_4,walk_5,walk_6,back_4,s_props_0,s_props_2,s_props_3}.png', { eager: true, import: 'default' });
const OLIVE = ['#1b2013', '#2a311c', '#3c4427', '#515a33', '#687143', '#828a58'], LINING = ['#4a3a28', '#6b563a', '#8a7350', '#a89068', '#c0aa80'], CREAM = ['#a8987a', '#c4b592', '#dacdaa', '#ece2c6'];
const LEATHER = ['#1c130d', '#33221a', '#4e3424', '#6b4a30', '#8a6440'], BRASS = ['#6b4a1c', '#b07c2c', '#e0b04c', '#fff0b0'], RED = ['#4a100e', '#7a1c18', '#a82c22', '#cc4a34', '#e8785a'], LINEN = ['#7c8488', '#a2a8a8', '#c6c9c4', '#e2e2da', '#f2f0e8'];
const TILE = ['#1d2428', '#2f3a3e', '#4a585a', '#6c7a78', '#93a09a'], WALL = ['#17191c', '#24282a', '#363c3c', '#4c524e'], FLOOR = ['#141414', '#22211f', '#35322d', '#4a453c'];
const FOG = ['#59636e', '#747f88', '#8f9aa0', '#aab2b5', '#c3c8c8'], SEA = ['#1d2636', '#2c3a4c', '#465a6b', '#6d828e', '#a4b2b8'], PRE = ['#141a2a', '#1f2a40', '#33425a', '#566478', '#8a8f98'], NSEA = ['#0d121e', '#172030', '#243144', '#3b4c5e', '#6a7c88'];

export async function makeD51() {
  const RW = 1080, RH = 1920, ASP = RW / RH, GW = 180, GH = 320, art = off(RW, RH), out = art.getContext('2d'); out.imageSmoothingEnabled = false;
  const R = {}; await Promise.all(Object.entries(SRC).map(async ([k, u]) => { R[k.match(/([^/]+)\.png$/)[1]] = toC(await loadImage(u)); }));
  const mk = (w, h) => { const c = off(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; return { c, g, w, h }; };
  let S = null;
  const px = (c, x, y, w = 1, h = 1) => { S.g.fillStyle = c; S.g.fillRect(Math.round(x), Math.round(y), w, h); };
  const tone = (r, v, x, y) => { const u = c01(v) * (r.length - 1), i = Math.floor(u); return r[Math.min(r.length - 1, i + (u - i > by(x & 1023, y & 1023) ? 1 : 0))]; };
  const feet = new Map(), foot = (c) => { if (!feet.has(c)) feet.set(c, footOf(c)); return feet.get(c); };
  const put = (c, cx, f) => S.g.drawImage(c, Math.round(cx - c.width / 2), Math.round(f - foot(c)));
  // stojící postava dýchá: trup se zvedá o 1 px, nohy stojí
  const breathe = (c, cx, f, t, i = 0) => { const H = foot(c), x = Math.round(cx - c.width / 2), y = Math.round(f - H), up = Math.sin(t * 2.1 + i * 1.7) > 0.25 ? 1 : 0, cut = H - 11; S.g.drawImage(c, 0, cut, c.width, c.height - cut, x, y + cut, c.width, c.height - cut); S.g.drawImage(c, 0, 0, c.width, cut + up, x, y - up, c.width, cut + up); };
  const strip = (n, f, cx, ft, flip = false, h = 64) => { const s = R[n], N = s.width / 64, i = ((Math.floor(f) % N) + N) % N, x = Math.round(cx - 32), y = Math.round(ft - 56); S.g.save(); if (flip) { S.g.translate(x + 64, y); S.g.scale(-1, 1); } else S.g.translate(x, y); S.g.drawImage(s, i * 64, 0, 64, h, 0, 0, 64, h); S.g.restore(); };
  const shade = (cx, y, w, col = 'rgba(10,12,18,0.6)') => { cx = Math.round(cx); y = Math.round(y); for (let k = 0; k < 3; k++) for (let i = -w + k * 2; i <= w - k * 2; i++) if (by((cx + i) & 1023, (y + k) & 1023) < 0.7) px(col, cx + i, y - 1 + k); };
  const glow = (x, y, rx, ry, k, c1, c2) => { x = Math.round(x); y = Math.round(y); for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) { const d = Math.hypot(i / rx, j / ry); if (d < 1 && by((x + i) & 1023, (y + j) & 1023) < (1 - d) * k) px(d < 0.45 ? c1 : c2, x + i, y + j); } };
  const shoot = (w, cx, cy, vw) => { vw = Math.min(vw, w.w, w.h * ASP); const vh = vw / ASP, x = Math.max(0, Math.min(w.w - vw, cx - vw / 2)), y = Math.max(0, Math.min(w.h - vh, cy - vh / 2)); out.drawImage(w.c, x, y, vw, vh, 0, 0, RW, RH); };
  const FL = [...Array(150).keys()].map((n) => [hash(n, 3, 1101) * GW, hash(n, 5, 1102) * GH, 9 + hash(n, 7, 1103) * 14, hash(n, 9, 1104)]);
  const flakes = (t, k = 1) => { for (const [x0, y0, sp, r] of FL.slice(0, 150 * k)) { const z = r > 0.88 ? 2 : 1; out.fillStyle = r > 0.55 ? '#eef2f4' : '#b4bfca'; out.fillRect(Math.floor((x0 + Math.sin(t * 0.8 + r * 9) * 5 - t * 5 + GW * 40) % GW) * 6, Math.floor((y0 + t * sp) % GH) * 6, z * 6, z * 6); } };
  const DUST = [...Array(26).keys()].map((n) => [hash(n, 1, 1111) * GW, hash(n, 2, 1112) * GH, hash(n, 3, 1113)]);
  const dust = (t) => { for (const [x, y, r] of DUST) if (Math.sin(t * 0.7 + r * 20) > 0) { out.fillStyle = 'rgba(240,224,180,0.5)'; out.fillRect(Math.floor((x + Math.sin(t * 0.3 + r * 9) * 8 + GW) % GW) * 6, Math.floor((y - t * 3 * (0.4 + r) + GH * 9) % GH) * 6, 6, 6); } };
  const vig = (() => { const v = off(GW, GH), x = v.getContext('2d'); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const d = Math.hypot((i - GW / 2) / (GW * 0.64), (j - GH / 2) / (GH * 0.67)); if (d > 0.72 && by(i, j) < (d - 0.72) * 1.8) { x.fillStyle = '#0b0d12'; x.fillRect(i, j, 1, 1); } } return () => out.drawImage(v, 0, 0, RW, RH); })();
  // pixelový text (bez vyhlazení)
  const T = new Map();
  const text = (s, size, col, x, y, cx = false) => { const k = `${s}|${size}|${col}`; if (!T.has(k)) { const c = off(400, 60), g = c.getContext('2d', { willReadFrequently: true }); g.font = `${size}px Silkscreen`; g.textBaseline = 'top'; g.fillStyle = col; g.fillText(s, 2, 2); const w = Math.ceil(g.measureText(s).width), d = g.getImageData(0, 0, 400, 60); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0; g.putImageData(d, 0, 0); T.set(k, [c, w]); } const [c, w] = T.get(k); S.g.drawImage(c, Math.round(x - (cx ? w / 2 : 0)) - 2, Math.round(y) - 2); return w; };
  const wood = (x0, y0, x1, y1, s, k = 0.42, ph = 26) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const r = Math.floor(y / ph); px(y % ph === 0 ? '#15100c' : tone(WOOD, k + (hash(r, 1, s) - 0.5) * 0.22 + (vn(x / 24, y / 1.7, s + r) - 0.5) * 0.42 - Math.hypot((x - 90) / 330, (y % 320 - 150) / 520) * 0.5, x, y), x, y); } };

  // ---- márnice: kachlíky, chladicí schránky, vysoké okno do přístavu, hodiny, dveře, stůl s kabátem a botami
  const RMW = 250, RMH = 230, FY = 146, TX = 128, room = mk(RMW, RMH), roomB = mk(RMW, RMH); S = roomB;
  for (let y = 0; y < FY; y++) for (let x = 0; x < RMW; x++) { const L = 1 - Math.hypot((x - TX) / 125, (y - 112) / 100); px(y < 74 ? tone(WALL, 0.25 + L * 0.7 + (vn(x / 17, y / 13, 1121) - 0.5) * 0.3, x, y) : (x % 12 === 0 || (y - 74) % 9 === 0) ? TILE[0] : tone(TILE, 0.3 + L * 0.75 + (hash(Math.floor(x / 12), Math.floor((y - 74) / 9), 1122) - 0.5) * 0.18 + ((y - 74) % 9 === 1 ? 0.12 : 0), x, y), x, y); }
  for (let x = 0; x < RMW; x++) { px('#0e1012', x, 73, 1, 2); px(TILE[1], x, 72); px('#0e0f10', x, FY - 4, 1, 4); }
  for (let y = FY; y < RMH; y++) for (let x = 0; x < RMW; x++) { const L = 1 - Math.hypot((x - TX) / 95, (y - 172) / 50), st = 14; px((y - FY) % st === 0 || (x + ((y - FY) / st | 0) * 11) % 24 === 0 ? '#100f0e' : tone(FLOOR, 0.28 + L * 0.75 + (vn(x / 9, y / 4, 1123) - 0.5) * 0.3, x, y), x, y); }
  for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) { const x = 18 + c * 25, y = 88 + r * 25; px('#0e1012', x - 1, y - 1, 25, 25); for (let j = 0; j < 23; j++) for (let i = 0; i < 23; i++) px(tone(TILE, i < 1 || j < 1 ? 0.85 : i > 21 || j > 21 ? 0.15 : 0.5 + (vn((x + i) / 7, (y + j) / 7, 1124) - 0.5) * 0.3, x + i, y + j), x + i, y + j); px('#0e1012', x + 8, y + 12, 8, 3); px('#93a09a', x + 8, y + 11, 8, 1); px(CREAM[2], x + 8, y + 4, 8, 4); }
  // okno: noční přístav za mřížemi
  const wx = 84, wy = 30, ww = 46, wh = 34; px('#0e0f10', wx - 3, wy - 3, ww + 6, wh + 6); px(TILE[3], wx - 4, wy + wh + 3, ww + 8, 2);
  for (let y = 0; y < wh; y++) for (let x = 0; x < ww; x++) px(y < 22 ? tone(['#5d6b7c', '#8595a4', '#b2bec6', '#d4dadb'], y / 24 + (vn(x / 9, y / 4, 1125) - 0.5) * 0.4, x, y) : tone(SEA, 0.35 + (vn(x / 4, y, 1126) - 0.5) * 0.6, x, y), wx + x, wy + y);
  for (const [x, h] of [[6, 16], [22, 20], [36, 13]]) { px('#28303a', wx + x, wy + 22 - h, 1, h); px('#28303a', wx + x - 4, wy + 26 - h, 9, 1); px('#28303a', wx + x - 6, wy + 21, 13, 3); }
  for (let x = 0; x < 5; x++) px('#0e0f10', wx + x * 11, wy, 2, wh); px('#0e0f10', wx, wy + 16, ww, 2); for (let x = 0; x < ww; x++) px(SNOW[3], wx + x, wy + wh - 1 - (hash(x, 1, 1127) > 0.5 ? 1 : 0), 1, 2);
  // hodiny: deset hodin
  for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const d = Math.hypot(i, j); if (d < 8.5) px(d > 6.8 ? '#17130f' : CREAM[3], 160 + i, 46 + j); } for (let a = 0; a < 12; a++) px('#33291f', 160 + Math.round(Math.sin(a * Math.PI / 6) * 5.4), 46 - Math.round(Math.cos(a * Math.PI / 6) * 5.4)); for (let k = 0; k < 6; k++) px('#17130f', 160, 46 - k); for (let k = 0; k < 4; k++) px('#17130f', 160 - k, 46 - Math.round(k * 0.6));
  // police s lahvemi
  px('#2a1d14', 196, 40, 40, 3); [[198, 9, '#4f6b52'], [204, 12, '#6b4a2c'], [210, 8, '#8fa0a0'], [216, 11, '#7a3a2a'], [223, 9, '#4f6b52'], [229, 12, '#8fa0a0']].forEach(([x, h, c]) => { px(c, x, 40 - h, 4, h); px('#e8e4d4', x, 40 - h, 1, h - 2); px('#17130f', x + 1, 38 - h, 2, 2); });
  // lehátko pod prostěradlem (vlevo vzadu)
  px('#0e1012', 14, 152, 60, 2); for (const x of [18, 68]) px('#3a4446', x, 153, 2, 13); shade(44, 167, 30);
  const covered = () => { for (let x = 0; x < 54; x++) { const h = Math.round(3 + (x < 11 ? 4 * Math.sin(c01(x / 11) * Math.PI) : 0) + (x > 9 && x < 44 ? 3 + Math.sin((x - 9) / 35 * Math.PI) * 2.4 : 0) + (x >= 44 ? 4.5 * Math.sin(c01((x - 43) / 10) * Math.PI) : 0)), dr = 5 + Math.round(vn(x / 5, 1, 1128) * 4); for (let y = -h; y < dr; y++) px(tone(LINEN, y === -h ? 0.95 : 0.7 - (y + h) / 22 + (vn(x / 3, y / 8, 1129) - 0.5) * 0.5, x, y & 63), 17 + x, 152 + y); } }; covered();
  // dveře vpravo
  const DX = 200, DY = 90; px('#0e0c0a', DX - 3, DY - 3, 32, FY - DY + 3);
  const table = (sw) => { shade(TX, 184, 34); for (const x of [TX - 27, TX + 25]) px('#2a1d14', x, 170, 3, 14); px('#17100b', TX - 31, 169, 62, 3); for (let y = 0; y < 8; y++) for (let x = -30; x < 30; x++) px(tone(WOOD, 0.72 + sw * 0.06 - y / 30 + (vn(x / 9, y, 1131) - 0.5) * 0.4, x + 64, y), TX + x, 161 + y);
    px('#10130a', TX - 23, 157, 28, 10); for (let y = 0; y < 9; y++) for (let x = 0; x < 26; x++) px(tone(OLIVE, (y < 1 ? 0.9 : 0.62) - y / 26 + (x > 11 && x < 14 ? -0.25 : 0) + (vn(x / 4, y / 2, 1132) - 0.5) * 0.35 + (y === 5 ? -0.25 : 0), x, y), TX - 22 + x, 157 + y); px(P.gold, TX - 9, 159, 2, 2); px(CREAM[3], TX - 1, 162, 5, 3);
    for (const x of [TX + 9, TX + 18]) { px('#0f0a07', x - 1, 156, 8, 11); px(LEATHER[3], x, 157, 4, 8); px(LEATHER[4], x, 157, 1, 7); px(LEATHER[2], x + 3, 162, 4, 4); px(LEATHER[4], x + 4, 162, 2, 1); px('#0f0a07', x, 166, 7, 1); } };
  const lampOver = (sw) => { const x = TX + Math.round(sw * 6); for (let y = 0; y < 82; y++) px('#0e0f10', TX + sw * 6 * (y / 82), y); px('#1f2a24', x - 9, 86, 19, 4); px('#2f3d34', x - 6, 83, 13, 3); px('#fff2c8', x - 4, 90, 9, 2); for (let y = 92; y < 97; y++) for (let i = -9 + (y - 92); i <= 9 - (y - 92); i++) if (by((x + i) & 1023, y) < 0.9 - (y - 92) * 0.2) px('#f0d696', x + i, y); };
  const morgue = (t, { door = null, empty = false, sway = 0.35 }, cam) => {
    S = room; S.g.drawImage(roomB.c, 0, 0); const sw = Math.sin(t * 1.3) * sway, op = door == null ? 0 : c01((t - door) / 0.5);
    if (op > 0) { for (let y = 0; y < FY - DY; y++) for (let x = 0; x < 26; x++) px(tone(['#3a4048', '#6f7c88', '#a6b2ba', '#d6dcde'], 0.75 - y / 90 + (vn(x / 8, y / 9, 1133) - 0.5) * 0.3, x, y), DX + x, DY + y); for (let k = 0; k < 14; k++) { const q = (t * 0.6 + k / 14) % 1; px('#fff', DX + ((k * 7 + t * 4) % 26), DY + q * (FY - DY)); } }
    const dw = Math.round(26 - 21 * op); for (let y = 0; y < FY - DY; y++) for (let x = 0; x < dw; x++) px(x === dw - 1 ? '#17100b' : tone(WOOD, 0.34 + (hash(Math.floor(x / (dw / 4)), 1, 1134) - 0.5) * 0.2 + (vn(x, y / 9, 1135) - 0.5) * 0.3, x, y), DX + x, DY + y); if (op < 0.2) px(BRASS[2], DX + 21, DY + 30, 2, 3);
    const it = []; if (!empty) { it.push([170, () => { shade(94, 170, 9); breathe(R.s_guard_7, 84, 170, t, 0); }]); it.push([166, () => { shade(158, 166, 8); strip('clerkread', t * 5, 158, 166); }]); }
    if (door != null) { const v = 17, g = c01((t - door - 0.45) / 1.9), X = 213 - 34 * g, Y = 152 + 22 * g; if (t > door + 0.45) it.push([Y, () => { shade(X, Y, 8); strip('walk_4', g < 1 ? (t - door) * 9 : 0, X, Y - (g >= 1 && Math.sin(t * 2.2) > 0.3 ? 0 : 0), true); }]); }
    it.push([184, () => table(sw)]); it.sort((a, b) => a[0] - b[0]).forEach((q) => q[1]()); lampOver(sw);
    shoot(room, cam[0], cam[1], cam[2]); dust(t); vig();
  };

  // ---- kabát zblízka: podšívka s cedulkou, zapínání s knoflíky, čistý lem
  const coatW = mk(180, 620); S = coatW; wood(0, 540, 180, 620, 1141);
  const edge = (y) => 96 + Math.sin(y / 46) * 9 + (y < 210 ? (210 - y) * 0.42 : 0);
  for (let y = 0; y < 566; y++) for (let x = 0; x < 180; x++) {
    const yy = y + Math.sin(x / 23) * 4; if (yy > 556) continue;
    const e = edge(y), vv = y - (152 + x * 0.95), lin = vv < 0 && x < e - 14, f = Math.sin(x / 15 + Math.sin(y / 47) * 2.2 + y / 90) * 0.17 + (vn(x / 40, y / 70, 1142) - 0.5) * 0.5, w = ((x + y) % 4 === 0 ? 0.07 : 0) - ((x - y + 1024) % 4 === 0 ? 0.07 : 0);
    let v = 0.5 + f + w; if (lin) { const q = (x + y) % 26 === 0 || (x - y + 2600) % 26 === 0; px(q ? LINING[0] : tone(LINING, 0.52 + f * 0.8 + ((x + y) % 26 === 1 ? 0.2 : 0), x, y), x, y); continue; }
    const d = x - e; if (vv >= 0 && vv < 3 && x < e - 12) v -= 0.5; if (vv >= 3 && vv < 5 && x < e - 14) v += 0.2; if (d >= -14 && d < -12) v -= 0.45; if (d >= 0 && d < 3) v -= 0.55; if (d >= 3 && d < 5) v += 0.22; if (yy > 552) v -= 0.4;
    px(tone(OLIVE, v, x, y), x, y);
    if ((Math.round(d) === 11 && y % 7 < 4) || (Math.round(yy) === 538 && x % 7 < 4)) px('#a8a878', x, y); if (Math.round(yy) === 540) px(OLIVE[1], x, y);
  }
  { const x = 20, y = 92, w = 84, h = 54; for (let j = -2; j < h + 4; j++) for (let i = -2; i < w + 4; i++) if (by(i + 8, j + 8) < 0.75) px('#2a1f14', x + i + 2, y + j + 2); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(j === 0 || i === 0 || j === h - 1 || i === w - 1 ? CREAM[0] : tone(CREAM, 0.72 + (vn(i / 13, j / 9, 1143) - 0.5) * 0.5 + ((i + j) % 2 ? 0.04 : -0.04), i, j), x + i, y + j);
    for (const [i, j] of [[4, 4], [w - 8, 4], [4, h - 7], [w - 8, h - 7]]) { px('#3c2f1c', x + i, y + j, 4, 1); px('#3c2f1c', x + i + 1, y + j - 1, 1, 4); }
    text('REEDBROOK', 8, '#2f2820', x + w / 2, y + 9, true); for (let i = 12; i < w - 12; i++) px('#8a7a58', x + i, y + 22); text('DEPOT LOT', 8, '#5b4a35', x + w / 2, y + 24, true); text('NOT ISSUED', 8, '#a82c22', x + w / 2, y + 37, true); }
  const button = (bx, byy, r, yellow) => {
    for (let j = -r - 2; j <= r + 5; j++) for (let i = -r - 2; i <= r + 5; i++) if (Math.hypot(i - 3, j - 3) < r + 2 && by(i + 64, j + 64) < 0.8) px('#12160c', bx + i, byy + j);
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j); if (d > r) continue; const l = (-i - j) / r; px(d > r - 1.2 ? '#17110b' : tone(['#241a12', '#46331f', '#6d5232', '#96754a', '#c09c68'], d > r * 0.72 ? 0.5 + l * 0.36 : 0.42 - l * 0.2 + (vn(i / 5, j / 5, 1144) - 0.5) * 0.2, i + 64, j + 64), bx + i, byy + j); }
    const q = Math.max(2, Math.round(r * 0.27)), th = yellow ? 3 : 1; for (const [i, j] of [[-q, -q], [q, -q], [-q, q], [q, q]]) for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (Math.hypot(a, b) < (yellow ? 2.6 : 1.5)) px('#0f0a07', bx + i + a, byy + j + b);
    const Y = yellow ? ['#8a6414', '#d8a82c', '#ffe48a'] : [OLIVE[1], OLIVE[4], OLIVE[5]]; for (const s of [1, -1]) for (let o = -th; o <= th; o++) for (let k = -q; k <= q; k++) px(Y[(k + o + 90) % 3], bx + k + (o * 0.7), byy + k * s - o * 0.7 * s, 1, yellow ? 2 : 1);
    if (yellow) for (let k = 0; k < 46; k++) { const a = k / 46, x = bx + q + a * 25 + Math.sin(a * 5) * 3, y = byy + q + a * a * 34 + Math.sin(a * 8) * 4; px('#17110b', x + 1, y + 2, 2, 1); px(Y[k % 3], x, y, 2, 2); } };
  button(134, 322, 24, true); button(131, 442, 15, false);
  const coat = (cy, vw, t, cx = 90) => { shoot(coatW, cx, cy, vw); dust(t); vig(); };

  // ---- podrážky bot s mosaznými cvočky
  const bootW = mk(180, 320), bootB = mk(180, 320); S = bootB; wood(0, 0, 180, 320, 1151, 0.36, 40);
  const TACK = [];
  [[52, 74, -1], [128, 82, 1]].forEach(([cx, y0, sd], n) => {
    const H = 172, hw = (v) => v < 0.62 ? (v < 0.3 ? 30 * Math.sqrt(1 - ((0.3 - v) / 0.3) ** 2.2) : 30 - 11 * ((v - 0.3) / 0.32) ** 1.4) : v < 0.7 ? 19 + 3 * ((v - 0.62) / 0.08) : 22 * (v < 0.88 ? 1 : Math.sqrt(1 - ((v - 0.88) / 0.12) ** 2)), sh = (v) => sd * -4 * Math.sin(v * 3);
    for (let j = 0; j < H; j++) { const v = j / H, w = hw(v), c = cx + sh(v); for (let i = -w; i <= w + 8; i++) if (by((c + i + 5) & 1023, (y0 + j + 6) & 1023) < 0.75) px('#0c0806', c + i + 2, y0 + j + 7); }
    for (let j = 0; j < H; j++) { const v = j / H, w = hw(v), c = cx + sh(v); for (let i = -Math.floor(w); i <= w; i++) { const e = w - Math.abs(i), heel = v > 0.7; px(e < 1.6 || j < 2 ? '#0c0806' : heel && v < 0.715 ? '#0c0806' : tone(LEATHER, (heel ? 0.44 : 0.62) + (vn((c + i) / 9, (y0 + j) / 20, 1152 + n) - 0.5) * 0.5 - i / 110 + (e < 4 ? 0.2 : 0) + (heel && v < 0.735 ? 0.3 : 0), Math.round(c + i), y0 + j), c + i, y0 + j); if (e > 5 && e < 6.2 && j % 5 < 3 && !heel) px('#c0a070', c + i, y0 + j); } }
    for (let k = 0; k < 7; k++) for (const s of [-1, 1]) { const v = 0.12 + k * 0.075; TACK.push([cx + sh(v) + s * (hw(v) - 11), y0 + v * H]); } for (let k = 0; k < 5; k++) TACK.push([cx + sh(0.3) + (k - 2) * 7, y0 + H * (0.26 + (k % 2) * 0.05)]);
    for (let k = 0; k < 9; k++) { const a = k / 8 * Math.PI, w = 15; TACK.push([cx + sh(0.85) + Math.cos(a) * w, y0 + H * 0.82 + Math.sin(a) * 19]); }
  });
  for (const [x, y] of TACK) { px('#0c0806', x - 2, y - 1, 5, 4); px(BRASS[0], x - 1, y - 2, 3, 5); px(BRASS[1], x - 2, y - 1, 5, 3); px(BRASS[2], x - 1, y - 1, 3, 2); px(BRASS[3], x - 1, y - 1); }
  const boots = (t, u) => { S = bootW; S.g.drawImage(bootB.c, 0, 0); TACK.forEach(([x, y], i) => { const g = Math.sin(t * 2.4 - (x + y) / 26 + hash(i, 1, 1153)); if (g > 0.9) { px('#fffbe0', x - 1, y - 1, 2, 2); if (g > 0.97) { px('#fff0b0', x - 3, y - 1, 7, 1); px('#fff0b0', x, y - 4, 1, 7); } } }); shoot(bootW, 90 + 6 * u, 158 - 6 * u, 172 - 46 * u); dust(t); vig(); };

  // ---- červený uzel na plátně v plechové misce
  const knotW = mk(180, 320); S = knotW; wood(0, 0, 180, 320, 1161, 0.3, 46);
  for (let y = 58; y < 262; y++) for (let x = 8; x < 172; x++) { const e = Math.min(x - 8, 171 - x, y - 58, 261 - y), cr = (x < 18 || x > 161) && (y < 68 || y > 251) && Math.hypot(Math.max(18 - x, x - 161, 0), Math.max(68 - y, y - 251, 0)) > 10; if (cr) continue; px(e < 2 ? '#14181a' : e < 9 ? tone(TILE, (x + y < 220 ? 0.95 : 0.35) + (vn(x / 5, y / 5, 1162) - 0.5) * 0.2, x, y) : e < 11 ? '#1d2428' : tone(LINEN, 0.62 + Math.sin(x / 17 + y / 31 + Math.sin(y / 23) * 1.6) * 0.17 + (vn(x / 30, y / 22, 1163) - 0.5) * 0.55 + ((x + y) % 3 ? 0 : -0.05), x, y), x, y); }
  const LAY = []; const rope = (pts, r) => LAY.push([pts, r]); const ropeDraw = (pts, r, pass) => { // kroucené lanko podél křivky, světlo zleva shora
    const P2 = []; for (let i = 1; i < pts.length - 2; i++) for (let k = 0; k < 90; k++) { const s = k / 90, [a, b, c, d] = [pts[i - 1], pts[i], pts[i + 1], pts[i + 2]], f = (n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * s + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * s * s + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * s ** 3); P2.push([f(0), f(1)]); }
    if (!pass) for (const [x, y] of P2) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.hypot(i, j) <= r && by((x + i + 64) & 1023, (y + j + 64) & 1023) < 0.7) px('#5c6266', x + i + 4, y + j + 5);
    if (pass) for (let L = 0, k = 1; k < P2.length; k++) { const [x, y] = P2[k], dx = x - P2[k - 1][0], dy = y - P2[k - 1][1], l = Math.hypot(dx, dy) || 1; L += l; const nx = -dy / l, ny = dx / l; for (let o = -r; o <= r; o += 0.5) { const X = x + nx * o, Y = y + ny * o, a = Math.abs(o) / r, tw = ((L * 0.55 + o * 0.9) % 6 + 6) % 6; px(a > 0.88 ? '#2a0807' : tone(RED, 0.62 - (nx * o + ny * o) / r * 0.3 - (tw < 1.3 ? 0.42 : 0) + (tw > 3 && tw < 4.2 ? 0.16 : 0), Math.round(X), Math.round(Y)), X, Y); } } };
  // smyčka kolem kotníku a dva propletené oblouky uzlu
  rope([[60, 176], [70, 168], [36, 140], [42, 98], [90, 80], [138, 98], [144, 140], [110, 168], [120, 176]], 6);
  rope([[40, 236], [44, 226], [64, 196], [84, 176], [104, 162], [118, 170], [112, 184], [96, 186], [84, 178]], 6);
  rope([[140, 240], [136, 230], [116, 200], [96, 180], [78, 162], [62, 170], [68, 184], [84, 187], [94, 180]], 6);
  rope([[92, 188], [84, 176], [94, 166], [106, 160], [114, 154]], 6);
  LAY.forEach(([a, b]) => ropeDraw(a, b, 0)); LAY.forEach(([a, b]) => ropeDraw(a, b, 1));
  for (const [x, y, s] of [[44, 226, -1], [136, 230, 1]]) for (let k = -4; k <= 4; k++) for (let j = 0; j < 9 + (hash(k + 9, 1, 1164) * 6 | 0); j++) px(RED[(k + j + 20) % 3 + 1], x + s * j * 0.55 + k * (1 + j * 0.07), y + j);
  const knot = (t, u) => { shoot(knotW, 90, 160 - 8 * u, 176 - 62 * u); dust(t); vig(); };

  // ---- cedulka: UNKNOWN se přeškrtne a psací stroj napíše jméno
  const tagW = mk(180, 320), tagB = mk(180, 320); S = tagB; for (let y = 0; y < 320; y++) for (let x = 0; x < 180; x++) px(tone(LINEN, 0.42 + Math.sin(x / 19 - y / 27 + Math.sin(y / 31) * 2) * 0.2 + (vn(x / 34, y / 26, 1171) - 0.5) * 0.6 - Math.hypot((x - 90) / 260, (y - 150) / 360), x, y), x, y);
  for (let k = 0; k < 90; k++) { const a = k / 90, x = 90 + Math.sin(a * 4) * 16 * a, y = 88 - a * 92; px('#5c6266', x + 2, y + 2, 2, 2); px(k % 4 < 2 ? '#b89a62' : '#8a6e3e', x, y, 2, 2); }
  for (let y = 78; y < 236; y++) for (let x = 14; x < 166; x++) { const c = y < 104 ? 104 - y : 0; if (x < 14 + c || x > 165 - c) continue; if (Math.hypot(x - 90, y - 92) < 4.5) { px('#2f2820', x, y); continue; } const e = x === 14 + c || x === 165 - c || y === 78 || y === 235, ring = Math.hypot(x - 90, y - 92) < 8; if (by((x + 5) & 1023, (y + 6) & 1023) < 0.6) px('#4a5054', x + 4, y + 5); px(e ? '#8a7650' : ring ? '#a82c22' : tone(CREAM, 0.7 + (vn(x / 21, y / 17, 1172) - 0.5) * 0.55, x, y), x, y); }
  text('CITY MORGUE, ALDERMERE', 8, '#5b4a35', 90, 110, true); for (let x = 24; x < 156; x++) { px('#8a7650', x, 124); px('#c4b592', x, 160); px('#c4b592', x, 190); px('#c4b592', x, 219); } text('NAME', 8, '#8a7650', 24, 128);
  const tag = (t, at, u) => { // at = kdy začne psát
    S = tagW; S.g.drawImage(tagB.c, 0, 0); const w = text('UNKNOWN', 16, '#4a3a28', 90, 138, true), x = c01((t - at + 0.45) / 0.3); for (let k = 0; k < (w + 10) * x; k++) { for (const o of [0, 5]) px('#a82c22', 90 - w / 2 - 5 + k, 146 + o - Math.round(k / 22) + Math.round(Math.sin(k / 9 + o)), 1, 1); }
    const ty = (s, a, sp) => s.slice(0, Math.max(0, Math.floor((t - a) * sp))); text(ty('KAMIL DARAN', at, 14), 16, '#1c1712', 24, 168); text(ty('TALLY-CLERK, DHAR KESH', at + 1, 24), 8, '#2f2820', 24, 202); shoot(tagW, 90, 160, 180 - 22 * u); dust(t); vig(); };

  // ---- molo v mlze: hlídač s lucernou, veslice mizí
  const pier = mk(300, 300), pierB = mk(300, 300); S = pierB;
  for (let y = 0; y < 300; y++) for (let x = 0; x < 300; x++) px(tone(FOG, 0.72 - Math.abs(y - 104) / 260 + (vn(x / 60, y / 13, 1181) - 0.5) * 0.45, x, y), x, y);
  for (const [x, h, w] of [[20, 26, 34], [70, 18, 26], [228, 22, 40]]) for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) if (y > Math.abs(i - w / 2) * 0.5 - 3 && by((x + i) & 1023, y) < 0.55) px(FOG[1], x + i, 100 - h + y);
  const planks = (y0, x0, x1) => { for (let y = y0; y < 300; y++) for (let x = x0; x < x1; x++) { const b = 11 + Math.floor((y - y0) / 10), e = (x + Math.floor((y - y0) * (x - 150) / 700) + 990) % b === 0; px(y === y0 ? SNOW[3] : e ? '#17130f' : vn(x / 17, y / 5, 1182) > 0.6 ? tone([SNOW[1], SNOW[2], SNOW[3]], vn(x / 7, y / 3, 1183), x, y) : tone(WOOD, 0.4 + (vn(x / 2, y / 8, 1184) - 0.5) * 0.35, x, y), x, y); } };
  const water = (t, y0, y1, ramp, w, k = 0.3) => { for (let y = y0; y < y1; y++) for (let x = 0; x < w; x++) px(tone(ramp, k + (y - y0) / 260 + (vn(x / 12 + t * 0.3, y / 1.6 + Math.sin(t * 0.8) * 0.3, 1185) - 0.5) * 0.7, x, y), x, y); };
  // mlha: valící se chuchvalce s měkkým okrajem (nahoře, dole i zepředu), uvnitř živá struktura
  const mist = (t, y0, y1, ramp, k, s, w, x0 = -999) => { for (let y = y0; y < y1; y++) { const ev = Math.min(1, Math.sin((y - y0) / (y1 - y0) * Math.PI) * 1.6); for (let x = Math.max(0, Math.floor(x0 - 60)); x < w; x++) { const n = vn(x / 38 - t * 0.14, y / 10, s) * 0.65 + vn(x / 13 - t * 0.22, y / 5 + t * 0.05, s + 1) * 0.35, v = (n - 1 + k * ev * c01((x - x0 + 60) / 70)) * 3; if (v > by(x & 1023, y & 1023)) px(tone(ramp, 0.1 + n * 0.9, x, y), x, y); } } };
  const boat = (t, u, cam) => {
    S = pier; S.g.drawImage(pierB.c, 0, 0); water(t, 100, 178, ['#3a4652', '#53616c', '#6f7e88', '#8f9ba1', '#b4bcbd'], 300, 0.38);
    const X = 128 + 74 * u, Y = 140 - 11 * u + Math.round(Math.sin(t * 1.6) * 0.8), a = Math.sin(t * 2.6);
    for (let i = -44; i < 26; i++) if (hash(i + 60, Math.floor(t * 4), 1186) > 0.55) px('#c3c8c8', X + i - 6, Y + 9 + (i & 1));
    strip('walk_5', a > 0 ? 0 : 1, X + (a > 0 ? 1 : -1), Y + 14, true, 49);
    for (let y = 0; y < 9; y++) { const w0 = 27 - (y > 5 ? (y - 5) * 3 : 0); for (let x = -w0; x <= w0 + (y < 4 ? 3 - y : 0); x++) px(y === 0 ? '#8a6e4a' : y === 8 || x === -w0 ? '#17100b' : tone(['#2a1d14', '#46311f', '#6b4a30'], 0.7 - y / 10 + (y === 3 || y === 6 ? -0.5 : 0), x + 64, y), X + x, Y + y); }
    for (let k = 0; k < 24; k++) { const ox = X - 2 + (k - 6) * (0.75 * a), oy = Y - 3 + k * 0.62; px(k > 18 ? '#a08458' : '#c0a070', ox, oy, k > 18 ? 3 : 1, 2); }
    mist(t, 70, 176, FOG.slice(1), 1.5 * c01((u - 0.3) / 0.65), 1187, 300, X + 110 - 230 * c01((u - 0.55) / 0.45)); planks(174, 0, 300);
    for (const x of [30, 96, 214, 280]) { px('#17100b', x - 4, 158, 9, 34); for (let y = 0; y < 32; y++) for (let i = 0; i < 7; i++) px(tone(WOOD, 0.6 - i / 12 + (vn(i, y / 6, x) - 0.5) * 0.3, i, y), x - 3 + i, 159 + y); px(SNOW[3], x - 4, 156, 9, 3); }
    shade(112, 196, 10); S.g.drawImage(R.back_4, Math.sin(t * 1.9) > 0.3 ? 64 : 0, 0, 64, 64, 80, 140, 64, 64); { const lx = 125, ly = 181 + (Math.sin(t * 1.7) > 0 ? 1 : 0); glow(lx, ly, 20, 14, 0.3, '#ffe6a8', '#c89a50'); px('#17130f', lx - 2, ly - 5, 5, 9); px('#fff2c8', lx - 1, ly - 3, 3, 5); px('#17130f', lx, ly - 8, 1, 3); }
    shoot(pier, cam[0], cam[1], cam[2]); vig();
  };

  // ---- ústí přístavu: řetězový zátaras se zavírá, za ním uvázlý parník
  const HBW = 320, hb = mk(HBW, 310), hbB = mk(HBW, 310); S = hbB;
  for (let y = 0; y < 120; y++) for (let x = 0; x < HBW; x++) px(tone(['#7f8a9b', '#9aa5b0', '#b9bfc0', '#dcd6c4'], y / 130 + (vn(x / 46, y / 9, 1191) - 0.5) * 0.55, x, y), x, y);
  for (let x = 0; x < HBW; x++) { const h = 14 + Math.round(vn(x / 40, 1, 1192) * 34); for (let y = 0; y < h; y++) px(y < 3 ? SNOW[2] : tone(['#76828f', '#8b97a2', '#a3aeb6'], 0.4 + y / 60, x, y), x, 118 - h + y); }
  for (let n = 0; n < 58; n++) { const x = Math.floor(hash(n, 1, 1193) * 312), y = 116 - Math.floor(hash(n, 2, 1193) * 22), w = 6 + Math.floor(hash(n, 3, 1193) * 6), h = 7 + Math.floor(hash(n, 4, 1193) * 7); px(['#8d8078', '#7b818a', '#94806a', '#a09a90'][n % 4], x, y - h, w, h); for (let k = 0; k < 4; k++) px(SNOW[3], x + k, y - h - 1 - Math.min(k, 2), w - k * 2 > 0 ? w - k * 2 : 1, 1); if (hash(n, 5, 1193) > 0.4) px(P.gold, x + 2, y - h + 3, 1, 2); }
  const pillar = (x, y) => { for (let j = 0; j < 46; j++) for (let i = 0; i < 26; i++) px(i === 0 || i === 25 ? '#17191c' : (j % 9 === 0 || (i + (Math.floor(j / 9) % 2) * 6) % 13 === 0) ? '#3a4046' : tone(['#4a4f54', '#6d7276', '#8f9494', '#aab0b0'], 0.75 - i / 34 + (vn(i / 3, j / 3, x) - 0.5) * 0.3, i, j), x + i, y - 46 + j); px('#17191c', x - 2, y - 50, 30, 5); px(SNOW[3], x - 2, y - 53, 30, 3); px('#17130f', x + 11, y - 66, 4, 13); px('#fff2c8', x + 11, y - 71, 4, 5); px('#17130f', x + 10, y - 73, 6, 2); };
  const booms = (t, sh, cam) => { // sh = kdy zátaras zaklapne
    S = hb; S.g.drawImage(hbB.c, 0, 0); water(t, 118, 196, SEA, HBW, 0.36); const b = Math.round(Math.sin(t * 0.9) * 0.8); S.g.drawImage(R.b_ship, 66, 72 + b); for (let i = 0; i < 8; i++) { const q = (t * 0.2 + i / 8) % 1, r = 2 + Math.round(q * 6); for (let j = 0; j < r; j++) for (let a = 0; a < r; a++) if (by(a + i, j) < 0.7 - q * 0.6) px(SNOW[1], 156 - q * 44 + a, 76 - q * 36 + j); }
    for (let x = 70; x < 266; x++) if (hash(x, Math.floor(t * 3), 1194) > 0.5) px(SEA[3], x, 155 + b);
    const k = c01((t - sh + 1.9) / 1.9), e = 1 - (1 - k) ** 2, L = 236 * e, hit = t > sh ? Math.exp(-(t - sh) * 5) * Math.sin(t * 40) * 2 : 0;
    for (let s = 0; s < 10; s++) { const x = 42 + L - 24 * (s + 1); if (x < 34) break; const y = 170 + Math.round(Math.sin(t * 1.4 + s) * 0.9 + hit * (s % 2 ? 1 : -1)); px('#0e1418', x - 1, y - 1, 19, 9); for (let j = 0; j < 7; j++) for (let i = 0; i < 17; i++) px(tone(WOOD, 0.85 - j / 8 + (vn(i / 4, j, s) - 0.5) * 0.3, i, j), x + i, y + j); px(SNOW[3], x + 1, y - 1, 13, 1); px('#17191c', x + 4, y, 2, 7); px('#17191c', x + 12, y, 2, 7); for (let c = 0; c < 6; c++) px(c % 2 ? '#8f9494' : '#2f3338', x + 18 + c, y + 3 + (c % 2)); for (let i = -1; i < 19; i++) if (hash(i, Math.floor(t * 4) + s, 1195) > 0.5) px(SEA[4], x + i, y + 8); }
    if (t > sh) for (let i = 0; i < 16; i++) { const q = (t - sh) * 1.6; if (q < 1) px('#eef2f4', 276 + (hash(i, 1, 1196) - 0.5) * 30 * q, 168 - Math.sin(q * Math.PI) * 18 * hash(i, 2, 1196), 1, 1); }
    pillar(18, 184); pillar(276, 184); planks2(); shade(120, 214, 9); const w = 60 + ((t * 13) % 260); put(R.s_props_3, 238, 214); shade(212, 218, 9); breathe(R.s_guard_4, 206, 218, t, 1); shade(w, 210, 8); strip('walk_6', t * 8, w, 210);
    shoot(hb, cam[0], cam[1], cam[2]); flakes(t, 1); vig();
  };
  function planks2() { if (!planks2.c) { const k = S; planks2.c = mk(HBW, 310); S = planks2.c; for (let y = 196; y < 310; y++) for (let x = 0; x < HBW; x++) { const r = Math.floor((y - 196) / 11), e = (y - 196) % 11 === 0 || (x + r * 13) % 28 === 0; px(y < 198 ? SNOW[3] : e ? '#3a4046' : tone(['#5c6068', '#7f8a9b', '#a3aebb', '#c4cdd6', '#dfe4e6'], 0.5 + (vn(x / 22, y / 5, 1197) - 0.5) * 0.9, x, y), x, y); } S = k; } S.g.drawImage(planks2.c.c, 0, 0); }

  // ---- před úsvitem: šedá loď bez světel míří do mlhy
  const grey = off(R.b_ship.width, R.b_ship.height); { const g = grey.getContext('2d'); g.drawImage(R.b_ship, 0, 0); const d = g.getImageData(0, 0, grey.width, grey.height), a = d.data, G = [[14, 18, 26], [30, 37, 48], [52, 62, 74], [80, 92, 102], [122, 134, 140]]; for (let i = 0; i < a.length; i += 4) if (a[i + 3]) { const l = (a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11) / 255, q = G[Math.min(4, Math.floor(l * 5.4))]; a[i] = q[0]; a[i + 1] = q[1]; a[i + 2] = q[2]; } g.putImageData(d, 0, 0); }
  const sh = mk(420, 310), shB = mk(420, 310); S = shB; for (let y = 0; y < 130; y++) for (let x = 0; x < 420; x++) px(tone(PRE, y / 150 + (vn(x / 60, y / 8, 1201) - 0.5) * 0.4, x, y), x, y); for (let n = 0; n < 40; n++) if (hash(n, 1, 1202) > 0.3) px('#8a8f98', hash(n, 2, 1202) * 420, hash(n, 3, 1202) * 50);
  for (let x = 0; x < 92; x++) { const h = Math.round(24 * Math.sin(c01(x / 92) * Math.PI) ** 0.6 + vn(x / 7, 1, 1203) * 9); px('#0f1420', x + 8, 130 - h, 1, h); px('#33425a', x + 8, 130 - h, 1, 1); } for (let n = 0; n < 14; n++) px('#d8a850', 18 + hash(n, 1, 1204) * 70, 126 - hash(n, 2, 1204) * 16); px('#1a2130', 50, 66, 8, 36); px('#33425a', 50, 66, 2, 36); px('#0f1420', 48, 58, 12, 8);
  const ship = (t, u, cam) => {
    S = sh; S.g.drawImage(shB.c, 0, 0); { const a = t * 0.7, k = Math.cos(a), L = 150; for (let r = 6; r < L; r++) for (let o = -r * 0.09; o <= r * 0.09; o++) { const x = 54 + r * k, y = 62 + o + r * 0.05; if (by(Math.round(x) & 1023, Math.round(y) & 1023) < 0.42 * (1 - r / L) * Math.abs(k) * (1 - c01((u - 0.3) / 0.25))) px('#e8d8a0', x, y); } px('#fff2c8', 52, 60, 4, 4); glow(54, 62, 10, 8, 0.6, '#fff2c8', '#c89a50'); }
    water(t, 130, 310, NSEA, 420, 0.32); const X = 96 + 118 * u, b = Math.round(Math.sin(t * 0.8) * 1);
    for (let i = 0; i < 12; i++) { const q = (t * 0.16 + i / 12) % 1, r = 3 + Math.round(q * 9); for (let j = 0; j < r; j++) for (let a = 0; a < r; a++) if (by(a + i, j) < 0.85 - q * 0.75) px(q < 0.4 ? '#0f1420' : '#243144', X + 90 - q * 70 + a, 80 - q * 34 + j); }
    S.g.drawImage(grey, Math.round(X), 76 + b); for (let x = 4; x < 200; x++) { if (hash(x, Math.floor(t * 4), 1205) > 0.45) px(NSEA[4], X + x, 160 + b); if (hash(x, Math.floor(t * 3), 1206) > 0.5) px('#0d121e', X + x, 163 + (x % 5) * 2); } for (let i = 0; i < 60; i++) if (hash(i, Math.floor(t * 5), 1207) > 0.4) px(NSEA[4], X - i, 159 + b + (i % 7) * i / 40);
mist(t, 64, 190, ['#2a3850', '#3d4c62', '#516176', '#6a7a86'], 1.5 * c01((u - 0.3) / 0.7), 1208, 420, X + 250 - 300 * c01((u - 0.45) / 0.55)); mist(t + 40, 176, 236, ['#1f2a40', '#33425a', '#3b4a5e'], 0.55, 1210, 420);
    shoot(sh, cam[0] == null ? X + 104 : cam[0], cam[1], cam[2]); vig();
  };
  return { art, morgue, coat, boots, knot, tag, boat, booms, ship, TX };
}
