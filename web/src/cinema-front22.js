// Filmové scény Day reelu Day 22 (1. 12. 2026): plynový poplach. Kreslené v kódu, sprity a rekvizity ze hry 1:1 (voják 19×30 px), žádná okna.
//  • telegraph – dřevěná kancelář: nástěnka se dvěma depešemi „GAS!“, polní telefon, operátor, kurýr, pásky papíru na podlaze
//  • conWar    – velitelská bouda Concordu: mapový stůl, vlajka, lampa; president Hale (sprite ze hry) za stolem a štábní důstojník
//  • hegBunker – železobetonový kryt Hegemonie: nýtované ocelové stěny, vlajka, mapa; maršál von Brandt (sprite) a adjutant
//  • apron     – ranní odletová plocha (135×240): letadlo, vozík s bednami, mechanici nesou bedny s maskami do trupu (strana 0 = Hegemonie, 1 = Concord)
import { off } from './cinema.js';
import { P, hash, by, clamp, sprite, loadAny } from './cinema-leaders.js';
import mapTableSrc from '../../art/cine/prop_map_table.png';
import phoneSrc from '../../art/cine/prop_phone_table.png';
import boardSrc from '../../art/cine/prop_notice_board.png';
import flagConSrc from '../../art/cine/prop_flag_con.png';
import flagHegSrc from '../../art/cine/prop_flag_heg.png';
import cartSrc from '../../art/cine/prop_cart.png';
import cratesSrc from '../../art/cine/prop_ammo_crates.png';
import lampSrc from '../../art/cine/prop_oillamp.png';
import rackSrc from '../../art/cine/prop_rifle_rack.png';

