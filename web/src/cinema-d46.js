// Filmové scény Day reelu Day 46 (25. 12. 2026) podle článku „Two cooks, one fire“: kuchaři u rozbitých vrat Lock No. 7, důstojník a čtyřicet mužů, rozhovor u ohně.
// Plátno 135×240 (×8), sprity ze hry 1:1, paleta Trench-24 s ditheringem. Rozhovor je širší než plátno: `ox` posouvá pohled po kruhu mužů kolem ohně.
import { off } from './cinema.js';
import { loadImage } from './assets.js';
import { P, SNOW, WOOD, NIGHT, by, hash, vn, c01, toC, footOf } from './cinema-d44.js';

const W = 135, H = 240, DEEP = ['#0b0d16', ...NIGHT], STONE = ['#1c1a20', '#2f3338', '#4a4f54', '#6d7276', '#8f9494'];
const civ = import.meta.glob('../../art/cine/civ_wray_*.png', { eager: true, import: 'default' });
export async function makeD46Scenes() {
  const art = off(W, H), g = art.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false;
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const img = async (s) => toC(await loadImage(s)), man = await (await fetch('/assets/soldiers/manifest.json')).json();
  const anim = (k, a, d) => Promise.all(man[k].anims[a][d].map((f) => img(`/assets/soldiers/${f}`)));
  const A = {}; await Promise.all([['h', 'hegemony'], ['c', 'concord']].flatMap(([s, k]) => [...['mug', 'laugh', 'talk'].flatMap((a) => [[a, 'east'], [a, 'west']]), ...['warmhands', 'eat', 'idle'].map((a) => [a, s === 'h' ? 'south' : 'north'])].map(async ([a, d]) => { A[`${s}_${a}_${d[0]}`] = await anim(k, a, d); })));
  const offN = await anim('concord_officer', 'walk', 'north'), offW = await anim('concord_officer', 'walk', 'west');
  const cookH = await img('/assets/soldiers/hegemony_cook_east.png'), cookC = await img('/assets/soldiers/concord_cook_west.png');
  const wray = {}; for (const d of ['north-west', 'south-west', 'south', 'west']) wray[d] = await img(civ[`../../art/cine/civ_wray_${d}.png`]);
  const [collie, shepLie] = await Promise.all([img('/assets/props/dog_collie_sit.png'), img('/assets/props/dog_shepherd_lie.png')]);
  const feet = new Map();
  const put = (c, cx, foot, flip = false) => { if (!feet.has(c)) feet.set(c, footOf(c)); const x = Math.round(cx - c.width / 2), y = Math.round(foot - feet.get(c)); if (flip) { g.save(); g.translate(x + c.width, y); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore(); } else g.drawImage(c, x, y); };
  const shadow = (cx, y, w) => { for (let k = 0; k < 3; k++) for (let x = -w + k * 2; x <= w - k * 2; x++) if (by((cx + x) & 1023, y + k) < 0.7) px('rgba(14,16,30,0.5)', cx + x, y - 1 + k); };
  const tone = (ramp, v, x, y) => { const u = c01(v) * (ramp.length - 1), i = Math.floor(u); return ramp[Math.min(ramp.length - 1, i + (u - i > by(x, y) ? 1 : 0))]; };
  const vig = (cx, cy, rx, ry, k = 1.8, a = 0.86) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((x - cx) / rx, (y - cy) / ry); if (d > a && by(x, y) < (d - a) * k) px('#0b0d16', x, y); } };
  const FL = [...Array(56).keys()].map((n) => [hash(n, 3, 371) * W, hash(n, 5, 372) * H, 7 + hash(n, 7, 373) * 11, hash(n, 9, 374)]);
  const snow = (t) => { for (const [x0, y0, sp, r] of FL) px(r > 0.7 ? SNOW[3] : SNOW[1], (x0 + Math.sin(t * 0.8 + r * 9) * 4 + W * 4) % W, (y0 + t * sp) % H, r > 0.86 ? 2 : 1, r > 0.86 ? 2 : 1); };
  const glow = (x, y, rx, ry, k, c1 = '#e0b48c', c2 = '#a98474') => { x = Math.round(x); y = Math.round(y); for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) { const d = Math.hypot(i / rx, j / ry); if (d < 1 && by((x + i) & 1023, (y + j) & 1023) < (1 - d) * k) px(d < 0.45 ? c1 : c2, x + i, y + j); } };
  // oheň: polena, plameny po sloupcích, jiskry
  const fire = (cx, y, t, w = 9, h = 13) => {
    glow(cx, y - 5, w + 7, h + 2, 0.32, P.gold, P.fire);
    for (const [a, b] of [[-w - 2, 2], [-w + 3, -1], [w - 9, -1], [w - 5, 2]]) { px(P.ink, cx + a, y + b - 2, 9, 4); px(P.rust2, cx + a + 1, y + b - 1, 7, 1); }
    // několik jazyků, každý jinak vysoký a kývavý (ne jeden trojúhelník)
    const tongue = (ox, r, hh, sd) => { const H1 = hh * (0.78 + 0.3 * vn(sd + 3, t * 5.5, 381)); for (let k = 0; k < H1; k++) { const v = k / H1, half = r * Math.sin(Math.PI * Math.min(1, 0.32 + v * 0.68)) * (v > 0.75 ? 0.8 : 1), cxk = cx + ox + Math.sin(t * 7 + k * 0.45 + sd) * v * 2.2; for (let i = -Math.round(half); i <= Math.round(half); i++) { const e = Math.abs(i) / (half + 0.6) * 0.55 + v * 0.62; px(e < 0.3 ? '#fff6dc' : e < 0.5 ? P.yellow : e < 0.72 ? P.gold : P.fire, cxk + i, y - k); } } };
    tongue(-w * 0.55, w * 0.42, h * 0.72, 1); tongue(w * 0.58, w * 0.4, h * 0.66, 5); tongue(-w * 0.12, w * 0.55, h * 1.12, 9); tongue(w * 0.22, w * 0.36, h * 0.9, 13);
    for (let i = 0; i < 6; i++) { const q = (t * 0.55 + i / 6) % 1; if (q < 0.9) px(q < 0.5 ? P.gold : P.fire, cx + Math.sin(q * 7 + i * 2.1) * (4 + q * 7), y - h - q * 34); }
  };
  const steam = (x, y, t, s) => { for (let i = 0; i < 7; i++) { const q = (t * 0.4 + i / 7 + s) % 1, r = 1 + Math.round(q * 2); for (let j = 0; j < r; j++) for (let k = 0; k < r; k++) if (by(i * 3 + j, Math.floor(q * 12) + k) < 0.85 - q * 0.8) px(SNOW[3], x + Math.sin(q * 5 + i) * 3 + j, y - q * 24 + k); } };
  const bob = (t, s) => (Math.floor(t * 1.2 + s) % 2 ? 1 : 0);

  // ---- Lock No. 7: kamenné zdi, jedno křídlo vrat stojí, druhé visí vylomené; led. Vpředu dva kuchaři, jeden oheň, dva hrnce
  const DAY = ['#8a94a8', '#a4acb4', '#c3c6c4', '#dcd9cc'];
  const cooks = (t) => {
    const HZ = 78, G = 146;
    for (let y = 0; y < HZ; y++) for (let x = 0; x < W; x++) px(tone(DAY, y / HZ * 0.85 + (vn(x / 28, y / 8, 391) - 0.5) * 0.5, x, y), x, y);
    for (let x = 0; x < W; x++) { const h = 7 + Math.round(vn(x / 21, 2, 392) * 11); for (let y = 0; y < h; y++) px(y ? '#8a94a8' : SNOW[3], x, HZ - h + y); }
    for (const [x, h] of [[9, 26], [20, 17], [118, 22], [128, 30]]) for (let y = 0; y < h; y++) { px('#4a4f54', x + Math.round(Math.sin(y / 7)), HZ - y, 2, 1); if (y > h * 0.5 && y % 5 === 0) px('#4a4f54', x + (y % 2 ? 2 : -3), HZ - y - 1, 3, 1); }
    // led v kanálu mezi zdmi
    for (let y = HZ; y < 104; y++) for (let x = 38; x < 98; x++) px(tone(['#4d5c80', '#667692', '#8a94a8', '#b9c6d0'], 0.35 + (y - HZ) / 60 + (vn(x / 14, y / 1.6, 393) - 0.5) * 0.5, x, y), x, y);
    // vrata: levé křídlo celé, pravé vylomené a nakloněné
    const plank = (x, y, w, h, s) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(i % 6 === 0 || j === 0 ? P.ink : j % 11 === 4 || j % 11 === 5 ? '#4a4f54' : tone([P.rust2, '#5a3326', '#7a4a2a'], 0.45 + (vn((x + i) / 2, (y + j) / 9, s) - 0.5) * 0.7, x + i, y + j), x + i, y + j); };
    plank(38, 60, 27, 40, 394); for (let i = 0; i < 27; i++) px(SNOW[3], 38 + i, 59 - (hash(i, 1, 395) > 0.5 ? 1 : 0), 1, 2);
    g.save(); g.translate(97, 100); g.rotate(-0.32); g.translate(-97, -100); plank(79, 70, 17, 32, 396); g.restore();
    const wall = (x0, x1, top) => { for (let x = x0; x < x1; x++) { const tp = top + Math.round(vn(x / 6, 3, 397) * 4); for (let y = tp; y < 106; y++) { const r = Math.floor((y - 50) / 7), m = (y - 50) % 7 === 0 || (x + (r % 2) * 6) % 12 === 0; px(y < tp + 2 ? SNOW[3] : m ? STONE[1] : tone(STONE, 0.62 + (hash(Math.floor((x + (r % 2) * 6) / 12), r, 398) - 0.5) * 0.35 - (y - tp) / 300, x, y), x, y); } } };
    wall(0, 39, 54); wall(97, W, 58);
    // cedule se sedmičkou na zdi
    px(P.ink, 14, 66, 15, 15); px(P.bone, 15, 67, 13, 13); for (const [x, y, w, h] of [[18, 69, 7, 2], [23, 71, 2, 3], [21, 74, 2, 4]]) px(P.ink, x, y, w, h);
    for (let y = 102; y < H; y++) for (let x = 0; x < W; x++) px(tone([SNOW[1], SNOW[2], SNOW[3], '#e8ecee'], 0.55 + (vn(x / 20, y / 6, 399) - 0.5) * 0.8 - (y - 102) / 420, x, y), x, y);
    // vzadu obě armády s hrnky, promíchaně
    const f = Math.floor(t * 6);
    for (const [x, y, k, s] of [[13, 121, 'c_mug_e', 0], [33, 117, 'h_laugh_e', 3], [102, 117, 'c_laugh_w', 5], [122, 121, 'h_mug_w', 6]]) { const F = A[k]; shadow(x, y, 8); put(F[(f + s) % F.length], x, y); }
    glow(67, G + 2, 42, 13, 0.55);
    // trojnožky a příčka, na ní dva hrnce, pod nimi jeden oheň
    shadow(67, G + 2, 22); fire(67, G, t, 13, 14);
    for (const x of [44, 90]) for (let k = 0; k < 36; k++) { px('#3a2a1e', x - 6 + k * 0.17, G + 2 - k, 2, 1); px(P.ink, x + 6 - k * 0.17, G + 2 - k, 2, 1); }
    px(P.ink, 40, G - 34, 55, 3); px('#6b4a30', 41, G - 33, 53, 1);
    const pot = (x, c, hi, s) => { const sw = Math.round(Math.sin(t * 1.3 + s) * 0.6); px(P.ink, x + sw, G - 31, 1, 5); px(P.ink, x - 7 + sw, G - 27, 15, 2); px(P.ink, x - 8 + sw, G - 25, 17, 9); px(P.ink, x - 6 + sw, G - 16, 13, 2); px(c, x - 7 + sw, G - 24, 15, 7); px(hi, x - 6 + sw, G - 24, 3, 6); px('#c98a4a', x - 6 + sw, G - 26, 13, 1); steam(x + sw, G - 29, t, s / 9); };
    pot(57, '#3a4650', '#6d7f8c', 0); pot(78, '#4a4a2c', '#7d7a4a', 3);
    // kuchaři: sprite ze hry, ruka s naběračkou míchá svůj hrnek
    const ladle = (sx, tx, col, s) => { const st = Math.sin(t * 2.6 + s) * 2, sg = Math.sign(tx - sx), hx = sx + sg * 9 + st * 0.5, hy = G - 22, sy = G - 13; for (const o of [1, 0]) for (let k = 0; k <= 9; k++) { const x = sx + (hx - sx) * k / 9, y = sy + (hy - sy) * k / 9; o ? px(P.ink, x - 1, y - 1, 3, 4) : px(k > 7 ? P.skin : col, x, y, 1, 2); } for (let k = 0; k <= 8; k++) px('#b9c6d0', hx + (tx + st - hx) * k / 8, hy - 3 - Math.sin(k / 8 * Math.PI) * 2 + (k > 6 ? 1 : 0)); };
    shadow(34, G + 5, 9); put(cookH, 34, G + 5 - bob(t, 0)); shadow(101, G + 5, 9); put(cookC, 101, G + 5 - bob(t, 1.4));
    ladle(37, 55, '#7d8a94', 0); ladle(98, 80, '#7d7a4a', 2);
    // bedna s chleby: tmavé žito vlevo, bílý chléb vpravo, uprostřed nakrájené krajíce obojího
    const B = G + 26; shadow(67, B + 1, 25); px(P.ink, 44, B - 13, 47, 14); for (let y = 0; y < 12; y++) for (let x = 0; x < 45; x++) px(y % 6 === 5 ? P.ink : tone(WOOD, 0.75 - y / 40 + (vn((x + 45) / 9, y / 1.5, 401) - 0.5) * 0.25, x, y), 45 + x, B - 12 + y); px(P.ink, 43, B - 14, 49, 1); px('#8a6a44', 44, B - 13, 47, 1);
    const loaf = (x, c, d, l) => { px(P.ink, x + 1, B - 21, 12, 1); px(P.ink, x, B - 20, 14, 6); px(c, x + 1, B - 20, 12, 5); px(l, x + 2, B - 20, 9, 1); px(d, x + 1, B - 16, 12, 1); for (const k of [3, 6, 9]) px(d, x + k, B - 19, 1, 2); };
    loaf(45, '#5a3326', '#2c1a14', '#7a4a2a'); loaf(76, '#e3c79a', '#b0875a', '#f6e8cb');
    for (const [x, a, b] of [[61, '#4a2c20', '#7a4a2a'], [65, '#b0875a', '#f6e8cb'], [69, '#4a2c20', '#7a4a2a'], [72, '#b0875a', '#f6e8cb']]) { px(P.ink, x - 1, B - 18, 4, 5); px(a, x, B - 18, 2, 4); px(b, x, B - 17, 2, 3); }
    snow(t); vig(67, 124, 96, 134, 1.3, 0.92);
  };

  // ---- důstojník (zády k nám) a přesně čtyřicet mužů kolem ohně; pak se otočí a odejde z obrazu, Wray zůstane
  const MEN = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 10; i++) MEN.push([5 + i * 13.8 + (r % 2 ? 3.4 : -1.6) + (hash(i, r, 411) - 0.5) * 2.4, [90, 100, 137, 147][r] + Math.round(hash(i, r, 412) * 3) - (r < 2 ? 1 : -1) * Math.round(5 - Math.abs(i - 4.5) * 1.1) * (r < 2 ? 1 : 1), r < 2 ? (hash(i, r, 413) < 0.66 ? ['h_talk_e', 'h_mug_w', 'h_laugh_e'][i % 3] : i < 5 ? 'c_mug_e' : 'c_laugh_w') : (hash(i, r, 413) < 0.66 ? ['c_warmhands_n', 'c_eat_n', 'c_idle_n'][i % 3] : i < 5 ? 'h_laugh_e' : 'h_mug_w'), Math.floor(hash(i, r, 414) * 9), hash(i, r, 415)]); MEN.sort((a, b) => a[1] - b[1]);
  const LATE = ['#4d5c80', '#667692', '#8a94a8', '#c9b79a'];
  const officer = (t, D) => {
    const HZ = 62; for (let y = 0; y < HZ; y++) for (let x = 0; x < W; x++) px(tone(LATE, (y / HZ) ** 1.3 * 0.95 + (vn(x / 30, y / 7, 421) - 0.5) * 0.35, x, y), x, y);
    for (let x = 0; x < W; x++) { const h = 6 + Math.round(vn(x / 25, 2, 422) * 12); for (let y = 0; y < h; y++) px(y ? '#3a4460' : SNOW[1], x, HZ - h + y); }
    for (const [x, h] of [[16, 40], [30, 20], [115, 34]]) for (let y = 0; y < h; y++) { px('#1b2032', x + Math.round(Math.sin(y / 8)), HZ + 3 - y, y < h / 2 ? 3 : 2, 1); if (y > h * 0.45 && y % 6 === 0) px('#1b2032', x + (y % 4 ? 2 : -4), HZ + 2 - y, 5, 1); }
    for (let y = HZ; y < H; y++) for (let x = 0; x < W; x++) px(tone([SNOW[0], SNOW[1], SNOW[2], SNOW[3]], 0.45 + (vn(x / 22, y / 6, 423) - 0.5) * 0.8 - (y - HZ) / 520, x, y), x, y);
    glow(67, 118, 66, 22, 0.55); const f = Math.floor(t * 6); let lit = false;
    for (const [x, y, k, s, q] of MEN) { if (!lit && y > 125) { fire(67, 119, t, 10, 15); lit = true; } const F = A[k], n = k.includes('idle') ? Math.floor(t * 3 + s) : Math.floor(f * (0.8 + q * 0.3)) + s; shadow(x, y, 7); put(F[n % F.length], x, y); }
    // popředí: důstojník se dívá na ně, pak se otočí a jde pryč; Wray píše
    const go = D * 0.62, y = 180; shadow(100, y + 3, 9); put(wray[t < go + 0.5 ? 'north-west' : 'west'], 100, y + 3 - bob(t, 0.7));
    const w = t - go - 0.45, x = 66 - Math.max(0, w) * 21; if (x > -14) { shadow(x, y, 9); put(t < go ? offN[0] : w > 0 ? offW[Math.floor(w * 10) % offW.length] : offW[0], x, y - (w > 0 ? 0 : bob(t, 0))); }
    snow(t); vig(67, 126, 94, 128, 1.4, 0.9);
  };

  // ---- večer u ohně: mladý vojín a Wray; `ox` posouvá pohled po ostatních. ask/told/look/good = časy vět
  const RING = [[-62, 133, 'c_mug_e', 0], [-44, 129, 'h_laugh_e', 4], [-20, 128, 'c_talk_e', 2], [-3, 127, 'h_mug_e', 6], [14, 128, 'c_laugh_w', 1], [121, 128, 'h_talk_e', 0], [140, 127, 'c_laugh_w', 5], [157, 129, 'h_eat_s', 2], [178, 131, 'c_mug_w', 7], [197, 133, 'h_laugh_w', 3]];
  const talk = (t, ox, c) => {
    const HZ = 80, X = (x) => x - ox, sky = Math.round(ox * 0.3), S = 146;
    for (let y = 0; y < HZ; y++) for (let x = 0; x < W; x++) { const q = x + sky + 300; px(tone([...DEEP, '#5d5a78'], 0.1 + (y / HZ) ** 1.6 * 0.86 + (vn(q / 30, y / 8, 431) - 0.5) * 0.18, x, y), x, y); }
    for (let i = 0; i < 70; i++) { const x = Math.floor(hash(i, 1, 432) * 220) - 40 - sky, y = Math.floor(hash(i, 2, 432) * 54); if (x >= 0 && x < W) px((Math.floor(t * 2 + i * 1.7) % 6) ? SNOW[hash(i, 3, 432) > 0.7 ? 3 : 1] : NIGHT[3], x, y); }
    for (let x = 0; x < W; x++) { const h = 6 + Math.round(vn((x + ox * 0.6 + 300) / 24, 2, 433) * 12); for (let y = 0; y < h; y++) px(y ? '#1b2032' : SNOW[0], x, HZ - h + y); }
    for (let y = HZ; y < H; y++) for (let x = 0; x < W; x++) { const wx = x + ox + 300, li = Math.max(0, 1 - Math.hypot((wx - 367) / 112, (y - S) / 56)), n = (vn(wx / 22, y / 6, 434) * 0.7 + vn(wx / 7, y / 2.4, 435) * 0.3 - 0.5) * 0.6; const cold = 0.18 + n; px(li > 0.04 ? tone(['#4d5c80', '#75708a', '#a98474', '#c99a78', '#e0b48c'], li * 1.15 + n * 0.35, wx & 1023, y) : tone([NIGHT[2], SNOW[0], SNOW[1], SNOW[2]], cold, wx & 1023, y), x, y); }
    const f = Math.floor(t * 5);
    for (const [x, y, k, s] of RING) { const sx = X(x); if (sx < -20 || sx > W + 20) continue; const F = A[k]; shadow(sx, y, 9); put(F[(f + s) % F.length], sx, y); }
    // vojín Hegemonie: hřeje si ruce → otočí se k Wrayovi a ptá se → rozhlíží se po ohni → odpoví → usměje se
    const talkOn = (a, b) => t > a && t < b, wy = 137, F = talkOn(c.ask + 0.5, c.told - 0.1) || talkOn(c.good, c.good + 2.6) ? A.h_talk_e : t > c.good + 2.6 ? A.h_laugh_e : t < c.ask + 0.5 ? A.h_mug_e : null;
    shadow(X(53), wy, 9); put(F ? F[Math.floor(t * 6) % F.length] : A.h_talk_e[0], X(53), wy - (F ? 0 : bob(t, 0)));
    shadow(X(83), wy + 1, 9); put(wray[talkOn(c.ask + 0.3, c.look) || t > c.good - 0.4 ? 'south-west' : 'south'], X(83), wy + 1 - bob(t, 0.6));
    fire(X(67), S + 13, t, 10, 14);
    shadow(X(41), S + 16, 10); put(shepLie, X(41), S + 16); shadow(X(93), S + 16, 7); put(collie, X(93), S + 16, true);
    for (const x of [-30, 158]) { shadow(X(x), S + 14, 9); }
    for (const [x, k, s] of [[-30, 'c_warmhands_n', 0], [158, 'c_eat_n', 3]]) { const F2 = A[k]; put(F2[(f + s) % F2.length], X(x), S + 14); }
    snow(t); vig(67, 126, 88, 124);
  };
  return { art, cooks, officer, talk };
}
