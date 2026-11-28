// Filmová scéna Day reelu Day 19 (28. 11. 2026): „widow“, ranní mráz, úvodní záběr pod titulkem dne. Karel Pavla (odstřelovač Concordu) a tři helmy na tyčích; odstřelovačka na druhé straně
// (muži jí říkají Widow) trefí všechny tři, Karel sleduje, odkud střílí. Pravidla (CLAUDE.md): měřítko 1:1 jako hra (voják 19×30 px), terén a obloha v kódu s ditheringem, žádná průhlednost postav.
import { off } from './cinema.js';
import { loadImage } from './assets.js';
import barrSrc from '../../art/cine/prop_barricade.png';
import cratesSrc from '../../art/cine/prop_ammo_crates.png';

let W = 90, H = 160;
const SIZE = { widow: [90, 160] };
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

export async function makeFront19Scenes(tex = {}, anims = {}) {
  const canvas = off(W, H);
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  const A = (k, a, d, tint) => (anims[k]?.[a]?.[d] || []).map((t) => sprite(t, tint));
  const prop = async (src, tint) => tinted(await loadAny(src), tint);
  const DAWN = 'rgba(120,80,70,0.07)', FROST = 'rgba(150,170,200,0.10)';
  const COLD = 'rgba(140,160,200,0.08)';
  const S = { north: sprite(tex.concord_sniper?.north, COLD), fireN: A('concord_sniper', 'fire', 'north', COLD), standN: sprite(tex.concord?.north, COLD) };
  const R = { barr: await prop(barrSrc, COLD), crates: await prop(cratesSrc, COLD) };
  const feet = new Map();
  const put = (c, cx, foot, flip = false) => {
    if (!c) return;
    if (!feet.has(c)) feet.set(c, footOf(c));
    const x = Math.round(cx - c.width / 2), y = Math.round(foot - feet.get(c));
    if (flip) { g.save(); g.translate(x + c.width, y); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore(); } else g.drawImage(c, x, y);
  };
  const tl = (c, x, y) => { if (c) g.drawImage(c, Math.round(x), Math.round(y)); };
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const glow = (x, y, r, a, rgb) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const field = (y0, y1, cols, f) => { for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) { const v = clamp(f(x, y)) * 0.999; const u = v * (cols.length - 1); const i = Math.floor(u); px(u - i > by(x, y) ? cols[Math.min(cols.length - 1, i + 1)] : cols[i], x, y); } };
  // helma na tyči (1:1: helma ~26 cm = 5 px; tyč 1,3 m = 22 px); čitelná: obrys, světlá ocel, rezavý pruh; po zásahu díra a škubnutí
  const helmet = (cx, topY, hit, shake) => {
    const x = Math.round(cx + shake);
    px(P.ink, cx - 1, topY + 5, 3, 26); px(P.mud3, cx, topY + 5, 1, 26);                                         // tyč
    // kupole: řádky 5, 7, 9 px, okraj 11 px (ocel, světlý odlesk nahoře, rezavý pruh)
    px(P.ink, x - 3, topY - 1, 7, 1); px(P.ink, x - 4, topY, 9, 1); px(P.ink, x - 5, topY + 1, 11, 2); px(P.ink, x - 6, topY + 3, 13, 2);
    px(P.steel, x - 2, topY, 5, 1); px(P.steel, x - 3, topY + 1, 7, 1); px(P.steel, x - 4, topY + 2, 9, 1); px(P.pale, x - 2, topY, 3, 1); px(P.grey, x - 3, topY + 1, 3, 1);
    px(P.steel, x - 5, topY + 3, 11, 1); px(P.rust, x - 5, topY + 4, 11, 1);
    if (hit) { px(P.ink, x, topY + 1, 3, 3); px(P.rust2, x + 1, topY + 2, 1, 1); }
  };
  const scenes = {
    widow(t, o = {}) {
      const w = t - (o.w ?? 7);                         // čas od začátku věty o Widow (první helma vyjede po 1,5 s)
      // ranní mráz: pastelová obloha, silueta statku vpravo (okno, ze kterého se střílí), zmrzlá země, drát, pytlový parapet, zákop s prkny
      field(0, 76, ['#2a3138', '#4b4560', '#8a9295', '#c4b8a0', '#e3d9c3'], (x, y) => y / 76);
      glow(24, 70, 40, 0.45, '240,200,160');
      for (let x = 0; x < W; x++) { const h = 3 + Math.floor(3 * hash(x >> 3, 6, 9)); for (let y = 76 - h; y < 80; y++) px(P.dusk, x, y); } // vzdálený obzor
      // zničený statek vpravo: zdi, rozbitá sedlová střecha, okno (odtud se střílí)
      px(P.ink, 54, 56, 32, 24); px(P.mud1, 55, 57, 30, 23); for (let y = 57; y < 80; y++) for (let x = 55; x < 85; x++) if (hash(x, y >> 1, 12) < 0.22) px(P.mud2, x, y);
      // sedlová střecha: vyplněná trojúhelníková plocha (taškové řady, tmavé spáry), obrys, prasklina vpravo; žádná průhlednost
      for (let r = 0; r < 16; r++) { const y = 55 - r, xl = 54 + r, xr = 85 - r; for (let x = xl; x <= xr; x++) { const row = (y >> 1) & 1, tile = ((x + row * 2) % 4) === 0; px(tile ? P.ink : (hash(x, y, 4) < 0.35 ? P.rust2 : P.rust), x, y); } px(P.ink, xl, y, 1, 1); px(P.ink, xr, y, 1, 1); }
      px(P.ink, 69, 39, 2, 1); px(P.ink, 54, 56, 32, 1);
      px(P.mud0, 76, 49, 3, 2); px(P.ink, 77, 48, 2, 1);                                                                 // díra od granátu v pravé straně střechy (tmavá, ne průhledná)
      px(P.ink, 68, 64, 7, 8); px(P.dark, 69, 65, 5, 6); px(P.ink, 71, 65, 1, 6);                                // okno
      field(80, 112, [P.mud1, P.mud2, P.sand, P.pale], (x, y) => 0.2 + 0.55 * ((y - 80) / 32) + 0.15 * hash(x >> 1, y >> 1, 21)); // zmrzlá země
      for (let k = 0; k < 40; k++) px(P.white, Math.floor(hash(k, 3, 8) * W), 82 + Math.floor(hash(k, 4, 8) * 28));
      for (let x = 10; x < W; x += 24) { px(P.ink, x, 90, 1, 7); px(P.steel, x - 3, 92, 7, 1); }   // pár kůlů drátu daleko
      // parapet z pytlů a zákop
      tl(R.barr, -4, 104); tl(R.barr, 32, 104); tl(R.barr, 68, 104);
      for (let y = 124; y < 160; y++) for (let x = 0; x < W; x++) { const pl = Math.floor(x / 9), seam = x % 9 === 0, n = hash(pl, (y >> 3) + pl, 41) * 0.5; px(seam ? P.ink : [P.mud0, P.mud1, P.mud2][Math.min(2, Math.floor(n * 3))], x, y); }
      px(P.ink, 0, 122, W, 2);
      // tři helmy na tyčích: každá vyjede (1,5 s, 4,2 s, 6,9 s), po 1,2 s přijde výstřel z okna, helma se trhne a má díru
      const starts = [1.5, 4.2, 6.9], xs = [16, 38, 60];
      let flash = 0;
      starts.forEach((s0, i) => {
        if (w < s0) return;
        const up = clamp((w - s0) / 0.5), hitT = s0 + 1.2, hit = w >= hitT;
        const topY = 104 - 14 * up + (1 - up) * 14;      // vyjíždí nad parapet (konečně vrchol helmy y≈90)
        const shake = hit && w < hitT + 0.35 ? (Math.floor(w * 30) % 2 ? 2 : -2) : 0;
        if (w >= hitT && w < hitT + 0.2) flash = 1;
        helmet(xs[i], topY, hit, shake);
      });
      if (flash) { px(P.yellow, 70, 66, 3, 3); px(P.white, 71, 67, 1, 1); glow(71, 67, 10, 0.7, '250,230,150'); }
      // Karel (odstřelovač Concordu) stojí vpravo v zákopu a sleduje okno; po třetím výstřelu zamíří a objeví se kříž na okně
      put(w > 9.4 ? (S.fireN[0] || S.north) : S.north, 76, 150);
      if (w > 8.6) { px(P.rust, 66, 63, 1, 10); px(P.rust, 76, 63, 1, 10); px(P.rust, 67, 62, 9, 1); px(P.rust, 67, 73, 9, 1); }
      // dech
      for (let k = 0; k < 3; k++) { const u = (t * 0.6 + k * 0.33) % 1; g.fillStyle = `rgba(227,217,195,${0.4 * (1 - u)})`; g.fillRect(Math.round(78 + u * 3), Math.round(128 - u * 7), 2, 1); }
      g.fillStyle = 'rgba(150,170,200,0.06)'; g.fillRect(0, 0, W, H);
    },
  };
  return { canvas, draw(name, t, o) { const sz = SIZE[name] || [90, 160]; if (canvas.width !== sz[0]) { canvas.width = sz[0]; canvas.height = sz[1]; } W = sz[0]; H = sz[1]; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; scenes[name]?.(Math.max(0, t), o); } };
}
