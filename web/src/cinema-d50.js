// Filmové scény videa „Day 50“ na šířku (29. 12. 2026): ulice v Aldermere, náměstí před domem Ligy (atentát), přístav, vzpomínky na příměří, zákop s polním telefonem.
// Každá scéna je svět v měřítku 1:1 (1 px = 5,8 cm); kamera shoot() vybere výřez a zvětší ho na plátno 1920×1080 s ostrými pixely. Lidé, budovy a detaily: art/cine/film50 (tools/n50-pack.py).
import { off } from './cinema.js';
import { loadImage } from './assets.js';
import { P, SNOW, WOOD, NIGHT, by, hash, vn, c01, toC, footOf } from './cinema-d44.js';

const SRC = import.meta.glob('../../art/cine/film50/*.png', { eager: true, import: 'default' });
const OLD = import.meta.glob('../../art/cine/prop_{lantern_post,ammo_crates,soup_pot,phone_table}.png', { eager: true, import: 'default' });
const DEEP = ['#0b0d16', ...NIGHT], STONE = ['#1c1a20', '#2f3338', '#4a4f54', '#6d7276', '#8f9494'], DAY = ['#7f8a9b', '#9aa5b0', '#b9bfc0', '#dcd6c4'], SEA = ['#1d2636', '#2c3a4c', '#465a6b', '#7f94a0', '#c4d0d4'];
const PAVE = ['#5c6068', '#7f8a9b', '#a3aebb', '#c4cdd6', '#dfe4e6'];

