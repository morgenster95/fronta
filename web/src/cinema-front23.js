// Filmové scény Day reelu Day 23 (2. 12. 2026): den po plynu. Kreslené v kódu, sprity a rekvizity ze hry 1:1 (voják 19×30 px), žádná okna.
//  • burial   – pohřeb ve sněhu (135×240): řada přikrytých těl, dva medici nesou nosítka, hrobník kope, v dálce řady křížů, padá sníh
//  • rally    – generál promlouvá k mužům u hrobů (90×160): strana 1 = Hale a Concord, strana 0 = von Brandt a Hegemonie; muži zády s pokleslými hlavami, před nimi řady křížů
//  • barracks – vyčerpaní vojáci v krytu (90×160): kamna, pryčny, voják zahřívá ruce, druhý sedí s maskou na kolenou, třetí spí
import { off } from './cinema.js';
import { P, hash, by, clamp, sprite, loadAny } from './cinema-leaders.js';
import crossSrc from '../../art/cine/prop_stone_cross.png';
import stretcherSrc from '../../art/cine/prop_stretcher.png';
import stoveSrc from '../../art/cine/prop_stove.png';
import bunkSrc from '../../art/cine/prop_bunk.png';
import lampSrc from '../../art/cine/prop_oillamp.png';
import corpseConSrc from '../../art/cine/corpse_con_back.png';
import corpseHegSrc from '../../art/cine/corpse_heg_back.png';

