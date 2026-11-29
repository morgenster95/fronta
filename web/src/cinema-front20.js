// Filmové scény Day reelu Day 20 (29. 11. 2026): příběh pilota Nilse Antonioa. Kreslené scény míst, která na mapě nejsou (pravidla CLAUDE.md:
// plátno 90×160 (×12) nebo 135×240 (×8), sprity ze hry 1:1, voják 19×30 px, terén paletou Trench-24 s ditheringem, vše za oknem a dveřmi dokreslené).
//  • lotRoom  – náborová bouda: stůl s kloboukem a losy, důstojník, řada mužů, Nils vystoupí z řady
//  • airfield – letiště Concordu za deště: hangár, rukáv, letadlo; Nils přijde, nastoupí, letadlo se rozjede a vzlétne
//  • flight   – let nad nepřátelskou frontou shora: zákopy, drát, krátery, flak a stopovky
//  • hangar   – dílna v hangáru: mechanik u motoru, Nils s kartičkou „Seaside“ (kartička se zvětší nahoře)
//  • dugout   – bratrův kryt: svíčka, pryčna, kapesní hodinky a přilba na bedně
import { off } from './cinema.js';
import { P, hash, by, clamp, sprite, loadAny } from './cinema-leaders.js';
import bunkSrc from '../../art/cine/prop_bunk.png';
import crateSrc from '../../art/cine/prop_crates.png';
import barrelSrc from '../../art/cine/prop_barrels.png';
import lampSrc from '../../art/cine/prop_oillamp.png';

