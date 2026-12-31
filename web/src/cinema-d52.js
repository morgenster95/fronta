// Filmové scény Day reelu Den 52 (31. 12. 2026): pohřeb v Oakhavenu, kanál před válkou, mince mýta, děla na hřebeni nad obilím, prázdný stůl v Port Ember, hlasovací lístky, vrata zdymadla, odpálený most.
// Vše v kódu v pixelové mřížce hry (1 px = 5,8 cm u scén s lidmi); lidé z art/cine/film50 a vojáci ze hry. Kamera shoot() vybere výřez a zvětší ho na 1080×1920.
import { off } from './cinema.js';
import { loadImage } from './assets.js';
import { P, SNOW, WOOD, by, hash, vn, c01, toC, footOf } from './cinema-d44.js';

const SRC = import.meta.glob('../../art/cine/{film50/s_front_0,film50/s_front_2,film50/s_front_4,film50/s_front_5,film50/back_2,film50/back_5,film50/back_7,film50/walk_4,civ_farmer_north,civ_farmer_east,civ_farmer_west,prop_flag_con}.png', { eager: true, import: 'default' });
const LINEN = ['#7c8488', '#a2a8a8', '#c6c9c4', '#e2e2da', '#f2f0e8'], CREAM = ['#a8987a', '#c4b592', '#dacdaa', '#ece2c6'], BRASS = ['#6b4a1c', '#b07c2c', '#e0b04c', '#fff0b0'];
const STONE = ['#23262a', '#3a3f44', '#565d60', '#777e7e', '#9ba09a'], EARTH = ['#1c140e', '#33251a', '#4d3826', '#6b5038'], IRON = ['#14171b', '#262c32', '#3e474e', '#5c676e', '#87949a'];
const DAYSKY = ['#7d8a96', '#98a3aa', '#b3babc', '#cdd0cc', '#dedcd2'], SUMSKY = ['#5f8fae', '#86aebf', '#b3cbc8', '#e0dcb8', '#f0dca0'], DAWN = ['#3b3a52', '#6b5566', '#a87862', '#d9a05e', '#f2cf86'], SUNSET = ['#2b2a40', '#5a4152', '#97604f', '#cf8a4c', '#f0c070'];
const GRASS = ['#2f3a1e', '#46552a', '#64743a', '#8a9350', '#aeb068'], WHEAT = ['#6b4c1e', '#94702c', '#bd943e', '#ddb95a', '#f2da8a'], WATER = ['#1f3440', '#2e4c58', '#46707a', '#70989a', '#a8c0b4'], COLD = ['#1b242e', '#2a3743', '#41525e', '#64767f', '#97a5a8'], FOG = ['#59636e', '#747f88', '#8f9aa0', '#aab2b5', '#c3c8c8'];