export async function makeFront22Scenes(tex = {}, anims = {}) {
  const canvas = off(90, 160);
  let g = canvas.getContext('2d'), W = 90, H = 160;
  const size = (w, h) => { if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } W = w; H = h; g = canvas.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; };
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const glow = (x, y, r, a, rgb) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const field = (x0, y0, x1, y1, cols, f) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const v = clamp(f(x, y)) * 0.999, u = v * (cols.length - 1), i = Math.floor(u); px(u - i > by(x, y) ? cols[Math.min(cols.length - 1, i + 1)] : cols[i], x, y); } };
  const vignette = (a) => { const gr = g.createRadialGradient(W / 2, H * 0.55, W * 0.35, W / 2, H * 0.55, W * 1.1); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
  const floor = (y0, c0, c1, c2, seed) => { for (let y = y0; y < H; y++) for (let x = 0; x < W; x++) { const pl = (x / 9) | 0, n = hash(pl, (y >> 4) + pl, seed); px(x % 9 === 0 ? P.ink : n < 0.33 ? c0 : n < 0.66 ? c1 : c2, x, y); } };
  const S = async (k, d) => sprite(tex[k]?.[d], null) || (await loadAny(`/assets/soldiers/${k}_${d}.png`).then((i) => { if (!i) return null; const c = off(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); return c; }));
  const A = (k, a, d) => (anims[k]?.[a]?.[d] || []).map((t) => sprite(t, null)).filter(Boolean);
  const feet = new Map();
  const footOf = (c) => { if (!feet.has(c)) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let f = c.height; for (let y = c.height - 1; y >= 0; y--) { let hit = false; for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) { hit = true; break; } if (hit) { f = y + 1; break; } } feet.set(c, f); } return feet.get(c); };
  const put = (c, cx, foot) => { if (c) g.drawImage(c, Math.round(cx - c.width / 2), Math.round(foot - footOf(c))); };
  const at = (arr, t, fps) => (arr?.length ? arr[Math.floor(t * fps) % arr.length] : null);
  const R = { map: await loadAny(mapTableSrc), phone: await loadAny(phoneSrc), board: await loadAny(boardSrc), flagC: await loadAny(flagConSrc), flagH: await loadAny(flagHegSrc), cart: await loadAny(cartSrc), crates: await loadAny(cratesSrc), lamp: await loadAny(lampSrc), rack: await loadAny(rackSrc),
    planeC: await loadAny('/assets/props/plane_con_0_pilot.png'), planeH: await loadAny('/assets/props/plane_heg_0_pilot.png') };
  const sp = { con: await S('concord', 'south'), conN: await S('concord', 'north'), conE: await S('concord', 'east'), conW: await S('concord', 'west'), conOff: await S('concord_officer', 'south'), hegOff: await S('hegemony_officer', 'south'), heg: await S('hegemony', 'south'), hegE: await S('hegemony', 'east'), hegW: await S('hegemony', 'west'),
    hale: await S('leader_hale', 'south'), vane: await S('leader_vane', 'south') };
  const walkE = { 1: A('concord', 'walk', 'east'), 0: A('hegemony', 'walk', 'east') }, walkW = { 1: A('concord', 'walk', 'west'), 0: A('hegemony', 'walk', 'west') };
  const letters = (x, y, s, col) => {
    const F = { G: ['111', '100', '101', '101', '111'], A: ['111', '101', '111', '101', '101'], S: ['111', '100', '111', '001', '111'], '!': ['010', '010', '010', '000', '010'] };
    let cx = x; for (const ch of s) { const r = F[ch]; if (r) r.forEach((row, j) => [...row].forEach((v, i) => { if (v === '1') px(col, cx + i, y + j); })); cx += 4; }
  };
  const lamp = (x, y, t) => { if (R.lamp) g.drawImage(R.lamp, x, y); glow(x + 1, y + 2, 34 + 2 * Math.sin(t * 11), 0.30, '250,200,110'); };
  const say = (t, a) => (Math.floor(t * 6) % 6 < 3 ? a : 0); // mluvčí pokyvuje (posun o 1 px)

  const scenes = {
    // ---- telegrafní kancelář (90×160) ----
    telegraph(t) {
      size(90, 160);
      field(0, 0, W, 108, [P.mud0, P.mud1, P.mud0], (x, y) => 0.22 + 0.28 * ((x % 9) < 1 ? 0 : 1) * hash((x / 9) | 0, y >> 3, 61) + 0.07 * hash(x >> 1, y >> 1, 4));
      for (let x = 0; x < W; x += 9) px(P.ink, x, 0, 1, 108);
      px(P.mud3, 0, 16, W, 2); px(P.ink, 0, 18, W, 1);
      floor(108, P.mud2, P.mud1, P.mud3, 77); px(P.ink, 0, 108, W, 2);
      // dvě depeše „GAS!“ připíchnuté přímo na prkna (ocelová Hegemonie, olivová Concord), každá 20×18 px s ocáskem
      const pin = (x, y, col, col2) => { px(P.ink, x, y, 20, 19); px(col, x + 1, y + 1, 18, 17); px(col2, x + 1, y + 1, 18, 3); letters(x + 2, y + 6, 'GAS!', P.white); px(P.ink, x + 3, y + 13, 14, 1); px(P.ink, x + 3, y + 15, 10, 1); px(P.rust, x + 9, y - 2, 3, 3); };
      pin(8, 36, P.steel, P.grey); pin(34, 44, P.olive, P.olive3);
      // polní telefon na stole (24×23), operátor za ním, kurýr u dveří se svitkem
      if (R.phone) g.drawImage(R.phone, 52, 94);
      put(at([sp.con], t, 1), 50, 116);
      put(sp.conW, 20, 124);
      px(P.white, 14, 112, 3, 6); px(P.ink, 14, 114, 3, 1);
      const sparkle = Math.floor(t * 8) % 2; px(P.gold, 66, 96 + sparkle, 1, 1);
      for (let k = 0; k < 5; k++) { const wob = Math.sin(k * 1.7 + t) * 2; px(P.pale, 24 + k * 9 + wob, 134 + (k % 2) * 6, 6, 1); px(P.bone, 24 + k * 9 + wob, 135 + (k % 2) * 6, 3, 1); }
      lamp(70, 88, t);
      px(P.ink, 44, 0, 1, 12); px(P.ink, 41, 12, 7, 7); px(P.gold, 42, 13, 5, 5); glow(44, 16, 44 + 3 * Math.sin(t * 9), 0.30, '250,200,110');
      vignette(0.55);
    },
    // ---- velitelská bouda Concordu s presidentem Halem ----
    conWar(t) {
      size(90, 160);
      field(0, 0, W, 104, [P.olive4, P.olive2, P.olive4], (x, y) => 0.25 + 0.28 * ((x % 8) < 4 ? 1 : 0) + 0.06 * hash(x >> 2, y >> 1, 37));
      for (let y = 80; y < 104; y++) for (let x = 0; x < W; x++) px(y === 80 ? P.olive3 : (x % 8 === 0 ? P.ink : (y > 92 ? P.mud1 : P.mud0)), x, y);
      px(P.ink, 0, 104, W, 2); floor(106, P.mud2, P.mud1, P.mud3, 71);
      if (R.flagC) g.drawImage(R.flagC, 6, 54);
      if (R.rack) g.drawImage(R.rack, 66, 76);
      if (R.map) g.drawImage(R.map, 31, 96);                                    // mapový stůl 28×24
      put(sp.conOff, 74, 136);                                                  // štábní důstojník stranou
      put(sp.hale, 45, 112 + say(t, 1));                                        // president za stolem mluví
      lamp(24, 100, t); glow(45, 60, 50, 0.10, '220,230,150');
      vignette(0.5);
    },
    // ---- kryt Hegemonie s maršálem von Brandtem ----
    hegBunker(t) {
      size(90, 160);
      field(0, 0, W, 104, [P.dark, P.mud0, P.dark], (x, y) => 0.2 + 0.2 * hash(x >> 3, y >> 3, 12) + 0.08 * hash(x >> 1, y >> 1, 8));
      for (let y = 6; y < 104; y += 14) { px(P.steel, 0, y, W, 1); px(P.ink, 0, y + 1, W, 1); for (let x = 4; x < W; x += 12) px(P.grey, x, y - 1, 2, 2); } // nýtované plechy
      px(P.mud3, 0, 0, W, 4);
      px(P.ink, 0, 104, W, 2); floor(106, P.mud1, P.mud0, P.mud2, 91);
      if (R.flagH) g.drawImage(R.flagH, 60, 52);
      if (R.rack) g.drawImage(R.rack, 8, 76);
      if (R.map) g.drawImage(R.map, 31, 96);
      put(sp.hegOff, 16, 136);
      put(sp.vane, 45, 112 + say(t, 1));
      lamp(64, 100, t); glow(45, 60, 50, 0.08, '200,200,210');
      vignette(0.55);
    },
    // ---- odletová plocha (135×240): nakládání beden s maskami do letadla; arg t = čas, side = 0 Hegemonie / 1 Concord ----
    apron(t, side = 1) {
      size(135, 240);
      field(0, 0, W, 120, [P.navy, P.dusk, P.rust2, P.fire], (x, y) => 0.05 + 0.85 * (y / 120) ** 1.4 + 0.05 * hash(x >> 2, y >> 1, 9));
      for (let x = 0; x < W; x++) { const h = 8 + Math.floor(hash(x >> 2, 3, 5) * 8); px(P.ink, x, 120 - h, 1, h); }
      px(P.ink, 6, 94, 56, 30); px(P.mud1, 7, 95, 54, 28); for (let x = 8; x < 60; x += 6) px(P.mud0, x, 95, 1, 28); px(P.mud3, 5, 92, 58, 3);   // zavřený hangár (bez oken)
      field(0, 122, W, H, [P.white, P.pale, P.bone, P.sand], (x, y) => 0.15 + 0.3 * hash(x >> 2, y >> 2, 5) + 0.1 * ((y - 122) / 118));
      for (let y = 140; y < H; y += 2) px(P.bone, 26 + Math.round(Math.sin(y / 9) * 3), y, 2, 1);
      const img = side ? R.planeC : R.planeH;
      g.fillStyle = 'rgba(0,0,0,0.22)'; g.beginPath(); g.ellipse(72, 190, 40, 11, 0, 0, Math.PI * 2); g.fill();
      if (img) g.drawImage(img, 24, 118);
      if (R.cart) g.drawImage(R.cart, 14, 176);
      if (R.crates) { g.drawImage(R.crates, 8, 194); g.drawImage(R.crates, 30, 196); }
      // mechanik nese bednu z vozíku k trupu (chůze ze hry) a vrací se, druhý stojí u letadla
      const cyc = (t * 0.45) % 1, go = cyc < 0.5, u = go ? cyc / 0.5 : (cyc - 0.5) / 0.5;
      const mx = go ? 36 + 38 * u : 74 - 38 * u, my = 206;
      put(go ? at(walkE[side], t, 6) : at(walkW[side], t, 6), mx, my);
      if (go) { px(P.ink, mx + 4, my - 22, 11, 9); px(P.mud3, mx + 5, my - 21, 9, 7); px(P.rust, mx + 8, my - 20, 2, 5); }
      put(side ? sp.conN : sp.heg, 104, 216);
      for (let k = 0; k < 40; k++) px(P.white, Math.round((hash(k, 1, 8) * W + t * 3) % W), Math.round((hash(k, 2, 8) * H + t * 14) % H), 1, 1);
      vignette(0.4);
    },
  };
  return { canvas, draw(name, t, arg) { scenes[name]?.(Math.max(0, t), arg); } };
}
