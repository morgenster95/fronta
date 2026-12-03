// Filmové scény Day reelu Day 24 (3. 12. 2026): letadlo z jihu. Kreslené v kódu, sprity vojáků ze hry 1:1 (19×30 px) + sprity Kharsunu a Zahranu z art/cine.
//  • cockpit  – pohled z kabiny hořícího letadla v noci (90×160): ruční nasvícení, flak, světlomety, kouř, horizont se naklání
//  • fall     – letadlo padá do země nikoho, vojáci obou stran zády sledují oblohu (135×240)
//  • wreck    – svítání, vrak v zemi nikoho, vítr roznáší papíry ke dvěma zákopům (135×240)
//  • reading  – dvě dvojice čtou papír: nahoře Concord, dole Hegemonie (135×240)
//  • alliance – nahoře Kharsun + Hegemonie, dole Zahran + Concord (135×240)
import { off } from './cinema.js';
import { P, hash, by, clamp, sprite, loadAny } from './cinema-leaders.js';
import rackSrc from '../../art/cine/prop_rifle_rack.png';
import cratesSrc from '../../art/cine/prop_crates_s.png';
import ammoSrc from '../../art/cine/prop_ammo_crates.png';
import medSrc from '../../art/cine/prop_medic_box.png';
import sackSrc from '../../art/cine/prop_mail_sack.png';
import soupSrc from '../../art/cine/prop_soup_pot.png';
import wreckSrc from '../../web/public/assets/props/wreck_kharsun.png';
import khRifle from '../../art/cine/kharsun_b/kharsun_rifleman_south.png';
import khMg from '../../art/cine/kharsun_b/kharsun_machinegunner_south.png';
import khStd from '../../art/cine/kharsun_b/kharsun_standard_south.png';
import zhRifle from '../../art/cine/zahran/zahran_rifleman_south.png';
import zhOff from '../../art/cine/zahran/zahran_officer_south.png';
import zhStd from '../../art/cine/zahran/zahran_standard_south.png';

