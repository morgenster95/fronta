// Filmové scény: kanceláře vůdců stran (29. 11. 2026). Kreslené scény míst, která na mapě hry nejsou (pravidla CLAUDE.md: měřítko 1:1 jako hra,
// voják 19×30 px, rekvizity z PixelLabu zmenšené podle skutečné velikosti (tools/fit-props.py), terén v kódu paletou Trench-24 s ditheringem, jen pár postav).
//  • hegHQ  – velitelství Hegemonie: tmavé ocelové zdi, mapa s špendlíky, vlajka, kamna, police, portrét; maršál za stolem, dva strážní, posel s hlášením
//  • conHall – síň ligy Concordu: olivová tapeta, vysoké okno, police, vlajka s hvězdou, globus, volební urna; president za stolem, dva strážní, posel
//  • press  – tiskárna Gazette v noci (pozadí pro kartu „News from the world“)
// Scény jsou připravené i pro pozdější Day reely (jde je použít jako pozadí příběhu o vůdcích).
import { off } from './cinema.js';
import { loadImage } from './assets.js';
import deskHegSrc from '../../art/cine/prop_desk_heg.png';
import wallmapSrc from '../../art/cine/prop_wallmap.png';
import stoveSrc from '../../art/cine/prop_stove.png';
import flagHegSrc from '../../art/cine/prop_flag_heg.png';
import shelfHegSrc from '../../art/cine/prop_shelf_heg.png';
import oillampSrc from '../../art/cine/prop_oillamp.png';
import portraitSrc from '../../art/cine/prop_portrait_gen.png';
import armHegSrc from '../../art/cine/prop_armchair_heg.png';
import deskConSrc from '../../art/cine/prop_desk_con.png';
import flagConSrc from '../../art/cine/prop_flag_con.png';
import shelfConSrc from '../../art/cine/prop_shelf_con.png';
import globeSrc from '../../art/cine/prop_globe.png';
import ballotSrc from '../../art/cine/prop_ballotbox.png';
import fernSrc from '../../art/cine/prop_fern.png';
import desklampSrc from '../../art/cine/prop_desklamp.png';
import armConSrc from '../../art/cine/prop_armchair_con.png';

const W = 90, H = 160;
const P = { ink: '#0e0d0c', dark: '#1c1a17', mud0: '#2b2722', mud1: '#3d3730', mud2: '#524a3f', mud3: '#6b6152', sand: '#857a68', bone: '#a39782', pale: '#c4b8a0', white: '#e3d9c3',
  steel: '#666d70', grey: '#8a9295', water: '#2a3138', navy: '#141a2c', dusk: '#4b4560', rust: '#7e3b2a', rust2: '#5c2a22', fire: '#a85a36', gold: '#d98f3f', yellow: '#c9c26a', olive: '#6f7148', olive2: '#52543a', olive3: '#8c8a5c', olive4: '#3f4230' };
const B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const by = (x, y) => (B[y & 3][x & 3] + 0.5) / 16;
const hash = (x, y, s = 0) => { let n = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const clamp = (v) => Math.max(0, Math.min(1, v));

function sprite(tx, tint) {
  if (!tx?.source?.resource) return null;
  const f = tx.frame, o = off(f.width, f.height), g = o.getContext('2d');
  g.drawImage(tx.source.resource, f.x, f.y, f.width, f.height, 0, 0, f.width, f.height);
  if (tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(0, 0, f.width, f.height); }
  return o;
}
function tinted(img, tint) {
  if (!img) return null;
  const o = off(img.width, img.height), g = o.getContext('2d');
  g.drawImage(img, 0, 0);
  if (tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(0, 0, img.width, img.height); }
  return o;
}
function footOf(c) {
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  for (let y = c.height - 1; y >= 0; y--) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) return y + 1;
  return c.height;
}
const loadAny = (src) => loadImage(src).catch(() => null);

