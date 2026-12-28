// Filmové scény reelu „Dry socks“ (27. 12. 2026): skutečný příběh z deníků (Karel Tom z Concordu, Teodor Kibtenkibby z Hegemonie, Day 45–48).
// Motiv: rozbitý strom s lucernou v zemi nikoho je ve všech scénách na stejném místě. Plátno 135×240 (×8), sprity ze hry 1:1, paleta Trench-24 s ditheringem.
// Hegemonie je vzadu (sever), Concord vpředu (jih): val Concordu je nad vojákem, val Hegemonie pod ním.
import { off } from './cinema.js';
import { loadImage } from './assets.js';
import { P, SNOW, NIGHT, WOOD, by, hash, vn, c01, toC, footOf } from './cinema-d44.js';

const PROP = import.meta.glob('../../art/cine/prop_{crates_s,ammo_crates,stove,stool,oillamp,bunk}.png', { eager: true, import: 'default' });
const WALK = import.meta.glob('../../art/cine/socks_*.png', { eager: true, import: 'default' });
const W = 135, H = 240, DEEP = ['#0b0d16', ...NIGHT], TIN = [P.ink, P.rust2, P.rust, P.fire, P.gold, P.yellow], WOOL = ['#23262e', '#3d434b', '#5c646c', '#838b91', '#aab0b2', '#d0d3cf'];
export async function makeSocksScenes() {
  const art = off(W, H), g = art.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false;
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const img = async (s) => toC(await loadImage(s)), man = await (await fetch('/assets/soldiers/manifest.json')).json();
  const anim = (k, a, d) => Promise.all(man[k].anims[a][d].map((f) => img(`/assets/soldiers/${f}`)));
  const A = {}; await Promise.all([['cIdle', 'concord', 'idle', 'north'], ['cFire', 'concord', 'fire', 'north'], ['cSouth', 'concord', 'idle', 'south'], ['cMug', 'concord', 'mug', 'west'], ['cRest', 'concord', 'rest', 'west'], ['cTalk', 'concord', 'talk', 'west'], ['cHat', 'concord', 'hat', 'west'], ['cWave', 'concord', 'wave', 'north'],
    ['hRest', 'hegemony', 'rest', 'east'], ['hMug', 'hegemony', 'mug', 'east'], ['hTalk', 'hegemony', 'talk', 'east'], ['hLaugh', 'hegemony', 'laugh', 'east'], ['hHat', 'hegemony', 'hat', 'east'], ['hIdle', 'hegemony', 'idle', 'south']].map(async ([n, k, a, d]) => { A[n] = await anim(k, a, d); }));
  // za příměří chodí bez pušky a s oběma rukama; nástupce přichází s puškou na zádech (marketing/make_socks_walk.py)
  for (const [n, k] of [['cwalk', 'cRun'], ['hwalk', 'hRun'], ['heir', 'hWalk']]) { const st = await img(WALK[`../../art/cine/socks_${n}.png`]), w = { cwalk: 32, hwalk: 64, heir: 48 }[n]; A[k] = [...Array(st.width / w).keys()].map((q) => { const c = off(w, st.height); c.getContext('2d').drawImage(st, -q * w, 0); return c; }); }
  const R = Object.fromEntries(await Promise.all(Object.entries(PROP).map(async ([k, u]) => [k.match(/prop_(.+)\.png/)[1], await img(u)])));
  const feet = new Map();
  const put = (c, cx, foot) => { if (!feet.has(c)) feet.set(c, footOf(c)); g.drawImage(c, Math.round(cx - c.width / 2), Math.round(foot - feet.get(c))); };
  const shadow = (cx, y, w) => { for (let k = 0; k < 3; k++) for (let x = -w + k * 2; x <= w - k * 2; x++) if (by((cx + x) & 1023, y + k) < 0.7) px('rgba(14,16,30,0.5)', cx + x, y - 1 + k); };
  const tone = (ramp, v, x, y) => { const u = c01(v) * (ramp.length - 1), i = Math.floor(u); return ramp[Math.min(ramp.length - 1, i + (u - i > by(x, y) ? 1 : 0))]; };
  const vig = (cx, cy, rx, ry, k = 1.8, a = 0.86) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((x - cx) / rx, (y - cy) / ry); if (d > a && by(x, y) < (d - a) * k) px('#0b0d16', x, y); } };
  const FL = [...Array(64).keys()].map((n) => [hash(n, 3, 611) * W, hash(n, 5, 612) * H, 7 + hash(n, 7, 613) * 11, hash(n, 9, 614)]);
  const snow = (t, k = 1) => { for (const [x0, y0, sp, r] of FL.slice(0, 64 * k)) px(r > 0.7 ? SNOW[3] : SNOW[1], (x0 + Math.sin(t * 0.8 + r * 9) * 4 + W * 4) % W, (y0 + t * sp) % H, r > 0.86 ? 2 : 1, r > 0.86 ? 2 : 1); };
  const glow = (x, y, rx, ry, k, c1 = '#e0b48c', c2 = '#a97a54') => { x = Math.round(x); y = Math.round(y); for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) { const d = Math.hypot(i / rx, j / ry); if (d < 1 && by((x + i) & 1023, (y + j) & 1023) < (1 - d) * k) px(d < 0.45 ? c1 : c2, x + i, y + j); } };
  const bob = (t, s) => (Math.floor(t * 1.2 + s) % 2 ? 1 : 0), at = (F, f) => F[((Math.floor(f) % F.length) + F.length) % F.length], once = (F, f) => F[Math.max(0, Math.min(F.length - 1, Math.floor(f)))];
  const sky = (hz, ramp, s, pow = 1.3) => { for (let y = 0; y < hz; y++) for (let x = 0; x < W; x++) px(tone(ramp, (y / hz) ** pow * 0.96 + (vn(x / 30, y / 6, s) - 0.5) * 0.26, x, y), x, y); };
  const stars = (t, n, hz) => { for (let i = 0; i < n; i++) px((Math.floor(t * 2 + i * 1.7) % 6) ? SNOW[1] : SNOW[3], Math.floor(hash(i, 1, 615) * W), Math.floor(hash(i, 2, 615) * hz)); };
  const field = (hz, end, ramp, base, L = null) => { for (let y = hz; y < end; y++) for (let x = 0; x < W; x++) { const n = (vn(x / 22, y / 6, 621) * 0.7 + vn(x / 7, y / 2.4, 622) * 0.3 - 0.5) * 0.7, li = L ? Math.max(0, 1 - Math.hypot((x - L[0]) / L[2], (y - L[1]) / (L[2] * 0.55))) : 0; if (li > 0 && by(x, y) < li * 0.62) { px(li > 0.6 ? '#e0b48c' : '#a98474', x, y); continue; } px(tone(ramp, base + n + li * 0.4, x, y), x, y); } };
  const hills = (hz, s, c, top, a = 11) => { for (let x = 0; x < W; x++) { const h = 5 + Math.round(vn(x / 24, 2, s) * a); for (let y = 0; y < h; y++) px(y ? c : top, x, hz - h + y); } };
  const wire = (y, k, c = P.ink) => { for (let i = -1; i < 9; i++) for (let j = -7 * k; j < 4; j++) px(c, i * 19 + 6 + Math.round(j * 0.12), y + j, k, 1); for (let x = 0; x < W; x++) { const q = y - 4 * k + Math.round(Math.sin(x / 9.5 * Math.PI) * 1.6 * k); px(c, x, q); if (x % 6 === 0) { px(c, x - 1, q - 1); px(c, x + 1, q + 1); } } };
  // řady pytlů se sněhem nahoře; skip = výřez (nic)
  const bags = (y0, rows, w, h, v0, L = null) => { for (let r = 0; r < rows; r++) for (let i = -1; i < W / w + 1; i++) { const X = i * w + (r % 2 ? w >> 1 : 0) + Math.round(hash(i, r, 623) * 2), Y = y0 + r * (h - 1); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if ((x === 0 || x === w - 1) && (y === 0 || y === h - 1)) continue; const e = y === h - 1 || x === 0 || x === w - 1, li = L ? Math.max(0, 1 - Math.hypot((X + x - L[0]) / L[2], (Y + y - L[1]) / L[2])) * 0.5 : 0; px(e ? P.ink : tone([P.dark, P.mud0, P.mud2, P.sand, P.bone, P.pale], v0 + li - (y / h) * 0.35, X + x, Y + y), X + x, Y + y); } }
    for (let x = 0; x < W; x++) { const n = 1 + Math.round(vn(x / 7, 3, 624) * (h > 7 ? 3 : 1)); for (let y = 0; y < n; y++) px(SNOW[y === 0 ? (v0 > 0.55 ? 3 : 2) : (v0 > 0.55 ? 2 : 0)], x, y0 - n + 1 + y); } };
  // strom s lucernou: opakující se místo setkání
  const tree = (x, y, h, c, t, lit, off0 = false) => {
    for (let k = 0; k < h; k++) px(c, x + Math.round(Math.sin(k / 11) * 1.6), y - k, k < h * 0.35 ? 5 : k < h * 0.7 ? 4 : 2, 1);
    const by0 = y - Math.round(h * 0.62); for (let k = 0; k < 15; k++) px(c, x - k, by0 - Math.round(Math.sin(k / 5) * 3), 1, k < 8 ? 3 : 2); for (let k = 0; k < 9; k++) px(c, x + 3 + k, y - Math.round(h * 0.78) - k, 2, 1);
    for (let k = 0; k < 14; k += 1) if (hash(k, 1, 625) > 0.3) px(SNOW[lit ? 1 : 2], x - k, by0 - 1 - Math.round(Math.sin(k / 5) * 3));
    const lx = x - 13, ly = by0 + 6; px(P.ink, lx, ly - 5, 1, 4); if (lit) glow(lx, ly + 3, Math.round(15 + Math.sin(t * 9)), 15, 0.8);
    px(P.ink, lx - 3, ly - 2, 7, 10); px(lit ? P.gold : P.mud2, lx - 2, ly, 5, 6); if (lit) { px('#fff6dc', lx - 1, ly + 1, 3, 4); } else if (!off0) px(SNOW[2], lx - 3, ly - 3, 7, 1);
    return [lx, ly];
  };
  const DAYSKY = ['#8a94a8', '#a9b2bd', '#c6ccd0', '#dedfd8'], DAYSNOW = ['#8a94a8', '#b4bcc6', '#d6dde2', '#eef0ee'], COLD = ['#5d6880', '#8390a2', '#aab4be', '#cfd6da'];

  // ---- mířící Karel zezadu: jeho val, země nikoho se stromem, v dálce cizí val; up = jak moc vykoukla helma, fire = čas od výstřelu (<0 = ještě ne)
  const aim = (t, up, fire) => {
    const HZ = 74; sky(HZ, ['#4a5872', '#667692', '#8a94a8', '#b9b0a8'], 631, 1.4); hills(HZ, 632, '#4a5670', '#8a94a8'); field(HZ, H, COLD, 0.42);
    // cizí val a helma v dálce
    for (let x = 0; x < W; x++) { const h = 5 + Math.round(vn(x / 6, 2, 633) * 2); if (Math.abs(x - 52) < 4 && up > 0) { const u = Math.round(up * 4); for (let k = 0; k < u; k++) if (Math.abs(x - 52) <= (k === u - 1 ? 1 : 2)) px(k === u - 1 ? '#6d7276' : '#23262e', x, 92 - h - k); } for (let y = 0; y < h; y++) px(y ? (y % 3 === 2 ? P.ink : P.mud1) : SNOW[3], x, 92 - h + y + 1); }
    wire(108, 1, '#2f3338'); tree(98, 134, 48, '#23262e', t, false); wire(147, 2, P.ink);
    for (const [x, y] of [[24, 124], [70, 116]]) for (let j = -3; j < 4; j++) for (let i = -8; i < 9; i++) { const r = Math.hypot(i / 8, j / 3.5); if (r < 1 && by(x + i, y + j) < 1.5 - r) px(r > 0.75 ? P.mud2 : '#3a4048', x + i, y + j); }
    for (let y = 178; y < H; y++) for (let x = 0; x < W; x++) { const s = (y - 178) % 9; px(y < 214 ? tone(WOOD, 0.42 + (s === 0 ? -0.25 : s === 1 ? 0.08 : 0) + (vn(x / 16, y / 2, 634) - 0.5) * 0.24, x, y) : tone([P.ink, P.dark, P.mud0, P.mud2], 0.3 + (vn(x / 9, y / 3, 635) - 0.5) * 0.6, x, y), x, y); if (y < 214 && vn(x / 9, y / 4, 636) > 0.68) px(SNOW[1], x, y); }
    bags(162, 3, 15, 8, 0.62);
    put(R.ammo_crates, 20, 196); shadow(66, 197, 9); put(fire < 0 ? A.cFire[Math.min(4, Math.max(0, Math.floor(t * 5)))] : once(A.cFire, 5 + fire * 8), 66, 197);
    if (fire >= 0 && fire < 0.1) glow(66, 163, 14, 10, 1, '#fff6dc', P.gold);
    for (let i = 0; i < 4; i++) { const q = (t * 0.45 + i / 4) % 1; if (q < 0.7 && by(i, Math.floor(q * 9)) < 0.7 - q) px(SNOW[3], 64 + i, 164 - q * 9, 2, 1); } // dech
    snow(t); vig(67, 140, 90, 124, 1.5, 0.9);
  };

  // ---- pohled mířidly: cizí val, za ním se zvedá helma (sprite 1:1); up 0..1 = od temene po ramena
  const scope = (t, up) => {
    const cx = 67, cy = 116, r = 29, sx = Math.sin(t * 1.3) * 1.2, sy = Math.sin(t * 1.9) * 0.9, F = 122;
    sky(100, COLD, 641, 1); hills(100, 642, '#8390a2', '#aab4be'); field(100, H, COLD, 0.6);
    for (let y = 104; y < F + 14; y++) for (let x = 0; x < W; x++) px(tone(WOOD, 0.74 + (x % 13 === 0 ? -0.2 : 0) + (vn(x / 3, y / 8, 643) - 0.5) * 0.2, x, y), x, y);
    const top = F - 1 - Math.round(up * 22); g.save(); g.beginPath(); g.rect(0, 0, W, F); g.clip(); put(up < 0.95 ? A.hRest[0] : at(A.hRest, t * 2), 67, top + 30); g.restore();
    bags(F - 1, 4, 15, 8, 0.6); field(F + 26, H, DAYSNOW, 0.4);
    snow(t, 0.7);
    const X = cx + sx, Y = cy + sy; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot(x - X, y - Y); if (d > r || (d > r - 4 && by(x, y) < (d - r + 4) / 4)) px('#0b0d16', x, y); }
    for (let k = 5; k < r; k++) for (const [a, b] of [[k, 0], [-k, 0], [0, k]]) px(P.ink, X + a, Y + b); px('#b5402c', X, Y);
  };

  // ---- noc, puška zůstala opřená o pytle, Karel jde k lucerně, kde čeká Teodor
  const walk = (t) => {
    const HZ = 82; sky(HZ, DEEP, 651, 1.6); stars(t, 44, 62); hills(HZ, 652, '#14172a', NIGHT[3]); const L = [84, 122, 66]; field(HZ, H, [NIGHT[1], NIGHT[2], NIGHT[3], '#667692'], 0.4, L); wire(98, 1, '#0b0d16');
    tree(98, 128, 52, '#0b0d16', t, true); shadow(76, 133, 9); put(at(A.hRest, t * 1.6), 74, 132 - bob(t, 1));
    const k = c01((t - 0.2) / 3.6), y = 172 - k * 32, x = 60 - k * 5; for (let q = 172; q > y + 4; q -= 7) px(NIGHT[2], 59 - ((172 - q) / 32) * 5 + ((q / 7) & 1) * 4, q, 3, 2);
    shadow(x, y + 1, 8); put(k < 1 ? at(A.cRun, t * 6) : A.cRun[0], x, y);
    for (let q = 200; q < H; q++) for (let xx = 0; xx < W; xx++) px(tone(WOOD, 0.16 + ((q - 200) % 9 === 0 ? -0.1 : 0) + (vn(xx / 16, q / 2, 653) - 0.5) * 0.16, xx, q), xx, q);
    bags(186, 3, 17, 9, 0.38, [40, 186, 70]);
    // odložená puška: opřená o pytle zevnitř
    for (let j = 0; j < 23; j++) { const xx = 88 + Math.round(j * 0.25), yy = 214 - j; px(P.ink, xx - 1, yy, 4, 1); px(j < 14 ? (j < 5 ? P.fire : P.rust) : P.steel, xx, yy, j < 14 ? 2 : 1, 1); }
    snow(t); vig(70, 138, 88, 120);
  };

  // ---- pod lucernou: jeden hrnek, nejdřív pije jeden, potom druhý
  const mug = (t, half) => {
    const HZ = 104; sky(HZ, DEEP, 651, 1.6); stars(t, 60, 88); hills(HZ, 661, '#14172a', NIGHT[3], 9); const L = [68, 158, 74]; field(HZ, H, [NIGHT[1], NIGHT[2], NIGHT[3], '#667692'], 0.4, L); wire(122, 1, '#0b0d16');
    tree(82, 156, 74, '#0b0d16', t, true); shadow(50, 169, 10); shadow(88, 169, 10);
    put(t < half ? once(A.hMug, (t - 0.2) * 5) : at(A.hLaugh, (t - half) * 6), 50, 168); put(t < half ? at(A.cRest, t * 1.6) : once(A.cMug, (t - half - 0.3) * 5), 88, 168);
    for (let i = 0; i < 5; i++) { const q = (t * 0.5 + i / 5) % 1, x = t < half ? 51 : 87; if (by(i, Math.floor(q * 9)) < 0.8 - q * 0.8) px(SNOW[2], x + Math.sin(q * 5 + i) * 2, 146 - q * 12); }
    snow(t); vig(68, 146, 78, 104);
  };

  // ---- den: bedna jako stůl, karty; Karel vykládá, Teodor se směje
  const cards = (t) => {
    const HZ = 100; sky(HZ, DAYSKY, 671, 1.1); hills(HZ, 672, '#8a94a8', DAYSNOW[3], 10); field(HZ, H, DAYSNOW, 0.62); wire(118, 1, '#4a4f54'); tree(104, 150, 74, '#3d3730', t, false); wire(208, 2, P.mud0);
    shadow(43, 171, 10); shadow(91, 171, 10); shadow(67, 176, 15); put(at(A.hLaugh, t * 6), 43, 170); put(at(A.cTalk, t * 4.5), 91, 170);
    // bedna 26×15
    for (let y = 0; y < 17; y++) for (let x = 0; x < 28; x++) px(x === 0 || x === 27 || y === 16 || y === 0 ? P.ink : y < 6 ? tone(WOOD, 0.86 - (y === 5 ? 0.2 : 0) + (vn(x / 6, y, 673) - 0.5) * 0.2, x, y) : tone(WOOD, 0.56 + (y === 11 ? -0.3 : 0) + (x < 4 || x > 23 ? 0.12 : 0) + (vn(x / 6, y, 674) - 0.5) * 0.2, x, y), 53 + x, 158 + y);
    const n = Math.min(5, 1 + Math.floor(t / 0.85)); for (let i = 0; i < n; i++) { const x = 57 + i * 4, y = 159 + (i % 2); px(P.ink, x - 1, y - 1, 5, 6); px(P.white, x, y, 3, 4); px(i % 2 ? '#b5402c' : P.ink, x + 1, y + 1, 1, 2); }
    px(P.ink, 74, 159, 5, 5); px('#b5402c', 75, 160, 3, 3); // balíček
    snow(t, 0.6); vig(67, 146, 96, 130, 1.2, 0.95);
  };

  // ---- detail: suché ponožky a plechovka tabáku na prkně bedny
  const gift = (t) => {
    const lx = 56, ly = 70; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const b = Math.floor(y / 40), s = y % 40, d = Math.hypot((x - lx) / 110, (y - ly) / 150); let v = 0.86 - d * 0.42 + (vn(x / 24, y / 2.2, 681 + b) - 0.5) * 0.24 + (s === 0 ? -0.6 : s === 1 ? -0.3 : s === 2 ? 0.08 : 0); const kn = Math.hypot((x - 110) / 7, (y - 182) / 4); if (kn < 1.6) v -= 0.18 * (1.6 - kn); px(tone(WOOD, v, x, y), x, y); }
    for (const [x, y] of [[8, 12], [126, 12], [8, 92], [126, 92], [8, 172], [126, 172]]) { px(P.ink, x - 1, y - 1, 4, 4); px(P.steel, x, y, 2, 2); }
    for (let i = 0; i < 130; i++) { const x = hash(i, 1, 682) * W, y = hash(i, 2, 682) * H; if (vn(x / 20, y / 20, 683) > 0.52) px(SNOW[2 + (i & 1)], x, y, 1 + (i % 3 === 0), 1); }
    // ponožka: svislý lem, pata, špička; pleteno po sloupcích
    const sock = (ox, oy, m) => { const ins = (x, y) => (y >= 0 && y < 54 && x >= 0 && x < 21 ? 1 : y >= 40 && y < 63 && x >= 0 && x < 44 && Math.hypot(Math.max(0, x - 33) / 11, (y - 51) / 12) < 1 && !(x < 6 && y > 57 + x * 0 && Math.hypot(x - 6, y - 57) > 6) ? 1 : 0);
      for (let y = -1; y < 65; y++) for (let x = -1; x < 46; x++) { const X = ox + m * x, Y = oy + y, i = ins(x, y); if (!i) { if (ins(x - 1, y) || ins(x + 1, y) || ins(x, y - 1) || ins(x, y + 1)) px(P.ink, X, Y); else if (ins(x - 3, y - 3) && by(X & 1023, Y) < 0.8) px(P.mud0, X, Y); continue; }
        const rib = y < 13 ? (x % 3 === 0 ? -0.24 : 0.04) : ((x + (y >> 1)) % 4 === 0 ? -0.14 : 0), toe = x > 34 || (x < 7 && y > 43); let v = 0.72 + rib - Math.abs(x - 9) / 70 * (y < 42 ? 1 : 0.2) - (y > 55 ? 0.16 : 0); if (y === 5 || y === 6 || y === 9 || y === 10) { px(tone([P.rust2, P.rust, P.fire], 0.6 + rib, X, Y), X, Y); continue; } if (toe) v -= 0.2; px(tone(WOOL, v, X, Y), X, Y); } };
    sock(18, 56, 1); sock(27, 76, 1);
    // plechovka tabáku: oválná, otevřené víčko stranou, uvnitř poslední špetka
    const tx = 92, ty = 154; for (let y = -16; y < 22; y++) for (let x = -25; x < 26; x++) { const top = Math.hypot(x / 24, y / 11), bot = Math.hypot(x / 24, (y - 7) / 11), body = Math.abs(x) <= 24 && y > 0 && bot < 1; if (Math.hypot((x - 3) / 25, (y - 11) / 12) < 1 && top >= 1 && !body && by(tx + x, ty + y) < 0.8) px(P.mud0, tx + x, ty + y); if (top < 1) { px(top > 0.93 ? P.ink : top > 0.8 ? P.pale : y > 3 && Math.hypot((x + 6) / 11, (y - 5) / 4) < 1 ? tone([P.dark, P.rust2, P.rust, P.fire], hash(x, y, 685), x, y) : tone([P.dark, P.mud1, P.steel], 0.35 + x / 90, tx + x, ty + y), tx + x, ty + y); } else if (body) px(bot > 0.94 ? P.ink : tone(TIN, 0.62 - Math.abs(x + 7) / 46, tx + x, ty + y), tx + x, ty + y); }
    snow(t, 0.35); vig(66, 118, 92, 122, 1.4, 0.9);
  };

  // ---- soumrak: řada křížů, poslední hrob, oba bez přilby
  const grave = (t) => {
    const HZ = 96; sky(HZ, [NIGHT[3], '#7a7690', '#a98474', P.gold], 691, 1.5); hills(HZ, 692, '#4b4560', '#a98474', 10); field(HZ, H, ['#5d6880', '#8d8a9c', '#b9a7a0', '#dccbab'], 0.5);
    const cross = (x, y, s, c) => { px(P.ink, x - 1, y - s - 2, 4, s + 2); px(c, x, y - s - 1, 2, s + 1); const a = Math.round(s * 0.32), h = y - Math.round(s * 0.66); px(P.ink, x - a, h - 1, a * 2 + 2, 4); px(c, x - a + 1, h, a * 2, 2); px(SNOW[3], x - a, h - 2, a * 2 + 2, 1); px(SNOW[3], x - 1, y - s - 3, 4, 1); };
    for (let i = 0; i < 7; i++) cross(12 + i * 18, 116, 11, P.mud1); for (let i = 0; i < 5; i++) cross(12 + i * 27, 136, 16, P.mud2);
    // čerstvý hrob a kříž, lopata
    for (let y = -7; y < 8; y++) for (let x = -22; x < 23; x++) { const r = Math.hypot(x / 22, y / 7.5); if (r < 1) px(tone([P.ink, P.mud0, P.mud1, P.mud2, P.mud3], 0.75 - r * 0.35 - y / 26 + (hash(x, y, 693) - 0.5) * 0.3, x, y), 67 + x, 182 + y); }
    cross(66, 176, 25, P.mud3); for (let k = 0; k < 21; k++) { px(P.ink, 103, 160 + k, 3, 1); px(P.sand, 104, 160 + k); } px(P.ink, 101, 178, 7, 8); px(P.steel, 102, 179, 5, 6); px(P.ink, 101, 158, 7, 3); px(P.sand, 102, 159, 5, 1);
    shadow(38, 181, 10); shadow(92, 181, 10); put(once(A.hHat, (t - 0.5) * 6), 38, 180); put(once(A.cHat, (t - 0.75) * 6), 90, 180);
    snow(t); vig(67, 144, 84, 112, 1.5, 0.88);
  };

  // ---- návrat: Teodor odchází ke svému valu, jednou se otočí; Karel za svým valem mává
  const wave = (t, turn) => {
    const HZ = 54; sky(HZ, [NIGHT[2], '#5d5a78', '#8d7480', '#c98a5a'], 701, 1.5); hills(HZ, 702, '#3b3a52', '#8d7480'); field(HZ, H, ['#4d5c80', '#667692', '#8d8a9c', '#c3b4ac'], 0.48);
    for (let x = 0; x < W; x++) { const h = 6 + Math.round(vn(x / 6, 2, 703) * 2); for (let y = 0; y < h; y++) px(y ? (y % 3 === 2 ? P.ink : P.mud1) : SNOW[2], x, 70 - h + y); } wire(79, 1, '#23262e');
    tree(100, 118, 48, '#1a1826', t, false, true);
    const Y0 = 132, sp = 5.5, stop = 2.0, back = turn + stop, y = Y0 - Math.min(t, turn) * sp - Math.max(0, t - back) * sp; for (let q = Y0 + 8; q > y + 4; q -= 7) px('#5d6880', 50 + ((q / 7) & 1) * 4, q, 3, 2);
    shadow(52, y + 1, 8); put(t >= turn && t < back ? at(A.hRest, t * 1.6) : at(A.hRun, t * 5.5), 52, y);
    for (let q = 166; q < H; q++) for (let x = 0; x < W; x++) px(tone(WOOD, 0.3 + ((q - 166) % 9 === 0 ? -0.2 : 0) + (vn(x / 16, q / 2, 704) - 0.5) * 0.2, x, q), x, q);
    bags(152, 3, 15, 8, 0.5); shadow(84, 185, 9); put(t < 0.6 ? at(A.cIdle, t * 5) : A.cWave[2 + Math.floor((t - 0.6) * 5) % 7], 84, 184);
    snow(t); vig(67, 138, 90, 118, 1.5, 0.9);
  };

  // ---- Teodorovo místo druhý den: prázdné, na pytlích jeho poslední tabák; pak přijde nástupce
  const post = (t, come) => {
    const HZ = 92; sky(HZ, COLD, 711, 1.2); hills(HZ, 712, '#8390a2', '#cfd6da', 9); for (let x = 0; x < W; x++) for (let y = 88; y < 100; y++) px(SNOW[by(x, y) < 0.5 ? 1 : 2], x, y);
    for (let y = 98; y < 176; y++) for (let x = 0; x < W; x++) { const c = x % 15; px(tone(WOOD, 0.44 - (y - 98) / 420 + (c === 0 ? -0.3 : c === 1 ? 0.08 : 0) + (y === 128 || y === 129 ? -0.2 : 0) + (vn(x / 1.6, y / 16, 713 + (x / 15 | 0)) - 0.5) * 0.2, x, y), x, y); }
    for (let x = 0; x < W; x++) { const h = 2 + Math.round(vn(x / 7, 1, 714) * 3); for (let y = 0; y < h; y++) px(SNOW[y ? 2 : 3], x, 97 + y); }
    // jeho puška opřená o zadní stěnu
    for (let j = 0; j < 24; j++) { const xx = 92 + Math.round(j * 0.2), yy = 166 - j; px(P.ink, xx - 1, yy, 4, 1); px(j < 15 ? (j < 5 ? P.fire : P.rust) : P.steel, xx, yy, j < 15 ? 2 : 1, 1); }
    const q = t - come, x = -10 + Math.max(0, q) * 24; if (q > 0) put(x < 66 ? at(A.hWalk, q * 8) : at(A.hIdle, q * 4), Math.min(66, x), 178);
    bags(170, 3, 17, 9, 0.62); field(196, H, COLD, 0.6); wire(222, 2, P.ink);
    px(P.ink, 80, 161, 12, 9); px(P.rust, 81, 162, 10, 7); px(P.gold, 81, 162, 10, 1); px(P.pale, 83, 164, 6, 3); px(P.ink, 84, 165, 4, 1); px(SNOW[3], 80, 160, 12, 1); // plechovka
    snow(t); vig(68, 150, 88, 112, 1.4, 0.92);
  };

  // ---- Karlův kryt večer: svíčka, dopis z domova, ponožky na šňůře
  const dugout = (t) => {
    const F = 172, L = [82, 138]; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const li = Math.max(0, 1 - Math.hypot((x - L[0]) / 76, (y - L[1]) / 72)) * (0.95 + 0.05 * Math.sin(t * 8)); let v = 0.1 + li * 0.62; if (y < F) { const s = y % 12; v += (s === 0 ? -0.24 : s === 1 ? 0.06 : 0) + (vn(x / 18, y / 2, 721) - 0.5) * 0.18; } else v += ((y - F) % 10 === 0 ? -0.2 : -0.04) + (vn(x / 14, y / 2, 722) - 0.5) * 0.14; px(tone(WOOD, v, x, y), x, y); }
    for (const x of [10, 118]) for (let y = 74; y < F + 2; y++) for (let k = 0; k < 7; k++) px(tone(WOOD, k === 0 || k === 6 ? 0.04 : 0.52 - Math.abs(x - 70) / 240 - k * 0.04, x + k, y), x + k, y); for (let y = 74; y < 82; y++) for (let x = 0; x < W; x++) px(tone(WOOD, y === 74 || y === 81 ? 0.05 : 0.5 - Math.abs(x - 80) / 200, x, y), x, y);
    // šňůra a pár ponožek 7×10 px
    for (let x = 17; x < 118; x++) px(P.pale, x, 121 + Math.round(Math.sin((x - 17) / 101 * Math.PI) * 4)); const sw = Math.round(Math.sin(t * 1.4) * 0.6); for (const x of [68, 79]) { px(P.ink, x - 1, 124, 6, 11); px(P.ink, x + 1 + sw, 132, 8, 5); px(WOOL[4], x, 125, 4, 9); px(P.fire, x, 126, 4, 1); px(WOOL[3], x + sw, 133, 7, 3); px(WOOL[5], x, 125, 1, 8); px(P.sand, x + 1, 123, 1, 3); }
    // stůl z bedny, svíčka, dopis
    shadow(88, F + 7, 15); put(R.crates_s, 88, F + 7); const ty = F + 7 - R.crates_s.height + 1; px(P.ink, 90, ty - 7, 5, 8); px(P.white, 91, ty - 6, 3, 7); const f = Math.floor(t * 9) % 3; glow(92, ty - 9, 15, 13, 0.6); px(P.gold, 91, ty - 11 - (f === 1), 3, 4); px('#fff6dc', 92, ty - 10, 1, 3); px(P.ink, 79, ty - 2, 10, 4); px(P.white, 80, ty - 1, 8, 2);
    shadow(56, F + 11, 10); put(at(A.cRest, t * 1.5), 56, F + 10 - bob(t * 0.7, 0)); vig(72, 138, 74, 88, 1.7, 0.82);
  };
  const duo = (c2, t) => { c2.clearRect(0, 0, 90, 40); c2.imageSmoothingEnabled = false; for (const [F, x] of [[A.hIdle, 23], [A.cSouth, 67]]) { const c = at(F, t * 4); if (!feet.has(c)) feet.set(c, footOf(c)); c2.drawImage(c, Math.round(x - c.width / 2), 37 - feet.get(c)); } }; // závěrečná výzva: oba vojáci zepředu
  return { art, duo, aim, scope, walk, mug, cards, gift, grave, wave, post, dugout };
}
