// Filmové scény vánočního Day reelu Day 45 (24. 12. 2026): lucerny nad cizím valem za soumraku, kopaná u obzoru, dva medici a jeden hrnek,
// pole křížů se svíčkami, obě strany zpívají u smrku. Plátno 135×240 (×8), sprity ze hry 1:1, paleta Trench-24 s ditheringem.
import { off } from './cinema.js';
import { loadImage } from './assets.js';
import { P, SNOW, WOOD, NIGHT, by, hash, vn, c01, toC, footOf } from './cinema-d44.js';
import spruceSrc from '../../art/cine/prop_spruce.png';
import cratesSrc from '../../art/cine/prop_crates_s.png';

const W = 135, H = 240, DEEP = ['#0b0d16', ...NIGHT];
export async function makeD45Scenes() {
  const art = off(W, H), g = art.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false;
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const img = async (s) => toC(await loadImage(s)), man = await (await fetch('/assets/soldiers/manifest.json')).json();
  const anim = (k, a, d) => Promise.all(man[k].anims[a][d].map((f) => img(`/assets/soldiers/${f}`)));
  const [cIdleN, cWaveN, hKick, cKick, hCheer, cCheer, hJog, cJog, hHat, cHat, hSing, cSing, hWave, hLaugh, cLaugh, hMedE, cMedW, hMedS, cMedS] = await Promise.all([
    anim('concord', 'idle', 'north'), anim('concord', 'wave', 'north'), anim('hegemony', 'kick', 'east'), anim('concord', 'kick', 'west'), anim('hegemony', 'cheer', 'east'), anim('concord', 'cheer', 'west'),
    anim('hegemony', 'jog', 'east'), anim('concord', 'jog', 'west'), anim('hegemony', 'hat', 'east'), anim('concord', 'hat', 'west'), anim('hegemony', 'sing', 'south'), anim('concord', 'sing', 'south'), anim('hegemony', 'wave', 'south'),
    anim('hegemony', 'laugh', 'east'), anim('concord', 'laugh', 'west'), anim('hegemony_medic', 'walk', 'east'), anim('concord_medic', 'walk', 'west'), anim('hegemony_medic', 'walk', 'south'), anim('concord_medic', 'walk', 'south')]);
  const [collie, shepLie, jack, spruce, crates] = await Promise.all([img('/assets/props/dog_collie_sit.png'), img('/assets/props/dog_shepherd_lie.png'), img('/assets/props/dog_jackrussell_sit.png'), img(spruceSrc), img(cratesSrc)]);
  const HX = await Promise.all([0, 1, 2].map((i) => img(`/assets/graves/heg_cross${i}.png`))), CX = await Promise.all([0, 1, 2].map((i) => img(`/assets/graves/con_cross${i}.png`)));
  const feet = new Map();
  const put = (c, cx, foot, flip = false) => { if (!feet.has(c)) feet.set(c, footOf(c)); const x = Math.round(cx - c.width / 2), y = Math.round(foot - feet.get(c)); if (flip) { g.save(); g.translate(x + c.width, y); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore(); } else g.drawImage(c, x, y); };
  const shadow = (cx, y, w) => { for (let k = 0; k < 3; k++) for (let x = -w + k * 2; x <= w - k * 2; x++) if (by((cx + x) | 0, y + k) < 0.7) px('rgba(14,16,30,0.5)', cx + x, y - 1 + k); };
  const tone = (ramp, v, x, y) => { const u = c01(v) * (ramp.length - 1), i = Math.floor(u); return ramp[Math.min(ramp.length - 1, i + (u - i > by(x, y) ? 1 : 0))]; };
  const vig = (cx, cy, rx, ry, k = 1.8, a = 0.86) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((x - cx) / rx, (y - cy) / ry); if (d > a && by(x, y) < (d - a) * k) px('#0b0d16', x, y); } };
  const FL = [...Array(64).keys()].map((n) => [hash(n, 3, 271) * W, hash(n, 5, 272) * H, 7 + hash(n, 7, 273) * 11, hash(n, 9, 274)]);
  const snow = (t) => { for (const [x0, y0, sp, r] of FL) px(r > 0.7 ? SNOW[3] : SNOW[1], (x0 + Math.sin(t * 0.8 + r * 9) * 4 + W * 4) % W, (y0 + t * sp) % H, r > 0.86 ? 2 : 1, r > 0.86 ? 2 : 1); };
  const stars = (t, hz, n = 44, s = 0) => { for (let i = 0; i < n; i++) { const x = Math.floor(hash(i, 1, 262 + s) * W), y = Math.floor(hash(i, 2, 262 + s) * hz * 0.72); px((Math.floor(t * 2 + i * 1.7) % 6) ? SNOW[hash(i, 3, 262) > 0.7 ? 3 : 1] : NIGHT[3], x, y); } };
  const nightSky = (t, hz, s = 0) => { for (let y = 0; y < hz; y++) for (let x = 0; x < W; x++) px(tone(DEEP, 0.12 + (y / hz) ** 1.4 * 0.82 + (vn(x / 30, y / 9, 261 + s) - 0.5) * 0.2, x, y), x, y); stars(t, hz, 44, s); };
  const DUSK = [P.navy, '#2c3a58', P.dusk, P.rust, P.fire, P.gold];
  const duskSky = (t, hz, sx, dim = 0) => { for (let y = 0; y < hz; y++) for (let x = 0; x < W; x++) px(tone(DUSK, 0.02 + (y / hz) ** 1.7 * (1 - dim) - Math.abs(x - sx) / 420 + (vn(x / 34, y / 4, 263) - 0.5) * 0.2, x, y), x, y); stars(t, hz * 0.6, 18, 3); };
  const ground = (hz, L, warm = 1, base = 0.2) => { for (let y = hz; y < H; y++) for (let x = 0; x < W; x++) { let li = 0; for (const [lx, ly, r] of L) li = Math.max(li, 1 - Math.hypot((x - lx) / r, (y - ly) / (r * 0.62))); const n = (vn(x / 22, y / 6, 282) * 0.7 + vn(x / 7, y / 2.4, 283) * 0.3 - 0.5) * 0.7; if (li > 0 && by(x, y) < li * 0.62 * warm) { px(li > 0.6 ? '#e0b48c' : '#a98474', x, y); continue; } px(tone([NIGHT[2], SNOW[0], SNOW[1], SNOW[2]], base + (y - hz) / 320 + n + Math.max(0, li) * 0.3, x, y), x, y); } };
  const ridge = (hz, s, c = '#1b2032', top = SNOW[0], a = 13) => { for (let x = 0; x < W; x++) { const h = 5 + Math.round(vn(x / 23, 2, s) * a); for (let y = 0; y < h; y++) px(y === 0 ? top : c, x, hz - h + y); } };
  const stump = (hz, list, c = '#0b0d16') => { for (const [x, h, s] of list) { for (let y = 0; y < h; y++) px(c, x + Math.round(Math.sin(y / 9) * 1.2), hz + 5 - y, y < h * 0.6 ? 3 : 2, 1); for (let k = 0; k < 8; k++) { px(c, x + s * k + 1, hz + 5 - Math.round(h * 0.62) - k, 2, 1); if (k < 5) px(c, x - s * k + 1, hz + 5 - Math.round(h * 0.82) - k, 1, 1); } px(SNOW[1], x, hz + 4 - h, 2, 1); } };
  const glow = (x, y, r, k = 0.75) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j) / r; if (d < 1 && by(x + i | 0, y + j | 0) < (1 - d) * k) px(d < 0.5 ? P.gold : P.fire, x + i, y + j); } };
  const lantern = (x, y, t, r = 13) => { glow(Math.round(x), Math.round(y), Math.round(r * (1 + 0.08 * Math.sin(t * 9)))); px(P.ink, x - 3, y - 5, 7, 11); px(P.gold, x - 2, y - 4, 5, 9); px(P.white, x - 1, y - 2, 3, 5); px('#fff6dc', x, y - 1 + (Math.floor(t * 7) % 2), 1, 3); px(P.rust, x - 2, y + 3, 5, 1); px(P.ink, x - 1, y - 7, 3, 2); };
  const candle = (x, y, t, s = 0) => { const f = Math.floor(t * 7 + s) % 3; for (const [i, j] of [[-2, 0], [2, 0], [0, -3], [-1, -2], [1, -2], [-1, 2], [1, 2], [0, 3]]) if (by(x + i, y + j) < 0.6) px(P.fire, x + i, y + j); px(P.white, x, y + 1, 1, 3); px(P.gold, x, y - 1, 1, 2); if (f) px('#fff6dc', x, y - (f === 1 ? 1 : 0)); };
  const bags = (y0, rows) => { for (let r = 0; r < rows; r++) for (let i = -1; i < 9; i++) { const w = 17 + Math.round(hash(i, r, 165) * 3), x0 = i * 18 + (r % 2 ? 9 : 0), yy = y0 + r * 9; for (let y = 0; y < 10; y++) for (let x = 0; x < w; x++) { const a = Math.min(y, 9 - y), b = Math.min(x, w - 1 - x); if (a + b < 2) continue; const X = x0 + x, Y = yy + y; if (X < 0 || X >= W) continue; px(a === 0 || b === 0 ? P.ink : tone(WOOD, 0.62 - y / 20 + (vn(X / 5, Y / 2, 167) - 0.5) * 0.2, X, Y), X, Y); } }
    for (let x = 0; x < W; x++) { const h = 4 + Math.round(vn(x / 8, 4, 166) * 4); for (let y = 0; y < h; y++) px(SNOW[y === 0 ? 3 : y > h - 2 ? 0 : 1], x, y0 - h + 1 + y); } };

  // ---- soumrak u Concordu: nad cizím valem na obzoru se jedna po druhé rozsvěcují lucerny, voják zamává
  const LAN = [[66, 0.5], [30, 1.3], [103, 1.7], [48, 2.4], [84, 2.8], [12, 3.2], [122, 3.5]];
  const lights = (t) => {
    const HZ = 88; duskSky(t, HZ, 84, c01(t / 9) * 0.35); ground(HZ, [], 0, 0.12); ridge(HZ, 281, '#241f2e', '#6b5a68', 9);
    stump(HZ, [[18, 34, 1], [112, 42, -1], [92, 20, 1]]);
    for (let x = 0; x < W; x++) { const h = 6 + Math.round(vn(x / 7, 2, 168) * 3); for (let y = 0; y < h; y++) px(y < 2 ? SNOW[y ? 0 : 1] : y % 4 === 3 ? '#0b0d16' : '#232633', x, HZ + 12 - h + y); }
    for (const [x, at] of LAN) { const a = c01((t - at) / 0.7); if (a <= 0) continue; const y = Math.round(HZ + 5 - a * 13), s = Math.round(Math.sin(t * 1.4 + x) * 0.8); px(P.ink, x + s, y + 3, 1, HZ + 6 - y - 3); glow(x + s, y, 6 + (x % 3), 0.8); px(P.gold, x - 1 + s, y - 2, 3, 4); px('#fff6dc', x + s, y - 1, 1, 2); }
    for (const [y0, k] of [[112, 1], [126, 2]]) { for (let i = -1; i < 7; i++) { const X = i * 26 + k * 9; for (let y = -9 * k; y < 5; y++) px(P.ink, X + Math.round(y * 0.1), y0 + y, k, 1); } for (let x = 0; x < W; x++) { const y = y0 - 6 * k + Math.round(Math.sin(x / 13 * Math.PI) * 2 * k); px(P.ink, x, y); if (x % 7 === 0) { px(P.ink, x - 1, y - 1); px(P.ink, x + 1, y + 1); } } }
    bags(141, 2);
    // zákop: prkna, voják Concordu zády k nám pod valem; puška opřená vedle něj
    for (let y = 159; y < H; y++) for (let x = 0; x < W; x++) px(tone(WOOD, (y - 159) % 9 < 1 ? 0.05 : 0.36 - (y - 159) / 400 + (vn(x / 18, y / 1.6, 176) - 0.5) * 0.25, x, y), x, y);
    for (const [x, d] of [[52, 0], [98, 1.4]]) { shadow(x, 168, 9); const w = t - 2.2 - d; put(w > 0 ? cWaveN[Math.floor(w * 7) % cWaveN.length] : cIdleN[Math.floor(t * 4 + d * 3) % cIdleN.length], x, 168); }
    snow(t); vig(68, 124, 88, 122);
  };

  // ---- kopaná u obzoru: Hegemonie vlevo, Concord vpravo, míč létá obloukem, vzadu fandí ostatní
  const LEG = 1.5, ball = (t) => {
    const HZ = 82, G = 144; duskSky(t, HZ, 40, 0.12); ground(HZ, [[67, 128, 70]], 0.7, 0.24); ridge(HZ, 291, '#2b2438', '#8d7480'); stump(HZ, [[10, 48, 1], [124, 38, -1], [80, 22, -1]]);
    const n = Math.floor(t / LEG), p = (t % LEG) / LEG, dir = n % 2 ? -1 : 1, x0 = dir > 0 ? 40 : 95, bx = x0 + dir * 55 * p, by0 = G + 2 - Math.sin(p * Math.PI) * 34;
    const f = Math.floor(t * 7); // diváci
    for (const [x, y, s, c] of [[22, 116, 0, hCheer], [46, 112, 3, hLaugh], [90, 112, 5, cLaugh], [114, 116, 1, cCheer]]) { shadow(x, y, 8); put(c[(f + s) % c.length], x, y); }
    // hráč po kopu ustoupí, před kopem se rozběhne na místo
    const player = (K, J, side, cx) => { const mine = (dir > 0) === (side < 0), q = mine ? t % LEG : (t % LEG) - LEG; const kt = q * 9 + 4; const fr = mine ? (kt < K.length ? K[Math.floor(kt)] : J[f % J.length]) : (q > -0.44 ? K[Math.max(0, Math.floor((q + 0.44) * 9))] : J[f % J.length]); const back = mine ? c01((t % LEG - 0.55) / 0.9) * 7 : (1 - c01((t % LEG) / (LEG - 0.5))) * 7; const x = cx + side * back; shadow(x, G + 4, 9); put(fr, x, G + 4); };
    player(hKick, hJog, -1, 34); player(cKick, cJog, 1, 101);
    shadow(bx, G + 5, 3); px(P.ink, bx - 2, by0 - 3, 5, 5); px('#7a4a2a', bx - 1, by0 - 2, 3, 3); px('#b67653', bx - 1 + (f % 2), by0 - 2, 2, 1);
    shadow(67, 166, 7); put(collie, 67, 166, bx < 67); snow(t); vig(67, 124, 88, 126);
  };

  // ---- dva medici u lucerny na bedně: jeden hrnek putuje z ruky do ruky
  const stand = (c, x, y, t, s) => { shadow(x, y, 9); put(c, x, y - (Math.floor(t * 1.3 + s) % 2 ? 1 : 0)); };
  const mug = (t) => {
    const HZ = 78, G = 146, L = [67, 108]; nightSky(t, HZ, 5); { const mx = 102, my = 34; for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) if (i * i + j * j < 74) px(by(mx + i, my + j) < 0.5 + (i - j) / 30 ? '#e3e8ec' : SNOW[2], mx + i, my + j); }
    ground(HZ, [[L[0], G, 66]], 1, 0.16); ridge(HZ, 301); 
    // rozbitá cihlová zeď v závětří
    for (let x = 6; x < 130; x++) { const top = 90 + Math.round(vn(x / 9, 1, 302) * 22 - (x > 98 || x < 34 ? 16 : 0)); for (let y = top; y < 124; y++) { const r = Math.floor(y / 5), m = y % 5 === 0 || (x + (r % 2) * 5) % 10 === 0, li = Math.max(0, 1 - Math.hypot(x - L[0], y - L[1]) / 58); px(y < top + 2 ? SNOW[y === top ? 3 : 1] : m ? '#1c1a20' : tone(['#231d24', P.rust2, P.rust, P.fire], 0.12 + li * 0.85 + (hash(Math.floor((x + (r % 2) * 5) / 10), r, 303) - 0.5) * 0.3, x, y), x, y); } }
    put(crates, 67, G - 15); lantern(L[0], L[1], t, 15);
    stand(hMedE[0], 55, G + 4, t, 0); stand(cMedW[0], 79, G + 4, t, 1.5);
    // hrnek: ruce se natáhnou k sobě, předají si ho a druhý se napije
    const c = t % 5.6, a = c < 1.6 ? 0 : c < 2.6 ? (c - 1.6) / 1 : c < 4.4 ? 1 : c < 5.4 ? 1 - (c - 4.4) : 0, e = a * a * (3 - 2 * a), sip = (c > 0.3 && c < 1.2) || (c > 3 && c < 4) ? 7 : 0, mx = Math.round(61 + e * 9), my = G - 13 - sip;
    const arm = (sx, col, dark, hold) => { const sy = G - 14, ex = hold ? mx + (sx < 67 ? -1 : 4) : sx + (sx < 67 ? 4 : -4), ey = hold ? my + 2 : G - 8, n = Math.max(Math.abs(ex - sx), Math.abs(ey - sy), 1); for (let k = 0; k <= n; k++) { const X = sx + (ex - sx) * k / n, Y = sy + (ey - sy) * k / n; px(P.ink, X, Y - 1, 1, 5); } for (let k = 0; k <= n; k++) { const X = sx + (ex - sx) * k / n, Y = sy + (ey - sy) * k / n; px(k > n - 2 ? P.skin : col, X, Y, 1, 2); px(k > n - 2 ? P.fire : dark, X, Y + 2); } };
    const mid = a > 0.02 && a < 0.98; if (a < 0.6) arm(58, '#5a6166', '#3a4044', true); if (a > 0.4) arm(75, P.ol3, P.ol1, true);
    px(P.ink, mx - 1, my - 1, 5, 6); px('#c8d0d6', mx, my, 3, 4); px(P.white, mx, my, 1, 4); px(P.rust2, mx, my, 3, 1);
    for (let i = 0; i < 4; i++) { const q = (t * 0.7 + i / 4) % 1; if (by(i, Math.floor(q * 8)) < 1 - q) px(SNOW[2], mx + 1 + Math.sin(q * 6 + i) * 2, my - 4 - q * 12); }
    shadow(67, G + 21, 9); put(shepLie, 67, G + 21); snow(t); vig(67, 124, 82, 118);
  };

  // ---- pole křížů: svíčky se rozsvěcují odpředu dozadu, vpředu stojí obě strany bez přileb
  const CR = []; for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) { const x = 11 + i * 23 + (r % 2 ? 4 : -4) + Math.round((hash(i, r, 311) - 0.5) * 5), y = 139 - r * 15; CR.push([x, y, (i + r) % 2, Math.floor(hash(i, r, 312) * 3), 0.6 + r * 0.75 + hash(i, r, 313) * 0.7]); } CR.sort((a, b) => a[1] - b[1]);
  const graves = (t) => {
    const HZ = 60; nightSky(t, HZ, 9); ground(HZ, [], 0, 0.1); ridge(HZ, 315, '#1b2032', SNOW[0], 9); stump(HZ, [[22, 30, 1], [108, 38, -1]]);
    for (const [x, y, f, k, at] of CR) { const on = t > at; if (on) { const q = c01((t - at) / 0.5); for (let j = -7; j <= 7; j++) for (let i = -12; i <= 12; i++) { const d = Math.hypot(i / 12, j / 7); if (d < 1 && by(x + i, y + j) < (1 - d) * 0.6 * q) px('#e0b48c', x + i, y + j); } } put((f ? CX : HX)[k], x, y + 2); if (on) candle(x + 8, y - 2, t, x); }
    for (const [x, a, s] of [[20, hHat, 0], [43, hHat, 1], [92, cHat, 2], [115, cHat, 0]]) { const y = 164 + (s % 2) * 3, i = Math.min(8, Math.max(0, Math.floor((t - 0.1 - s * 0.25) * 8))); shadow(x, y, 9); put(a[i], x, y - (i === 8 && Math.floor(t * 0.9 + s) % 2 ? 1 : 0)); }
    shadow(67, 168, 9); put(shepLie, 67, 168); snow(t); vig(67, 118, 92, 134);
  };

  // ---- smrk v zemi nikoho: obě strany zpívají čelem k nám, vpředu dva psi a svíčky
  const CAND = [[13, 12], [22, 13], [17, 19], [9, 23], [26, 23], [20, 28], [12, 32], [28, 33], [5, 42], [17, 40], [31, 42], [24, 43]];
  const tree = (t, bye = 99) => {
    const HZ = 84, G = 146, f = Math.floor(t * 6); nightSky(t, HZ, 14); ground(HZ, [[67, G - 4, 78]], 1.05, 0.2); ridge(HZ, 321); stump(HZ, [[12, 40, 1], [122, 46, -1]]);
    glow(67, G - 30, 34, 0.42); shadow(67, G, 15); put(spruce, 67, G);
    const ox = 67 - 18 - 0.5 | 0, oy = G - footOf(spruce); CAND.forEach(([x, y], i) => { const k = Math.floor(t * 6 + i * 1.7) % 4; px(k ? P.gold : P.fire, ox + x, oy + y - 1); px(k > 1 ? '#fff6dc' : P.yellow, ox + x, oy + y - 2); });
    for (const [x, y, c, s] of [[36, G - 8, hSing, 0], [99, G - 8, cSing, 4], [16, G + 2, hSing, 3], [119, G + 2, cSing, 7]]) { shadow(x, y, 9); put(c[(f + s) % c.length], x, y); }
    { const y = G + 13, w = t - bye; stand(hMedS[0], 38, y, t, 0); stand(cMedS[0], 97, y, t, 1.5); shadow(20, y + 9, 9); put(w > 0 ? hWave[Math.floor(w * 7) % hWave.length] : hSing[(f + 5) % hSing.length], 18, y + 9); shadow(117, y + 9, 9); put(cSing[(f + 2) % cSing.length], 117, y + 9); }
    shadow(58, G + 20, 7); put(jack, 58, G + 20); shadow(76, G + 21, 7); put(collie, 76, G + 21, true);
    for (const [x, y] of [[36, G + 23], [99, G + 23]]) candle(x, y, t, x);
    snow(t); vig(67, 126, 88, 126);
  };
  return { art, lights, ball, mug, graves, tree };
}