export async function makeFront24Scenes(tex = {}, anims = {}) {
  const canvas = off(90, 160);
  let g = canvas.getContext('2d'), W = 90, H = 160;
  const size = (w, h) => { if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } W = w; H = h; g = canvas.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; };
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const glow = (x, y, r, a, rgb) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const field = (x0, y0, x1, y1, cols, f) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const v = clamp(f(x, y)) * 0.999, u = v * (cols.length - 1), i = Math.floor(u); px(u - i > by(x, y) ? cols[Math.min(cols.length - 1, i + 1)] : cols[i], x, y); } };
  const vignette = (a) => { const gr = g.createRadialGradient(W / 2, H * 0.55, W * 0.3, W / 2, H * 0.55, W * 1.1); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
  const S = async (k, d) => sprite(tex[k]?.[d], null) || (await loadAny(`/assets/soldiers/${k}_${d}.png`).then((i) => { if (!i) return null; const c = off(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); return c; }));
  const feet = new Map();
  const footOf = (c) => { if (!feet.has(c)) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let f = c.height; for (let y = c.height - 1; y >= 0; y--) { let hit = false; for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) { hit = true; break; } if (hit) { f = y + 1; break; } } feet.set(c, f); } return feet.get(c); };
  const put = (c, cx, foot) => { if (c) g.drawImage(c, Math.round(cx - c.width / 2), Math.round(foot - footOf(c))); };
  const toCanvas = async (src) => { const i = await loadAny(src); if (!i) return null; const c = off(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); return c; };
  const R = { wreck: await loadAny(wreckSrc), rack: await loadAny(rackSrc), crates: await loadAny(cratesSrc), ammo: await loadAny(ammoSrc), med: await loadAny(medSrc), sack: await loadAny(sackSrc), soup: await loadAny(soupSrc) };
  const sp = { hegN: await S('hegemony', 'north'), conN: await S('concord', 'north'), heg: await S('hegemony', 'south'), con: await S('concord', 'south'), hegOff: await S('hegemony_officer', 'south'), conOff: await S('concord_officer', 'south'),
    khRifle: await toCanvas(khRifle), khMg: await toCanvas(khMg), khStd: await toCanvas(khStd), zhRifle: await toCanvas(zhRifle), zhOff: await toCanvas(zhOff), zhStd: await toCanvas(zhStd) };
  const sandbags = (x0, x1, y, c1, c2) => {
    const dirt = [P.mud1, P.mud2, P.mud3, P.olive2, P.sand];
    for (let x = x0; x < x1; x += 7) for (let r = 0; r < 2; r++) {
      const xx = x + (r % 2) * 3, n = hash(xx, y + r, 41); if (n < 0.07) continue;                   // chybějící pytel (díra, rozstřílený)
      const yy = y + r * 4 + (n > 0.8 ? 1 : 0), col = n < 0.4 ? c1 : n < 0.75 ? dirt[Math.floor(hash(xx, r, 42) * dirt.length)] : c2;
      px(P.ink, xx, yy, 8, 5); px(col, xx + 1, yy + 1, 6, 3);
      if (n > 0.5) { px(P.mud0, xx + 1, yy + 2, 3, 2); px(P.mud1, xx + 4, yy + 1, 2, 1); }       // bahno a špína
      if (n < 0.18) { px(P.ink, xx + 2, yy + 2, 2, 1); px(P.pale, xx + 5, yy + 3, 1, 1); }          // trhlina a písek
    }
    for (let x = x0; x < x1; x += 3) if (hash(x, y, 43) < 0.18) px(P.mud1, x, y - 1, 2, 1);          // hrudky hlíny nahoře
  };
  const wireCoil = (x0, x1, y) => { for (let x = x0; x < x1; x += 2) { const yy = y + Math.round(Math.sin(x * 0.9) * 2); px(P.mud3, x, yy, 1, 1); if (x % 6 === 0) { px(P.ink, x, yy - 2, 1, 4); px(P.mud3, x - 1, yy - 1, 3, 1); } } };
  const planks = (x0, x1, y) => { for (let x = x0; x < x1; x += 11) { px(P.mud1, x, y, 10, 2); px(P.ink, x + 10, y, 1, 2); px(P.mud2, x + 1, y, 3, 1); } for (let x = x0 + 5; x < x1; x += 29) px(P.water, x, y + 3, 7, 1); };
  const junk = (x, y, k) => { if (k === 0) { px(P.ink, x, y - 4, 7, 4); px(P.olive2, x + 1, y - 3, 5, 2); px(P.olive3, x + 2, y - 3, 2, 1); } else if (k === 1) { px(P.ink, x, y - 3, 4, 3); px(P.steel, x + 1, y - 2, 2, 1); } else { px(P.ink, x, y - 1, 9, 2); px(P.mud3, x + 1, y - 1, 7, 1); } };   // přilba, plechovka, bota/pásek
  const sky = (h, cols) => field(0, 0, W, h, cols, (x, y) => (y / h) ** 1.2 + 0.05 * hash(x >> 2, y >> 1, 3));
  const stars = (h, n) => { for (let k = 0; k < n; k++) px(hash(k, 5, 9) > 0.6 ? P.white : P.pale, Math.round(hash(k, 1, 9) * W), Math.round(hash(k, 2, 9) * h * 0.8)); };

  const scenes = {
    // ---- pohled z kabiny (90×160): horní křídlo se slunečním kotoučem, vzpěry, kapota s vrtulí, pod námi fronta ----
    cockpit(t) {
      size(90, 160);
      const u = clamp(t / 6), tilt = 0.03 + 0.9 * u * u, sh = (hash(Math.floor(t * 20), 3, 4) - 0.5) * (0.6 + 3 * u), hy = (x) => 66 + tilt * (x - 45) + sh;
      // obloha: plynulý přechod s ditheringem, svit u horizontu (žádné pruhy)
      for (let x = 0; x < W; x++) { const h0 = hy(x); for (let y = 0; y < Math.min(H, Math.ceil(h0)); y++) { const v = clamp(1 - (h0 - y) / 70), cols = [P.navy, P.dark, P.dusk, P.rust], uu = v * (cols.length - 1) * 0.999, i = Math.floor(uu); px(uu - i > by(x, y) ? cols[Math.min(cols.length - 1, i + 1)] : cols[i], x, y); } }
      stars(40, 40);
      // země: pole v pruzích, zákopy, drát, krátery, palba
      for (let x = 0; x < W; x++) { const h0 = hy(x); for (let y = Math.max(0, Math.ceil(h0)); y < H; y++) { const d = y - h0, band = Math.floor(Math.log(d + 2) * 5), n = hash(x >> 1, y >> 1, 12); px(band % 2 ? (n < 0.5 ? P.mud1 : P.mud0) : (n < 0.5 ? P.mud2 : P.mud1), x, y); } }
      const line = (d0, col, flashes) => { for (let x = 0; x < W; x++) { const y = Math.round(hy(x) + d0 * (1 + (x % 7 === 0 ? 0.01 : 0))); px(P.ink, x, y, 1, 4); if (x % 5 < 2) px(col, x, y - 1, 1, 1); if (flashes && hash(x, Math.floor(t * 9), d0) > 0.86) { px(P.yellow, x, y - 1, 1, 1); px(P.white, x, y - 2, 1, 1); px(P.fire, x - 1, y - 1, 1, 1); px(P.fire, x + 1, y - 1, 1, 1); } } };
      line(12, P.olive4, true); line(44, P.mud3, true);
      for (let x = 0; x < W; x += 3) { const y = Math.round(hy(x) + 27 + ((x >> 1) % 3)); px(P.mud3, x, y, 1, 1); if (x % 9 === 0) px(P.mud3, x, y - 1, 1, 3); }
      for (let k = 0; k < 9; k++) { const x = hash(k, 5, 17) * W, d = 18 + hash(k, 6, 17) * 40; px(P.ink, x, hy(x) + d, 5, 2); px(P.mud2, x + 1, hy(x) + d - 1, 3, 1); }
      for (let k = 0; k < 12; k++) { const x = Math.round(hash(k, 1, 31) * W), v = ((t * 1.8 + k * 0.29) % 1); px(P.yellow, x, hy(x) + 12 + 32 * v * (k % 2 ? 1 : -0.0) - (k % 2 ? 0 : 0), 1, 2); }
      // flak a světlomety
      for (let k = 0; k < 7; k++) { const tk = (t * 1.1 + k * 0.31) % 1.2, bx = 8 + hash(k, 3, 8) * 74, by0 = 26 + hash(k, 4, 8) * 34; if (tk < 0.6) { const r = 1 + Math.floor(tk * 12); for (let a2 = 0; a2 < 12; a2++) { const an = a2 / 12 * Math.PI * 2; px(tk < 0.2 ? P.white : tk < 0.4 ? P.yellow : P.fire, bx + Math.cos(an) * r, by0 + Math.sin(an) * r); } } }
      for (const [x0, ph] of [[20, 0], [72, 2]]) { const sw = Math.sin(t * 1.3 + ph) * 22; for (let y = 24; y < 70; y++) { const x = x0 + sw * (1 - y / 70) * 1.3, wd = 1 + (70 - y) * 0.05; for (let xx = -wd; xx <= wd; xx++) if ((xx + y) % 2 === 0) px(P.pale, x + xx, y); } }
      // horní křídlo přes celou šířku se sluneční kotouči, žebra a vzpěry k přídi
      for (let x = 0; x < W; x++) { const yb = 18 + Math.round(sh * 0.5 + (x - 45) * 0.025 * (1 + 2 * u)); for (let y = 0; y < yb; y++) px(y > yb - 3 ? P.rust2 : (x % 10 === 0 ? P.fire : hash(x >> 1, y >> 1, 9) > 0.8 ? P.mud3 : P.gold), x, y); px(P.ink, x, yb, 1, 2); }
      for (const cx of [14, 76]) for (let yy = -6; yy <= 6; yy++) for (let xx = -6; xx <= 6; xx++) { const d = xx * xx + yy * yy; if (d <= 36 && d > 16) px(P.rust2, cx + xx, 9 + yy); else if (d <= 9) px(P.rust, cx + xx, 9 + yy); }
      for (let y = 20; y < 94; y++) { px(P.ink, 28 + (y - 20) * 0.2, y, 1, 1); px(P.ink, 62 - (y - 20) * 0.2, y, 1, 1); if (y % 2) { px(P.mud3, 29 + (y - 20) * 0.2, y, 1, 1); px(P.mud3, 61 - (y - 20) * 0.2, y, 1, 1); } }
      // kapota s vrtulí, olej na skle, dýmající motor
      px(P.ink, 33, 94, 24, 2); px(P.mud1, 34, 96, 22, 18); px(P.ink, 33, 96, 1, 18); px(P.ink, 56, 96, 1, 18);
      { const an = t * 38; for (let r = -22; r <= 22; r++) { const bx = 45 + Math.cos(an) * r, by2 = 90 + Math.sin(an) * r * 0.9; px(P.ink, bx, by2, 2, 2); if (Math.abs(r) > 8 && r % 2) px(P.mud3, bx, by2 + 1, 1, 1); } for (let a2 = 0; a2 < 40; a2++) { const th = a2 / 40 * Math.PI * 2; if (a2 % 3) px(P.mud3, 45 + Math.cos(th) * 22, 90 + Math.sin(th) * 20, 1, 1); } }
      for (let y = 0; y < 116; y++) { const edge = Math.round(2.5 * (1 - (y / 116) ** 2) + 1 + (y > 90 ? (y - 90) * 0.1 : 0)); px(P.ink, 0, y, edge, 1); px(P.mud1, edge, y, 1, 1); px(P.ink, W - edge, y, edge, 1); px(P.mud1, W - edge - 1, y, 1, 1); }
      for (const [x1, y1, x2, y2] of [[70, 40, 82, 55], [72, 44, 78, 36], [18, 60, 8, 70]]) for (let k = 0; k <= 10; k++) px(P.pale, x1 + (x2 - x1) * k / 10, y1 + (y2 - y1) * k / 10);
      for (let k = 0; k < 6; k++) px(P.ink, 12 + hash(k, 8, 8) * 66, 30 + hash(k, 9, 8) * 55 * Math.min(1, u * 1.5), 2 + (k % 2), 1 + (k % 3));
      for (let k = 0; k < 14 + t * 14; k++) { const sx = ((hash(k, 8, 5) * 30 + t * 18 * (0.5 + hash(k, 9, 5))) % 50) + 20, sy = 96 - ((t * 38 * (0.6 + hash(k, 6, 5)) + k * 9) % 70); px(hash(k, 3, 3) > 0.5 ? P.mud1 : P.mud2, sx, sy, 2 + (k % 3), 2); }
      // palubní deska s budíky
      field(0, 114, W, H, [P.ink, P.mud0, P.dark], (x, y) => 0.2 + 0.4 * hash(x >> 1, y >> 1, 21));
      px(P.ink, 0, 114, W, 3); px(P.mud3, 0, 117, W, 1);
      for (const [cx, cy, ph] of [[16, 140, 1], [45, 143, 2], [74, 140, 3]]) { for (let yy = -7; yy <= 7; yy++) for (let xx = -7; xx <= 7; xx++) { const d = xx * xx + yy * yy; if (d <= 49) px(d > 36 ? P.pale : P.ink, cx + xx, cy + yy); }
        const an = -2.4 + (0.9 + 1.3 * Math.sin(t * (2 + ph) + ph)) * (1 + u); for (let r = 0; r < 6; r++) px(P.fire, cx + Math.cos(an) * r, cy + Math.sin(an) * r); }
      if (Math.floor(t * 4) % 2) { px(P.fire, 56, 124, 4, 3); px(P.yellow, 57, 124, 2, 1); }
      glow(45, 112, 14 + 18 * u + 2 * Math.sin(t * 17), 0.20 + 0.5 * u, '217,120,50');
      vignette(0.5);
    },
    // ---- letadlo padá do země nikoho (135×240); Timp = čas dopadu ----
    fall(t, Timp = 3.2) {
      size(135, 240);
      const hy = 100;
      sky(hy, [P.navy, P.dusk, P.fire]); stars(84, 60);
      field(0, hy, W, H, [P.mud1, P.mud0, P.ink], (x, y) => 0.25 + 0.5 * ((y - hy) / 144) + 0.2 * hash(x >> 2, y >> 2, 6));
      px(P.ink, 0, hy, W, 1);
      // nepřátelský val na obzoru (maličký) a zem nikoho s drátem a krátery
      for (let x = 0; x < W; x += 2) px(hash(x, 3, 3) > 0.5 ? P.ink : P.olive4, x, hy - 1 - (hash(x >> 2, 2, 2) > 0.6 ? 1 : 0), 2, 2);
      for (let x = 0; x < W; x += 7) { px(P.mud3, x, 122, 1, 3); px(P.mud3, x + 1, 121, 5, 1); px(P.mud2, x + 2, 123, 3, 1); }
      for (const [cx, cy] of [[20, 112], [108, 114], [88, 126], [38, 125]]) { px(P.ink, cx - 5, cy, 11, 3); px(P.mud0, cx - 3, cy - 1, 7, 1); }
      // naše zákopy ze zadu: přední linie a podpůrná, plné vojáků zády k nám, kteří sledují oblohu
      px(P.ink, 0, 132, W, 16); px(P.ink, 0, 164, W, 16);
      [28, 56, 84, 112].forEach((x, i) => put(sp.hegN, x, 176 + ((i + 1) % 2)));
      [14, 42, 70, 98, 126].forEach((x, i) => put(sp.hegN, x, 144 + (i % 2)));
      planks(0, W, 145); planks(4, W, 177);
      const prop = (c, cx, foot) => { if (c) g.drawImage(c, Math.round(cx - c.width / 2), Math.round(foot - c.height)); };
      prop(R.ammo, 28, 146); prop(R.rack, 56, 146); prop(R.crates, 84, 146); prop(R.sack, 112, 146); prop(R.ammo, 42, 178); prop(R.med, 70, 178); prop(R.soup, 98, 178); prop(R.crates, 126, 178);
      [[6, 146, 0], [20, 147, 2], [49, 147, 1], [105, 146, 0], [132, 147, 1], [14, 179, 1], [60, 179, 0], [86, 180, 2], [118, 179, 1]].forEach(([x, y, k]) => junk(x, y, k));
      sandbags(0, W, 134, P.mud3, P.sand); sandbags(0, W, 166, P.mud3, P.sand);
      wireCoil(0, W, 131); wireCoil(0, W, 163);
      const u = clamp(t / Timp), ix = 67, iy = hy + 18, x0 = -8, y0 = 6;
      const pos = (v) => [x0 + (ix - x0) * v, y0 + (iy - y0) * v ** 1.7];
      // stopovky ze zákopů
      if (u < 1) for (let k = 0; k < 14; k++) { const side = k % 2, sx = 14 + (k % 5) * 28, v = ((t * 1.6 + k * 0.37) % 1), [px0, py0] = pos(Math.min(1, u + 0.04)); px(P.yellow, sx + (px0 - sx) * v, 132 + (py0 - 132) * v, 1, 2); }
      if (u < 1) {
        for (let k = 38; k >= 1; k--) { const [tx, ty] = pos(Math.max(0, u - k * 0.011)); const s = k < 7 ? 3 : k < 20 ? 2 : 1; px(k < 5 ? P.yellow : k < 10 ? P.fire : k < 24 ? P.mud3 : P.mud2, tx + (hash(k, 1, 2) - 0.5) * 2, ty - (hash(k, 2, 2)) * 2, s, s); }
        const [cx, cy] = pos(u), ang = Math.atan2(iy - y0, ix - x0) * 0.9 + 0.3;
        for (let a = -7; a <= 7; a++) px(a > 4 ? P.rust : P.sand, cx + Math.cos(ang) * a, cy + Math.sin(ang) * a, 2, 2);         // trup
        for (let a = -5; a <= 5; a++) px(P.pale, cx - Math.sin(ang) * a * 1.4 + 1, cy + Math.cos(ang) * a * 1.4, 2, 1);          // křídla
        glow(cx, cy, 14, 0.45, '217,120,50');
      } else {
        const v = t - Timp;
        for (let k = 0; k < 40; k++) { const a = hash(k, 3, 4) * 2.2 + 0.4, sp2 = 20 + hash(k, 4, 4) * 40, tx = ix + Math.cos(Math.PI + a) * sp2 * v, ty = iy - Math.sin(a) * sp2 * v * 1.4 + 55 * v * v; if (v < 1.6) px(k % 3 ? P.mud2 : P.fire, tx, ty, 2, 2); }
        const h = Math.min(1, v * 2.5) * (v < 2.4 ? 1 : 0.8) * 46;
        for (let y = 0; y < h; y++) { const wd = 3 + Math.floor((y / 46) * 7); for (let xx = -wd; xx <= wd; xx++) { const n = hash(xx + 9, y + Math.floor(t * 12), 6); if (n > 0.28 + y / 90) px(y > h * 0.7 ? P.mud3 : n > 0.7 ? P.yellow : P.fire, ix + xx, iy - y); } }
        for (let k = 0; k < 24; k++) px(P.mud1, ix + (hash(k, 5, 5) - 0.5) * 20 + Math.sin(t * 2 + k) * 4, iy - 40 - ((t * 20 + k * 11) % 70), 3, 3);
        glow(ix, iy - 14, 50, 0.4 * Math.exp(-v * 0.5), '250,200,110');
      }
      vignette(0.45);
    },
    // ---- vrak za svítání, vítr roznáší papíry (135×240); Tp = čas, kdy začnou lítat papíry ----
    wreck(t, Tp = 2) {
      size(135, 240);
      const hy = 110;
      sky(hy, [P.dusk, P.rust, P.gold, P.pale]);
      glow(68, hy, 70, 0.55, '250,200,110');
      field(0, hy, W, H, [P.mud2, P.mud1, P.mud0], (x, y) => 0.15 + 0.5 * ((y - hy) / 130) + 0.15 * hash(x >> 2, y >> 2, 4));
      px(P.ink, 0, hy, W, 1);
      // zákopy po stranách + pozorovatelé (zepředu)
      px(P.ink, 0, 146, 22, 16); px(P.ink, 113, 146, 22, 16);
      put(sp.heg, 11, 160); put(sp.con, 124, 160);
      sandbags(0, 24, 152, P.mud3, P.sand); sandbags(111, 135, 152, P.olive2, P.olive3);
      if (R.wreck) g.drawImage(R.wreck, Math.round(68 - R.wreck.width / 2), 50);
      // kouř z vraku
      for (let k = 0; k < 16; k++) { const ph = ((t * 0.5 + k / 16) % 1), x = 78 + Math.sin(ph * 6 + k) * 5 + ph * 12, y = 110 - ph * 96, s = 3 + Math.floor(ph * 5); px(ph < 0.25 ? P.mud3 : P.mud2, x, y, s, s); px(P.mud1, x + 1, y + 1, Math.max(1, s - 2), Math.max(1, s - 2)); }
      if (Math.floor(t * 6) % 2) px(P.fire, 78, 120, 2, 2); else px(P.yellow, 79, 119, 2, 2);
      // papíry nesené větrem
      if (t >= Tp) for (let k = 0; k < 18; k++) { const side = k % 2 ? 1 : -1, v = ((t - Tp) * 0.35 + k / 18) % 1, x = 68 + side * (6 + 66 * v), y = 130 - 22 * v + Math.sin(v * 14 + k) * 7 - (k % 3) * 4; px(P.white, x, y, 3, 2); px(P.pale, x + (k % 2), y + 1, 2, 1); }
      vignette(0.4);
    },
    // ---- čtení papíru: nahoře Concord, dole Hegemonie (135×240) ----
    reading(t) {
      size(135, 240);
      field(0, 0, W, 120, [P.olive4, P.olive2, P.mud1], (x, y) => 0.15 + 0.5 * (y / 120) + 0.15 * hash(x >> 2, y >> 2, 4));
      field(0, 120, W, H, [P.mud0, P.mud1, P.steel], (x, y) => 0.15 + 0.5 * ((y - 120) / 120) + 0.15 * hash(x >> 2, y >> 2, 5));
      px(P.ink, 0, 119, W, 2);
      px(P.ink, 0, 96, W, 22); px(P.ink, 0, 160, W, 20);
      const read = (cx, foot, a, ph) => { put(a, cx, foot); const py = foot - 15 + (Math.floor(t * 1.5 + ph) % 2); px(P.ink, cx - 6, py - 1, 13, 10); px(P.white, cx - 5, py, 11, 8); for (let r = 0; r < 4; r++) px(P.mud2, cx - 4, py + 1 + r * 2, 7 + (r % 2), 1); px(P.rust, cx + 3, py + 5, 3, 3); };
      read(30, 112, sp.con, 0); read(104, 112, sp.conOff, 1);
      read(30, 176, sp.heg, 2); read(104, 176, sp.hegOff, 3);
      sandbags(0, W, 105, P.olive2, P.olive3); sandbags(0, W, 169, P.mud3, P.sand);
      vignette(0.4);
    },
    // ---- nové spojenectví: nahoře Kharsun + Hegemonie, dole Zahran + Concord (135×240); Tz = vstup Zahranu ----
    alliance(t, Tz = 3) {
      size(135, 240);
      field(0, 0, W, 120, [P.mud0, P.steel, P.gold], (x, y) => 0.05 + 0.45 * (y / 120) + 0.12 * hash(x >> 2, y >> 2, 4));
      field(0, 120, W, H, [P.navy, P.dusk, P.olive4], (x, y) => 0.05 + 0.5 * ((y - 120) / 120) + 0.12 * hash(x >> 2, y >> 2, 5));
      for (let x = 0; x < W; x++) px(P.ink, x, 119 + (x % 8 < 4 ? 0 : 1), 1, 2);
      const y1 = 98, y2 = 172;
      px(P.ink, 0, y1 - 8, W, 16); px(P.ink, 0, y2 - 8, W, 16);
      const br = (k) => (Math.floor(t * 2 + k) % 2 ? 0 : 1);
      const slide = (from, to, a, b) => from + (to - from) * clamp((t - a) / b);
      // nahoře: Hegemonie a Kharsun, každý sám na svém místě v zákopu (daleko od sebe)
      put(sp.heg, 16, y1 + br(0));
      put(sp.khRifle, slide(190, 68, 0, 1.4), y1 + (t < 1.4 ? Math.floor(t * 8) % 2 : br(1))); put(sp.khStd, slide(210, 118, 0, 1.4), y1 + (t < 1.4 ? Math.floor(t * 8 + 1) % 2 : br(0)));
      // dole: Zahran vstupuje později, Concord čeká
      const zt = t - Tz;
      put(sp.conOff, 118, y2 + br(0));
      put(sp.zhStd, slide(-40, 16, zt, 1.4), y2 + (zt < 1.4 ? Math.floor(zt * 8) % 2 : br(1))); put(sp.zhRifle, slide(-60, 68, zt, 1.4), y2 + (zt < 1.4 ? Math.floor(zt * 8 + 1) % 2 : br(0)));
      sandbags(0, W, y1 - 1, P.mud3, P.sand); sandbags(0, W, y2 - 1, P.olive2, P.olive3);
      vignette(0.35);
    },
  };
  return { canvas, draw(name, t, ...args) { scenes[name]?.(Math.max(0, t), ...args); } };
}
