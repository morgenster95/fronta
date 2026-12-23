// Filmové scény náborového reelu k příměří (23. 12. 2026): lucerna na bodáku nad valem, žebřík ze zákopu (voják odloží pušku a leze ven),
// setkání obou stran v zemi nikoho v noci. Plátno 135×240 (×8), sprity ze hry 1:1, paleta Trench-24 s ditheringem.
import { off } from './cinema.js';
import { loadImage } from './assets.js';
import { P, SNOW, WOOD, NIGHT, by, hash, vn, c01, toC, footOf } from './cinema-d44.js';

const W = 135, H = 240;
export async function makeXmasScenes() {
  const art = off(W, H), g = art.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false;
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const img = async (s) => toC(await loadImage(s)), man = await (await fetch('/assets/soldiers/manifest.json')).json();
  const anim = (k, a, d) => Promise.all(man[k].anims[a][d].map((f) => img(`/assets/soldiers/${f}`)));
  const [cN, cW, hE, cTalk, cMug, hTalk, hHat, cRest, hRest, cIdle] = await Promise.all([anim('concord', 'run', 'north'), anim('concord', 'jog', 'west'), anim('hegemony', 'jog', 'east'), anim('concord', 'talk', 'west'), anim('concord', 'mug', 'west'), anim('hegemony', 'talk', 'east'), anim('hegemony', 'hat', 'east'), anim('concord', 'rest', 'west'), anim('hegemony', 'rest', 'east'), anim('concord', 'idle', 'north')]);
  // lezoucí voják má pušku odloženou: z běhu zezadu zmizí hlaveň nad pravým ramenem
  for (const c of cN) { const q = c.getContext('2d'), im = q.getImageData(0, 0, c.width, c.height), D = im.data, cols = new Set();
    for (let y = 0; y < c.height * 0.36; y++) for (let x = Math.floor(c.width / 2) + 2; x < c.width; x++) { const i = (y * c.width + x) * 4; if (D[i + 3] && D[i] > D[i + 1] * 1.5 && D[i] > 80) cols.add(x); }
    if (!cols.size) continue; const a = Math.min(...cols), b = Math.max(...cols) + 1;
    for (let y = 0; y < c.height * 0.36; y++) for (let x = a; x <= b; x++) D[(y * c.width + x) * 4 + 3] = 0; q.putImageData(im, 0, 0); }
  const feet = new Map();
  const put = (c, cx, foot) => { if (!feet.has(c)) feet.set(c, footOf(c)); g.drawImage(c, Math.round(cx - c.width / 2), Math.round(foot - feet.get(c))); };
  const shadow = (cx, y, w) => { for (let k = 0; k < 3; k++) for (let x = -w + k * 2; x <= w - k * 2; x++) if (by((cx + x) | 0, y + k) < 0.7) px('rgba(14,16,30,0.5)', cx + x, y - 1 + k); };
  const tone = (ramp, v, x, y) => { const u = c01(v) * (ramp.length - 1), i = Math.floor(u); return ramp[Math.min(ramp.length - 1, i + (u - i > by(x, y) ? 1 : 0))]; };
  const vig = (cx, cy, rx, ry, k = 1.8, a = 0.86) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((x - cx) / rx, (y - cy) / ry); if (d > a && by(x, y) < (d - a) * k) px('#0b0d16', x, y); } };
  const FL = [...Array(70).keys()].map((n) => [hash(n, 3, 171) * W, hash(n, 5, 172) * H, 8 + hash(n, 7, 173) * 12, hash(n, 9, 174)]);
  const snow = (t) => { for (const [x0, y0, sp, r] of FL) px(r > 0.7 ? SNOW[3] : SNOW[1], (x0 + Math.sin(t * 0.8 + r * 9) * 4 + W * 4) % W, (y0 + t * sp) % H, r > 0.86 ? 2 : 1, r > 0.86 ? 2 : 1); };
  const sky = (t, hz, L = null) => { for (let y = 0; y < hz; y++) for (let x = 0; x < W; x++) { let v = 0.06 + (y / hz) ** 1.3 * 0.66 + (vn(x / 30, y / 10, 161) - 0.5) * 0.2; if (L) { const d = Math.hypot((x - L[0]) / 30, (y - L[1]) / 30); if (d < 1 && by(x, y) < (1 - d) * 0.8) { px(d < 0.35 ? P.fire : P.rust2, x, y); continue; } } px(tone(NIGHT, v, x, y), x, y); }
    for (let i = 0; i < 46; i++) { const x = Math.floor(hash(i, 1, 162) * W), y = Math.floor(hash(i, 2, 162) * hz * 0.75); px((Math.floor(t * 2 + i * 1.7) % 6) ? SNOW[hash(i, 3, 162) > 0.7 ? 3 : 1] : NIGHT[3], x, y); } };
  const lantern = (x, y, t) => { const f = 1 + 0.12 * Math.sin(t * 9); for (let j = -16; j <= 16; j++) for (let i = -16; i <= 16; i++) { const d = Math.hypot(i, j) / (15 * f); if (d < 1 && by(x + i | 0, y + j | 0) < (1 - d) * 0.75) px(d < 0.5 ? P.gold : P.fire, x + i, y + j); }
    px(P.ink, x - 4, y - 6, 9, 13); px(P.gold, x - 3, y - 5, 7, 11); px(P.white, x - 2, y - 3, 5, 7); px('#fff6dc', x - 1, y - 1, 3, 4); px(P.rust, x - 3, y - 2, 7, 1); px(P.rust, x - 3, y + 3, 7, 1); px(P.ink, x - 1, y - 9, 3, 3); };
  const bags = (y0, rows, L, cut = null) => { for (let r = 0; r < rows; r++) for (let i = -1; i < 9; i++) { const w = 17 + Math.round(hash(i, r, 165) * 3), x0 = i * 18 + (r % 2 ? 9 : 0), yy = y0 + r * 9; for (let y = 0; y < 10; y++) for (let x = 0; x < w; x++) { const a = Math.min(y, 9 - y), b = Math.min(x, w - 1 - x); if (a + b < 2) continue; const X = x0 + x, Y = yy + y; if (X < 0 || X >= W || (cut && X > cut[0] && X < cut[1])) continue; px(a === 0 || b === 0 ? P.ink : tone(WOOD, 0.34 + Math.max(0, 1 - Math.hypot((X - L[0]) / 80, (Y - L[1]) / 80)) * 0.45 - (y > 6 ? 0.12 : 0) + (y < 3 ? 0.07 : 0), X, Y), X, Y); } }
    for (let x = 0; x < W; x++) { if (cut && x > cut[0] && x < cut[1]) continue; const h = 4 + Math.round(vn(x / 8, 4, 166) * 4); for (let y = 0; y < h; y++) px(SNOW[y === 0 ? 3 : y > h - 2 ? 0 : 1], x, y0 - h + 1 + y); } };

  // ---- lucerna se zvedá na bodáku nad cizí val; mezi zákopy drát, sníh a hvězdy (díváme se přes vlastní pytle)
  const raise = (t) => {
    const HZ = 128, up = 1 - (1 - c01((t - 0.3) / 1.6)) ** 3, ly = 124 - up * 52, sw = Math.sin(t * 1.5) * 1.5 * up, L = [68 + sw, ly];
    sky(t, HZ, L);
    for (let y = HZ; y < H; y++) for (let x = 0; x < W; x++) { const v = 0.2 + (y - HZ) / 220 + (vn(x / 22, y / 5, 167) - 0.5) * 0.7 + Math.max(0, 1 - Math.hypot((x - L[0]) / 60, (y - HZ) / 34)) * up * 0.5; px(tone([NIGHT[2], SNOW[0], SNOW[1], SNOW[2]], v, x, y), x, y); }
    // cizí val na obzoru s bodákem
    for (let x = 0; x < W; x++) { const h = 7 + Math.round(vn(x / 7, 2, 168) * 4); for (let y = 0; y < h; y++) px(y < 2 ? SNOW[y ? 0 : 1] : y % 4 === 3 ? '#0b0d16' : '#232633', x, HZ - h + y + 2); }
    for (let y = ly + 7; y < HZ - 4; y++) { px(P.ink, L[0] - 1 - (y - ly) * sw * 0.004, y, 3, 1); px(y < ly + 16 ? P.steel : P.rust, L[0] - (y - ly) * sw * 0.004, y); }
    if (up > 0.02) lantern(Math.round(L[0]), Math.round(ly), t);
    // drát
    for (const [y0, k] of [[150, 1], [172, 2]]) { for (let i = -1; i < 7; i++) { const X = i * 26 + k * 9; for (let y = -10 * k; y < 6; y++) px(P.ink, X + Math.round(y * 0.1), y0 + y, k, 1); } for (let x = 0; x < W; x++) { const y = y0 - 7 * k + Math.round(Math.sin(x / 13 * Math.PI) * 2 * k); px(P.ink, x, y, 1, 1); if (x % 7 === 0) { px(P.ink, x - 1, y - 1); px(P.ink, x + 1, y + 1); } const q = y0 - 3 * k - Math.round(Math.sin(x / 13 * Math.PI) * 2 * k); px(P.ink, x, q); } }
    snow(t); bags(216, 3, [68, 150]); vig(68, 118, 86, 128);
  };

  // ---- zákop s žebříkem: puška se opře o stěnu, voják leze nahoru k hvězdám
  const climb = (t) => {
    const F = 196, HZ = 86; sky(t, HZ);
    for (let y = HZ; y < H; y++) for (let x = 0; x < W; x++) { const li = Math.max(0, 1 - Math.hypot((x - 104) / 74, (y - 150) / 74)); let v = 0.2 + li * 0.6; if (y < F) { const c = x % 17; v += (c === 0 ? -0.35 : c === 1 ? 0.06 : 0) + (vn(x / 1.5, y / 17, 175 + ((x / 17) | 0)) - 0.5) * 0.16; if (y === 146 || y === 147) v -= 0.25; } else { const s = (y - F) % 8; v += (s < 2 ? -0.4 : 0) + (vn(x / 18, y / 2, 176) - 0.5) * 0.16; if (vn(x / 11, y / 3.5, 177) > 0.62 && s >= 2) { px(SNOW[by(x, y) < li + 0.25 ? 1 : 0], x, y); continue; } } px(tone(WOOD, v, x, y), x, y); }
    bags(HZ - 6, 3, [104, 150], [52, 84]);
    for (let x = 53; x < 84; x++) { const h = 3 + Math.round(vn(x / 6, 7, 178) * 3); for (let y = 0; y < 16; y++) px(y < h ? SNOW[y ? 1 : 3] : tone(WOOD, 0.3 + y / 60, x, y), x, HZ + 10 - h + y); }
    // žebřík 0,5 m široký, lucerna na hřebíku, puška opřená
    for (const lx of [59, 75]) { px(P.ink, lx - 1, 84, 4, F - 82); px(P.mud3, lx, 84, 2, F - 84); px(P.sand, lx, 84, 1, F - 84); }
    for (let y = 92; y < F; y += 9) { px(P.ink, 60, y - 1, 16, 4); px(P.sand, 61, y, 14, 1); px(P.mud2, 61, y + 1, 14, 1); }
    lantern(104, 140, t); px(P.ink, 104, 126, 1, 6);
    for (let k = 0; k < 23; k++) { const x = 90 + Math.round(k * 0.22), y = F + 2 - k; px(P.ink, x - 1, y, 4, 1); px(k < 14 ? (k < 5 ? P.fire : P.rust) : P.steel, x, y, k < 14 ? 2 : 1, 1); }
    const c = Math.max(0, t - 0.7), y = F + 5 - c * 27; // leze plynule, nahoře zmizí za hranu záběru (střih)
    if (c <= 0) { shadow(68, F + 5, 9); put(cN[0], 68, F + 5); } else put(cN[Math.floor(c * 5) % cN.length], 68 + (Math.floor(c * 5) % 2 ? 0.6 : -0.6), Math.max(96, y));
    snow(t); vig(68, 134, 84, 124);
  };

  // ---- setkání: vysoké nebe, zasněžená země nikoho, lucerna na kůlu; Hegemonie přichází zleva, Concord zprava
  const meet = (t) => {
    const HZ = 118, G = 176, L = [67, 150]; sky(t, HZ);
    for (let x = 0; x < W; x++) { const h = 6 + Math.round(vn(x / 23, 2, 181) * 13); for (let y = 0; y < h; y++) px(y === 0 ? SNOW[0] : '#1b2032', x, HZ - h + y); }
    for (let y = HZ; y < H; y++) for (let x = 0; x < W; x++) { const li = Math.max(0, 1 - Math.hypot((x - L[0]) / 62, (y - G + 4) / 40)), v = 0.22 + (y - HZ) / 300 + (vn(x / 22, y / 6, 182) * 0.7 + vn(x / 7, y / 2.4, 183) * 0.3 - 0.5) * 0.7; if (li > 0 && by(x, y) < li * 0.6) { px(li > 0.62 ? '#e0b48c' : '#a98474', x, y); continue; } px(tone([NIGHT[2], SNOW[0], SNOW[1], SNOW[2]], v + li * 0.3, x, y), x, y); }
    for (const [x, h, s] of [[14, 44, 1], [116, 52, -1], [97, 24, 1], [34, 20, -1]]) { for (let y = 0; y < h; y++) px('#0b0d16', x + Math.round(Math.sin(y / 9) * 1.2), HZ + 5 - y, y < h * 0.6 ? 3 : 2, 1); for (let k = 0; k < 8; k++) { px('#0b0d16', x + s * k + 1, HZ + 5 - Math.round(h * 0.62) - k, 2, 1); if (k < 5) px('#0b0d16', x - s * k + 1, HZ + 5 - Math.round(h * 0.82) - k, 1, 1); } px(SNOW[1], x, HZ + 4 - h, 2, 1); }
    // kráter a rozbitý drát stranou
    for (const ox of [4, 112]) for (let i = 0; i < 3; i++) { px(P.ink, ox + i * 8, G - 30, 1, 9); for (let q = 0; q < 8; q++) px(P.ink, ox + i * 8 + q, G - 27 + Math.round(Math.sin(q + i) * 2)); }
    px(P.ink, L[0], L[1] + 6, 1, G - L[1] - 10); px(P.mud3, L[0] + 1, L[1] + 6, 1, G - L[1] - 10); lantern(L[0], L[1], t);
    const a = c01(t / 1.9), hx = -6 + a * 51, cx = 141 - a * 51, m = t - 1.9;
    for (let x = 0; x < hx - 6; x += 7) px(SNOW[0], x, G + 5 + ((x / 7) & 1) * 3, 3, 2); for (let x = 134; x > cx + 6; x -= 7) px(SNOW[0], x, G + 5 + ((x / 7) & 1) * 3, 3, 2);
    shadow(hx, G + 6, 9); shadow(cx, G + 6, 9);
    put(m < 0 ? hE[Math.floor(t * 8) % hE.length] : m < 0.25 ? hRest[0] : hHat[Math.min(8, Math.floor((m - 0.25) * 7))], hx, G + 6);
    put(m < 0 ? cW[Math.floor(t * 8) % cW.length] : m < 0.7 ? cRest[0] : cMug[Math.min(6, Math.floor((m - 0.7) * 5))], cx, G + 6);
    snow(t); vig(67, 140, 84, 122);
  };
  return { art, raise, climb, meet };
}