export async function makeFront23Scenes(tex = {}, anims = {}) {
  const canvas = off(90, 160);
  let g = canvas.getContext('2d'), W = 90, H = 160;
  const size = (w, h) => { if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } W = w; H = h; g = canvas.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; };
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const glow = (x, y, r, a, rgb) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const field = (x0, y0, x1, y1, cols, f) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const v = clamp(f(x, y)) * 0.999, u = v * (cols.length - 1), i = Math.floor(u); px(u - i > by(x, y) ? cols[Math.min(cols.length - 1, i + 1)] : cols[i], x, y); } };
  const vignette = (a) => { const gr = g.createRadialGradient(W / 2, H * 0.55, W * 0.3, W / 2, H * 0.55, W * 1.1); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
  const S = async (k, d) => sprite(tex[k]?.[d], null) || (await loadAny(`/assets/soldiers/${k}_${d}.png`).then((i) => { if (!i) return null; const c = off(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); return c; }));
  const A = (k, a, d) => (anims[k]?.[a]?.[d] || []).map((t) => sprite(t, null)).filter(Boolean);
  const feet = new Map();
  const footOf = (c) => { if (!feet.has(c)) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let f = c.height; for (let y = c.height - 1; y >= 0; y--) { let hit = false; for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) { hit = true; break; } if (hit) { f = y + 1; break; } } feet.set(c, f); } return feet.get(c); };
  const put = (c, cx, foot) => { if (c) g.drawImage(c, Math.round(cx - c.width / 2), Math.round(foot - footOf(c))); };
  const at = (arr, t, fps) => (arr?.length ? arr[Math.floor(t * fps) % arr.length] : null);
  const R = { cross: await loadAny(crossSrc), stretcher: await loadAny(stretcherSrc), stove: await loadAny(stoveSrc), bunk: await loadAny(bunkSrc), lamp: await loadAny(lampSrc), corpseC: await loadAny(corpseConSrc), corpseH: await loadAny(corpseHegSrc) };
  const sp = { conN: await S('concord', 'north'), hegN: await S('hegemony', 'north'), con: await S('concord', 'south'), heg: await S('hegemony', 'south'), hale: await S('leader_hale', 'south'), vane: await S('leader_vane', 'south'),
    medicW: A('concord_medic', 'walk', 'west'), medicHW: A('hegemony_medic', 'walk', 'west'), work: A('concord', 'work', 'east'), workH: A('hegemony', 'work', 'west'),
    warmC: A('concord', 'warmhands', 'south'), warmH: A('hegemony', 'warmhands', 'south'), smokeC: A('concord', 'smoke', 'south'), sitC: A('concord', 'sit-wounded', 'south'), sitH: A('hegemony', 'sit-wounded', 'south') };
  const mask = (x, y) => { px(P.ink, x, y, 7, 6); px(P.olive, x + 1, y, 5, 5); px(P.pale, x + 1, y + 1, 2, 2); px(P.pale, x + 4, y + 1, 2, 2); px(P.navy, x + 2, y + 2, 1, 1); px(P.navy, x + 5, y + 2, 1, 1); px(P.grey, x + 2, y + 4, 3, 2); };
  const snow = (t, n, sp2 = 16) => { for (let k = 0; k < n; k++) px(P.white, Math.round((hash(k, 1, 8) * W + t * 3) % W), Math.round((hash(k, 2, 8) * H + t * sp2) % H), 1, 1); };

  const scenes = {
    // ---- pohřeb ve sněhu (135×240) ----
    burial(t) {
      size(135, 240);
      field(0, 0, W, 78, [P.dark, P.mud0, P.steel, P.grey], (x, y) => 0.1 + 0.85 * (y / 78) ** 1.3 + 0.05 * hash(x >> 2, y >> 1, 3));            // šedé ráno
      for (let x = 0; x < W; x++) { const h = 6 + Math.floor(hash(x >> 2, 4, 6) * 7); px(P.ink, x, 78 - h, 1, h); }
      field(0, 78, W, H, [P.white, P.pale, P.bone, P.sand], (x, y) => 0.12 + 0.3 * hash(x >> 2, y >> 2, 5) + 0.12 * ((y - 78) / 160));
      // řady křížů v dálce a bližší kamenné kříže
      for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) { const x = 10 + k * 14 + (r % 2) * 7, y = 84 + r * 8; px(P.mud2, x, y, 1, 7); px(P.mud2, x - 2, y + 1, 5, 1); px(P.white, x - 1, y + 2, 1, 1); }
      if (R.cross) { g.drawImage(R.cross, 104, 96); g.drawImage(R.cross, 4, 100); }
      // otevřený hrob a hrobník (práce ze hry)
      px(P.ink, 40, 140, 44, 14); px(P.mud0, 41, 141, 42, 12); px(P.mud1, 38, 138, 48, 3); px(P.mud2, 84, 142, 6, 10);
      put(at(sp.work, t, 4), 62, 142);
      // nosítka s tělem přecházejí zprava doleva, dva medici
      const u = (t * 0.12) % 1, nx = 150 - 170 * u;
      if (R.stretcher) g.drawImage(R.stretcher, Math.round(nx - 24), 116);
      put(at(sp.medicW, t, 4), nx + 14, 136); put(at(sp.medicW, t + 0.3, 4), nx - 14, 136);
      // řada přikrytých těl (sprity ze hry) čeká na pohřeb, dole nad titulky
      [[4, 'corpseC'], [46, 'corpseH'], [88, 'corpseC']].forEach(([x, k]) => { if (R[k]) g.drawImage(R[k], x, 160); });
      [[22, 'corpseH'], [66, 'corpseC']].forEach(([x, k]) => { if (R[k]) g.drawImage(R[k], x, 184); });
      snow(t, 70);
      vignette(0.5);
    },
    // ---- generál před muži u hrobů (90×160); side 1 = Hale / Concord, 0 = von Brandt / Hegemonie ----
    rally(t, side = 1) {
      size(90, 160);
      field(0, 0, W, 78, side ? [P.dark, P.olive4, P.olive2, P.mud3] : [P.dark, P.mud0, P.steel, P.grey], (x, y) => 0.1 + 0.85 * (y / 78) ** 1.4 + 0.05 * hash(x >> 2, y >> 1, 3));
      for (let x = 0; x < W; x++) { const h = 5 + Math.floor(hash(x >> 2, 4, 6) * 6); px(P.ink, x, 78 - h, 1, h); }
      field(0, 78, W, H, [P.white, P.pale, P.bone, P.sand], (x, y) => 0.12 + 0.3 * hash(x >> 2, y >> 2, 5) + 0.15 * ((y - 78) / 82));
      // řady křížů (hřbitov) před i za generálem
      for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) { const x = 6 + k * 13 + (r % 2) * 6, y = 84 + r * 8; px(P.mud2, x, y, 1, 8); px(P.mud2, x - 2, y + 2, 5, 1); px(P.white, x, y + 3, 1, 1); }
      if (R.cross) { g.drawImage(R.cross, 4, 94); g.drawImage(R.cross, 64, 94); }
      put(side ? sp.hale : sp.vane, 45, 112 + (Math.floor(t * 3) % 2 ? 1 : 0)); // generál promlouvá (lehce pokyvuje)
      // muži zády k nám s pokleslými hlavami, řada vpředu
      const back = side ? sp.conN : sp.hegN;
      [12, 26, 40, 54, 68, 80].forEach((x, i) => put(back, x, 152 + (i % 2) * 3));
      snow(t, 60);
      vignette(0.5);
    },
    // ---- vyčerpaní vojáci v krytu (90×160) ----
    barracks(t) {
      size(90, 160);
      field(0, 0, W, 106, [P.dark, P.mud0, P.dark], (x, y) => 0.22 + 0.24 * ((y % 9) < 1 ? 0 : 1) * hash(x >> 3, (y / 9) | 0, 81) + 0.06 * hash(x >> 1, y >> 1, 8));
      for (let y = 0; y < 106; y += 9) px(P.mud2, 0, y, W, 1);
      for (let x = 10; x < W; x += 28) px(P.mud3, x, 0, 3, 106);
      px(P.ink, 0, 106, W, 2);
      for (let y = 108; y < H; y++) for (let x = 0; x < W; x++) { const pl = (x / 9) | 0, n = hash(pl, (y >> 4) + pl, 91); px(x % 9 === 0 ? P.ink : n < 0.33 ? P.mud1 : n < 0.66 ? P.mud0 : P.mud2, x, y); }
      if (R.bunk) g.drawImage(R.bunk, 4, 82);
      if (R.stove) g.drawImage(R.stove, 66, 84);
      glow(75, 100, 30 + 2 * Math.sin(t * 8), 0.30, '217,120,50');
      // spící voják na spodní pryčně (jen přikrývka a helma), dva vojáci u kamen: jeden zahřívá ruce, druhý sedí s maskou na kolenou
      px(P.olive2, 8, 108, 24, 6); px(P.olive, 8, 108, 24, 2); px(P.steel, 8, 105, 6, 4);
      put(at(sp.warmC, t, 3), 56, 140);
      put(at(sp.sitC, t, 1) || sp.con, 30, 146);
      mask(28, 138);                                                         // maska leží na kolenou sedícího
      put(sp.heg, 12, 150);                                                  // třetí s maskou v ruce
      mask(14, 142);
      if (R.lamp) g.drawImage(R.lamp, 44, 88); glow(45, 90, 30 + 2 * Math.sin(t * 11), 0.22, '250,200,110');
      vignette(0.6);
    },
  };
  return { canvas, draw(name, t, arg) { scenes[name]?.(Math.max(0, t), arg); } };
}
