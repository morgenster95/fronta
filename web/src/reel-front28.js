// Day reel Day 28 (7. 12. 2026): Hegemonie odpálila minu pod linií Concordu. Výbuch a letící vojáci PŘÍMO NA MAPĚ HRY (zákop je před výbuchem celý, kráter se objeví ve scéně),
// počty obětí, ženisté, zpráva Halea, ztráty a síla fronty, výzva. Herci = puppety (fight-fx.js), sloup hlíny a trosky kreslené v kódu.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, slam, clamp01, easeOut, dayTitle, win } from './reel-kit.js';
import { Container, Graphics, Sprite } from 'pixi.js';
import { makeFight } from './fight-fx.js';
import { makeCraterTexture } from './mine.js';
import { makeFront28Scenes } from './cinema-front28.js';
import script from '../../marketing/reels/front28.script.json';
import D from '../../marketing/reels/front28.data.json';

const files = import.meta.glob('../../marketing/reels/front28.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
.f28-stamp { position: absolute; left: 0; right: 0; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; font-size: 34px; }
.f28-stamp b { display: block; font-size: 96px; line-height: 1; font-weight: 400; color: #c8553d; margin: 4px 0; } .f28-stamp small { display: block; font-family: 'VT323', monospace; font-size: 34px; color: #c9b99a; }
#f28-art { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; object-fit: cover; opacity: 0; }
.f28-lbl { position: absolute; left: 0; right: 0; text-align: center; font-family: 'Silkscreen', monospace; font-size: 44px; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; line-height: 1.1; }
.f28-lbl small { display: block; font-family: 'VT323', monospace; font-size: 34px; color: #d98f3f; margin-top: 4px; }
.f28-card { position: absolute; left: 7%; right: 7%; background: rgba(14,13,12,0.94); border: 4px solid #8a9295; padding: 16px 18px; opacity: 0; color: #e3d9c3; }
.f28-card .k { font-family: 'Silkscreen', monospace; font-size: 20px; color: #d98f3f; margin-bottom: 8px; } .f28-card .t { font-family: 'VT323', monospace; font-size: 38px; line-height: 1.05; }
.f28-card .nm { font-family: 'Silkscreen', monospace; font-size: 26px; line-height: 1.25; }
#f28-cta { position: absolute; left: 6%; right: 6%; top: 19%; text-align: center; background: rgba(14,13,12,0.95); border: 4px solid #c9c26a; padding: 16px; opacity: 0; }
#f28-cta .big { font-family: 'Silkscreen', monospace; font-size: 46px; color: #c9c26a; line-height: 1.1; } #f28-cta .sm { font-family: 'VT323', monospace; font-size: 32px; color: #e3d9c3; margin-top: 8px; }
#f28-cta .url { font-family: 'Silkscreen', monospace; font-size: 24px; color: #e3d9c3; margin-top: 10px; border-top: 2px solid #524a3f; padding-top: 10px; }
`;
const rnd = (a, b, k) => { let h = (a * 374761393 + b * 668265263 + k * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// sloup hlíny po výbuchu: pixelová kresba po snímcích (dithering, tmavá hlína dole, světlá nahoře, kouř)
function plumeFrame(f, N) {
  const s = f / (N - 1), w = Math.round(70 + 260 * Math.pow(s, 0.6)), h = Math.round(60 + 430 * Math.pow(s, 0.8));
  const c = document.createElement('canvas'); c.width = w + 20; c.height = h + 20; const g = c.getContext('2d');
  const pal = ['#2b2722', '#3d3730', '#524a3f', '#6b6152', '#857a68'];
  const cell = 3;
  for (let y = 0; y < h; y += cell) for (let x = 0; x < w; x += cell) {
    const u = y / h, cxu = (x - w / 2) / (w / 2);
    // stonek úzký dole, hlava široká nahoře (houba)
    const stem = 0.28 + 0.1 * s, capY = 0.28, rad = u < capY ? 0.35 + 0.65 * Math.sin((u / capY) * Math.PI / 2) : stem + (1 - stem) * 0;
    const lim = u < capY ? rad : stem * (1 + 0.5 * (1 - u));
    if (Math.abs(cxu) > lim + 0.12 * (rnd(x, y, 3) - 0.5)) continue;
    if (rnd(x, y, 5) < 0.14 + 0.5 * Math.pow(Math.abs(cxu) / Math.max(0.2, lim), 3)) continue;
    const lit = (1 - u) * 0.7 + (cxu < 0 ? 0.2 : 0) + (rnd(x, y, 7) - 0.5) * 0.5;
    g.fillStyle = pal[Math.max(0, Math.min(4, Math.floor(lit * 5 * (0.5 + 0.7 * (1 - s) ))))];
    g.fillRect(10 + x, 10 + y, cell, cell);
  }
  return c;
}
// ohnivá koule: žlutý střed, oranžový a červený okraj, tmavý kouřový lem; roste rychle a pak hasne (Trench-24 barvy s ditheringem)
function fireFrame(f, N) {
  const s = f / (N - 1), r = Math.round(40 + 190 * Math.sin(Math.min(1, s * 1.15) * Math.PI / 2)), W = r * 2 + 30, H = Math.round(r * 1.7) + 30;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const cols = ['#fff1b8', '#f4d27a', '#e8a33d', '#d98f3f', '#c8553d', '#7e3b2a', '#3d3730'];
  const cell = 3, burn = 1 - Math.pow(s, 1.6); // jak moc ještě hoří
  for (let y = 0; y < H; y += cell) for (let x = 0; x < W; x += cell) {
    const dx = (x - W / 2) / r, dy = (y - H * 0.62) / (r * 0.82), d = Math.hypot(dx, dy) + (rnd(x >> 1, y >> 1, 31) - 0.5) * 0.3 + 0.1 * Math.sin(Math.atan2(dy, dx) * 5 + f * 0.7);
    if (d > 1) continue;
    const heat = (1 - d) * burn + (rnd(x, y, 33) - 0.5) * 0.25 - 0.18 * s;
    g.fillStyle = cols[Math.max(0, Math.min(6, Math.floor((1 - heat) * 5.2)))];
    g.fillRect(x, y, cell, cell);
  }
  return c;
}
// plamínek na okraji kráteru (2 snímky) a sloupek černého kouře
function flameFrame(k) { const c = document.createElement('canvas'); c.width = 12; c.height = 18; const g = c.getContext('2d'); const h = k ? 14 : 11;
  g.fillStyle = '#c8553d'; g.fillRect(3, 18 - h, 6, h); g.fillStyle = '#e8a33d'; g.fillRect(4, 18 - h + 3, 4, h - 3); g.fillStyle = '#f4d27a'; g.fillRect(5, 18 - 6, 2, 6); g.fillStyle = '#7e3b2a'; g.fillRect(k ? 2 : 8, 18 - h + 4, 2, 4); return c; }
function smokeFrame(s) { const w = Math.round(30 + 60 * s), h = Math.round(60 + 190 * s), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); const pal = ['#0e0d0c', '#1c1a17', '#2b2722', '#3d3730'];
  for (let y = 0; y < h; y += 3) for (let x = 0; x < w; x += 3) { const u = y / h, lim = 0.3 + 0.7 * (1 - u) * (1 - u) + 0.15 * Math.sin(y / 9 + s * 4); const dx = Math.abs(x - w / 2) / (w / 2) - 0.2 * Math.sin(y / 14 + s * 6); if (dx > lim || rnd(x, y, 41) < 0.2 + 0.4 * u) continue; g.fillStyle = pal[Math.min(3, Math.floor(rnd(x, y, 43) * 2 + u * 2))]; g.fillRect(x, y, 3, 3); }
  return c; }
function ringFrame(f, N, R) {
  const r = Math.round(R * (0.2 + 0.8 * f / (N - 1))), S = Math.ceil(2 * R + 8), c = document.createElement('canvas'); c.width = S; c.height = S; const g = c.getContext('2d');
  g.fillStyle = f < N - 1 ? '#e3d9c3' : '#a39782';
  for (let k = 0; k < 600; k++) { const a = (k / 600) * Math.PI * 2; if (rnd(k, f, 9) < 0.45 + 0.4 * (1 - f / N)) g.fillRect(Math.round(S / 2 + Math.cos(a) * r * 1.0), Math.round(S / 2 + Math.sin(a) * r * 0.62), 3, 3); }
  return c;
}
function chunk(w, h, col) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, w, h); return c; }

export async function startDay28Reel({ cam, life, map, theme, soldiers, tex, anims }) {
  let vo = files['../../marketing/reels/front28.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo);
  const END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const fr = () => window.__front;
  const sub = subtitles(vo);
  const T_BOOM = tt.boom + 0.2; // okamžik výbuchu: uprostřed věty „Then the earth went up.“
  const fx = transitions([[tt.quiet * 0.62, 'black', 0.3], [tt.quiet, 'black', 0.4], [T_BOOM, 'flash'], [T_BOOM, 'punch'], [tt.count, 'black', 0.4], [tt.hale, 'black', 0.6], [tt.fell, 'black', 0.6], [tt.cta, 'black', 0.5]].sort((a, b) => a[0] - b[0]));
  const SFX = [[tt.day, 'drum', 0], [T_BOOM, 'boom', 1], [T_BOOM + 0.35, 'boom', 1], [tt.count, 'bell', 0], [tt.hale, 'bell', 0], [tt.fell, 'bell', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];

  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
    <div id="f28-count" class="f28-stamp" style="top:14%">CAUGHT IN THE BLAST<b>${D.hit}</b><small>${D.killed} KILLED OUTRIGHT · CONCORD</small></div>
    <div id="f28-dig" class="f28-lbl" style="top:12%"></div>
    <div id="f28-pres" class="f28-lbl" style="top:11%;font-size:34px">PRESIDENT HALE<small>CONCORD · IN MOURNING</small></div>
    <div id="f28-fell" class="f28-stamp" style="top:20%">FELL TODAY<b style="font-size:70px">${D.fellH} · ${D.fellC}</b><small>HEGEMONY · CONCORD</small></div>
    <div id="f28-new" class="f28-stamp" style="top:56%;font-size:30px">ON THE FRONT<b style="font-size:48px">${D.strH} · ${D.strC}</b><small>+${D.newH} · +${D.newC} new today</small></div>
        <div id="f28-cta"><div class="big">PICK<br>A SIDE</div><div class="sm">comment HEGEMONY or CONCORD</div><div class="url">mudandiron.app</div></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  const sc = await makeFront28Scenes(tex, anims);
  sc.canvas.id = 'f28-art'; root.prepend(sc.canvas);
  const paint = fxLayers(root);
  const day = dayTitle(root);
  const $ = (s) => root.querySelector(s);
  const show = (sel, o) => { const el = $(sel); if (el) el.style.opacity = o; };

  // ---- scéna na mapě: kráter z hry (box mine.js), před výbuchem skrytý; zákop je celý (main.js: noScars) ----
  const site = () => fr()?.mineFx?.items?.[0] || null;
  const cr0 = site()?.m?.blown?.crater || { x: 30704, y: 1740, r: 107 };
  const CX = cr0.x, CY = cr0.y;
  const fight = await makeFight({ anims, soldiers, tex });
  const dist = (q) => Math.hypot(q.x - CX, (q.y - CY) * 0.9);
  const realNear = soldiers.filter((s) => s.faction === 1 && dist(s) < 330);
  // zničená místa v zákopu: po výbuchu už tam nikdo nestojí (přeživší jsou přesunutí), proto se herci berou i ze stanovišť bez vojáka
  const slotsNear = (map.slots?.[1] || []).filter((sl) => dist(sl) < 330 && !realNear.some((s) => Math.abs(s.x - sl.x) < 9 && Math.abs(s.y - sl.y) < 9)).map((sl) => ({ x: sl.x, y: sl.y, faction: 1, slot: true }));
  const near = [...realNear, ...slotsNear];
  near.sort((a, b) => Math.hypot(a.x - CX, a.y - CY) - Math.hypot(b.x - CX, b.y - CY));
  const killedN = Math.round(near.length * 0.6);
  const TF = T_BOOM + 3.2, TEND = tt.count - 0.05; // let a dopad; herci odejdou ve chvíli, kdy začne razítko
  near.forEach((s, i) => {
    const dx = s.x - CX, dy = s.y - CY, d = Math.max(8, Math.hypot(dx, dy)), ux = dx / d, uy = dy / d * 0.7;
    const far = 60 + (380 - Math.min(330, d)) * 0.55 + rnd(i, 1, 1) * 60; // blíž ke středu = dál a výš
    const H = 90 + (330 - Math.min(330, d)) * 0.6 + rnd(i, 2, 2) * 50;
    const x1 = s.x + ux * far, y1 = s.y + uy * far;
    const dead = i < killedN, dir = dx < 0 ? 'east' : 'west';
    const keys = [{ t0: 0, key: 'concord', dir: 'north' }];
    const N = 6, dur = 2.4, sp0 = (rnd(i, 3, 3) > 0.5 ? 1 : -1) * (4 + rnd(i, 4, 4) * 5);
    for (let k = 0; k < N; k++) {
      const u1 = (k + 1) / N, u0 = k / N;
      keys.push({ t0: T_BOOM + 0.05 + u0 * dur, key: 'concord', anim: 'fall', dir: 'south', fps: 5, move: [s.x + (x1 - s.x) * u1, s.y + (y1 - s.y) * u1 - H * 4 * u1 * (1 - u1) * 1.0, dur / N], spin: [sp0 * u0 * 1.0, sp0 * u1] });
    }
    keys.push({ t0: T_BOOM + 0.05 + dur, key: 'concord', anim: dead ? 'die' : 'lying-wounded', dir, fps: dead ? 8 : 1 });
    fight.puppet({ x: s.x, y: s.y, from: 0, to: TEND, keys });
    if (!s.slot) fight.puppet({ x: -9999, y: -9999, from: 0, to: T_BOOM + 6, keys: [], hide: s }); // skutečný voják ustoupí herci; po výbuchu už tam nestojí
  });
  // kráter: vlastní sprite ve vrchní vrstvě (nad sněhovými čepicemi parapetů z overLayer, pod letícími vojáky)
  const ct = makeCraterTexture(cr0.r), craterSp = new Sprite(ct.tex); craterSp.anchor.set(0.5); craterSp.scale.set(ct.scale); craterSp.position.set(CX, CY); craterSp.visible = false;
  let top = null;
  // sloup hlíny, tlaková vlna a trosky
  const NP = 30, plumes = Array.from({ length: NP }, (_, f) => plumeFrame(f, NP));
  plumes.forEach((c, f) => fight.prop({ canvas: c, from: T_BOOM + f * 0.065, to: f === NP - 1 ? T_BOOM + 6 : T_BOOM + (f + 1) * 0.065, pos: () => [CX, CY + 40 - c.height / 2 + 10] }));
  const NF = 24; for (let f = 0; f < NF; f++) { const c = fireFrame(f, NF); fight.prop({ canvas: c, from: T_BOOM + f * 0.05, to: T_BOOM + (f + 1) * 0.05, pos: () => [CX, CY + 30 - c.height / 2 + 40] }); } // ohnivá koule nad kráterem
  for (let k = 0; k < 9; k++) { // plameny na okraji, hoří do konce videa
    const a = (k / 9) * Math.PI * 2 + 0.3, fx0 = CX + Math.cos(a) * cr0.r * 0.9, fy0 = CY + Math.sin(a) * cr0.r * 0.6, f0 = flameFrame(0), f1 = flameFrame(1);
    for (let q = 0; q < 2; q++) fight.prop({ canvas: q ? f1 : f0, from: T_BOOM + 0.9 + k * 0.07, to: END, pos: (t) => (Math.floor(t * (6 + k % 3)) % 2 === q ? [fx0, fy0 - 9] : null) });
  }
  for (let k = 0; k < 4; k++) { // kouř ze zbytků, stoupá od okraje
    const a = k * 1.7 + 0.8, sx = CX + Math.cos(a) * cr0.r * 0.55, sy = CY + Math.sin(a) * cr0.r * 0.4, NS = 7;
    for (let q = 0; q < NS; q++) { const c = smokeFrame(q / (NS - 1)); fight.prop({ canvas: c, from: T_BOOM + 1.2 + k * 0.4 + q * 0.7, to: q === NS - 1 ? END : T_BOOM + 1.2 + k * 0.4 + (q + 1) * 0.7, pos: () => [sx, sy - c.height / 2 - 6] }); }
  }
  const NR = 12; for (let f = 0; f < NR; f++) { const c = ringFrame(f, NR, 520); fight.prop({ canvas: c, from: T_BOOM + f * 0.045, to: T_BOOM + (f + 1) * 0.045, pos: () => [CX, CY] }); }
  for (let k = 0; k < 70; k++) { // trosky: hroudy, prkna, pytle
    const a = rnd(k, 1, 20) * Math.PI * 2, v = 80 + rnd(k, 2, 20) * 380, hgt = 120 + rnd(k, 3, 20) * 380, dur = 1.0 + rnd(k, 4, 20) * 1.8;
    const kind = k % 7, c = kind === 0 ? chunk(9, 2, '#7e3b2a') : kind === 1 ? chunk(6, 4, '#a39782') : chunk(3, 3, k % 2 ? '#3d3730' : '#524a3f');
    fight.prop({ canvas: c, from: T_BOOM + 0.03, to: T_BOOM + 0.03 + dur, pos: (t) => { const u = (t - T_BOOM - 0.03) / dur; return [CX + Math.cos(a) * v * u, CY + Math.sin(a) * v * u * 0.6 - hgt * 4 * u * (1 - u)]; } });
  }

  const T_MAP = tt.quiet * 0.62, EX = CX - 250, EY = 1010; // část 1: tunel roste na mapě od vchodu Hegemonie k zákopu Concordu; část 2: zblízka kopou dva ženisté
  let tun = null;
  const tunnel = (t) => { // podzemní chodba nakreslená nad mapou: trámy po 24 px, žhavý konec
    if (!tun) return; const u = clamp01(t / (T_MAP - 0.5)), len = Math.hypot(CX - EX, CY - EY), n = Math.floor(len * u / 5);
    tun.clear(); tun.rect(EX - 18, EY - 10, 36, 20).fill(0xb48a55); tun.rect(EX - 12, EY - 6, 24, 12).fill(0x1a1612); // vchod a hromada hlíny
    for (let i = 0; i < n; i++) { const q = (i * 5) / len, x = EX + (CX - EX) * q, yy = EY + (CY - EY) * q; tun.rect(x - 5, yy - 5, 10, 10).fill(0xb48a55); tun.rect(x - 3, yy - 3, 6, 6).fill(0x1a1612); if (i % 5 === 0) tun.rect(x - 9, yy - 1, 18, 3).fill(0xe2c58a); }
    const hq = u, hx = EX + (CX - EX) * hq, hy = EY + (CY - EY) * hq; tun.circle(hx, hy, 11 + 2 * Math.sin(t * 9)).fill({ color: 0xd98f3f, alpha: 0.35 }); tun.circle(hx, hy, 5).fill(0xf4d27a);
    tun.visible = t < T_MAP + 0.1;
  };
  let shot = 0;
  function frame(t) {
    const f = fx(t);
    // kamera: úsvit nad úsekem, tlak před výbuchem (třas), ráz a odjezd, kráter, přejezd
    let x = CX, y = CY - 30, z = 1.05;
    if (t < T_MAP) { const u = easeOut(clamp01(t / (T_MAP - 0.5))) * 0.6 + 0.4 * clamp01(t / (T_MAP - 0.5)); x = EX + (CX - EX) * u; y = EY + (CY - EY) * u + 40; z = 1.1; }
    else if (t >= T_MAP && t < T_BOOM) { const u = clamp01((t - tt.quiet) / (T_BOOM - tt.quiet)); z = 1.05 + 0.35 * u; y = CY - 30 + 20 * u; const tr = Math.max(0, (t - tt.quiet) / (T_BOOM - tt.quiet)); x += (Math.sin(t * 61) + Math.sin(t * 37)) * 2.2 * tr * tr; y += Math.sin(t * 53) * 2.2 * tr * tr; }
    else if (t < tt.count) { const u = clamp01((t - T_BOOM) / 4); z = 1.4 - 0.5 * easeOut(u); y = CY - 30 - 60 * easeOut(u); x += Math.sin((t - T_BOOM) * 70) * 5 * Math.exp(-(t - T_BOOM) * 2.4); }
    else { z = 0.8; y = CY; }
    cam.set(x, y, z * (1 + 0.04 * f.punch));
    // kráter se ukáže ve chvíli výbuchu; kdo stál nad ním, už tam není
    const it = site(); if (it) it.box.visible = false; // kráter kreslí rekvizita výš
    if (t >= T_BOOM && !shot) { shot = 1; for (let k = 0; k < 9; k++) setTimeout(() => life.debug?.shell?.(CX + (rnd(k, 1, 40) - 0.5) * 220, CY + (rnd(k, 2, 40) - 0.5) * 120, true), 0); }
    fight.update(t);
    if (!top) { const L = fight.layer(); if (L?.parent) { top = new Container(); L.parent.parent.addChild(top); tun = new Graphics(); top.addChild(tun); top.addChild(craterSp); top.addChild(L); } }
    craterSp.visible = t >= T_BOOM + 0.05;
    tunnel(t);
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    day(t, { n: D.label, sub: 'THE MINE', from: 0.2, to: 2.4, subAt: 1.0 });
    slam($('#f28-count'), t, tt.count + 0.1, tt.after - 0.1, 1.3, -1);
    const sceneName = t >= T_MAP && t < tt.quiet ? 'dig' : t >= tt.hale && t < tt.fell ? 'speech' : null;
    { const el = $('#f28-dig'); let txt = null, k = 0;
      if (t < T_MAP) { const u = clamp01(t / (T_MAP - 0.5)); k = u < 0.34 ? 0 : u < 0.67 ? 1 : 2; const m = Math.round(Math.hypot(CX - EX, CY - EY) * u * 0.058); txt = [`DAY 26<small>THE DIGGING BEGINS · ${m} M</small>`, `DAY 27<small>EVERYONE DIGS · ${m} M</small>`, `DAY 28<small>${m} M · UNDER THE CONCORD LINE</small>`][k]; }
      else if (sceneName === 'dig') { k = 3; txt = 'DAY 28<small>BEFORE DAWN</small>'; }
      if (txt && el.dataset.k !== `${k}:${txt}`) { el.dataset.k = `${k}:${txt}`; el.innerHTML = txt; }
      el.style.opacity = txt ? (t < T_MAP ? win(t, 2.4, T_MAP - 0.2, 0.3) : win(t, T_MAP, tt.quiet - 0.2, 0.3)) : 0; }
    if (sceneName === 'dig') sc.draw('dig', t - T_MAP, 0.7 + 0.28 * clamp01((t - T_MAP) / (tt.quiet - T_MAP)));
    else if (sceneName === 'speech') sc.draw('speech', t - tt.hale);
    show('#f28-art', sceneName ? 1 : 0);
    show('#f28-pres', sceneName === 'speech' ? win(t, tt.hale + 0.3, tt.fell - 0.3, 0.3) : 0);
    slam($('#f28-fell'), t, tt.fell + 0.1, tt.cta - 0.2, 1.3, -1);
    slam($('#f28-new'), t, tt.new + 0.1, tt.cta - 0.2, 1.3, -1);
    slam($('#f28-cta'), t, tt.cta + 0.2, END - 1.3, 1.25, -2);
    const logo = t >= END - 1.3, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.3) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>&amp;</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
