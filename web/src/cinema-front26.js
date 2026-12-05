// Filmové scény Day reelu Day 26 (5. 12. 2026). Kreslené v kódu, sprity ze hry 1:1 (voják 19×30 px).
//  • plan  – inženýři v lomu (90×160): břidlicová tabule na stojanu, křídou plán tunelu pod nepřátelský zákop, lampa, dva ženisti
//  • night – noční raid (135×240): země nikoho, drát, světlice, plazící se raideři obou stran, záblesky střelby
import { off } from './cinema.js';
import { P, hash, by, clamp, sprite, loadAny } from './cinema-leaders.js';
import lanternSrc from '../../art/cine/prop_lantern_post.png';
import cratesSrc from '../../art/cine/prop_crates_s.png';

export async function makeFront26Scenes(tex = {}, anims = {}) {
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
  const at = (arr, t, fps, off0 = 0) => (arr?.length ? arr[Math.floor(t * fps + off0) % arr.length] : null);
  const toCanvas = async (src) => { const i = await loadAny(src); if (!i) return null; const c = off(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); return c; };

  const R = { lantern: await loadAny(lanternSrc), crates: await loadAny(cratesSrc) };
  const sp = { hegS: await S('hegemony', 'south'), hegE: await S('hegemony', 'east'), sapS: await S('hegemony_sapper', 'south'), sapE: await S('hegemony_sapper', 'east'),
    crH: A('hegemony', 'crawl', 'south'), crC: A('concord', 'crawl', 'north'), fireH: A('hegemony', 'fire', 'south'), fireC: A('concord', 'fire', 'north') };

  const scenes = {
    // ---- plán v lomu (90×160): tabule s křídovým plánem ----
    plan(t) {
      size(90, 160);
      field(0, 0, W, 104, [P.mud3, P.mud2, P.sand, P.mud3], (x, y) => 0.25 + 0.3 * (y / 104) + 0.08 * hash(x >> 2, y >> 1, 21));
      for (let x = 0; x < W; x += 9) { px(P.ink, x, 0, 1, 104); px(P.mud1, x + 1, 0, 1, 104); }                       // prkna zadní stěny
      for (let y = 18; y < 104; y += 22) px(P.ink, 0, y, W, 1);
      field(0, 104, W, H, [P.mud1, P.mud2, P.mud1], (x, y) => 0.3 + 0.3 * hash(x >> 1, y >> 1, 22) + 0.1 * Math.sin(y / 6));
      px(P.ink, 0, 104, W, 2);
      // stojan a břidlicová tabule (cca 1,2 × 0,9 m ≈ 21×16 px, zvětšeno kvůli čitelnosti na videu: tabule 44×36)
      const bx = 22, by0 = 44;
      px(P.ink, bx - 2, by0 - 2, 48, 40); px(P.mud3, bx - 1, by0 - 1, 46, 38); px(P.ink, bx + 1, by0 + 1, 42, 34); px(P.dark, bx + 2, by0 + 2, 40, 32);
      px(P.ink, bx + 4, by0 + 38, 3, 30); px(P.ink, bx + 36, by0 + 38, 3, 30); px(P.mud3, bx + 5, by0 + 38, 1, 30); px(P.mud3, bx + 37, by0 + 38, 1, 30);
      const u = clamp((t - 0.4) / 5);
      // křídou: lom (kopec vlevo), nepřátelský zákop (čára s křížky vpravo), tunel (čárkovaně se prodlužuje)
      for (let k = 0; k < 7; k++) px(P.pale, bx + 5 + k, by0 + 22 - Math.round(Math.sin(k / 6 * Math.PI) * 9), 1, 1 + (k % 2));
      px(P.pale, bx + 4, by0 + 22, 9, 1); px(P.bone, bx + 6, by0 + 24, 5, 1);
      for (let y = 6; y < 28; y += 3) px(P.pale, bx + 32, by0 + y, 1, 2);
      for (let y = 8; y < 26; y += 6) { px(P.rust, bx + 29, by0 + y, 1, 1); px(P.rust, bx + 31, by0 + y + 1, 1, 1); px(P.rust, bx + 30, by0 + y + 2, 1, 1); }
      const tl = Math.round(u * 19);
      for (let x = 0; x < tl; x += 3) px(P.gold, bx + 13 + x, by0 + 23 - Math.round(x * 0.17), 2, 1);
      if (u > 0.98) { px(P.gold, bx + 31, by0 + 20, 3, 1); px(P.gold, bx + 32, by0 + 19, 1, 3); }
      // ženista s ukazovátkem a druhý, který čte (měřítko 1:1)
      put(sp.sapS || sp.hegS, 16, 122); put(sp.hegS, 76, 126);
      px(P.ink, 21, 100 - Math.round(Math.sin(t * 2) * 1), 1, 22); px(P.sand, 21, 100, 1, 22);                       // ukazovátko
      if (R.crates) g.drawImage(R.crates, 52, 130 - R.crates.height);
      // lampa: tlumené světlo a prach
      if (R.lantern) g.drawImage(R.lantern, 70, 106 - R.lantern.height);
      glow(78, 86, 34 + 2 * Math.sin(t * 8), 0.32, '240,170,70');
      for (let k = 0; k < 10; k++) px(P.pale, Math.round(((hash(k, 1, 6) + t * 0.02 * (1 + k % 3)) % 1) * W), 20 + Math.round(hash(k, 2, 6) * 80), 1, 1);
      vignette(0.5);
    },
    // ---- noční raid (135×240): země nikoho se světlicí a plazícími se raidery ----
    night(t, dur = 12) {
      size(135, 240);
      const FY = 52, CY = 190;                                                                                           // zákop Hegemonie nahoře, Concordu dole
      field(0, 0, W, H, [P.ink, P.navy, P.mud0, P.mud1], (x, y) => 0.15 + 0.25 * hash(x >> 1, y >> 1, 31) + 0.05 * Math.sin(y / 11));
      const fl = (Math.sin(t * 1.3) * 0.5 + 0.5);                                                                          // světlice kolísá
      glow(70, 120, 90, 0.18 + 0.2 * fl, '230,225,170');
      for (const [yy, f] of [[FY, 0], [CY, 1]]) { px(P.ink, 0, yy, W, 12); px(P.dark, 0, yy + 2, W, 8); px(f ? P.mud3 : P.steel, 0, yy - 2, W, 2); for (let x = 0; x < W; x += 8) px(P.ink, x, yy - 4, 5, 3); }
      // drát uprostřed: sloupky a smyčky
      for (let x = 4; x < W; x += 14) { px(P.ink, x, 112, 1, 14); for (let k = 0; k < 6; k++) px(P.steel, x + k * 2, 116 + Math.round(Math.sin(k + x) * 2), 1, 1); }
      px(P.ink, 0, 119, W, 1);
      // krátery
      for (const [cx, cy] of [[30, 88], [96, 150], [60, 160], [105, 80]]) { for (let a = 0; a < 20; a++) px(P.mud3, cx + Math.round(Math.cos(a / 3.2) * 9), cy + Math.round(Math.sin(a / 3.2) * 4), 2, 1); px(P.ink, cx - 6, cy - 1, 12, 3); }
      // raideři: Hegemonie se plazí na jih (dolů), Concord na sever (nahoru); každý se jen posouvá, nikdo nemizí
      const u = clamp(t / dur);
      for (let k = 0; k < 4; k++) put(at(sp.crH, t, 5, k), 20 + k * 30 + (k % 2) * 6, FY + 22 + u * (70 + k * 8));
      for (let k = 0; k < 4; k++) put(at(sp.crC, t, 5, k * 2), 36 + k * 28 - (k % 2) * 5, CY - 8 - u * (72 + k * 6));
      // záblesky střelby ze zákopů (výměna střel)
      for (let k = 0; k < 6; k++) { const ph = (t * 1.6 + k * 0.37) % 1; if (ph < 0.12) { const f = k % 2; px(P.gold, 10 + k * 22, (f ? CY - 4 : FY + 14), 3, 2); px(P.white, 11 + k * 22, (f ? CY - 4 : FY + 14), 1, 1); } }
      // svítící světlice nahoře
      const fy = 20 + ((t * 8) % 60); px(P.white, 70, fy, 2, 2); glow(70, fy, 10, 0.5, '255,250,200');
      vignette(0.5);
    },
  };
  return { canvas, draw(name, t, a, b) { scenes[name](t, a, b); } };
}