export async function makeFront20Scenes(tex = {}, anims = {}) {
  const canvas = off(90, 160);
  let g = canvas.getContext('2d'), W = 90, H = 160;
  const size = (w, h) => { if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } W = w; H = h; g = canvas.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; };
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const glow = (x, y, r, a, rgb) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const field = (x0, y0, x1, y1, cols, f) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const v = clamp(f(x, y)) * 0.999, u = v * (cols.length - 1), i = Math.floor(u); px(u - i > by(x, y) ? cols[Math.min(cols.length - 1, i + 1)] : cols[i], x, y); } };
  const vignette = (a) => { const gr = g.createRadialGradient(W / 2, H * 0.55, W * 0.35, W / 2, H * 0.55, W * 1.15); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
  const floorPlanks = (y0, c0, c1, c2, seed) => { for (let y = y0; y < H; y++) for (let x = 0; x < W; x++) { const pl = (x / 9) | 0, n = hash(pl, (y >> 4) + pl, seed); px(x % 9 === 0 ? P.ink : n < 0.33 ? c0 : n < 0.66 ? c1 : c2, x, y); } };
  const A = (k, a, d) => (anims[k]?.[a]?.[d] || []).map((t) => sprite(t, null)).filter(Boolean);
  const S = (k, d) => sprite(tex[k]?.[d], null);
  const feet = new Map();
  const footOf = (c) => { if (!feet.has(c)) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let f = c.height; for (let y = c.height - 1; y >= 0; y--) { let hit = false; for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) { hit = true; break; } if (hit) { f = y + 1; break; } } feet.set(c, f); } return feet.get(c); };
  const put = (c, cx, foot, flip = false) => { if (!c) return; const x = Math.round(cx - c.width / 2), y = Math.round(foot - footOf(c)); if (flip) { g.save(); g.translate(x + c.width, y); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore(); } else g.drawImage(c, x, y); };
  const at = (arr, t, fps) => (arr?.length ? arr[Math.floor(t * fps) % arr.length] : null);
  const planeImg = { a: await loadAny('/assets/props/plane_con_0.png'), b: await loadAny('/assets/props/plane_con_0_pilot.png') };
  const R = { bunk: await loadAny(bunkSrc), crate: await loadAny(crateSrc), barrel: await loadAny(barrelSrc), lamp: await loadAny(lampSrc) };
  const N = { walkN: A('concord', 'walk', 'north'), salute: A('concord', 'salute', 'north'), work: A('concord', 'work', 'west'), workE: A('concord', 'work', 'east'), kneel: A('concord', 'kneel', 'east'), pilotWalk: A('concord_pilot', 'walk', 'east'), crawl: A('concord', 'crawl', 'east') };
  const stand = (k, d) => S(k, d) || S('concord', d);
  const tiny = (k, d) => S(k, d);

  const scenes = {
    // ---- náborová bouda (90×160) ----
    lotRoom(t) {
      size(90, 160);
      field(0, 0, W, 104, [P.mud0, P.mud1, P.mud0], (x, y) => 0.22 + 0.28 * ((x % 9) < 1 ? 0 : 1) * hash(x / 9 | 0, y >> 3, 51) + 0.08 * hash(x >> 1, y >> 1, 3));
      for (let x = 0; x < W; x += 9) px(P.ink, x, 0, 1, 104);
      px(P.mud3, 0, 14, W, 2); px(P.ink, 0, 16, W, 1);                               // trám pod střechou
      // okno vlevo: večerní obloha, střechy boud a ocas letadla na letišti venku
      px(P.ink, 6, 24, 24, 30); field(7, 25, 29, 53, [P.navy, P.dusk, P.rust2], (x, y) => (y - 25) / 28 * 0.8 + 0.1);
      for (let k = 0; k < 6; k++) px(P.pale, 9 + Math.floor(hash(k, 2, 4) * 18), 26 + Math.floor(hash(k, 3, 4) * 10), 1, 1);
      px(P.ink, 7, 44, 22, 9); px(P.dark, 9, 41, 8, 3); px(P.dark, 20, 39, 6, 5); px(P.gold, 22, 42, 1, 1); px(P.ink, 11, 36, 1, 9); px(P.ink, 11, 37, 5, 1); px(P.ink, 13, 35, 1, 3); // letiště: hangár, ocas, stožár
      px(P.ink, 17, 24, 1, 30); px(P.ink, 6, 38, 24, 1); px(P.mud3, 5, 54, 26, 2);
      // plakát: letadlo hledá piloty
      px(P.ink, 58, 22, 22, 28); px(P.pale, 59, 23, 20, 26); px(P.rust, 61, 25, 16, 3); px(P.ink, 63, 33, 12, 1); px(P.ink, 66, 31, 1, 5); px(P.ink, 63, 35, 12, 1); px(P.ink, 66, 40, 6, 1); px(P.ink, 61, 44, 16, 1); px(P.ink, 61, 46, 16, 1);
      floorPlanks(104, P.mud2, P.mud1, P.mud3, 61);
      // stůl s kloboukem a losy, lampa
      px(P.ink, 22, 70, 46, 3); px(P.mud3, 22, 71, 46, 2); px(P.ink, 22, 73, 46, 18); px(P.mud1, 23, 74, 44, 16); px(P.mud2, 23, 74, 44, 1); px(P.ink, 24, 91, 3, 8); px(P.ink, 63, 91, 3, 8);
      px(P.ink, 38, 66, 14, 5); px(P.mud1, 39, 67, 12, 3); px(P.ink, 40, 64, 10, 2);                   // klobouk s losy
      const lift = clamp((t - 1.0) / 1.2);
      for (let k = 0; k < 4; k++) px(P.white, 40 + k * 3, 63 - (k === 2 ? Math.round(6 * lift) : 0), 2, 3);
      if (R.lamp) g.drawImage(R.lamp, 27, 62);
      glow(30, 66, 26, 0.34 + 0.04 * Math.sin(t * 11), '250,200,110');
      put(S('concord_officer', 'south') || stand('concord', 'south'), 45, 78);
      // řada mužů zády k nám, Nils uprostřed vystoupí a zasalutuje
      const back = S('concord', 'north');
      const walkT = clamp((t - 3.0) / 1.6);
      [14, 30, 45, 60, 76].forEach((x, i) => {
        if (i === 2) { const foot = 146 - 22 * walkT; put(walkT > 0 && walkT < 1 ? at(N.walkN, t, 7) : (walkT >= 1 ? at(N.salute, t - 4.6, 3) || back : back), x, foot); }
        else put(back, x, 146);
      });
      glow(45, 120, 60, 0.12, '250,200,110');
      vignette(0.55);
      g.fillStyle = 'rgba(70,40,20,0.06)'; g.fillRect(0, 0, W, H);
    },
    // ---- letiště (135×240): Nils přijde, nastoupí, letadlo se rozjede a vzlétne ----
    airfield(t) {
      size(135, 240);
      field(0, 0, W, 128, [P.navy, P.dusk, P.rust2, P.fire], (x, y) => 0.05 + 0.85 * (y / 128) ** 1.4 + 0.06 * hash(x >> 2, y >> 1, 9));
      for (let c = 0; c < 5; c++) { const cx = ((c * 47 + t * (2 + c)) % 170) - 20, cy = 18 + c * 15; for (let k = 0; k < 7; k++) px(c % 2 ? P.dusk : P.mud3, cx + k * 3 - (k > 3 ? (k - 3) * 6 : 0), cy + (k % 2), 6 + (k % 3) * 2, 2); }
      for (let x = 0; x < W; x++) { const h = 9 + Math.floor(hash(x >> 2, 1, 5) * 8); px(P.ink, x, 128 - h, 1, h); px(P.dark, x, 128 - h, 1, 1); }  // linie stromů
      px(P.dark, 0, 126, W, 6);
      // hangár: dřevěná hala s obloukovou střechou a otevřenými vraty, uvnitř tma s lucernou
      px(P.ink, 3, 92, 52, 44); px(P.mud1, 4, 93, 50, 42); for (let x = 4; x < 54; x += 5) px(P.mud0, x, 93, 1, 42); px(P.mud3, 3, 90, 52, 3); px(P.ink, 6, 86, 46, 5); px(P.mud2, 7, 87, 44, 3);
      px(P.ink, 11, 104, 34, 32); px(P.dark, 12, 105, 32, 31); glow(28, 120, 22, 0.35 + 0.04 * Math.sin(t * 9), '250,200,110'); px(P.ink, 27, 114, 2, 3); px(P.gold, 27, 118, 2, 3);
      px(P.rust, 9, 98, 6, 4); px(P.pale, 38, 96, 6, 5); px(P.ink, 40, 98, 2, 1);
      // rukáv na stožáru
      px(P.ink, 118, 94, 2, 40); px(P.mud3, 117, 134, 4, 2);
      const sw = Math.sin(t * 2.4);
      for (let k = 0; k < 6; k++) px(k % 2 ? P.white : P.rust, 109 + k * 1.5 - 0, 96 + k * 0 + Math.round(sw * k * 0.4), 4, 5 - Math.floor(k / 2));
      // louka s vyjetými kolejemi a loužemi, déšť
      field(0, 132, W, H, [P.olive2, P.olive4, P.mud1], (x, y) => 0.35 + 0.3 * hash(x >> 2, y >> 1, 21) + 0.1 * ((y - 132) / 108));
      for (let k = 0; k < 28; k++) { const gx = Math.floor(hash(k, 1, 6) * W), gy = 136 + Math.floor(hash(k, 2, 6) * 100); px(P.olive3, gx, gy, 1, 2); }
      for (const [lx, ly, lw] of [[18, 200, 14], [92, 214, 18], [60, 150, 10]]) { px(P.water, lx, ly, lw, 3); px(P.grey, lx + 2, ly, lw - 6, 1); }
      for (let y = 150; y < H; y += 2) { px(P.mud1, 40 + Math.round(Math.sin(y / 9) * 3) + (y - 150) / 6, y, 1, 1); px(P.mud1, 70 + Math.round(Math.sin(y / 9) * 3) + (y - 150) / 6, y, 1, 1); }
      // plánek letadla: mechanik točí vrtulí, Nils přijde, nastoupí; po 3,2 s se letadlo rozjede doprava a vzlétne
      const board = 2.0, roll = 2.4;
      const u = clamp((t - roll) / 2.8);
      const px0 = 54 + 120 * u * u, py0 = 160 - 52 * clamp((u - 0.3) / 0.7);
      g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.ellipse(px0 + 14, 188 - 4 * clamp(u), 40 * (1 - 0.4 * u), 8 * (1 - 0.5 * u), 0, 0, Math.PI * 2); g.fill();
      const pimg = t < board ? planeImg.a : planeImg.b;
      if (pimg) g.drawImage(pimg, Math.round(px0 - 40), Math.round(py0 - 30));
      if (t < board) {
        const mech = at(N.workE, t, 4);
        put(mech || stand('concord', 'east'), 80, 176);
        const nx = -14 + 66 * clamp(t / board);
        put(at(N.pilotWalk, t, 6) || S('concord_pilot', 'east'), nx, 182);
      }
      if (t > roll && t < roll + 1.6) put(stand('concord', 'east'), 80, 176); // mechanik mává za letadlem
      if (t >= board && t < roll) for (let k = 0; k < 4; k++) px(P.grey, px0 - 42 + k * 2 + Math.floor(t * 12 + k) % 3, 150 + (k % 2) * 4, 1, 1);
      for (let k = 0; k < 60; k++) { const rx = Math.floor(hash(k, Math.floor(t * 9), 12) * W), ry = Math.floor(hash(k, Math.floor(t * 9) + 7, 14) * H); px('rgba(160,175,190,0.55)', rx, ry, 1, 3); }
      vignette(0.5);
      g.fillStyle = 'rgba(30,40,70,0.10)'; g.fillRect(0, 0, W, H);
    },
    // ---- let nad nepřítelem shora (135×240) ----
    flight(t) {
      size(135, 240);
      const sx = t * 24;                                                             // posun země doleva (letadlo letí doprava)
      field(0, 0, W, H, [P.olive2, P.mud1, P.olive4, P.mud2], (x, y) => 0.3 + 0.35 * hash(((x + sx) >> 2) | 0, y >> 2, 31) + 0.2 * hash(((x + sx) >> 4) | 0, y >> 4, 32));
      const trench = (y0, seed) => {
        for (let x = 0; x < W; x++) { const wx = x + sx, off2 = Math.round(Math.sin(wx / 17 + seed) * 3 + Math.sin(wx / 5 + seed) * 1); px(P.ink, x, y0 + off2 - 1, 1, 8); px(P.dark, x, y0 + off2, 1, 6); px((((wx | 0) >> 3) & 1) ? P.mud3 : P.sand, x, y0 + off2 - 3, 1, 2); px(P.mud2, x, y0 + off2 + 7, 1, 2); }
      };
      trench(70, 1); trench(176, 4);
      for (let k = 0; k < 24; k++) { const wx = (k * 61 + 13) % 400, x = ((wx - sx) % 400 + 400) % 400; if (x < W + 6) { const y = 100 + (k * 37) % 56; px(P.ink, x, y, 5, 4); px(P.mud2, x + 1, y + 1, 3, 2); px(P.mud3, x + 1, y, 3, 1); } }   // krátery
      for (let k = 0; k < 26; k++) { const x = (((k * 14) - sx) % 360 + 360) % 360; if (x < W) { px(P.ink, x, 88, 1, 4); px(P.grey, x - 2, 88, 5, 1); px(P.grey, x - 3, 91, 7, 1); } }       // drát před zákopem
      // vojáci Hegemonie v zákopu (sprity ze hry 1:1), střílejí vzhůru na letadlo
      const hsol = S('hegemony', 'south');
      for (let k = 0; k < 7; k++) { const x = (((k * 48 + 20) - sx) % 340 + 340) % 340; if (x < W + 10) put(hsol, x, 82 + (k % 2) * 2); }
      for (let k = 0; k < 6; k++) { const x = (((k * 56 + 6) - sx) % 340 + 340) % 340; if (x < W + 10) put(hsol, x, 188 + (k % 2)); }
      // letadlo + stín
      const bob = Math.sin(t * 2.1) * 2;
      g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.ellipse(86, 142 + bob, 36, 7, 0, 0, Math.PI * 2); g.fill();
      if (planeImg.b) g.drawImage(planeImg.b, 24, Math.round(66 + bob));
      // flak: černé mrak, stopovky vzhůru
      for (let k = 0; k < 7; k++) { const tk = (t * 1.4 + k * 0.7) % 3, fx2 = 26 + Math.floor(hash(k, Math.floor(t * 1.4 + k * 0.7 / 3), 2) * 90), fy2 = 70 + Math.floor(hash(k, 4, 2) * 70) - tk * 6, r = Math.floor(2 + tk * 3); if (tk < 2.2) { px(P.ink, fx2, fy2, r, r); px(P.mud2, fx2 + 1, fy2 - 1, Math.max(1, r - 2), 1); if (tk < 0.25) { px(P.white, fx2, fy2, r, r); px(P.gold, fx2 + 1, fy2 + 1, 2, 2); } } }
      for (let k = 0; k < 6; k++) { const tk = (t * 2 + k * 0.33) % 1; const gx = 18 + k * 20; px(P.yellow, gx + Math.round(tk * 10), 188 - Math.round(tk * 100), 1, 5); }
      vignette(0.45);
      g.fillStyle = 'rgba(60,50,30,0.06)'; g.fillRect(0, 0, W, H);
    },
    // ---- dílna v hangáru (90×160) ----
    hangar(t) {
      size(90, 160);
      field(0, 0, W, 108, [P.dark, P.mud0, P.dark], (x, y) => 0.25 + 0.3 * ((x % 7) < 1 ? 0 : 1) * hash(x / 7 | 0, y >> 4, 71) + 0.06 * hash(x >> 1, y >> 1, 7));
      for (let x = 0; x < W; x += 7) px(P.ink, x, 0, 1, 108);
      for (let k = 0; k < 3; k++) px(P.mud3, 0, 6 + k * 26, W, 2);       // trámy
      // velká vrata vpravo pootevřená: venku déšť a letiště se rukávem
      px(P.ink, 50, 20, 34, 80); field(51, 21, 83, 99, [P.navy, P.dusk, P.rust2], (x, y) => ((y - 21) / 78) * 0.85 + 0.05);
      for (let x = 51; x < 83; x++) { const h = 6 + Math.floor(hash(x >> 2, 2, 5) * 6); px(P.ink, x, 90 - h, 1, h + 9); }
      px(P.ink, 77, 70, 1, 22); px(P.white, 72, 70, 5, 2); px(P.rust, 70, 72, 3, 2);
      for (let k = 0; k < 30; k++) px('rgba(160,175,190,0.5)', 51 + Math.floor(hash(k, Math.floor(t * 8), 3) * 32), 21 + Math.floor(hash(k, Math.floor(t * 8) + 5, 3) * 78), 1, 3);
      px(P.mud3, 49, 18, 36, 3); px(P.mud2, 46, 20, 4, 82); px(P.mud2, 84, 20, 4, 82);
      floorPlanks(108, P.mud1, P.mud0, P.mud2, 77);
      // dílenský stůl, motor na stojanu, plechovky oleje, lucerna
      px(P.ink, 4, 80, 38, 3); px(P.mud3, 4, 81, 38, 2); px(P.ink, 5, 83, 36, 22); px(P.mud1, 6, 84, 34, 20); px(P.ink, 6, 105, 3, 5); px(P.ink, 37, 105, 3, 5);
      px(P.steel, 10, 74, 4, 6); px(P.grey, 11, 74, 1, 6); px(P.rust, 18, 76, 5, 4); px(P.ink, 26, 72, 10, 8); px(P.steel, 27, 73, 8, 6); px(P.ink, 29, 70, 4, 3);
      px(P.ink, 3, 36, 30, 3); px(P.mud2, 3, 37, 30, 1); for (let k = 0; k < 5; k++) { px(P.ink, 5 + k * 6, 28, 5, 8); px(k % 2 ? P.rust : P.olive, 6 + k * 6, 29, 3, 6); }   // police s plechovkami
      if (R.lamp) g.drawImage(R.lamp, 40, 70);
      glow(41, 72, 30, 0.34 + 0.04 * Math.sin(t * 12), '250,200,110');
      // mechanik u motoru (pracuje), Nils s kartičkou
      put(stand('concord', 'east'), 20, 132);
      put(S('concord_pilot', 'south') || stand('concord', 'south'), 54, 140);
      // kartička: najde se za kompasem a zvětší se nahoře
      const k = clamp((t - 1.0) / 0.8);
      if (k > 0) {
        const cw = 34, ch = 44, cx = 28 + (1 - k) * 4, cy = 6 + (1 - k) * 80;
        px(P.ink, cx - 2, cy - 2, cw + 4, ch + 4); px(P.white, cx, cy, cw, ch);
        field(cx + 2, cy + 2, cx + cw - 2, cy + 26, [P.pale, P.water, P.steel], (x, y) => 0.15 + 0.7 * ((y - cy - 2) / 24));
        px(P.gold, cx + 22, cy + 5, 6, 6); px(P.yellow, cx + 23, cy + 6, 4, 4);
        for (let x = cx + 2; x < cx + cw - 2; x++) px(P.white, x, cy + 18 + Math.round(Math.sin((x + t * 6) / 3) * 1), 1, 1);
        px(P.mud2, cx + 6, cy + 14, 14, 2); for (let q = 0; q < 4; q++) px(P.mud2, cx + 7 + q * 4, cy + 16, 1, 6);
        px(P.mud2, cx + 2, cy + 26, cw - 4, 1); px(P.ink, cx + 6, cy + 30, cw - 12, 1); px(P.ink, cx + 6, cy + 33, cw - 14, 1);
        for (const [hx, hy, hw] of [[2, 0, 2], [5, 0, 2], [1, 1, 8], [2, 2, 6], [3, 3, 4], [4, 4, 2]]) px(P.rust, cx + 13 + hx, cy + 36 + hy, hw, 1);
      }
      vignette(0.55);
      g.fillStyle = 'rgba(70,40,20,0.06)'; g.fillRect(0, 0, W, H);
    },
    // ---- bratrův kryt (90×160) ----
    dugout(t) {
      size(90, 160);
      field(0, 0, W, 110, [P.ink, P.mud0, P.dark], (x, y) => 0.2 + 0.25 * ((y % 8) < 1 ? 0 : 1) * hash(x >> 3, y >> 3, 81) + 0.06 * hash(x >> 1, y >> 1, 8));
      for (let y = 0; y < 110; y += 8) px(P.mud2, 0, y, W, 1);                      // kulatiny ve zdi
      for (let x = 8; x < W; x += 24) px(P.mud3, x, 0, 3, 110);                     // stojky
      px(P.mud3, 0, 0, W, 4);                                                        // trám
      // vchod vpravo: sníh a světlo zákopu venku, padají vločky
      px(P.ink, 62, 24, 22, 60); field(63, 25, 83, 83, [P.water, P.steel, P.pale], (x, y) => 0.15 + 0.5 * ((y - 25) / 58));
      for (let k = 0; k < 18; k++) px(P.white, 63 + Math.floor(hash(k, 3, 2) * 20), 25 + ((Math.floor(hash(k, 4, 2) * 58) + Math.floor(t * 12 + k * 3)) % 58), 1, 1);
      px(P.ink, 63, 66, 20, 17); px(P.mud3, 63, 66, 20, 2); px(P.ink, 70, 56, 1, 11);     // okraj sněhu a dřevěný sloupek zákopu
      floorPlanks(110, P.mud1, P.mud0, P.mud2, 91);
      if (R.bunk) { g.drawImage(R.bunk, 4, 82); }
      // bedna 0,7×0,5 m = 12×9 px, na ní svíčka a hodinky; vedle menší (nakreslené v kódu, ne z velkého propu)
      px(P.ink, 44, 100, 14, 11); px(P.mud3, 45, 101, 12, 9); px(P.mud2, 45, 105, 12, 1); px(P.ink, 50, 101, 1, 9); px(P.sand, 45, 101, 12, 1);
      px(P.ink, 59, 105, 10, 6); px(P.mud2, 60, 106, 8, 4); px(P.mud3, 60, 106, 8, 1);
      // svíčka a hodinky na bedně
      const fl = 1 + Math.sin(t * 13) * 0.5;
      px(P.pale, 52, 95, 2, 5); px(P.gold, 52, 93, 1, 2); glow(52, 94, 34, 0.34 + 0.05 * fl, '250,200,110');
      const wt = clamp((t - 2.6) / 0.6);
      if (wt > 0) { px(P.gold, 46 - Math.round((1 - wt) * 6), 98 - Math.round((1 - wt) * 14), 3, 3); px(P.white, 47 - Math.round((1 - wt) * 6), 99 - Math.round((1 - wt) * 14), 1, 1); }
      px(P.olive, 8, 76, 10, 5); px(P.ink, 8, 76, 10, 1); px(P.olive2, 9, 78, 8, 2);   // Nilsova přilba na pryčně
      put(at(N.kneel, t * 0.6 > 1 ? 0 : t, 5) || stand('concord', 'east'), 26, 132);
      // pokles postavy: Tobias klečí u bedny
      vignette(0.55);
      g.fillStyle = 'rgba(70,40,20,0.07)'; g.fillRect(0, 0, W, H);
    },
  };
  return { canvas, draw(name, t) { scenes[name]?.(Math.max(0, t)); } };
}
