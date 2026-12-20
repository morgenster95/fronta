// Scéna „polní pošta“ pro Day reel Day 41 (20. 12. 2026): sklad balíčků pro frontu, kreslený v kódu v pixelové mřížce hry (plátno 135×240, ×8), paleta Trench-24 s ditheringem.
// Místnost s prkennou stěnou, okno se sněhem, lampa, police s balíčky, pult; za pultem stojí voják ze hry (idle, 1:1), na pult padají balíčky (jeden za každého nováčka).
import { off } from './cinema.js';
import { loadImage } from './assets.js';

const W = 135, H = 240;
const P = { ink: '#0e0d0c', dark: '#1c1a17', mud0: '#2b2722', mud1: '#3d3730', mud2: '#524a3f', mud3: '#6b6152', sand: '#857a68', bone: '#a39782', pale: '#c4b8a0', white: '#e3d9c3',
  steel: '#666d70', grey: '#8a9295', rust: '#7e3b2a', fire: '#a85a36', gold: '#d98f3f', yellow: '#c9c26a', olive: '#6f7148' };
const B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const by = (x, y) => (B[y & 3][x & 3] + 0.5) / 16;
const hash = (x, y, s = 0) => { let n = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (u) => u * u * (3 - 2 * u);
const load = (s) => loadImage(s).catch(() => null);
const toCanvas = (img) => { if (!img) return null; const o = off(img.width, img.height); o.getContext('2d').drawImage(img, 0, 0); return o; };
function footOf(c) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let y = c.height - 1; y >= 0; y--) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 40) return y + 1; return c.height; }

