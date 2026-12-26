// Filmové scény Day reelu Day 47 (26. 12. 2026): gól mezi plechovkami a vrány z rozbitého mostu, osádky na tancích, adresy dvou mediků, píšťalky, Edmund se otočí, prázdné hřiště.
// Plátno 135×240 (×8), sprity ze hry 1:1 (nic se k postavám nedokresluje), paleta Trench-24 s ditheringem. Hegemonie je vzadu (sever), Concord vpředu (jih).
import { off } from './cinema.js';
import { loadImage } from './assets.js';
import { P, SNOW, NIGHT, by, hash, vn, c01, toC, footOf } from './cinema-d44.js';
import cartSrc from '../../art/cine/prop_cart.png';

const W = 135, H = 240, DEEP = ['#0b0d16', ...NIGHT], STONE = ['#1c1a20', '#2f3338', '#4a4f54', '#6d7276', '#8f9494'];
export async function makeD47Scenes() {
  const art = off(W, H), g = art.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false;
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const img = async (s) => toC(await loadImage(s)), man = await (await fetch('/assets/soldiers/manifest.json')).json();
  const anim = (k, a, d) => Promise.all(man[k].anims[a][d].map((f) => img(`/assets/soldiers/${f}`)));
  const A = {}; await Promise.all([
    ...[['h', 'hegemony'], ['c', 'concord']].flatMap(([s, k]) => ['kick', 'jog', 'cheer', 'laugh', 'talk', 'mug'].flatMap((a) => ['east', 'west'].map((d) => [`${s}_${a}_${d[0]}`, k, a, d]))),
    ['c_duck_n', 'concord', 'duck', 'north'], ['c_wave_n', 'concord', 'wave', 'north'], ['ho', 'hegemony_officer', 'whistle', 'east'], ['co', 'concord_officer', 'whistle', 'west'],
    ['hm_n', 'hegemony_medic', 'walk', 'north'], ['hm_s', 'hegemony_medic', 'walk', 'south'], ['hm_e', 'hegemony_medic', 'walk', 'east'], ['cm_w', 'concord_medic', 'walk', 'west'],
  ].map(async ([n, k, a, d]) => { A[n] = await anim(k, a, d); }));
  const T = {}; for (const [k, d] of [['hegemony', 'south'], ['hegemony', 'south-east'], ['hegemony', 'south-west'], ['concord', 'north'], ['concord', 'north-east'], ['concord', 'north-west']]) T[`${k[0]}_${d}`] = await img(`/assets/soldiers/${k}_tanker_${d}.png`);
  const [tankH, tankC, cart, collie] = await Promise.all([img('/assets/props/tank_heg_front.png'), img('/assets/props/tank_con_back.png'), img(cartSrc), img('/assets/props/dog_collie_sit.png')]);
  const feet = new Map();
  const put = (c, cx, foot, flip = false) => { if (!feet.has(c)) feet.set(c, footOf(c)); const x = Math.round(cx - c.width / 2), y = Math.round(foot - feet.get(c)); if (flip) { g.save(); g.translate(x + c.width, y); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore(); } else g.drawImage(c, x, y); };
  const shadow = (cx, y, w) => { for (let k = 0; k < 3; k++) for (let x = -w + k * 2; x <= w - k * 2; x++) if (by((cx + x) & 1023, y + k) < 0.7) px('rgba(14,16,30,0.5)', cx + x, y - 1 + k); };
  const tone = (ramp, v, x, y) => { const u = c01(v) * (ramp.length - 1), i = Math.floor(u); return ramp[Math.min(ramp.length - 1, i + (u - i > by(x, y) ? 1 : 0))]; };
  const vig = (cx, cy, rx, ry, k = 1.8, a = 0.86) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((x - cx) / rx, (y - cy) / ry); if (d > a && by(x, y) < (d - a) * k) px('#0b0d16', x, y); } };
  const FL = [...Array(56).keys()].map((n) => [hash(n, 3, 471) * W, hash(n, 5, 472) * H, 7 + hash(n, 7, 473) * 11, hash(n, 9, 474)]);
  const snow = (t) => { for (const [x0, y0, sp, r] of FL) px(r > 0.7 ? SNOW[3] : SNOW[1], (x0 + Math.sin(t * 0.8 + r * 9) * 4 + W * 4) % W, (y0 + t * sp) % H, r > 0.86 ? 2 : 1, r > 0.86 ? 2 : 1); };
  const glow = (x, y, rx, ry, k, c1 = '#e0b48c', c2 = '#a98474') => { x = Math.round(x); y = Math.round(y); for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) { const d = Math.hypot(i / rx, j / ry); if (d < 1 && by((x + i) & 1023, (y + j) & 1023) < (1 - d) * k) px(d < 0.45 ? c1 : c2, x + i, y + j); } };
  const bob = (t, s) => (Math.floor(t * 1.2 + s) % 2 ? 1 : 0);
  const at = (F, f) => F[((Math.floor(f) % F.length) + F.length) % F.length], once = (F, f) => F[Math.max(0, Math.min(F.length - 1, Math.floor(f)))];
  const field = (hz, ramp, base, L = null) => { for (let y = hz; y < H; y++) for (let x = 0; x < W; x++) { const n = (vn(x / 22, y / 6, 481) * 0.7 + vn(x / 7, y / 2.4, 482) * 0.3 - 0.5) * 0.7, li = L ? Math.max(0, 1 - Math.hypot((x - L[0]) / L[2], (y - L[1]) / (L[2] * 0.5))) : 0; px(tone(ramp, base + n + li * 0.5 - (y - hz) / 480, x, y), x, y); } };
  const hills = (hz, s, c, top, a = 12) => { for (let x = 0; x < W; x++) { const h = 5 + Math.round(vn(x / 24, 2, s) * a); for (let y = 0; y < h; y++) px(y ? c : top, x, hz - h + y); } };
  const sky = (hz, ramp, s, pow = 1.3, sx = 67) => { for (let y = 0; y < hz; y++) for (let x = 0; x < W; x++) px(tone(ramp, (y / hz) ** pow * 0.96 - Math.abs(x - sx) / 520 + (vn(x / 30, y / 6, s) - 0.5) * 0.24, x, y), x, y); };
  const stump = (x, y, h, s, c) => { for (let k = 0; k < h; k++) px(c, x + Math.round(Math.sin(k / 9) * 1.2), y - k, k < h * 0.6 ? 3 : 2, 1); for (let k = 0; k < 8; k++) px(c, x + s * k + 1, y - Math.round(h * 0.6) - k, 2, 1); for (let k = 0; k < 5; k++) px(c, x - s * k + 1, y - Math.round(h * 0.8) - k); };
  const wire = (y, k, c = P.ink) => { for (let i = -1; i < 9; i++) for (let j = -7 * k; j < 4; j++) px(c, i * 19 + 6 + Math.round(j * 0.12), y + j, k, 1); for (let x = 0; x < W; x++) { const q = y - 4 * k + Math.round(Math.sin(x / 9.5 * Math.PI) * 1.6 * k); px(c, x, q); if (x % 6 === 0) { px(c, x - 1, q - 1); px(c, x + 1, q + 1); } } };
  const tin = (x, y) => { shadow(x + 1, y, 4); px(P.ink, x - 3, y - 9, 7, 10); px('#8f9494', x - 2, y - 8, 5, 8); px('#c3cad0', x - 2, y - 8, 1, 8); px('#a5512e', x - 2, y - 6, 5, 3); px('#e3d9c3', x - 1, y - 5, 3, 1); px('#4a4f54', x - 2, y - 8, 5, 1); };
  const tinDown = (x, y) => { shadow(x, y, 5); px(P.ink, x - 5, y - 6, 11, 7); px('#8f9494', x - 4, y - 5, 9, 5); px('#c3cad0', x - 4, y - 5, 9, 1); px('#a5512e', x - 1, y - 5, 3, 5); px('#4a4f54', x + 4, y - 5, 1, 5); };
  const coat = (x, y) => { shadow(x, y, 6); px(P.ink, x - 6, y - 4, 13, 5); px(P.ink, x - 4, y - 5, 8, 1); px('#52543a', x - 5, y - 3, 11, 3); px('#6f7148', x - 4, y - 4, 7, 1); px('#c9a227', x + 2, y - 2); };
  const ballAt = (x, y, h, r) => { shadow(x, y, 3); px(P.ink, x - 2, y - 4 - h, 5, 5); px('#7a4a2a', x - 1, y - 3 - h, 3, 3); px('#b67653', x - 1 + (Math.floor(r) % 2), y - 3 - h, 2, 1); };

  // ---- zápas: přihrávka, přihrávka zpět, střela mezi plechovky (brankář Concordu zády k nám), gól; z rozbitého mostu vzlétnou vrány
  const NOON = ['#8a94a8', '#a4acb4', '#c3c6c4', '#dcd9cc'], GOAL = 3.35;
  const match = (t) => {
    const HZ = 76; sky(HZ, NOON, 483, 1); hills(HZ, 484, '#7c879c', SNOW[3], 10);
    // rozbitý železniční most na obzoru
    for (const [x0, x1] of [[0, 46], [84, W]]) { for (let x = x0; x < x1; x++) { const d = x < 60 ? Math.max(0, x - 34) * 0.5 : Math.max(0, 96 - x) * 0.5, y = 52 + Math.round(d); px(P.ink, x, y, 1, 4); px(SNOW[3], x, y - 1); px('#4a4f54', x, y - 11, 1, 2); if (x % 9 === 0) px('#4a4f54', x, y - 10, 1, 10); else if (Math.abs((x % 18) - 9) === y % 9) px('#4a4f54', x, y - 6); } }
    for (const x of [8, 32, 100, 122]) for (let y = 56; y < HZ + 4; y++) for (let k = 0; k < 7; k++) px(y % 5 === 0 ? STONE[1] : tone(STONE, 0.55 + (hash(k >> 1, y, 485) - 0.5) * 0.3, x + k, y), x + k, y);
    for (let i = 0; i < 9; i++) { const x0 = i < 5 ? 5 + i * 8 : 92 + (i - 5) * 10, y0 = 40 + (i < 5 ? Math.max(0, x0 - 34) * 0.5 : Math.max(0, 96 - x0) * 0.5), q = t - GOAL - 0.1 - hash(i, 1, 486) * 0.5, fl = Math.floor(t * 9 + i) % 2; if (q < 0) { px(P.ink, x0, y0 - 2, 3, 2); px(P.ink, x0 + 2, y0 - 3, 2, 1); } else { const x = x0 + (i % 2 ? 1 : -1) * q * (9 + i), y = y0 - q * (13 + i * 1.7); px(P.ink, x, y, 2, 1); px(P.ink, x - 2, y - (fl ? 1 : -1), 2, 1); px(P.ink, x + 2, y - (fl ? 1 : -1), 2, 1); } }
    field(HZ, [SNOW[1], SNOW[2], SNOW[3], '#e8ecee'], 0.6);
    const f = t * 6, joy = t > GOAL;
    coat(48, 98); coat(88, 98); // vzdálená branka z kabátů
    for (const [x, y, k, s] of [[10, 104, 'h', 0], [27, 101, 'c', 3], [108, 101, 'h', 5], [126, 104, 'c', 2], [8, 132, 'c', 4], [127, 132, 'h', 1]]) { const d = x < 67 ? 'e' : 'w'; shadow(x, y, 8); put(at(A[`${k}_${joy ? 'cheer' : s % 2 ? 'laugh' : 'mug'}_${d}`], f + s), x, y); }
    // míč: H (vlevo) → C (vpravo) → H → branka
    const G0 = 124, seg = (a, b) => c01((t - a) / (b - a)); let bx = 45, byy = G0, h = 0;
    if (t < 0.55) bx = 45; else if (t < 1.35) { const p = seg(0.55, 1.35); bx = 45 + 44 * p; h = Math.sin(p * Math.PI) * 13; } else if (t < 1.65) bx = 89; else if (t < 2.45) { const p = seg(1.65, 2.45); bx = 89 - 44 * p; h = Math.sin(p * Math.PI) * 10; } else if (t < 2.75) bx = 45; else { const p = c01((t - 2.75) / 0.8), e = 1 - (1 - p) ** 1.6; bx = 45 + 34 * e; byy = G0 + 44 * e; h = Math.sin(p * Math.PI) * 9; }
    const pl = (K, J, C2, x, kicks) => { const k = kicks.find((q) => t > q - 0.45 && t < q + 0.55); shadow(x, G0 + 2, 9); put(joy ? at(C2, f) : k ? once(K, (t - k + 0.45) * 9) : at(J, f), x, G0 + 2); };
    pl(A.h_kick_e, A.h_jog_e, A.h_cheer_e, 34, [0.55, 2.75]); pl(A.c_kick_w, A.c_jog_w, A.c_laugh_w, 100, [1.65]);
    if (byy < 150) ballAt(bx, byy, h, f);
    shadow(60, 154, 9); put(t < 2.7 ? A.c_duck_n[0] : once(A.c_duck_n, (t - 2.7) * 8), 60 - (t < 2.6 ? Math.round(Math.sin(t * 3) * 2) : 0), 154);
    tin(42, 160); tin(92, 160); if (byy >= 150) ballAt(bx, byy, h, f);
    snow(t); vig(67, 124, 96, 134, 1.3, 0.92);
  };

  // ---- osádky: Eisenwurm zepředu za linií Hegemonie, Alder zezadu za linií Concordu; hrnky se kouří na pancíři
  const steam = (x, y, t, s) => { for (let i = 0; i < 6; i++) { const q = (t * 0.45 + i / 6 + s) % 1; if (by(i * 3, Math.floor(q * 12)) < 0.95 - q * 0.8) px(SNOW[3], x + Math.sin(q * 5 + i) * 2, y - q * 15, q > 0.5 ? 2 : 1, 1); } };
  const mug = (x, y, t, s) => { px(P.ink, x - 1, y - 5, 6, 6); px('#c8d0d6', x, y - 4, 3, 4); px(P.white, x, y - 4, 1, 4); px(P.ink, x + 4, y - 3, 1, 2); steam(x + 1, y - 6, t, s); };
  const tanks = (t, side) => {
    const HZ = 84, G = 156; sky(HZ, side ? ['#8a94a8', '#b4b2ae', '#dcd9cc'] : ['#667692', '#8a94a8', '#c3c6c4'], 487 + side, 1.1); hills(HZ, 489 + side, side ? '#7c879c' : '#5d6880', SNOW[3], 14); stump(14, HZ + 6, 44, 1, '#2f3338'); stump(118, HZ + 5, 34, -1, '#2f3338'); if (side) stump(100, HZ + 3, 20, 1, '#2f3338');
    field(HZ, [SNOW[1], SNOW[2], SNOW[3], '#e8ecee'], 0.58);
    // koleje v sněhu
    for (let y = side ? G : HZ + 4; y < (side ? H : G - 20); y++) for (const s of [-1, 1]) { const w = side ? 16 : 6 + (y - HZ) * 0.2; for (let k = 0; k < 7; k++) if ((y + k) % 4 < 2) px('#8a94a8', 67 + s * w - 3 + k, y); }
    const C = side ? ['concord', 'c', 'north'] : ['hegemony', 'h', 'south'], tk = side ? tankC : tankH, y0 = G - footOf(tk) + 1, tr = (d) => T[`${C[1]}_${C[2]}${d}`];
    shadow(67, G, 27);
    if (side) { put(tk, 67, G); shadow(67, y0 + 21, 6); put(tr(''), 67, y0 + 20 - bob(t, 0)); mug(76, y0 + 20, t, 0.3); } // velitel sedí na zadní palubě u věže
    else { put(tr('-east'), 57, y0 + 13 - bob(t, 0.4)); put(tr('-west'), 77, y0 + 13 - bob(t, 1.7)); put(tk, 67, G); mug(48, y0 + 9, t, 0.1); mug(83, y0 + 9, t, 0.5); }
    for (const [x, d, s] of side ? [[26, '-east', 1], [108, '-west', 2]] : [[24, '-east', 0], [111, '-west', 2]]) { shadow(x, G + 4, 9); put(tr(d), x, G + 4 - bob(t, s)); }
    if (!side) { shadow(92, G + 13, 7); put(collie, 92, G + 13); }
    snow(t); vig(67, 124, 94, 130, 1.4, 0.9);
  };

  // ---- Edmund a Walter u rozbitého vozu, nízké slunce nad ledem
  const SUN = ['#5d5a78', '#8d7480', '#c98a5a', P.gold, '#f6e8cb'];
  const pair = (t) => {
    const HZ = 82, G = 146; sky(HZ, SUN, 491, 1.5, 34); for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) if (i * i + j * j < 66 && 70 + j < HZ) px(i * i + j * j < 40 ? '#fff6dc' : '#f6e8cb', 34 + i, 70 + j);
    hills(HZ, 492, '#5a4a5c', '#c99a78', 9); stump(108, HZ + 6, 46, -1, '#2a2430'); stump(124, HZ + 4, 28, 1, '#2a2430');
    field(HZ, ['#667692', '#8d8290', '#b9a7a0', '#e0c4a4'], 0.42, [34, HZ + 8, 96]);
    for (let y = HZ + 1; y < 128; y++) { const w = 2 + (y - HZ) * 0.22; for (let i = -Math.round(w); i <= w; i++) if (by(34 + i, y) < 0.55 * (1 - (y - HZ) / 60)) px('#f6e8cb', 34 + i + Math.round(Math.sin(y * 1.7) * 2), y); }
    shadow(100, 124, 16); put(cart, 100, 124);
    for (const [F, x, s] of [[A.hm_e, 54, 0], [A.cm_w, 80, 1.5]]) { const go = x < 67 ? -1 : 1, k = c01(t / 0.9); shadow(x + go * (1 - k) * 8, G + 2, 9); put(k < 1 ? at(F, t * 8) : F[0], x + go * (1 - k) * 8, G + 2 - (k < 1 ? 0 : bob(t, s))); }
    shadow(67, G + 17, 7); put(collie, 67, G + 17); snow(t); vig(67, 124, 90, 126, 1.6, 0.88);
  };

  // ---- píšťalky: po hvizdu se dvojice rozejdou, každý ke své straně
  const whistle = (t, D) => {
    const HZ = 80, B = 0.9; sky(HZ, [NIGHT[1], NIGHT[3], '#5d5a78', '#a98474', '#e0a878'], 494, 1.7); hills(HZ, 495, '#241f2e', '#6b5a68', 11); stump(20, HZ + 6, 40, 1, '#14121c'); stump(112, HZ + 6, 48, -1, '#14121c');
    field(HZ, [NIGHT[3], '#667692', '#8d8a9c', '#b9b0b4'], 0.4);
    for (const [xh, xc, y, d] of [[52, 70, 112, 0.5], [62, 82, 126, 1.0], [56, 78, 142, 0.4]]) { const late = y === 142, w = Math.max(0, late ? t - D : t - B - d); for (const [k, x, s] of [['h', xh, -1], ['c', xc, 1]]) { const X = x + s * w * 17; if (X < -14 || X > W + 14) continue; shadow(X, y, 9); put(w > 0 ? at(A[`${k}_jog_${s < 0 ? 'w' : 'e'}`], w * 8) : at(A[`${k}_${d > 0.6 ? 'laugh' : 'talk'}_${s < 0 ? 'e' : 'w'}`], t * 6), X, y); } }
    for (const [F, x, s] of [[A.ho, 25, 0], [A.co, 110, 0.35]]) { const q = t - B + 0.5 - s, y = 158; shadow(x, y, 9); put(q < 0 ? F[0] : q < 2.6 ? once(F, q * 7) : F[0], x, y - (q > 2.6 ? bob(t, s) : 0)); }
    snow(t); vig(67, 124, 92, 126, 1.6, 0.88);
  };

  // ---- Edmund jde k zákopu Hegemonie (od nás), u drátu se zastaví a otočí; vpředu někdo z Concordu mává
  const wave = (t, tb, tw) => {
    const HZ = 72; sky(HZ, [...DEEP, '#5d5a78', '#8d7480'], 497, 1.9); for (let i = 0; i < 36; i++) px((Math.floor(t * 2 + i * 1.7) % 6) ? SNOW[1] : SNOW[3], Math.floor(hash(i, 1, 498) * W), Math.floor(hash(i, 2, 498) * 40)); hills(HZ, 499, '#1b2032', '#5d5a78', 8); stump(16, HZ + 4, 30, 1, '#0f0e18'); stump(116, HZ + 4, 38, -1, '#0f0e18');
    field(HZ, [NIGHT[3], '#4d5c80', '#7f8aa2', '#a7adbc'], 0.42, [67, 92, 60]);
    // zákop Hegemonie v dálce: světlo luceren, nízký val a drát s mezerou uprostřed
    for (let x = 0; x < W; x++) { px('#14121c', x, HZ + 4, 1, 5); px(x % 6 === 0 ? '#14121c' : '#4a4038', x, HZ + 7, 1, 4); px(SNOW[1], x, HZ + 6); }
    for (const x of [24, 67, 108]) { glow(x, HZ + 4, 9, 7, 0.7, P.gold, P.fire); px('#fff6dc', x, HZ + 3, 1, 3); }
    wire(100, 1, '#14121c'); for (let y = 91; y < 105; y++) for (let x = 58; x < 78; x++) px(tone(['#4d5c80', '#7f8aa2', '#a7adbc'], 0.5 + (vn(x / 9, y / 3, 500) - 0.5) * 0.8, x, y), x, y);
    const a = c01(t / tb), y = 138 - a * 26, on = t < tb; for (let k = 0; k < 9; k++) { const q = 140 - k * 4; if (q > y) { px('#4d5c80', 64 + (k % 2) * 5, q, 2, 1); } }
    shadow(67, y, 9); put(on ? at(A.hm_n, t * 8) : A.hm_s[0], 67, y - (on ? 0 : bob(t, 0)));
    const w = t - tw; shadow(42, 170, 9); put(w > 0 ? at(A.c_wave_n, w * 7) : A.c_wave_n[0], 42, 170);
    snow(t); vig(67, 124, 90, 124, 1.7, 0.86);
  };

  // ---- prázdné hřiště v noci: stopy, dvě plechovky, jedna se ve větru převrátí; na obzoru první záblesky
  const empty = (t, fall) => {
    const HZ = 78; const F = [[1.0, 30], [1.35, 96], [2.1, 62], [2.5, 112], [3.0, 40]].map(([q, x]) => [t - fall - q, x]).find(([q]) => q > 0 && q < 0.16);
    sky(HZ, [...DEEP, F ? '#8d7480' : NIGHT[3]], 501, 1.8); for (let i = 0; i < 48; i++) px((Math.floor(t * 2 + i * 1.7) % 6) ? SNOW[1] : SNOW[3], Math.floor(hash(i, 1, 502) * W), Math.floor(hash(i, 2, 502) * 50));
    if (F) glow(F[1], HZ - 4, 26, 16, 0.8, P.gold, P.rust); hills(HZ, 503, '#14172a', SNOW[0], 10); stump(20, HZ + 6, 44, 1, '#0b0d16'); stump(114, HZ + 6, 36, -1, '#0b0d16');
    field(HZ, [NIGHT[2], NIGHT[3], '#4d5c80', '#7f8aa2'], 0.45, [67, 140, 92]);
    for (let i = 0; i < 90; i++) { const x = 14 + hash(i, 1, 504) * 107, y = 104 + hash(i, 2, 504) * 62; px('#39466a', x, y, 2, 1); px('#8f9ab0', x, y + 1, 2, 1); }
    tin(46, 146); if (t < fall) tin(90, 146); else tinDown(91, 147);
    snow(t); vig(67, 124, 90, 124, 1.7, 0.86);
  };
  return { art, match, tanks, pair, whistle, wave, empty, GOAL };
}