export async function makeLeaderScenes(tex = {}, anims = {}) {
  const canvas = off(W, H);
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  const A = (k, a, d, tint) => (anims[k]?.[a]?.[d] || []).map((t) => sprite(t, tint));
  const prop = async (src, tint) => tinted(await loadAny(src), tint);
  const WARM = 'rgba(70,40,20,0.06)';
  const lead = async (key, dir) => sprite(tex[key]?.[dir], null) || tinted(await loadAny(`/assets/soldiers/${key}_${dir}.png`), null);
  const S = {
    vane: await lead('leader_vane', 'south'), hale: await lead('leader_hale', 'south'),
    hGuard: sprite(tex.hegemony?.south, WARM), cGuard: sprite(tex.concord?.south, WARM),
    hWalk: A('hegemony', 'walk', 'east', WARM), cWalk: A('concord', 'walk', 'east', WARM), hBack: A('hegemony', 'walk', 'west', WARM), cBack: A('concord', 'walk', 'west', WARM),
    hStand: sprite(tex.hegemony?.east, WARM), cStand: sprite(tex.concord?.east, WARM),
  };
  const R = {
    deskH: await prop(deskHegSrc), map: await prop(wallmapSrc), stove: await prop(stoveSrc), flagH: await prop(flagHegSrc), shelfH: await prop(shelfHegSrc),
    lampH: await prop(oillampSrc), portrait: await prop(portraitSrc), armH: await prop(armHegSrc),
    deskC: await prop(deskConSrc), flagC: await prop(flagConSrc), shelfC: await prop(shelfConSrc), globe: await prop(globeSrc), ballot: await prop(ballotSrc), fern: await prop(fernSrc),
    lampC: await prop(desklampSrc), armC: await prop(armConSrc),
  };
  const feet = new Map();
  const at = (arr, t, fps) => (arr?.length ? arr[Math.floor(t * fps) % arr.length] : null);
  const put = (c, cx, foot, flip = false) => {
    if (!c) return;
    if (!feet.has(c)) feet.set(c, footOf(c));
    const x = Math.round(cx - c.width / 2), y = Math.round(foot - feet.get(c));
    if (flip) { g.save(); g.translate(x + c.width, y); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore(); } else g.drawImage(c, x, y);
  };
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const glow = (x, y, r, a, rgb) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const field = (y0, y1, cols, f) => { for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) { const v = clamp(f(x, y)) * 0.999; const u = v * (cols.length - 1); const i = Math.floor(u); px(u - i > by(x, y) ? cols[Math.min(cols.length - 1, i + 1)] : cols[i], x, y); } };
  const floorPlanks = (y0, c0, c1, c2, seed) => { for (let y = y0; y < H; y++) for (let x = 0; x < W; x++) { const pl = (x / 9) | 0, n = hash(pl, (y >> 4) + pl, seed); px(x % 9 === 0 ? P.ink : n < 0.33 ? c0 : n < 0.66 ? c1 : c2, x, y); } };
  const vignette = (a) => { const gr = g.createRadialGradient(W / 2, H * 0.55, 30, W / 2, H * 0.55, 100); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
  const rug = (x0, y0, x1, y1, base, edge) => { px(P.ink, x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2); px(edge, x0, y0, x1 - x0, y1 - y0); px(base, x0 + 2, y0 + 2, x1 - x0 - 4, y1 - y0 - 4); for (let x = x0 + 4; x < x1 - 4; x += 4) px(edge, x, y0 + 4, 1, y1 - y0 - 8); };

  // posel: přijde po podlaze zleva k stolu, předá hlášení a zůstane stát (zády k nám nikdy; chůze vpravo, pak stoj bokem)
  const courier = (t, walk, stand, back, foot, stop, x0, x1) => {
    if (t < 1.2) return;
    if (t < stop) { put(at(walk, t, 7), x0 + (x1 - x0) * clamp((t - 1.2) / (stop - 1.2)), foot); return; }
    if (t < stop + 1.4) { put(stand, x1, foot); return; }
    put(at(back, t, 7), x1 - (x1 - x0) * clamp((t - stop - 1.4) / (stop - 1.2)), foot); // hlášení předáno, posel odchází zpět
  };

  // výhled z okna: obrysy střech a komínů, svítící okna, kouř (hotové okno už není jen zeď)
  const skyline = (x0, y0, w, h, seed, lit) => {
    let x = x0;
    while (x < x0 + w) {
      const bw = 4 + Math.floor(hash(x, seed, 5) * 5), bh = 8 + Math.floor(hash(x, seed, 6) * 16);
      const ww = Math.min(bw, x0 + w - x);
      px(hash(x, seed, 7) > 0.5 ? P.ink : P.dark, x, y0 + h - bh, ww, bh);
      for (let yy = y0 + h - bh + 2; yy < y0 + h - 2; yy += 3) for (let xx = x + 1; xx < x + ww - 1; xx += 2) if (hash(xx, yy, seed) > 0.78) px(lit, xx, yy, 1, 1);
      if (hash(x, seed, 8) > 0.6) px(P.ink, x + 1, y0 + h - bh - 3, 1, 3);
      x += ww;
    }
  };
  const scenes = {
    hegHQ(t) {
      // zdi: tmavá ocel, dole dřevěný obklad; okno s nocí uprostřed, mapa vlevo, portrét vpravo
      field(0, 106, [P.ink, P.water, P.mud0, P.water], (x, y) => 0.18 + 0.16 * hash(x >> 2, y >> 1, 33) + 0.1 * (y / 106));
      for (let y = 78; y < 106; y++) for (let x = 0; x < W; x++) px((y === 78) ? P.mud3 : (x % 8 === 0 ? P.ink : (y > 90 ? P.mud1 : P.mud0)), x, y);
      px(P.ink, 0, 106, W, 2);
      floorPlanks(108, P.mud1, P.mud2, P.mud0, 61);
      px(P.ink, 33, 12, 24, 52); px(P.navy, 34, 13, 22, 50); for (let k = 0; k < 14; k++) px(P.pale, 36 + Math.floor(hash(k, 1, 8) * 18), 15 + Math.floor(hash(k, 2, 8) * 40), 1, 1);
      skyline(34, 13, 22, 50, 3, P.gold); px(P.yellow, 38, 22, 1, 1); for (let k = 0; k < 3; k++) px(P.fire, 40 + k * 6, 40 - (k % 2) * 3, 2, 1);
      px(P.ink, 44, 13, 1, 50); px(P.ink, 34, 38, 22, 1); px(P.mud3, 33, 64, 24, 2); glow(45, 40, 34, 0.12 + 0.02 * Math.sin(t * 1.3), '150,170,220');
      g.drawImage(R.map, 8, 26); g.drawImage(R.portrait, 68, 30);
      // pruh vlajky + kamna + police (zadní věci stojí na linii podlahy)
      put(R.shelfH, 74, 108); put(R.stove, 14, 112);
      glow(14, 104, 22 + 2 * Math.sin(t * 9), 0.22 + 0.04 * Math.sin(t * 11), '217,120,50');
      // koberec a stůl: maršál stojí za stolem
      rug(18, 124, 72, 154, P.rust2, P.mud3);
      put(S.vane, 45, 126); put(R.deskH, 45, 134);
      put(R.lampH, 36, 118 + 1); glow(36, 114, 20, 0.34 + 0.04 * Math.sin(t * 13), '250,200,110');
      // strážní: dva stojí v popředí po stranách, nehybně
      put(S.hGuard, 9, 157); put(S.hGuard, 81, 157, true);
      vignette(0.55);
      g.fillStyle = 'rgba(70,60,50,0.05)'; g.fillRect(0, 0, W, H);
    },
    conHall(t) {
      // síň ligy: olivová tapeta s pruhy, vysoké okno se záclonami, dřevěný obklad; police po stranách, vlajka s hvězdou, globus, urna, kapradina
      field(0, 106, [P.olive4, P.olive2, P.olive4], (x, y) => 0.25 + 0.28 * ((x % 8) < 4 ? 1 : 0) + 0.08 * hash(x >> 2, y >> 1, 37));
      for (let y = 80; y < 106; y++) for (let x = 0; x < W; x++) px(y === 80 ? P.olive3 : (x % 8 === 0 ? P.ink : (y > 92 ? P.mud1 : P.mud0)), x, y);
      px(P.ink, 0, 106, W, 2);
      floorPlanks(108, P.mud2, P.mud1, P.mud3, 71);
      px(P.ink, 31, 8, 28, 62); px(P.water, 32, 9, 26, 60); field(9, 69, [P.water, P.dusk, P.pale], (x, y) => 0.1 + 0.55 * ((69 - y) / 60) * (0.8 + 0.2 * hash(x, y, 4)));
      skyline(32, 9, 26, 60, 9, P.yellow); px(P.pale, 36, 16, 3, 3); px(P.dusk, 37, 16, 1, 3); // měsíc
      px(P.ink, 46, 24, 7, 1); px(P.ink, 48, 22, 3, 1); px(P.ink, 47, 25, 1, 1); px(P.ink, 52, 25, 1, 1); // Concord letadlo nad městem
      px(P.ink, 44, 9, 2, 60); px(P.ink, 32, 36, 26, 2); px(P.mud3, 30, 70, 30, 2);
      for (const [cx2, dir] of [[31, 1], [59, -1]]) for (let y = 9; y < 70; y++) { const w = 4 + Math.floor(2 * Math.sin(y / 5)); px(y % 5 ? P.rust : P.rust2, cx2 - (dir > 0 ? 0 : w), y, w, 1); }
      glow(45, 40, 36, 0.14, '180,200,230');
      put(R.shelfC, 14, 108); put(R.shelfC, 76, 108); put(R.globe, 61, 114); put(R.fern, 82, 122);
      rug(18, 124, 72, 154, P.olive2, P.mud3);
      put(S.hale, 45, 126); put(R.deskC, 45, 134);
      put(R.lampC, 55, 119); glow(55, 114, 20, 0.34 + 0.04 * Math.sin(t * 12), '220,230,150');
      put(R.ballot, 74, 150);
      put(S.cGuard, 9, 157); put(S.cGuard, 81, 157, true);
      vignette(0.5);
      g.fillStyle = 'rgba(60,70,40,0.05)'; g.fillRect(0, 0, W, H);
    },
    press(t) {
      // tiskárna v noci: tmavé cihly, lampa, stoh novin na stole, válec lisu; slouží jako pozadí pro kartu Gazette
      field(0, 160, [P.ink, P.dark, P.mud0], (x, y) => 0.15 + 0.3 * hash(x >> 3, y >> 2, 91) * 0.6 + 0.1 * (y / 160));
      for (let y = 6; y < 120; y += 6) px(P.ink, 0, y, W, 1);
      for (let y = 0; y < 120; y += 6) for (let x = ((y / 6) % 2) * 6; x < W; x += 12) px(P.ink, x, y, 1, 6);
      floorPlanks(124, P.mud1, P.mud0, P.mud2, 83);
      px(P.ink, 0, 124, W, 2);
      px(P.ink, 8, 90, 74, 30); px(P.mud0, 9, 91, 72, 28); px(P.steel, 14, 96, 62, 6); px(P.grey, 14, 96, 62, 1); // lis
      for (let k = 0; k < 7; k++) px(P.mud3, 18 + k * 9, 104, 6, 12);
      const roll = (t * 18) % 9; for (let k = -1; k < 8; k++) px(P.ink, 18 + k * 9 + roll, 103, 1, 14);
      put(R.deskH, 62, 148); put(R.lampH, 52, 135); glow(52, 130, 34, 0.36 + 0.04 * Math.sin(t * 12), '250,200,110');
      for (let k = 0; k < 6; k++) { px(P.ink, 70 - k % 2, 136 - k * 2, 14, 3); px(P.white, 71 - k % 2, 136 - k * 2, 12, 2); }
      vignette(0.55);
    },
  };
  return { canvas, draw(name, t) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; scenes[name]?.(Math.max(0, t)); } };
}
export { P, hash, by, clamp, sprite, tinted, footOf, loadAny };