export async function makeD52() {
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
  const seq = async (k, a, d) => { const m = man[k].anims[a][d]; return Promise.all(m.map(async (f) => toC(await loadImage('/assets/soldiers/' + f)))); };
  const man = await (await fetch('/assets/soldiers/manifest.json')).json();
  const [hWalk, hDuck, hIdle, cIdle] = await Promise.all([seq('hegemony', 'walk', 'east'), seq('hegemony', 'duck', 'east'), seq('hegemony', 'idle', 'south'), seq('concord', 'idle', 'north')]);
  const [gun, carts] = await Promise.all(['/assets/props/gun_heg.png', '/assets/props/cart_horse_anim.png'].map(async (s) => toC(await loadImage(s))));
  const at = (c, cx, f) => S.g.drawImage(c, Math.round(cx - c.width / 2), Math.round(f - c.height + (c.height === 32 ? 1 : c.height === 64 ? 8 : 0)));
  const cyc = (a, f) => a[((Math.floor(f) % a.length) + a.length) % a.length];
  const grain = (r, k, x, y, s, a = 14, b = 6, m = 0.5) => tone(r, k + (vn(x / a, y / b, s) - 0.5) * m, x, y);

  // ---- pohřeb v Oakhavenu: zasněžený svah nad obilnicemi, rakev pod vlajkou Ligy nad hrobem, smuteční hosté s odkrytou hlavou
  const FW = 230, fun = mk(FW, 330), funB = mk(FW, 330); S = funB; const GX = 116;
  for (let y = 0; y < 150; y++) for (let x = 0; x < FW; x++) px(grain(DAYSKY, 0.2 + y / 190, x, y, 1301, 44, 9, 0.45), x, y);
  for (let x = 0; x < FW; x++) { const h = 20 + Math.round(vn(x / 50, 1, 1302) * 18); for (let y = 0; y < h; y++) px(y < 2 ? SNOW[3] : grain(['#8d9aa4', '#a3aeb6', '#b9c1c6'], 0.5, x, y, 1303), x, 146 - h + y); }
  { // obilná sila, mlýn na mouku a střechy Oakhavenu (dálka)
    const silo = (x, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(i === 0 || i === w - 1 ? '#3f3a38' : j % 9 === 0 ? '#5f5850' : tone(['#5a5048', '#7b6f62', '#9c8f7e', '#b8ac98'], 0.8 - i / w * 0.7 + (vn(i / 3, j / 6, x) - 0.5) * 0.2, x + i, j), x + i, 142 - h + j); for (let k = 0; k <= w / 2; k++) px(k < 2 ? '#3f3a38' : SNOW[3 - (k % 5 === 0 ? 1 : 0)], x + k, 142 - h - Math.round(k * 0.6), w - k * 2, 1); };
    silo(24, 17, 46); silo(43, 17, 52); silo(62, 17, 44); silo(168, 15, 38);
    const house = (x, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(i === 0 || i === w - 1 ? '#3a3430' : grain(c, 0.55, x + i, j, x, 7, 3, 0.4), x + i, 143 - h + j); for (let k = 0; k <= w / 2 + 2; k++) { px('#3a3430', x - 2 + k, 143 - h - k, w + 4 - k * 2, 1); if (w + 2 - k * 2 > 0) px(k % 4 === 3 ? SNOW[2] : SNOW[3], x - 1 + k, 143 - h - k - 1, w + 2 - k * 2, 1); } for (let i = 5; i < w - 5; i += 8) { px('#2f2a26', x + i - 1, 143 - h + 5, 5, 6); px('#e6b45a', x + i, 143 - h + 6, 3, 4); px('#8a6430', x + i + 1, 143 - h + 6, 1, 4); } };
    house(84, 26, 17, ['#6a5648', '#8a705c', '#a68c74']); house(113, 22, 14, ['#7a4a3c', '#96604c', '#ae7a62']); house(140, 25, 18, ['#62605a', '#807c72', '#9c978a']); house(188, 28, 16, ['#7a5a40', '#967454', '#ae8e6c']); }
  for (let y = 142; y < 330; y++) for (let x = 0; x < FW; x++) px(grain([SNOW[0], SNOW[1], SNOW[2], SNOW[3]], 0.78 - Math.hypot((x - GX) / 420, (y - 215) / 330) , x, y, 1304, 26, 7, 0.6), x, y);
  for (let k = 0; k < 9; k++) { const x = 6 + k * 27; for (let j = 0; j < 13; j++) px(j === 0 ? SNOW[3] : '#3a2a1e', x, 152 + j, 2, 1); if (k < 8) for (let i = 0; i < 27; i++) { px('#4a3626', x + i, 156 + Math.round(Math.sin(i / 27 * 3.14)), 1, 1); px('#4a3626', x + i, 161, 1, 1); } }
  { // hrob a hromada hlíny
    for (let j = 0; j < 26; j++) for (let i = 0; i < 74; i++) { const e = Math.min(i, 73 - i, j, 25 - j) + vn((i) / 4, j / 4, 1305) * 2; if (e < 1) continue; px(e < 3 ? EARTH[2] : grain(['#0b0807', '#15100c', '#1f1711'], 0.4 - j / 50, i, j, 1306), GX - 37 + i, 214 + j); }
    for (let i = 0; i < 46; i++) { const h = Math.round(15 * Math.sin(i / 45 * Math.PI) ** 0.7 + vn(i / 5, 1, 1307) * 5); for (let j = 0; j < h; j++) px(j < 2 && vn(i / 3, 2, 1308) > 0.45 ? SNOW[3] : grain(EARTH, 0.8 - j / 22, i, j, 1309, 4, 3, 0.7), GX + 44 + i, 226 - h + j); } }
  const coffin = (y) => { const x0 = GX - 30; for (const x of [GX - 24, GX + 20]) { px('#17100b', x, y + 13, 5, 3); px('#5c4430', x, y + 13, 5, 1); }
    px('#120c08', x0 - 1, y - 1, 62, 15); for (let j = 0; j < 13; j++) for (let i = 0; i < 60; i++) px(j === 0 ? '#c09a68' : tone(['#3a2618', '#5e4028', '#83603c', '#a88254'], 0.85 - j / 17 + (vn(i / 9, j, 1310) - 0.5) * 0.35, i, j), x0 + i, y + j); for (const x of [x0 + 5, x0 + 52]) px(BRASS[2], x, y + 7, 4, 1);
    for (let j = -2; j < 10; j++) for (let i = 13; i < 47; i++) { const f = Math.sin(i / 3.2) * 0.14; px(j === 9 || i === 13 || i === 46 ? '#1f2614' : tone(['#2f3a1c', '#4a5729', '#687538', '#86924e'], (j < 1 ? 0.95 : 0.55) + f, i, j + 8), x0 + i, y + j); } // vlajka Ligy
    const st = ['0001000', '0001000', '1111111', '0111110', '0011100', '0110110', '0100010']; st.forEach((r, j) => [...r].forEach((q, i) => { if (q === '1') px('#f0c84a', GX - 4 + i, y + 2 + j); })); };
  const funeral = (t, u, cam) => {
    S = fun; S.g.drawImage(funB.c, 0, 0); const it = [];
    const who = [['s_front_2', 56, 208], ['s_front_4', 78, 202], ['s_front_0', 100, 200], ['s_front_5', 146, 201]];
    who.forEach(([k, x, y], i) => it.push([y, () => { shade(x, y, 7); breathe(R[k], x, y, t, i); }]));
    { const g = c01(u * 1.25), X = 222 - 52 * g, Y = 206; it.push([Y, () => { shade(X, Y, 7); strip('walk_4', g < 1 ? t * 7 : 0, X, Y, true); }]); }
    it.push([222, () => { coffin(216); }]);
    [['back_2', 74, 264], ['back_5', 98, 270], ['back_7', 146, 266]].forEach(([k, x, y], i) => it.push([y, () => { shade(x, y, 8); S.g.drawImage(R[k], Math.sin(t * 1.6 + i * 2) > 0.5 ? 64 : 0, 0, 64, 64, x - 32, y - 56, 64, 64); }]));
    it.sort((a, b) => a[0] - b[0]).forEach((q) => q[1]()); shoot(fun, cam[0], cam[1], cam[2]); flakes(t, 0.8); vig();
  };

  // ---- kanál před válkou: léto, dva čluny proti sobě (uhlí doprava, obilí doleva), koňský povoz na stezce
  const CW = 330, can = mk(CW, 330), canB = mk(CW, 330); S = canB;
  for (let y = 0; y < 130; y++) for (let x = 0; x < CW; x++) px(grain(SUMSKY, 0.05 + y / 150, x, y, 1321, 50, 10, 0.4), x, y);
  for (let x = 0; x < CW; x++) { const h = 26 + Math.round(vn(x / 44, 1, 1322) * 34); for (let y = 0; y < h; y++) px(grain(['#7d98a0', '#8fa8a8', '#a5b8ac'], 0.3 + y / 60, x, y, 1323), x, 128 - h + y); }
  for (let y = 120; y < 176; y++) for (let x = 0; x < CW; x++) { const e = 120 + vn(x / 30, 1, 1324) * 9; if (y > e) px(grain(y % 9 < 2 ? GRASS : WHEAT, 0.45 + (y - 120) / 160, x, y, 1325, 9, 2, 0.6), x, y); }
  for (let n = 0; n < 9; n++) { const x = 14 + n * 38 + hash(n, 1, 1326) * 16, h = 26 + hash(n, 2, 1326) * 12; for (let j = 0; j < h; j++) { const w = 7 * Math.sin(Math.min(1, (j + 2) / h * 1.15) * Math.PI) ** 0.7; for (let i = -w; i <= w; i++) if (by((x + i) & 1023, j) < 1.1 - Math.abs(i) / (w + 1) * 0.5) px(tone(GRASS, 0.75 - i / 18 - j / h * 0.35 + (hash(Math.round(x + i), j, 1327) - 0.5) * 0.4, x + i, j), x + i, 160 - h + j); } px('#3a2a1c', x - 1, 158, 2, 9); }
  for (let y = 174; y < 194; y++) for (let x = 0; x < CW; x++) px(y < 176 ? GRASS[3] : grain(['#7d6a4a', '#9a855e', '#b8a478', '#cdbb90'], 0.6, x, y, 1328, 17, 3, 0.5), x, y);
  for (let y = 194; y < 204; y++) for (let x = 0; x < CW; x++) px((y - 194) % 5 === 0 || (x + ((y - 194) / 5 | 0) * 8) % 17 === 0 ? STONE[1] : grain(STONE.slice(2), 0.6, x, y, 1329, 5, 3, 0.5), x, y);
  const barge = (x, y, dir, load, t, i) => { const b = Math.round(Math.sin(t * 1.3 + i) * 0.7), L = 104, X = (k) => Math.round(dir > 0 ? x + k : x - k); const p = (c, k, yy, w = 1, h = 1) => px(c, dir > 0 ? X(k) : X(k) - w + 1, y + b + yy, w, h);
    for (let k = -10; k < L + 12; k++) if (hash(k + 20, Math.floor(t * 4), 1330 + i) > 0.55) px(WATER[4], X(k), y + 17 + (k & 1));
    for (let j = 0; j < 17; j++) { const cut0 = j > 9 ? (j - 9) * 1.4 : 0, cut1 = j * 0.9 + (j > 9 ? (j - 9) * 1.2 : 0); for (let k = Math.round(cut0); k < L - cut1; k++) p(j < 2 ? '#c8a868' : j === 2 ? '#1c130d' : j > 13 ? '#1c1512' : tone(load === 'coal' ? ['#2a2e33', '#434a51', '#5f686f'] : ['#33421f', '#4c5e2c', '#6c7f40'], 0.75 - j / 20 + (vn(k / 12, j / 3, 1331 + i) - 0.5) * 0.4, k + 200, j), k, j); }
    const pile = load === 'coal' ? ['#0f1114', '#1f2327', '#343a40', '#5c646b'] : WHEAT; for (let k = 26; k < 86; k++) { const h = Math.round(13 * Math.sin((k - 26) / 60 * Math.PI) ** 0.6 + hash(k, 1, 1332 + i) * 2); for (let j = 0; j < h; j++) p(tone(pile, 0.85 - j / 17 + (hash(k, j, 1333 + i) - 0.5) * 0.7, k, j), k, -h + j); }
    for (let j = 0; j < 19; j++) for (let k = 5; k < 21; k++) p(j < 2 ? '#d8c89c' : k === 5 || k === 20 ? '#1c130d' : j > 5 && j < 11 && (k === 8 || k === 9 || k === 15 || k === 16) ? '#f2d684' : grain(['#5c2f22', '#7e4430', '#9c5c40'], 0.55, k, j, 1334 + i, 6, 3, 0.4), k, -19 + j);
    for (let j = 0; j < 12; j++) for (let k = 10; k < 15; k++) p(j === 0 ? '#c0452f' : k === 10 ? '#14171b' : '#2c3238', k, -31 + j); for (let q = 0; q < 9; q++) { const a = (t * 0.35 + q / 9) % 1, r = 2 + Math.round(a * 6), sx = X(12) - dir * a * 40, sy = y - 33 - a * 26; for (let j = 0; j < r; j++) for (let k = 0; k < r; k++) if (by(k + q * 3, j + q) < 0.75 - a * 0.7) px('#e6e2d2', sx + k, sy + j); } };
  const canal = (t, u, cam) => {
    S = can; S.g.drawImage(canB.c, 0, 0);
    for (let y = 204; y < 330; y++) for (let x = 0; x < CW; x++) px(tone(WATER, 0.5 - (y - 204) / 420 + (vn(x / 13 + t * 0.35, y / 1.7 + Math.sin(t * 0.8) * 0.3, 1335) - 0.5) * 0.7, x, y), x, y);
    for (let k = 0; k < 26; k++) { const x = hash(k, 1, 1336) * CW, y = 210 + hash(k, 2, 1336) * 110; if (Math.sin(t * 2.2 + k * 1.9) > 0.45) px('#f0ecc8', x, y, 4, 1); }
    { const X = 30 + 86 * u; shade(X, 191, 30); S.g.drawImage(carts, (Math.floor(t * 9) % 9) * 72, 0, 72, 31, Math.round(X - 36), 161, 72, 31); }
    { const X = 262; shade(X, 190, 6); breathe(R.civ_farmer_west, X, 190, t, 2); }
    barge(64 + 62 * u, 224, 1, 'coal', t, 0); barge(292 - 62 * u, 268, -1, 'grain', t, 1);
    { const X = 292 - 62 * u - 94; breathe(R.civ_farmer_west, X, 268 + 1 + Math.round(Math.sin(t * 1.3 + 1) * 0.7), t, 4); }
    shoot(can, cam[0], cam[1], cam[2]); vig();
  };

  // ---- mince: starý sloupek a nový, do kterého padají další
  const COINW = mk(180, 320), coinB = mk(180, 320); S = coinB; wood(0, 0, 180, 320, 1341, 0.34, 40);
  for (let y = 30; y < 118; y++) for (let x = 16; x < 164; x++) { const e = x === 16 || x === 163 || y === 30 || y === 117; if (by((x + 4) & 1023, (y + 5) & 1023) < 0.6) px('#120c08', x + 3, y + 4); px(e ? CREAM[0] : tone(CREAM, 0.7 + (vn(x / 15, y / 10, 1342) - 0.5) * 0.5, x, y), x, y); }
  text('THE CONCORD LEAGUE', 8, '#5b4a35', 90, 38, true); text('CANAL TOLL', 16, '#2f2820', 90, 50, true); for (let x = 26; x < 154; x++) px('#8a7650', x, 72); text('PER BARGE,', 8, '#5b4a35', 90, 78, true); text('BOTH WAYS', 8, '#5b4a35', 90, 88, true);
  const coin = (cx, y, g = 0) => { for (let j = 0; j < 6; j++) for (let i = -17; i <= 17; i++) px(Math.abs(i) === 17 || j === 5 ? '#3a2710' : j === 0 ? BRASS[2] : tone(BRASS, 0.62 - i / 44 - (i % 3 === 0 ? 0.22 : 0), i + 40, j), cx + i, y + j); for (let j = -4; j <= 0; j++) { const w = Math.round(17 * Math.sqrt(1 - ((j) / 4.6) ** 2)); for (let i = -w; i <= w; i++) px(i === -w || i === w ? BRASS[0] : tone(BRASS, 0.72 - i / 60 + g, i + 40, j + 9), cx + i, y + j); } };
  const coins = (t, a, b, u) => { S = COINW; S.g.drawImage(coinB.c, 0, 0); const base = 204;
    for (const cx of [50, 128]) for (let j = -7; j <= 9; j++) for (let i = -24; i <= 28; i++) if (Math.hypot(i / 26, j / 9) < 1 && by((cx + i) & 1023, j + 20) < 0.7) px('#120c08', cx + i, base + j);
    for (let k = 0; k < 4; k++) coin(50, base - k * 6); const N = 14, sp = (b - a) / N; let top = 0; for (let k = 0; k < N; k++) { const land = a + k * sp + 0.22; if (t >= land) { coin(128 + (hash(k, 1, 1343) > 0.6 ? 1 : 0), base - k * 6); top = k; } else if (t > land - 0.22 && k > 0) { const q = (t - land + 0.22) / 0.22; coin(128, base - k * 6 - 120 * (1 - q * q), 0.15); } }
    text('OLD', 8, '#ece2c6', 50, 213, true); text('NEW', 8, '#f2a08a', 128, 213, true); shoot(COINW, 90, 160 - 4 * u, 180 - 14 * u); dust(t); vig(); };

  // ---- děla na hřebeni nad obilím: sedlák Concordu zády, na obzoru tři houfnice Hegemonie míří dolů
  const RWD = 250, rid = mk(RWD, 330), ridB = mk(RWD, 330); S = ridB; const crest = (x) => 128 + Math.round(vn(x / 60, 1, 1351) * 10 + Math.sin(x / 40) * 3);
  for (let y = 0; y < 150; y++) for (let x = 0; x < RWD; x++) px(grain(DAWN, 0.08 + y / 150, x, y, 1352, 52, 8, 0.45), x, y);
  for (let x = 0; x < RWD; x++) for (let y = crest(x); y < 214; y++) { const d = y - crest(x); px(d < 2 ? '#8a7a4a' : grain(['#1c1a18', '#2f2b22', '#47402e', '#5f553a'], 0.3 + d / 150, x, y, 1353, 12, 5, 0.7), x, y); }
  for (let n = 0; n < 60; n++) { const x = hash(n, 1, 1354) * RWD, y = 148 + hash(n, 2, 1354) * 58; px('#14130f', x, y, 3, 2); px('#6b6040', x, y - 1, 2, 1); }
  for (let y = 206; y < 330; y++) for (let x = 0; x < RWD; x++) { const e = 206 + vn(x / 24, 2, 1355) * 8; if (y < e) continue; px(grain(WHEAT, 0.35 + (y - 206) / 260, x, y, 1356, 2.2, 9, 0.9), x, y); }
  const ridge = (t, u, cam) => {
    S = rid; S.g.drawImage(ridB.c, 0, 0);
    for (const [x, i] of [[54, 0], [126, 1], [200, 2]]) { const y = crest(x) + 9; for (const [dx, k] of [[-27, 0], [27, 1]]) at(cyc(hIdle, t * 3 + i * 2 + k), x + dx, crest(x + dx) + 5); S.g.drawImage(gun, x - 22, y - 34); for (let k = -20; k < 21; k++) if (hash(k + 30, i, 1357) > 0.3) px('#47402e', x + k, y - 1 + (k & 1), 1, 2); }
    const sway = (y0, y1, s) => { for (let x = 0; x < RWD; x += 2) { const h = 9 + hash(x, 1, s) * 8, y = y0 + hash(x, 2, s) * (y1 - y0), b = Math.sin(t * 1.4 + x / 17) * 2.4; for (let j = 0; j < h; j++) px(j > h - 5 ? WHEAT[4 - (j & 1)] : WHEAT[1 + (x >> 1 & 1)], x + b * (j / h) ** 2, y - j); } };
    sway(226, 246, 1358); shade(126, 277, 8, 'rgba(60,40,12,0.6)'); breathe(R.civ_farmer_north, 126, 278, t, 1); sway(276, 300, 1359); sway(306, 336, 1360);
    shoot(rid, cam[0], cam[1], cam[2]); vig();
  };

  // ---- prázdný stůl v Port Ember: dvě křesla, dvě jmenovky, svíčka dohořívá, obchodník čeká u okna
  const TW = 190, tab = mk(TW, 330), tabB = mk(TW, 330); S = tabB; const WALLP = ['#1c2326', '#2a3437', '#39474a', '#4b5b5c'], TY = 206;
  for (let y = 0; y < 176; y++) for (let x = 0; x < TW; x++) { const L = 1 - Math.hypot((x - 95) / 120, (y - 165) / 120), d = (x % 18 === 9 && y % 18 === 9) || (Math.abs(x % 18 - 9) + Math.abs(y % 18 - 9) === 3); px(y > 142 ? (y === 143 || x % 22 === 0 ? '#120d09' : tone(WOOD, 0.28 + L * 0.5 + (vn(x / 3, y / 14, 1361) - 0.5) * 0.3, x, y)) : tone(WALLP, 0.2 + L * 0.75 + (d ? 0.25 : 0), x, y), x, y); }
  for (let y = 176; y < 330; y++) for (let x = 0; x < TW; x++) px((y - 176) % 15 === 0 ? '#120d09' : tone(WOOD, 0.36 - Math.hypot((x - 95) / 260, (y - 214) / 190) + (vn(x / 20, y / 1.8, 1362) - 0.5) * 0.4, x, y), x, y);
  for (let y = 0; y < 34; y++) for (let x = 0; x < 112; x++) { const e = Math.hypot((x - 56) / 56, (y - 17) / 17); if (e < 1) px(e > 0.9 ? '#8a6430' : tone(['#3a1614', '#5a221c', '#7a3426'], 0.6 - e * 0.3 + (Math.floor(e * 7) % 2 ? 0.25 : 0), x, y), 39 + x, 209 + y); }
  const WX = 66, WY = 66; px('#120d09', WX - 4, WY - 4, 66, 62); px('#6b4a30', WX - 3, WY - 3, 64, 60); px('#6b4a30', WX - 7, WY + 56, 72, 4); px('#a08058', WX - 7, WY + 56, 72, 1);
  { const cl = 150, cy = 84; for (let j = -10; j <= 10; j++) for (let i = -10; i <= 10; i++) { const d = Math.hypot(i, j); if (d < 10.5) px(d > 8.6 ? '#6b4a1c' : d > 7.8 ? '#120d09' : CREAM[3], cl + i, cy + j); } for (let a = 0; a < 12; a++) px('#33291f', cl + Math.round(Math.sin(a * Math.PI / 6) * 6.5), cy - Math.round(Math.cos(a * Math.PI / 6) * 6.5)); }
  for (const [x, s] of [[24, 0]]) { px('#120d09', x - 1, 70, 26, 34); for (let j = 0; j < 32; j++) for (let i = 0; i < 24; i++) px(i < 2 || i > 21 || j < 2 || j > 29 ? BRASS[1] : j < 15 ? tone(['#5d6b7c', '#8595a4', '#c8b890'], j / 15, i, j) : tone(['#243640', '#3a5260', '#5a7480'], (vn(i / 5, j, 1363) - 0.2), i, j), x + i, 71 + j); px('#1c1612', x + 7, 81, 1, 6); px('#e2d6b4', x + 8, 80, 5, 6); px('#1c1612', x + 5, 87, 10, 2); }
  const table = (t, u, { out: o = null }, cam) => { // o = kdy svíčka zhasne
    S = tab; S.g.drawImage(tabB.c, 0, 0); const lit = o == null || t < o, k = lit ? 1 : 0;
    for (let y = 0; y < 54; y++) for (let x = 0; x < 58; x++) { const sea = y > 36; let c = sea ? tone(COLD, 0.35 + (vn(x / 5 + t * 0.4, y, 1364) - 0.5) * 0.7, x, y) : tone(FOG, 0.55 - y / 140 + (vn(x / 14 - t * 0.05, y / 6, 1365) - 0.5) * 0.4, x, y); px(c, WX + x, WY + y); }
    for (const [x, h] of [[8, 22], [20, 27], [40, 19]]) { px('#28303a', WX + x, WY + 37 - h, 1, h); px('#28303a', WX + x - 5, WY + 41 - h, 11, 1); px('#28303a', WX + x - 7, WY + 35, 15, 4); }
    for (let n = 0; n < 30; n++) { const f = (hash(n, 3, 1366) * 54 + t * 62) % 54, x = (hash(n, 1, 1366) * 58 - f * 0.25 + 58) % 58; for (let q = 0; q < 3; q++) if (f + q < 54) px('#a9bac4', WX + x - (q > 1 ? 1 : 0), WY + f + q); } // déšť: před válkou, ještě nesněží
    px('#6b4a30', WX + 28, WY, 3, 54); px('#6b4a30', WX, WY + 26, 58, 2);
    for (const [x0, f] of [[WX - 9, 1], [WX + 53, -1]]) for (let y = -8; y < 62; y++) for (let x = 0; x < 14; x++) px(tone(['#2f1210', '#4e1e1a', '#702e26', '#8e4434'], 0.5 + Math.sin((x + Math.sin(y / 13 + t * 0.7) * 1.2) * 1.25) * 0.34 - y / 200, x, y + 9), x0 + x + (f > 0 ? 0 : 0), WY + y); px(BRASS[1], WX - 14, WY - 9, 86, 2);
    { const cl = 150, cy = 84, a = t * 1.7, b = a / 12 + 1; for (let r = 0; r < 7; r++) px('#17130f', cl + Math.round(Math.sin(a) * r), cy - Math.round(Math.cos(a) * r)); for (let r = 0; r < 4; r++) px('#a82c22', cl + Math.round(Math.sin(b) * r), cy - Math.round(Math.cos(b) * r)); }
    shade(118, 184, 7); breathe(R.s_front_5, 118, 184, t, 3);
    for (const [x, d, r] of [[43, 1, ['#3a1512', '#6a2820', '#94402f', '#b85c42']], [147, -1, ['#26301a', '#414f2a', '#5f7040', '#7f9058']]]) { // prázdné židle z boku, čelem ke stolu (výška 1 m)
      shade(x, 229, 9); const q = (c, i, y, w = 1, h = 1) => px(c, d > 0 ? x + i : x - i - w + 1, y, w, h);
      q('#120c08', -7, 209, 4, 20); q('#6b4a30', -6, 210, 2, 19); q('#a08058', -6, 210, 1, 18); q('#120c08', -7, 219, 15, 5); for (let i = 0; i < 13; i++) { q(r[3 - (i > 9 ? 1 : 0)], -5 + i, 219); q(r[2], -5 + i, 220); q(r[1], -5 + i, 221); q('#6b4a30', -5 + i, 222); } for (let j = 0; j < 8; j++) q(r[j < 2 ? 3 : 2], -4, 210 + j, 2, 1); q('#120c08', 4, 223, 4, 6); q('#6b4a30', 5, 223, 2, 6); }
    shade(95, 236, 36); for (const x of [66, 121]) px('#1c120c', x, 218, 4, 17); px('#120c08', 57, 216, 76, 4); for (let j = 0; j < 12; j++) for (let i = 0; i < 74; i++) px(tone(WOOD, 0.6 + (lit ? 0.3 * (1 - Math.hypot((i - 37) / 40, (j - 5) / 12)) : -0.2) + (vn(i / 11, j, 1368) - 0.5) * 0.35, i, j), 58 + i, TY - 1 + j);
    const h = Math.round(13 - 8 * c01(u)); px('#6b4a1c', 91, 212, 9, 2); px('#e0b04c', 93, 211, 5, 1); for (let j = 0; j < h; j++) { px('#ece2c6', 94, 210 - j, 3, 1); px('#c4b592', 96, 210 - j); } const fy = 209 - h;
    if (lit) { const f = Math.sin(t * 11) > 0 ? 1 : 0; glow(95, fy, 34, 26, 0.34, '#e8b860', '#9a6a34'); px('#e07a2c', 94, fy - 3, 3, 4); px('#fff0b0', 95, fy - 3 - f, 1, 4 + f); } else for (let n = 0; n < 12; n++) { const q = ((t - o) * 0.55 - n * 0.06); if (q > 0 && q < 1) px('#a2a8a8', 95 + Math.sin(q * 9) * 3, fy - 2 - q * 34, q > 0.5 ? 2 : 1, 1); }
    for (const [x, s] of [[62, 0], [109, 1]]) { px('#120c08', x, 209, 20, 8); px(CREAM[2], x, 208, 20, 8); px(CREAM[3], x, 208, 20, 1); for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) px(s ? (i > 5 && i < 10 && (j === 1 || j === 2 || i === 7 || i === 8) ? '#f0c84a' : '#55682f') : (i > 5 && i < 10 ? '#a03a28' : '#5c676e'), x + 2 + i, 210 + j); }
    if (!lit) { S.g.globalCompositeOperation = 'multiply'; S.g.fillStyle = '#7f8aa6'; S.g.fillRect(0, 0, TW, 330); S.g.globalCompositeOperation = 'source-over'; }
    shoot(tab, cam[0], cam[1], cam[2]); dust(t); vig();
  };

  // ---- hlasovací lístky: dopadají na stůl jeden po druhém
  const VW = mk(180, 320), voteB = mk(180, 320); S = voteB; for (let y = 0; y < 320; y++) for (let x = 0; x < 180; x++) px(tone(['#16241c', '#1f3428', '#2c4636', '#3c5a46'], 0.5 + (hash(x, y, 1371) - 0.5) * 0.35 - Math.hypot((x - 90) / 230, (y - 160) / 380) + (vn(x / 40, y / 40, 1372) - 0.5) * 0.3, x, y), x, y);
  for (let x = 0; x < 180; x++) for (let y = 0; y < 14; y++) { px(tone(WOOD, 0.6 - y / 26 + (vn(x / 20, y / 2, 1373) - 0.5) * 0.4, x, y), x, y); px(tone(WOOD, 0.6 - y / 26 + (vn(x / 20, y / 2, 1374) - 0.5) * 0.4, x, y), x, 306 + y); }
  const slips = [['OAKHAVEN', 'NO', 15, 38], ['', 'YES', 97, 42], ['FENWICK', 'NO', 95, 88], ['', 'YES', 18, 85], ['', 'YES', 14, 131], ['', 'YES', 98, 134], ['', 'YES', 55, 179]].map(([a, b, x, y], i) => { const w = mk(70, 46); S = w; for (let j = 0; j < 44; j++) for (let k = 0; k < 68; k++) px(j === 0 || k === 0 || j === 43 || k === 67 ? CREAM[0] : tone(CREAM, 0.7 + (vn(k / 11, j / 8, 1375 + i) - 0.5) * 0.45, k, j), k, j); if (a) { text(a, 8, '#5b4a35', 34, 5, true); } else for (let k = 14; k < 54; k++) px('#a8987a', k, 10); text(b, 16, b === 'NO' ? '#a82c22' : '#2f4a2c', 34, 17, true); for (let k = 10; k < 58; k++) px('#c4b592', k, 38); return { c: w.c, x, y }; });
  const votes = (t, a, b, u) => { S = VW; S.g.drawImage(voteB.c, 0, 0); const sp = (b - a) / slips.length; slips.forEach((s, i) => { const q = c01((t - a - i * sp) / 0.24); if (q <= 0) return; const e = 1 - (1 - q) ** 2, y = s.y + (1 - e) * 210, x = s.x + (1 - e) * (i % 2 ? 40 : -40), o = 3 + Math.round((1 - e) * 9); for (let j = 0; j < 44; j++) for (let k = 0; k < 68; k++) if (by((k + i) & 1023, j) < 0.55) px('#0c140f', x + k + o, y + j + o); S.g.drawImage(s.c, Math.round(x), Math.round(y)); }); shoot(VW, 90, 160 - 6 * u, 180 - 10 * u); dust(t); vig(); };

  // ---- vrata zdymadla se zavírají (pohled po proudu), strážce točí kolem
  const LW = 220, lock = mk(LW, 330), lockB = mk(LW, 330); S = lockB; const LX = 60, LR = 160, LT = 116, WL = 226;
  for (let y = 0; y < 190; y++) for (let x = 0; x < LW; x++) px(grain(SUNSET, 0.02 + y / 175, x, y, 1381, 46, 7, 0.45), x, y);
  for (let j = -13; j <= 13; j++) for (let i = -13; i <= 13; i++) if (Math.hypot(i, j) < 13) px(Math.hypot(i, j) < 11 ? '#fff0c0' : '#f8d890', 110 + i, 166 + j);
  for (let x = 0; x < LW; x++) { const h = 12 + Math.round(vn(x / 30, 1, 1382) * 16); for (let y = 0; y < h; y++) px(tone(['#3b2f3e', '#4e3a44', '#6b4c48'], 0.3 + y / 40, x, y), x, 190 - h + y); }
  const wallS = (x0, x1, lit) => { for (let y = LT; y < 330; y++) for (let x = x0; x < x1; x++) { const r = Math.floor((y - LT) / 13), e = (y - LT) % 13 === 0 || (x + (r % 2) * 11) % 23 === 0; px(e ? '#14171a' : tone(STONE, 0.42 + (hash(r, Math.floor((x + (r % 2) * 11) / 23), 1383) - 0.5) * 0.25 + (vn(x / 4, y / 4, 1384) - 0.5) * 0.35 + (lit(x) ? 0.3 : 0) - (y > WL ? 0.25 : 0), x, y), x, y); } for (let x = x0; x < x1; x++) { px('#9ba09a', x, LT, 1, 2); px('#14171a', x, LT + 2); } };
  const lockGate = (t, k, cam) => { // k 0 otevřeno … 1 zavřeno
    S = lock; S.g.drawImage(lockB.c, 0, 0);
    for (let y = 188; y < 330; y++) for (let x = LX; x < LR; x++) { const s = Math.abs(x - 110) < (7 + (y - 188) * 0.14) * (1 - k * 0.96) && hash(x >> 1, Math.floor(y / 2 + t * 5), 1385) > 0.35; px(s ? '#ffe2a0' : tone(['#17202a', '#273340', '#4a4450', '#7a5a4c'], 0.75 - (y - 188) / 210 - k * 0.3 * (y > WL ? 1 : 0.2) + (vn(x / 12, y / 1.7 - t * 0.6, 1386) - 0.5) * 0.7, x, y), x, y); }
    const half = (LR - LX) / 2, w = Math.round(half * (0.16 + 0.84 * k)); // křídla se otáčejí: šířka v průmětu roste
    for (const sd of [-1, 1]) for (let i = 0; i < w; i++) { const v = i / w, X = sd < 0 ? LX + i : LR - 1 - i, top = Math.round(LT + 16 + (1 - k) * 13 * v), bot = Math.round(WL + 8 - (1 - k) * 22 * v); for (let y = top; y < bot; y++) { const g = (y - top) / (bot - top), bar = g < 0.05 || g > 0.95 || Math.abs(g - 0.36) < 0.03 || Math.abs(g - 0.68) < 0.03, post = v < 0.07 || v > 0.92, dg = Math.abs(v - (0.1 + ((g * 3) % 1) * 0.8)) < 0.045; px(g < 0.02 ? '#c8a878' : post || bar ? tone(['#17120e', '#33261a', '#5a4430', '#7e6244'], 0.65 - (v > 0.92 ? -0.15 : 0.1), X, y) : dg ? tone(IRON, 0.6, X, y) : Math.floor(v * 9) !== Math.floor((i + 1) / w * 9) ? '#15100c' : tone(['#1f1610', '#38291c', '#523c28'], 0.5 + (vn(v * 40, y / 7, 1387) - 0.5) * 0.5 - (1 - k) * 0.15, X, y), X, y); } if (i % 6 === 0) px('#7e6244', X, top - 7, 1, 7); px('#a08458', X, top - 8); }
    if (k > 0.97) for (let y = LT + 16; y < WL + 8; y++) px('#120d09', 109, y, 2, 1);
    for (let n = 0; n < 22; n++) if (hash(n, Math.floor(t * 5), 1388) > 0.4) px('#a8a090', 110 + (n - 11) * (2 + k * 2), WL + 8 + (n & 1), 3, 1);
    wallSx(); // zdi, kolo a strážce
    const a = t * 1.9, cx = 50, cy = 100; px('#14171a', cx - 2, cy, 5, 17); for (let q = 0; q < 40; q++) { const f = q / 40 * Math.PI * 2; px(q % 2 ? '#87949a' : '#3e474e', cx + Math.round(Math.cos(f) * 9), cy + Math.round(Math.sin(f) * 9), 2, 2); } for (let s = 0; s < 3; s++) for (let r = -8; r <= 8; r++) px('#5c676e', cx + Math.round(Math.cos(a + s * Math.PI / 3) * r), cy + Math.round(Math.sin(a + s * Math.PI / 3) * r)); px('#c0452f', cx - 1, cy - 1, 3, 3);
    shade(37, LT + 1, 6); breathe(R.civ_farmer_east, 37, LT + 1, t * 1.8, 0); S.g.drawImage(R.prop_flag_con, 166, LT - 40); shade(171, LT + 1, 6); breathe(R.s_front_4, 171, LT + 1, t, 1);
    shoot(lock, cam[0], cam[1], cam[2]); vig();
  };
  const wallL = mk(LW, 330); S = wallL; wallS(0, LX, (x) => x > LX - 9); wallS(LR, LW, (x) => x < LR + 9); function wallSx() { S.g.drawImage(wallL.c, 0, 0); }

  // ---- Den 1: most přes kanál, vojáci Hegemonie přicházejí v mlze, most vyletí do vzduchu
  const BW = 330, bri = mk(BW, 330), briB = mk(BW, 330); S = briB; const BY = 178, B0 = 108, B1 = 250;
  for (let y = 0; y < 330; y++) for (let x = 0; x < BW; x++) px(grain(FOG, 0.75 - Math.abs(y - 150) / 300, x, y, 1391, 58, 12, 0.45), x, y);
  for (let x = 0; x < BW; x++) { const h = 18 + Math.round(vn(x / 34, 1, 1392) * 20); for (let y = 0; y < h; y++) if (by(x & 1023, y) < 0.7) px(FOG[1], x, 160 - h + y); }
  const bank = (x0, x1, s) => { for (let x = x0; x < x1; x++) { const top = BY + (s < 0 ? Math.max(0, (x - B0 - 6) * 1.9) : Math.max(0, (B1 + 6 - x) * 1.9)); for (let y = Math.round(top); y < 330; y++) { const d = y - top; px(d < 2 ? '#8a8468' : grain(['#1c1814', '#352d22', '#51442f', '#6a5a40'], 0.62 - d / 190, x, y, 1393, 8, 4, 0.7), x, y); } } }; bank(0, 128, -1); bank(232, BW, 1);
  const chunk = (x, y, c, r) => { for (let j = 0; j < r; j++) for (let i = 0; i < r * 2; i++) px((i + j) % 4 === 0 ? IRON[3] : c, x + i, y + j); };
  const bridge = (t, boom, t0, cam) => {
    S = bri; S.g.drawImage(briB.c, 0, 0); const q = t - boom, k = c01(q / 1.5), fall = q > 0 ? 34 * k * k : 0, wave = q > 0.6 ? Math.exp(-(q - 0.6) * 0.8) * 6 : 0;
    for (let y = 226; y < 330; y++) for (let x = 104; x < 256; x++) { const e = x < 180 ? Math.min(128, (y - BY) / 1.9 + B0 + 6) : Math.max(231, B1 + 6 - (y - BY) / 1.9); if (x < 180 ? x < e : x > e) continue; const yy = y + Math.sin(x / 9 + t * 5) * wave; px(tone(COLD, 0.55 - (y - 226) / 260 + (vn(x / 11 + t * 0.4, yy / 1.7, 1394) - 0.5) * 0.75 + (wave > 1 && hash(x, y, Math.floor(t * 8)) > 0.8 ? 0.6 : 0), x, y), x, y); }
    // příhradový most: dvě půlky na pilířích, po výbuchu se sklopí doprostřed
    const mid = (B0 + B1) / 2, tilt = (x) => q <= 0 ? 0 : Math.max(0, 1 - Math.abs(x - mid) / (mid - B0 + 4)) * fall * 1.9; const gone = q > 0.05 ? 13 : 0;
    for (let x = B0 - 8; x < B1 + 8; x++) { if (Math.abs(x - mid) < gone + (hash(x, 1, 1395) * 5 | 0) * (gone ? 1 : 0)) continue; const dy = Math.round(tilt(x)), c = (x - B0 + 80) % 20, a = c < 10 ? c * 2.6 : (20 - c) * 2.6; for (let j = 0; j < 5; j++) px(j === 0 ? IRON[4] : IRON[1 + (j & 1)], x, BY + dy + j); if (x >= B0 && x <= B1) { px(IRON[3], x, BY - 26 + dy, 1, 1); px(IRON[1], x, BY - 25 + dy, 1, 2); px(IRON[2], x, Math.round(BY - a) + dy, 1, 2); if (c === 0) for (let j = 0; j < 26; j++) px(IRON[1], x, BY - j + dy, 2, 1); } if (hash(x, 3, 1396) > 0.4) px('#c8a878', x, BY - 1 + dy); }
    for (const x of [B0 + 2, B1 - 14]) for (let y = BY + 5; y < 262; y++) for (let i = 0; i < 13; i++) px((y - BY) % 8 === 0 || (i + (Math.floor((y - BY) / 8) % 2) * 5) % 11 === 0 ? '#1d2024' : tone(STONE, 0.7 - i / 20 + (vn(i / 3, y / 3, x) - 0.5) * 0.3, i, y), x + i, y);
    // kolona zůstane na břehu: dojde k mostu a při výbuchu se sehne
    for (let n = 0; n < 5; n++) { const stop = boom + 0.12 + n * 0.06, ts = Math.min(t, stop), X = 104 - n * 19 - (boom - t0) * 13 + (ts - t0) * 13, d = t - stop; shade(X, BY + 1, 6); at(d < 0 ? hWalk[((Math.floor(t * 8 + n * 2)) % hWalk.length)] : hDuck[Math.min(hDuck.length >> 1, Math.floor(d * 12))], X, BY + 1); }
    if (q > 0) { const r = 10 + Math.min(1, q / 0.35) * 34, fd = c01(1 - q / 0.75); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j * 1.05) + (vn((i + 60) / 6, (j + 60) / 6 - q * 9, 1397) - 0.5) * 20; if (d < r * fd) px(d < r * 0.35 ? '#fff6d0' : d < r * 0.6 ? '#f8c84c' : d < r * 0.82 ? '#e07a2c' : '#8a3a1c', mid + i, BY + 4 + j); }
      for (let n = 0; n < 54; n++) { const a = -Math.PI * hash(n, 1, 1398), v = 50 + hash(n, 2, 1398) * 95, x = mid + Math.cos(a) * v * q * 0.9, y = BY + Math.sin(a) * v * q * 1.25 + 105 * q * q; if (y < 250) chunk(x, y, IRON[1 + (n % 2)], 1 + (n % 3)); }
      for (let n = 0; n < 34; n++) { const s = q * (0.5 + hash(n, 3, 1399) * 0.6), R2 = 5 + s * 13, x = mid + (hash(n, 1, 1399) - 0.5) * (24 + s * 60), y = BY - 6 - s * 44 * hash(n, 2, 1399); if (q < 0.18) continue; for (let j = -R2; j <= R2; j++) for (let i = -R2; i <= R2; i++) if (Math.hypot(i, j) < R2 && by((x + i + 1024) & 1023, (y + j + 1024) & 1023) < 0.5 * c01(1.35 - s * 0.75)) px(tone(['#1a1816', '#3a3530', '#5c554c', '#86807a'], 0.55 - (i + j) / R2 / 3, i + 64, j + 64), x + i, y + j); } }
    const sh = q > 0 && q < 0.7 ? Math.sin(q * 70) * 3 * (1 - q / 0.7) : 0; shoot(bri, cam[0] + sh, cam[1] + sh * 0.6, cam[2]);
    if (q > 0 && q < 0.1) { out.fillStyle = 'rgba(255,240,200,0.75)'; out.fillRect(0, 0, RW, RH); } vig();
  };

  S = null;
  return { art, funeral, canal, coins, ridge, table, votes, lockGate, bridge, GX };
}