// tall = na výšku 1080×1920 (Day reel front50), jinak na šířku 1920×1080 (film50)
export async function makeFilm50({ tall = false } = {}) {
  const RW = tall ? 1080 : 1920, RH = tall ? 1920 : 1080, ASP = RW / RH, GW = RW / 6, GH = RH / 6;
  const art = off(RW, RH), out = art.getContext('2d'); out.imageSmoothingEnabled = false;
  const R = {}; await Promise.all(Object.entries(SRC).map(async ([k, u]) => { R[k.match(/([^/]+)\.png$/)[1]] = toC(await loadImage(u)); }));
  await Promise.all(Object.entries(OLD).map(async ([k, u]) => { R[k.match(/([^/]+)\.png$/)[1]] = toC(await loadImage(u)); }));
  const man = await (await fetch('/assets/soldiers/manifest.json')).json(), img = async (s) => toC(await loadImage(`/assets/soldiers/${s}`));
  const A = {}; await Promise.all([['c_sing', 'concord', 'sing', 'south'], ['h_sing', 'hegemony', 'sing', 'south'], ...['c', 'h'].flatMap((s) => ['mug', 'laugh', 'talk', 'kick', 'cheer', 'hat'].flatMap((a) => ['east', 'west'].map((d) => [`${s}_${a}_${d[0]}`, s === 'c' ? 'concord' : 'hegemony', a, d]))), ['h_idle', 'hegemony', 'idle', 'south'], ['h_smoke', 'hegemony', 'smoke', 'south']]
    .map(async ([n, k, a, d]) => { A[n] = await Promise.all(man[k].anims[a][d].map(img)); }));
  const cookH = await img('hegemony_cook_south-east.png'), cookC = await img('concord_cook_south-west.png'), sigC = await img('concord_signaller_south.png');

  const mk = (w, h) => { const c = off(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; return { c, g: x, w, h }; };
  let S = null; // právě kreslený svět
  const px = (c, x, y, w = 1, h = 1) => { S.g.fillStyle = c; S.g.fillRect(Math.round(x), Math.round(y), w, h); };
  const tone = (r, v, x, y) => { const u = c01(v) * (r.length - 1), i = Math.floor(u); return r[Math.min(r.length - 1, i + (u - i > by(x & 1023, y & 1023) ? 1 : 0))]; };
  const feet = new Map();
  const put = (c, cx, foot, flip = false) => { if (!feet.has(c)) feet.set(c, footOf(c)); const x = Math.round(cx - c.width / 2), y = Math.round(foot - feet.get(c)); if (flip) { S.g.save(); S.g.translate(x + c.width, y); S.g.scale(-1, 1); S.g.drawImage(c, 0, 0); S.g.restore(); } else S.g.drawImage(c, x, y); };
  // snímek z pásu 64×64 (chodidla y=56)
  const strip = (n, f, cx, foot, flip = false, loop = true) => { const s = R[n], N = s.width / 64, i = loop ? ((Math.floor(f) % N) + N) % N : Math.max(0, Math.min(N - 1, Math.floor(f))), x = Math.round(cx - 32), y = Math.round(foot - 56); S.g.save(); if (flip) { S.g.translate(x + 64, y); S.g.scale(-1, 1); } else S.g.translate(x, y); S.g.drawImage(s, i * 64, 0, 64, 64, 0, 0, 64, 64); S.g.restore(); };
  const shade = (cx, y, w, col = 'rgba(28,34,52,0.55)') => { cx = Math.round(cx); y = Math.round(y); for (let k = 0; k < 3; k++) for (let i = -w + k * 2; i <= w - k * 2; i++) if (by((cx + i) & 1023, (y + k) & 1023) < 0.7) px(col, cx + i, y - 1 + k); };
  const glow = (x, y, rx, ry, k, c1, c2) => { x = Math.round(x); y = Math.round(y); for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) { const d = Math.hypot(i / rx, j / ry); if (d < 1 && by((x + i) & 1023, (y + j) & 1023) < (1 - d) * k) px(d < 0.45 ? c1 : c2, x + i, y + j); } };
  const sky = (h, ramp, s) => { for (let y = 0; y < h; y++) for (let x = 0; x < S.w; x++) px(tone(ramp, (y / h) * 0.9 + (vn(x / 46, y / 9, s) - 0.5) * 0.55, x, y), x, y); };
  const ground = (y0, ramp, s, k = 0.62) => { for (let y = y0; y < S.h; y++) for (let x = 0; x < S.w; x++) px(tone(ramp, k + (vn(x / 26, y / 6, s) - 0.5) * 0.7 - (y - y0) / (S.h * 4), x, y), x, y); };
  // dlažba pod sněhem: spáry se do hloubky zhušťují
  const paving = (y0, s) => { ground(y0, PAVE, s); let y = y0 + 2, r = 0; while (y < S.h) { const st = 3 + Math.floor((y - y0) / 9), w = 8 + Math.floor((y - y0) / 6); for (let x = -(r % 2) * (w >> 1); x < S.w; x += w) if (hash(x, r, s) > 0.42) { px(PAVE[1], x, y, Math.round(w * 0.7), 1); if (hash(r, x, s) > 0.6) px(PAVE[1], x, y - st + 1, 1, st - 1); } y += st; r++; } };
  // kamera: střed výřezu a jeho šířka ve světě; vždy uvnitř světa
  const shoot = (w, cx, cy, vw, sh = 0, t = 0) => { vw = Math.min(vw, w.w, w.h * ASP); const vh = vw / ASP, x = Math.max(0, Math.min(w.w - vw, cx - vw / 2 + Math.sin(t * 61) * sh)), y = Math.max(0, Math.min(w.h - vh, cy - vh / 2 + Math.cos(t * 53) * sh)); out.drawImage(w.c, x, y, vw, vh, 0, 0, RW, RH); };
  const FL = [...Array(190).keys()].map((n) => [hash(n, 3, 901) * GW, hash(n, 5, 902) * GH, 9 + hash(n, 7, 903) * 15, hash(n, 9, 904)]);
  const flakes = (t, k = 1, wind = 4) => { for (const [x0, y0, sp, r] of FL.slice(0, 190 * k)) { const z = r > 0.88 ? 2 : 1; out.fillStyle = r > 0.55 ? '#eef2f4' : '#b4bfca'; out.fillRect(Math.floor((x0 + Math.sin(t * 0.8 + r * 9) * 5 - t * wind + GW * 40) % GW) * 6, Math.floor((y0 + t * sp) % GH) * 6, z * 6, z * 6); } };
  const vignette = (() => { const v = off(GW, GH), x = v.getContext('2d'); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const d = Math.hypot((i - GW / 2) / (GW * 0.64), (j - GH / 2) / (GH * 0.689)); if (d > 0.82 && by(i, j) < (d - 0.82) * 1.7) { x.fillStyle = '#0b0d16'; x.fillRect(i, j, 1, 1); } } return () => out.drawImage(v, 0, 0, RW, RH); })();

  // ---- detail přes celou obrazovku (jeden obraz, pomalý pohyb kamery)
  const still = (n, u, [x0, y0, z0], [x1, y1, z1], t = 0, snow = 0) => { const s = R[`c_${n}`], z = z0 + (z1 - z0) * u, vw = Math.min(s.width, s.height * ASP) / z, vh = vw / ASP, cx = (x0 + (x1 - x0) * u) * s.width, cy = (y0 + (y1 - y0) * u) * s.height; out.drawImage(s, Math.max(0, Math.min(s.width - vw, cx - vw / 2)), Math.max(0, Math.min(s.height - vh, cy - vh / 2)), vw, vh, 0, 0, RW, RH); if (snow) flakes(t, snow); };

  // ---- ulice v Aldermere
  const stB = mk(760, 210), st = mk(760, 210); S = stB; sky(120, DAY, 911);
  for (let x = 0; x < 760; x++) { const h = 40 + Math.round(vn(x / 60, 1, 912) * 26); for (let y = 0; y < h; y++) px(tone(['#8a94a8', '#a4acb4'], 0.5 + y / 90, x, y), x, 118 - h + y); }
  paving(160, 913);
  S.g.drawImage(R.b_shops, 0, 10); S.g.drawImage(R.b_shops2, 252, 15); S.g.drawImage(R.b_shops, 503, 10);
  for (let x = 0; x < 760; x++) { px(P.dark, x, 161); px(tone([SNOW[1], SNOW[3]], vn(x / 7, 1, 914), x, 162), x, 162, 1, 2 + (hash(x, 2, 914) > 0.5 ? 1 : 0)); }
  // vývěsní štíty a chodník jsou součást obrázků; sníh z římsy drží
  const FOLK = [0, 1, 3, 5, 6, 7, 2, 4];
  const WALK = [...Array(26).keys()].map((n) => ({ k: FOLK[n % 8], x: hash(n, 1, 915) * 900, y: 170 + Math.floor(hash(n, 2, 915) * 32), v: 11 + hash(n, 3, 915) * 7, d: hash(n, 4, 915) > 0.5 ? 1 : -1, p: hash(n, 5, 915) * 8 })).map((w) => (w.k === 4 ? { ...w, v: 8 } : w)).sort((a, b) => a.y - b.y);
  // lidé jdou k domu Ligy; all = všichni jedním směrem (doprava)
  const street = (t, { cx, cy, vw, all = false, boy = 0, still: calm = false }) => {
    S = st; st.g.drawImage(stB.c, 0, 0);
    const items = [[166, () => { shade(40, 166, 10); put(R.s_props_0, 236, 166); glow(236, 113, 16, 13, 0.5, '#f6e0b0', P.gold); }], [167, () => { shade(470, 167, 18); put(R.s_props_5, 470, 167); }], [168, () => { shade(610, 169, 26); put(R.s_props_6, 610, 169); }], [166, () => { put(R.s_props_0, 545, 166); glow(545, 113, 16, 13, 0.5, '#f6e0b0', P.gold); }], [167, () => { shade(690, 167, 24); put(R.s_props_7, 690, 167); }], [168, () => { shade(318, 167, 18); put(R.s_props_2, 318, 167); }]];
    if (boy) items.push([184, () => { shade(boy, 184, 9); strip('newsboy', t * 6, boy, 184); }]);
    for (const w of WALK) { if (calm && w.y > 178 && w.y < 192) continue; const d = all ? 1 : w.d, x = ((w.x + d * w.v * t) % 900 + 900) % 900 - 70; items.push([w.y, () => { shade(x, w.y, 9); strip(`walk_${w.k}`, t * w.v * 0.62 + w.p, x, w.y, d < 0); }]); }
    items.sort((a, b) => a[0] - b[0]).forEach((q) => q[1]());
    shoot(st, cx, cy, vw, 0, t); flakes(t, 0.7); vignette();
  };

  // ---- náměstí před domem Ligy
  const HX = 260, sqB = mk(520, 250), sq = mk(520, 250); S = sqB; sky(150, DAY, 921);
  for (let x = 0; x < 520; x++) { const h = 50 + Math.round(vn(x / 70, 1, 922) * 24); for (let y = 0; y < h; y++) px(tone(['#8a94a8', '#a4acb4', '#b9bfc0'], 0.3 + y / 80, x, y), x, 156 - h + y); }
  for (const [x, fl] of [[-46, 0], [376, 1]]) { S.g.save(); if (fl) { S.g.translate(x + 191, 50); S.g.scale(-1, 1); } else S.g.translate(x, 50); S.g.drawImage(R.b_houses, 0, 0); S.g.restore(); }
  paving(158, 923); S.g.drawImage(R.b_hall, HX - 123, 24);
  // schody: každý stupeň o kus širší, hrana světlá, čelo tmavé
  const STEP = (i) => 164 + i * 5;
  for (let i = 0; i < 6; i++) { const w = 74 + i * 9, y = STEP(i); for (let x = -w; x <= w; x++) { px(tone([SNOW[1], SNOW[2], SNOW[3], '#eef0ec'], 0.75 + (vn(x / 9, i, 924) - 0.5) * 0.7, HX + x, y), HX + x, y, 1, 2); px(tone(STONE, 0.72 - Math.abs(x) / 420 + (hash(x >> 3, i, 925) - 0.5) * 0.15, HX + x, y + 2), HX + x, y + 2, 1, 2); px(STONE[1], HX + x, y + 4); } px(P.ink, HX - w - 1, y, 1, 5); px(P.ink, HX + w + 1, y, 1, 5); }
  const lampSq = (x) => { shade(x, 208, 7); put(R.s_props_0, x, 208); };
  // dav zády k nám: řady, mezera, kterou střelec vyjde
  const CROWD = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 26; i++) { const n = r * 26 + i, x = 20 + i * 19 + (r % 2) * 9 + (hash(n, 1, 931) - 0.5) * 7, y = 212 + r * 11 + Math.round(hash(n, 2, 931) * 3); if (r === 0 && Math.abs(x - HX) > 150) continue; if (r < 2 && Math.abs(x - 330) < 12) continue; CROWD.push({ x, y, k: Math.floor(hash(n, 3, 931) * 8), p: hash(n, 4, 931) * 9, late: 0.35 + hash(n, 5, 931) * 0.8 + Math.abs(x - 320) / 400, v: 62 + hash(n, 6, 931) * 26, d: x < HX + (hash(n, 7, 931) - 0.5) * 60 ? -1 : 1 }); }
  const RUNK = [0, 1, 0, 3, 7, 5, 6, 7], ANIMB = new Set([0, 1, 3, 4, 6, 7]);
  const SHEETS = [...Array(16).keys()].map((n) => [hash(n, 1, 933), hash(n, 2, 933), hash(n, 3, 933)]);
  const sheet = (x, y, k) => { px(P.ink, x - 1, y - 1, 6, 4); px('#eee6d2', x, y, 4, 2); if (k > 0.5) px('#8a8274', x + 1, y + 1, 2, 1); };
  // čas výstřelu ts (první rána), man = kdy střelec vychází; e = { out, man, shot }
  const square = (t, e, cam) => {
    S = sq; sq.g.drawImage(sqB.c, 0, 0); const it = [], add = (y, f) => it.push([y, f]), T = t - (e.shot ?? 1e9), hit = T >= 0, hit2 = T >= 0.62;
    add(207, () => { lampSq(118); lampSq(402); });
    // Hale vychází ze dveří na schody
    const o = c01((t - (e.out ?? -9)) / 1.9), hy = 165 + 8 * o;
    if (t < (e.hide ?? -9)) { /* ještě je uvnitř */ } else if (!hit2) add(hy, () => { shade(HX, hy, 8); if (e.read != null && t >= e.read) strip('haleread', 3 + ((t - e.read) * 4) % 6, HX, hy); else put(R.s_hale_7, HX, hy - (o < 1 && Math.floor(t * 6) % 2)); });
    else add(174, () => { shade(HX, 173, 11); strip('halefall', (T - 0.62) * 9, HX, 173, false, false); });
    if (!hit) add(173, () => { shade(HX - 26, 173, 9); strip('hollis', t * 3, HX - 26, 173); }); else add(173, () => { shade(HX - 28, 173, 13); strip('hollisfall', T * 10, HX - 28, 173, false, false); });
    add(172, () => { shade(HX + 27, 172, 8); if (hit) strip('clerkpick', Math.min(4, T * 6), HX + 27, 172, true, false); else strip('clerkread', t * 1.4, HX + 27, 172); });
    for (const [n, x] of [[0, HX - 62], [1, HX + 62]]) {
      const go = T - 1.5 - n * -0.3; // stráže vyběhnou za střelcem
      if (go < 0) add(184, () => { shade(x, 184, 8); put(R.s_guard_4, x, 184); }); else { const X = x + go * 78, Y = Math.min(204, 184 + go * 26); add(Y, () => { shade(X, Y, 10); strip('guardrun', go * 13, X, Y); }); }
    }
    // střelec: v davu → vystoupí → ruka v kabátu → míří doleva nahoru na schody → utíká doprava
    if (e.man != null) {
      const m = t - e.man, wx = 330 - 26 * c01(m / 1.6), wy = 212 - 14 * c01(m / 1.6);
      if (T > 1.35) { const r = T - 1.35, X = wx + r * 84, Y = Math.min(206, wy + r * 12); add(Y, () => { shade(X, Y, 10); strip('gunrun', r * 13, X, Y); }); }
      else add(wy, () => { shade(wx, wy, 8); if (m < 1.7) put(R.s_gunman_5, wx, wy - (m > 0 && Math.floor(m * 6) % 2)); else if (t < (e.aim ?? 1e9)) put(R.s_gunman_0, wx, wy, true); else { const fl = (T >= 0 && T < 0.12) || (T >= 0.62 && T < 0.74); strip('gunaim', (t - (e.aim ?? 0)) * 18, wx + (fl ? 2 : 0), wy, true, false); if (fl) { const fx = wx - 18, fy = wy - 20; glow(fx - 3, fy, 14, 10, 0.9, '#fff6dc', P.gold); px('#fff6dc', fx - 7, fy - 1, 8, 3); px(P.gold, fx - 10, fy, 4, 1); } } });
    } else add(212, () => { shade(330, 212, 8); put(R.s_gunman_5, 330, 212); });
    // listy se jmény se rozletí a zůstanou ležet
    if (hit2) SHEETS.slice(0, 7).forEach(([a, b, c], i) => { const q = c01((T - 0.62) / (1.3 + c)), X = HX + (a - 0.5) * 96 * q, Y0 = 162, Y = Y0 + (172 + b * 26 - Y0) * q * q - Math.sin(q * Math.PI) * (1 + 14 * Math.abs(a - 0.5)) + (1 - q) * (i % 3) * 3; add(q < 1 ? 206 : 171, () => sheet(X + Math.sin(q * 9 + i) * 4 * (1 - q), Y, c)); });
    for (const c of CROWD) {
      const r = T - c.late;
      if (r < 0) add(c.y, () => { shade(c.x, c.y, 8); const duck = hit ? 1 : 0; if (ANIMB.has(c.k)) strip(`back_${c.k}`, t * 1.3 + c.p, c.x, c.y + duck); else put(R[`s_back_${c.k}`], c.x, c.y + duck - (Math.floor(t * 0.8 + c.p) % 2)); });
      else { const X = c.x + c.d * c.v * r; if (X > -40 && X < 560) add(c.y, () => { shade(X, c.y, 9); strip(`run_${RUNK[c.k]}`, r * 12 + c.p, X, c.y, c.d < 0); }); }
    }
    it.sort((a, b) => a[0] - b[0]).forEach((q) => q[1]());
    shoot(sq, cam[0], cam[1], cam[2], T > 0 && T < 1 ? 1.2 * (1 - T) : 0, t); flakes(t, 0.6); vignette();
  };
  // později: prázdné schody, úředník sbírá listy a čte dál; pár lidí se vrátilo, starý muž smekl
  const clerk = (t, readAt, cam) => {
    S = sq; sq.g.drawImage(sqB.c, 0, 0); lampSq(118); lampSq(402);
    SHEETS.slice(0, 7).forEach(([a, b, c], i) => { if (i < 4 || t < 0.7 + i * 0.35) if (t < readAt) sheet(HX + (a - 0.5) * 96, 172 + b * 26, c); });
    shade(HX + 4, 182, 10); if (t < readAt) strip('clerkpick', t < 1 ? t * 5 : 4 + ((t - 1) * 3) % 4, HX + 4, 182, false, false); else strip('clerkread', (t - readAt) * 1.6, HX + 4, 182);
    for (const [k, x, y] of [[4, 204, 214], [1, 222, 217], [7, 300, 215], [0, 322, 219], [3, 184, 220], [4, 344, 224]]) { shade(x, y, 8); strip(`back_${k}`, t * 1.1 + x, x, y); }
    shade(HX - 62, 184, 8); put(R.s_guard_7, HX - 62, 184); shade(HX + 62, 184, 8); put(R.s_guard_7, HX + 62, 184, true);
    shoot(sq, cam[0], cam[1], cam[2], 0, t); flakes(t, 0.8, 1.5); vignette();
  };

  // ---- přístav: moře, parník u mola, střelec utíká mezi bednami, stráže střílejí
  const hbB = mk(620, 230), hb = mk(620, 230); S = hbB; sky(118, DAY, 941);
  for (let x = 0; x < 620; x++) { const h = 8 + Math.round(vn(x / 34, 1, 942) * 22), b = hash(x >> 3, 1, 943) > 0.35 ? Math.round(hash(x >> 3, 2, 943) * 9) : 0; for (let y = 0; y < h + b; y++) px(y < 2 ? SNOW[2] : tone(['#7f8a9b', '#8f9aa8'], 0.4 + y / 40, x, y), x, 104 - h - b + y); if (hash(x, 3, 943) > 0.93) px(P.gold, x, 99 - Math.round(hash(x, 4, 943) * h * 0.6)); }
  const pierTop = 142;
  for (let y = pierTop; y < 230; y++) for (let x = 0; x < 620; x++) { const w = 13 + Math.floor((y - pierTop) / 14), r = Math.floor((x + (y - pierTop) * (x - 310) / 900) / w), e = Math.floor(x + (y - pierTop) * (x - 310) / 900) % w === 0; px(e ? P.dark : vn(x / 19, y / 5, 944) > 0.58 ? tone([SNOW[1], SNOW[2], SNOW[3]], vn(x / 8, y / 3, 945), x, y) : tone(WOOD, 0.5 + (hash(r, 1, 946) - 0.5) * 0.25 + (vn(x / 2, y / 9, 947) - 0.5) * 0.3, x, y), x, y); }
  for (let x = 0; x < 620; x++) { px(P.ink, x, pierTop, 1, 2); px(SNOW[3], x, pierTop - 1, 1, 1 + (hash(x, 1, 948) > 0.4 ? 1 : 0)); }
  const harbor = (t, e, cam) => {
    S = hb; hb.g.drawImage(hbB.c, 0, 0);
    for (let y = 104; y < pierTop - 1; y++) for (let x = 0; x < 620; x++) { const v = 0.32 + (y - 104) / 160 + (vn(x / 11 + t * 0.35, y / 1.5 + Math.sin(t * 0.8) * 0.3, 951) - 0.5) * 0.75; px(tone(SEA, v, x, y), x, y); }
    const bob = Math.round(Math.sin(t * 0.9) * 0.8); S.g.drawImage(R.b_ship, 236, 60 + bob); for (let i = 0; i < 9; i++) { const q = (t * 0.22 + i / 9) % 1, r = 2 + Math.round(q * 6); for (let a = 0; a < r; a++) for (let b = 0; b < r; b++) if (by(a + i, b) < 0.8 - q * 0.7) px(SNOW[1], 328 - q * 46 + a, 64 - q * 40 + b); }
    for (let x = 236; x < 440; x++) if (hash(x, Math.floor(t * 3), 952) > 0.5) px(SEA[3], x, 145 + bob - 4);
    const it = [], add = (y, f) => it.push([y, f]); add(141, () => { px(P.ink, 0, pierTop, 620, 1); });
    for (const [n, x, y] of [[4, 196, 152], [3, 262, 150], [3, 404, 150], [2, 452, 158], [0, 150, 152], [1, 74, 164], [2, 560, 160], [0, 520, 152]]) add(y, () => { shade(x, y, 16); put(R[`s_props_${n}`], x, y); if (n === 0) glow(x, y - 53, 14, 11, 0.45, '#f6e0b0', P.gold); });
    const nr = e.near || 0, F = t - e.fire, gx = Math.min(e.x1, e.x0 + 74 * t), fell = F >= 0.12; // e.x1 = kde ho rána zastihne
    add(184, () => { if (!fell) { shade(gx, 184, 10); strip('gunrun', t * 13, gx, 184); } else { const X = e.x1 + 14 * c01((F - 0.12) / 0.7); shade(X, 184, 15); strip('gunfall', (F - 0.12) * 10, X, 184, false, false); } });
    [[e.x1 - 150 + nr, 180, 1.0, 0], [e.x1 - 176 + nr, 194, 1.35, 0.16]].forEach(([sx, y, lag, dl]) => {
      const X = Math.min(sx, e.x0 - 40 + nr * 0.7 + 74 * (t - lag) + (y > 190 ? -26 : 0)), run = X < sx, after = F - dl;
      if (after > 1.6) { const L = (dl ? 118 : 136) - nr, w = Math.min(sx + L, sx + (after - 1.6) * 72); add(y + (dl ? 0 : 3), () => { shade(w, y, 10); if (w < sx + L) strip('guardrun', t * 12, w, y); else put(dl ? R.s_guard_4 : R.s_guard_6, w, y + (dl ? 0 : 3)); }); return; }
      add(y, () => { shade(X, y, 10); if (run) strip('guardrun', t * 13, X, y); else { const fl = after >= 0 && after < 0.12; put(fl ? R.s_guard_3 : R.s_guard_2, X + (fl ? 6 : 0), y); if (fl) glow(X + 28, y - 14, 13, 9, 0.9, '#fff6dc', P.gold); } });
    });
    for (const [k, x, y, v] of [[0, 380, 172, 66], [3, 430, 200, 60], [5, 330, 204, 64]]) { const X = x - Math.max(0, t - 0.4) * -v; if (X < 660) add(y, () => { shade(X, y, 9); strip(`run_${k}`, t * 12, X, y); }); }
    it.sort((a, b) => a[0] - b[0]).forEach((q) => q[1]());
    shoot(hb, cam[0], cam[1], cam[2], F > 0 && F < 0.4 ? 0.8 : 0, t); flakes(t, 0.8, 9); vignette();
  };

  // ---- vzpomínky na příměří (240×135, vojáci ze hry 1:1): zpěv v noci, dva kuchaři, míč
  const gate = (x0, y1) => { // rozbitá vrata Lock No. 7 mezi kamennými pilíři
    const wall = (a, b, top) => { for (let x = a; x < b; x++) { const tp = top + Math.round(vn(x / 6, 3, 961) * 4); for (let y = tp; y < y1; y++) { const r = Math.floor((y - 10) / 6), m = (y - 10) % 6 === 0 || (x + (r % 2) * 6) % 12 === 0; px(y < tp + 2 ? SNOW[3] : m ? STONE[1] : tone(STONE, 0.6 + (hash(Math.floor((x + (r % 2) * 6) / 12), r, 962) - 0.5) * 0.35, x, y), x, y); } } };
    const plank = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(i % 6 === 0 || j === 0 ? P.ink : j % 12 === 5 ? '#4a4f54' : tone([P.rust2, '#5a3326', '#7a4a2a'], 0.45 + (vn((x + i) / 2, (y + j) / 9, 963) - 0.5) * 0.7, x + i, y + j), x + i, y + j); };
    wall(x0, x0 + 26, y1 - 46); plank(x0 + 26, y1 - 38, 24, 36); S.g.save(); S.g.translate(x0 + 78, y1); S.g.rotate(-0.3); S.g.translate(-(x0 + 78), -y1); plank(x0 + 60, y1 - 30, 16, 30); S.g.restore(); wall(x0 + 78, x0 + 104, y1 - 43);
    px(P.ink, x0 + 6, y1 - 36, 13, 13); px(P.bone, x0 + 7, y1 - 35, 11, 11); for (const [x, y, w, h] of [[10, -33, 6, 2], [14, -31, 2, 3], [12, -28, 2, 3]]) px(P.ink, x0 + x, y1 + y, w, h);
  };
  const stake = (x, y, h, c) => { px(c, x, y - h, 2, h); for (let i = -9; i < 11; i += 2) px(c, x + i, y - h + 4 + Math.round(Math.abs(i) * 0.25) + (i & 2 ? 1 : 0), 1, 1); };
  const mkBase = (ramp, gr, hz, s, night) => { const b = mk(300, 169); S = b; sky(hz, ramp, s); for (let x = 0; x < 300; x++) { const h = 8 + Math.round(vn(x / 34, 1, s + 1) * 14); for (let y = 0; y < h; y++) px(y ? (night ? '#1f2740' : '#8a94a8') : night ? '#4a5872' : SNOW[3], x, hz - h + y); } for (let y = hz; y < 169; y++) for (let x = 0; x < 300; x++) px(tone(gr, 0.5 + (vn(x / 24, y / 6, s + 2) - 0.5) * 0.8 - (y - hz) / 500, x, y), x, y); return b; };
  const nB = mkBase(DEEP, ['#1f2740', '#2c3a58', '#4a5872', '#667692'], 74, 971, true), dB = mkBase(DAY, [SNOW[1], SNOW[2], SNOW[3], '#e8ecee'], 74, 975, false), bB = mkBase(DAY, [SNOW[1], SNOW[2], SNOW[3], '#e8ecee'], 68, 979, false), rec = mk(300, 169);
  S = nB; for (let i = 0; i < 60; i++) px(i % 4 ? '#667692' : '#c4cdd6', hash(i, 1, 972) * 300, hash(i, 2, 972) * 52); for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) if (Math.hypot(x, y) < 9.3 && Math.hypot(x - 3, y + 2) > 7.4) px('#dfe4e6', 236 + x, 24 + y); for (const x of [16, 58, 196, 250, 284]) stake(x, 84 + (x % 7), 15, '#0b0d16');
  S = dB; gate(98, 96); for (const x of [22, 60, 232, 272]) stake(x, 88 + (x % 5), 15, '#4a4f54');
  S = bB; gate(6, 82); for (const x of [150, 200, 262]) stake(x, 80 + (x % 5), 14, '#4a4f54'); px('#5c6068', 40, 128, 220, 1);
  const at = (n, f, x, y, w = 8) => { const F = A[n]; shade(x, y, w); put(F[((Math.floor(f) % F.length) + F.length) % F.length], x, y); };
  const lamp = (x, y, t, i) => { const k = 0.5 + 0.08 * Math.sin(t * 7 + i * 2); glow(x, y, 26, 14, k, '#e0a868', '#7e5a48'); px(P.ink, x - 2, y - 7, 5, 8); px('#fff0c0', x - 1, y - 6, 3, 5); px(P.gold, x - 1, y - 3, 3, 2); };
  const sing = (t, u) => { S = rec; rec.g.drawImage(nB.c, 0, 0); lamp(96, 128, t, 0); lamp(204, 128, t, 1); lamp(150, 118, t, 2);
    [[52, 110], [72, 116], [112, 113], [40, 128], [84, 132]].forEach(([x, y], i) => at('c_sing', t * 5 + i * 3, x, y)); [[188, 113], [226, 116], [246, 110], [218, 132], [260, 129]].forEach(([x, y], i) => at(i % 2 ? 'h_mug_w' : 'h_sing', t * 5 + i * 4, x, y));
    shoot(rec, 150, 92 + 6 * u, 262 - 34 * u, 0, t); flakes(t, 0.35, 1); vignette(); };
  const cooks = (t, u) => { S = rec; rec.g.drawImage(dB.c, 0, 0);
    [['c_mug_e', 66, 118], ['h_laugh_e', 88, 114], ['c_laugh_w', 214, 114], ['h_mug_w', 236, 119], ['h_talk_e', 44, 126], ['c_talk_w', 258, 127]].forEach(([n, x, y], i) => at(n, t * 6 + i * 3, x, y));
    shade(132, 122, 9); put(cookH, 132, 122 - (Math.floor(t * 1.2) % 2)); shade(168, 122, 9); put(cookC, 168, 122 - (Math.floor(t * 1.2 + 0.6) % 2));
    glow(150, 134, 44, 14, 0.6, '#f0c890', '#c99a78'); for (let i = -20; i <= 20; i++) { const h = 6 + 7 * vn(i / 3, t * 6, 981); for (let k = 0; k < h; k++) px(k < h * 0.4 ? '#fff0c0' : k < h * 0.7 ? P.gold : P.fire, 150 + i, 134 - k); }
    px(P.ink, 124, 124, 53, 2); px(P.ink, 124, 124, 2, 12); px(P.ink, 175, 124, 2, 12);
    for (const [x, c, h] of [[137, '#3a4650', '#6d7f8c'], [163, '#4a4a2c', '#7d7a4a']]) { px(P.ink, x - 8, 112, 17, 12); px(c, x - 7, 114, 15, 9); px(h, x - 5, 114, 2, 8); px('#c98a4a', x - 6, 112, 13, 1); for (let i = 0; i < 6; i++) { const q = (t * 0.4 + i / 6 + x / 9) % 1; if (by(i * 3, Math.floor(q * 12)) < 0.85 - q * 0.8) px(SNOW[3], x + Math.sin(q * 5 + i) * 3, 111 - q * 26, 2, 2); } }
    shoot(rec, 150, 98 + 8 * u, 258 - 44 * u, 0, t); flakes(t, 0.4, 1); vignette(); };
  // míč: dva hráči, kop ve 45 % animace (1 s), let 1,1 s
  const ball = (t, u) => { S = rec; rec.g.drawImage(bB.c, 0, 0); [[112, 96, 'c_cheer_e'], [134, 93, 'h_cheer_e'], [172, 94, 'c_laugh_w'], [196, 97, 'h_cheer_w'], [232, 95, 'c_cheer_w'], [88, 99, 'h_laugh_e']].forEach(([x, y, n], i) => at(n, t * 6 + i * 3, x, y));
    const per = 2.4, q = (t % (per * 2)) / per, side = q < 1 ? 0 : 1, k = q % 1, L = 96, Rr = 212, fr = (s, on) => { const F = A[s ? 'h_kick_w' : 'c_kick_e']; return F[on ? Math.min(F.length - 1, Math.floor(k * per * F.length)) : 0]; };
    shade(L, 126, 9); put(fr(0, side === 0 && k * per < 1), L, 126); shade(Rr, 126, 9); put(fr(1, side === 1 && k * per < 1), Rr, 126);
    const f = c01((k * per - 0.45) / 1.5), a = side ? Rr - 12 : L + 12, b = side ? L + 12 : Rr - 12, X = a + (b - a) * f, Y = 125 - Math.sin(f * Math.PI) * 34; shade(X, 127, 3); px(P.ink, X - 2, Y - 3, 5, 5); px('#8a5a3a', X - 1, Y - 3, 3, 4); px('#c98a5a', X - 1, Y - 3, 1, 1);
    at('h_talk_e', t * 6, 42, 146); at('c_laugh_w', t * 6 + 3, 66, 149); at('h_mug_e', t * 6, 262, 147);
    shoot(rec, 128 + 44 * u, 98, 236, 0, t); flakes(t, 0.4, 1); vignette(); };
  // seznam jmen: papír, řádky přibývají (žádná čitelná jména), na konci červené zatržení
  const list = (t) => { const w = rec; S = w; for (let y = 0; y < 169; y++) for (let x = 0; x < 300; x++) px(tone(WOOD, 0.42 + (vn(x / 30, y / 2.2, 985) - 0.5) * 0.35 - Math.hypot(x - 150, y - 80) / 520, x, y), x, y);
    px(P.ink, 57, 7, 188, 170); for (let y = 9; y < 169; y++) for (let x = 59; x < 243; x++) px(tone(['#a39782', '#c4b8a0', '#d8cba8', '#e6dcc0'], 0.72 + (vn(x / 18, y / 11, 986) - 0.5) * 0.35 - Math.hypot(x - 150, y - 70) / 420, x, y), x, y);
    px('#8a7a5c', 88, 9, 1, 160); for (let c = 0; c < 2; c++) for (let r = 0; r < 14; r++) { const n = c * 14 + r, q = c01(t * 5.2 - n), x0 = 96 + c * 74, y = 22 + r * 10.4, L = 34 + hash(n, 1, 987) * 22; for (let i = 0; i < L * q; i++) { if (hash(i >> 3, n, 988) < 0.16) continue; px('#2b2722', x0 + i, y + Math.round(Math.sin(i * 1.3 + n) * 1.4 + (hash(i >> 2, n, 989) - 0.5) * 2.4), 1, hash(i, n, 990) > 0.75 ? 2 : 1); } if (t * 5.2 - n > 2) { px('#a03a28', x0 - 6, y, 1, 2); px('#a03a28', x0 - 5, y + 1, 1, 2); for (let k = 0; k < 4; k++) px('#a03a28', x0 - 4 + k, y + 1 - k, 1, 2); } }
    shoot(w, 150, 74 + t * 3, 236 - t * 5, 0, t); vignette(); };

  // ---- zákop Concordu: muži sundávají helmy; val z pytlů je za nimi (k nepříteli)
  const bags = (y, x0, x1, s, night) => { const C = night ? ['#2b2722', '#4a4336', '#6b6152', '#857a68', '#a39782'] : [P.mud0, P.mud2, P.sand, P.bone, P.pale]; for (let r = 2; r >= 0; r--) for (let x = x0 - (r % 2) * 7; x < x1; x += 14) { const w = 13 + Math.round(hash(x, r, s) * 2), Y = y - r * 6; for (let j = 0; j < 7; j++) for (let i = 0; i < w; i++) { const e = Math.hypot((i - w / 2) / (w / 2 + 0.4), (j - 3) / 3.9); if (e < 1) px(e > 0.86 ? P.ink : tone(C, 0.85 - j / 9 - Math.abs(i - w / 2) / 30 + (hash(x, r, s + 1) - 0.5) * 0.2, x + i, Y - 7 + j), x + i, Y - 7 + j); } if (r === 2) for (let i = 2; i < w - 2; i++) px(SNOW[hash(i, x, s) > 0.4 ? 3 : 2], x + i, Y - 7, 1, 1 + (hash(x + i, 1, s) > 0.5 ? 1 : 0)); } };
  const DUSK = ['#1f2740', '#3a4562', '#6b6a80', '#a08a86', '#d0a184'];
  const tcB = mk(300, 169); S = tcB; sky(60, DUSK, 991); for (let x = 0; x < 300; x++) { const h = 6 + Math.round(vn(x / 30, 1, 992) * 12); px('#2c3a58', x, 60 - h, 1, h); } for (const x of [24, 70, 128, 190, 246, 286]) stake(x, 66, 16, '#1a1d2a'); for (let y = 60; y < 70; y++) for (let x = 0; x < 300; x++) px(tone(['#4a5872', '#8a94a8'], 0.5 + (vn(x / 14, y / 3, 993) - 0.5), x, y), x, y);
  for (let y = 70; y < 124; y++) for (let x = 0; x < 300; x++) { const pl = Math.floor((y - 70) / 8), e = (y - 70) % 8 === 0; px(e ? P.ink : tone(WOOD, 0.42 + (hash(pl, Math.floor(x / 60), 994) - 0.5) * 0.18 + (vn(x / 12, y / 1.6, 995) - 0.5) * 0.3 + Math.max(0, 1 - Math.hypot(x - 150, y - 104) / 90) * 0.3, x, y), x, y); } for (let x = 18; x < 300; x += 44) { px(P.ink, x, 66, 7, 58); for (let y = 66; y < 124; y++) for (let i = 0; i < 5; i++) px(tone(WOOD, 0.55 - i * 0.06, x + 1 + i, y), x + 1 + i, y); }
  bags(74, -4, 304, 996, true); for (let y = 124; y < 169; y++) for (let x = 0; x < 300; x++) px((y - 124) % 9 === 0 ? P.ink : tone(WOOD, 0.4 + (vn(x / 16, y / 2, 997) - 0.5) * 0.35 + Math.max(0, 1 - Math.hypot((x - 150) / 1.5, y - 132) / 60) * 0.4 + (vn(x / 22, y / 7, 998) > 0.66 ? 0.35 : 0), x, y), x, y);
  const helmets = (t, u, reply = false) => { S = rec; rec.g.drawImage(tcB.c, 0, 0); glow(150, 118, 46, 24, 0.35, '#e0a868', '#7e5a48');
    shade(150, 131, 16); put(R.prop_ammo_crates, 150, 132); 
    const M = [[58, 134, 'e', 0.3], [88, 128, 'e', 0.9], [116, 136, 'e', 0.1], [186, 136, 'w', 0.55], [214, 128, 'w', 1.2], [244, 134, 'w', 0.75]];
    for (const [x, y, d, dl] of M) { const F = A[`c_hat_${d}`], k = reply ? 99 : (t - dl) * 7; shade(x, y, 8); if (reply && x === 186) { const G = A.c_talk_w; put(t < 1.6 ? F[Math.max(0, Math.min(8, F.length - 1) - Math.max(0, Math.floor((t - 0.7) * 10)))] : G[3 + Math.floor((t - 1.6) * 6) % Math.max(1, G.length - 3)], x, y); } else put(F[Math.max(0, Math.min(Math.min(8, F.length - 1), Math.floor(k)))], x, y - (k > 9 && Math.floor(t * 0.75 + x * 0.37) % 2)); }
    lamp(150, 128 - 14, t, 0);
    shoot(rec, 150, 106 + 4 * u, 236 - 62 * u, 0, t); flakes(t, 0.7, 2); vignette(); };
  // zákop Hegemonie: val je před muži (k nám = k nepříteli), hledí na nás; jeden volá
  const hgB = mk(300, 169); S = hgB; sky(66, DUSK, 1001); for (let x = 0; x < 300; x++) { const h = 10 + Math.round(vn(x / 26, 1, 1002) * 18); px('#2c3a58', x, 66 - h, 1, h); } for (let y = 66; y < 169; y++) for (let x = 0; x < 300; x++) px(tone(['#3a4562', '#4a5872', '#8a94a8', '#b9bfc8'], 0.5 + (vn(x / 24, y / 6, 1003) - 0.5) * 0.8, x, y), x, y); for (let y = 82; y < 112; y++) for (let x = 0; x < 300; x++) px(tone(WOOD, 0.25 + (vn(x / 14, y / 2, 1004) - 0.5) * 0.3, x, y), x, y);
  const valB = mk(300, 169); S = valB; bags(126, -4, 304, 1005, true); for (const x of [40, 104, 170, 232, 280]) stake(x, 152 + (x % 6), 17, '#1a1d2a');
  const alive = (t, u) => { S = rec; rec.g.drawImage(hgB.c, 0, 0); lamp(212, 104, t, 1); [[70, 112, 'h_idle', 1], [104, 111, 'h_smoke', 0], [150, 113, 'call', 2], [188, 111, 'h_idle', 3], [232, 112, 'h_idle', 0]].forEach(([x, y, n, i]) => { if (n === 'call') { const F = A.h_talk_e; shade(x, y, 8); put(F[t < 1.5 ? 0 : 3 + Math.floor((t - 1.5) * 6) % Math.max(1, F.length - 3)], x, y); } else at(n, t * 2.4 + i, x, y); });
    rec.g.drawImage(valB.c, 0, 0); shoot(rec, 150, 98, 250 - 74 * u, 0, t); flakes(t, 0.7, 2); vignette(); };

  return { art, still, street, square, clerk, harbor, sing, cooks, ball, list, helmets, alive, HX };
}