export async function makePostScenes() {
  const art = off(W, H), g = art.getContext('2d');
  g.imageSmoothingEnabled = false;
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const idle = {};
  for (const f of ['hegemony', 'concord']) idle[f] = (await Promise.all([...Array(8).keys()].map((i) => load(`/assets/soldiers/${f}@idle_south_${i}.png`)))).filter(Boolean).map(toCanvas);
  const feet = new Map();

  // balíček 14×10 px (hnědý papír, provázek, štítek), stejný vzhled jako ve scéně share1
  const parcel = (x, y, v = 0) => {
    px(P.ink, x, y, 14, 10);
    px(P.bone, x + 1, y + 1, 12, 8); px(P.pale, x + 1, y + 1, 12, 1); px(P.pale, x + 1, y + 1, 1, 8);
    px(P.sand, x + 1, y + 8, 12, 1); px(P.sand, x + 12, y + 2, 1, 7); px(P.mud3, x + 10, y + 3, 2, 4);
    px(P.rust, x + 6, y + 1, 1, 8); px(P.rust, x + 1, y + 4, 12, 1); px(P.fire, x + 6, y + 4, 1, 1);
    if (v % 2) { px(P.white, x + 2, y + 2, 3, 2); px(P.ink, x + 3, y + 3, 1, 1); } else { px(P.white, x + 8, y + 5, 3, 2); px(P.ink, x + 9, y + 6, 1, 1); }
    px(P.gold, x + 6, y + 0, 1, 1);
  };
  const FLAKES = [...Array(46).keys()].map((n) => [hash(n, 3, 11) * 38, hash(n, 5, 12) * 40, 5 + hash(n, 7, 13) * 8]);

  // side 0 = Hegemonie, 1 = Concord; o.drops = časy dopadu balíčků (s), o.clerk = nastoupí voják za pultem
  const post = (t, side, o = {}) => {
    const drops = o.drops || [];
    // stěna: vodorovná prkna s ditheringem
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const row = (y / 9) | 0, seam = y % 9 === 0;
      let c = seam ? P.mud0 : (hash(row, x >> 4, 21) > 0.5 ? P.mud1 : P.mud2);
      if (!seam && by(x, y) < 0.16 && hash(x, y, 22) > 0.55) c = P.mud0;
      if (y > 165) c = by(x, y) < 0.5 + 0.2 * hash(x >> 2, y >> 2, 23) ? P.mud0 : P.dark; // podlaha, tmavá
      px(c, x, y);
    }
    // okno se sněžením (vlevo pro Hegemonii, vpravo pro Concord)
    const wx = side === 0 ? 12 : 85, wy = 36;
    px(P.ink, wx - 2, wy - 2, 42, 46); px(P.mud3, wx - 1, wy - 1, 40, 44);
    for (let y = 0; y < 40; y++) for (let x = 0; x < 38; x++) {
      const u = y / 40, c = by(x, y) < u ? [P.mud2, P.steel] : [P.dark, P.mud0];
      px(by(x, y) < u * 0.9 + 0.1 ? (u > 0.6 ? P.steel : P.mud1) : P.mud0, wx + x, wy + y);
    }
    for (const [fx, fy, sp] of FLAKES) px(P.white, wx + ((fx + Math.sin(t * 0.9 + fx) * 2 + 38) % 38), wy + ((fy + t * sp) % 40));
    px(P.ink, wx + 18, wy, 2, 40); px(P.ink, wx, wy + 19, 38, 2); // rám
    px(P.white, wx - 2, wy + 44, 42, 2); px(P.pale, wx - 2, wy + 44, 42, 1); // sníh na parapetu
    // lampa na stropě: světelná zář v ditheringu
    const lx = 67, ly = 18, fl = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3);
    px(P.ink, lx, 0, 1, ly - 4); px(P.steel, lx - 3, ly - 4, 7, 2); px(P.mud3, lx - 4, ly - 2, 9, 7); px(P.yellow, lx - 3, ly - 1, 7, 5); px(P.white, lx - 1, ly, 3, 2);
    const im = g.getImageData(0, 0, W, H), dd = im.data, C2 = [0x52, 0x4a, 0x3f], C3 = [0x6b, 0x61, 0x52];
    for (let y = -34; y <= 70; y++) for (let x = -44; x <= 44; x++) {
      const d = Math.hypot(x * 0.9, y * 0.8) / 46; if (d >= 1) continue;
      const qx = lx + x, qy = ly + y; if (qx < 0 || qx >= W || qy < 0 || qy >= H) continue;
      if (by(qx, qy) < (1 - d) * 0.5 * fl) { const i = (qy * W + qx) * 4; if (dd[i] + dd[i + 1] + dd[i + 2] < 420) { const c = d < 0.5 ? C3 : C2; dd[i] = c[0]; dd[i + 1] = c[1]; dd[i + 2] = c[2]; } }
    }
    g.putImageData(im, 0, 0);
    // police s balíčky (u protější strany než okno), kolik jich je, roste s časem
    const sx = side === 0 ? 86 : 8, shown = 4 + Math.min(8, Math.floor(drops.filter((d) => t >= d).length * 2 + (t > 1 ? 2 : 0)));
    px(P.ink, sx - 3, 64, 46, 106); px(P.mud0, sx - 1, 66, 42, 102); px(P.mud3, sx - 3, 64, 2, 106); px(P.mud3, sx + 41, 64, 2, 106); px(P.mud3, sx - 3, 64, 46, 2);
    for (let r = 0; r < 3; r++) {
      const yy = 70 + r * 34;
      px(P.ink, sx - 1, yy + 12, 42, 4); px(P.mud3, sx, yy + 12, 40, 2); px(P.mud1, sx, yy + 14, 40, 1);
      for (let k = 0; k < 3; k++) { const n = r * 3 + k; if (n < shown - 4 || n < shown / 1.5) parcel(sx + 1 + k * 13, yy + 2, n); }
    }
    // voják za pultem: idle ze hry, 1:1; kreslí se před pultem, pult ho zakryje do pasu
    const f = side === 0 ? 'hegemony' : 'concord', frames = idle[f], cs = frames[(Math.floor(t * 6)) % frames.length];
    if (cs && (o.clerk ?? true)) { if (!feet.has(cs)) feet.set(cs, footOf(cs)); g.drawImage(cs, 67 - 16, Math.round(150 - feet.get(cs) + 2)); }
    // pult: prkna s kresbou, hrana světlá
    const cy = 148;
    px(P.ink, 6, cy - 2, 123, 4 + 28); px(P.mud3, 7, cy - 1, 121, 3); px(P.pale, 7, cy - 1, 121, 1); px(P.bone, 7, cy, 121, 1);
    for (let y = cy + 2; y < cy + 30; y++) for (let x = 7; x < 128; x++) { const pl = (x / 20) | 0, seam = x % 20 === 0; px(seam ? P.mud0 : (hash(pl, 3, 24) > 0.5 ? P.mud2 : P.mud1), x, y); }
    px(P.ink, 6, cy + 30, 123, 2);
    // pytel s poštou vlevo na pultu
    px(P.ink, 10, cy - 15, 20, 15); px(P.sand, 11, cy - 14, 18, 13); px(P.pale, 11, cy - 14, 18, 2); px(P.bone, 12, cy - 12, 3, 9); px(P.mud3, 11, cy - 3, 18, 2); px(P.rust, 15, cy - 15, 10, 2);
    // padající balíčky: z horního okraje na pult, hromádka roste
    drops.forEach((d, i) => {
      const k = clamp01((t - d) / 0.55), land = 36 + (i % 4) * 16, gx = 36 + (i * 17) % 60, stack = (i / 4) | 0;
      const y = k < 1 ? -14 + (cy - 10 - stack * 10 + 14) * ease(k) * ease(k) : cy - 9 - stack * 10;
      if (t >= d - 0.01 && k >= 0) parcel(gx + (i % 2) * 4, Math.round(Math.min(y, cy - 10 - stack * 10)), i + 1);
    });
    // vinětace
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((x - 67) / 80, (y - 110) / 150); if (d > 0.85 && by(x, y) < (d - 0.85) * 2.2) px(P.ink, x, y); }
  };
  return { art, post, W, H };
}
