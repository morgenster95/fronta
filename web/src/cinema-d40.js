// Filmové scény Day reelu Day 40 (19. 12. 2026): příběh z novin „Frost on the rails, submarines in the Sound“ (Tomas Wray, Port Ember).
// Tři nové kreslené scény: (1) mapa světa (art/world/hist_map.png ×2, ikony lodí, ponorek a vlaku), (2) přístav Port Ember za svítání se sněhovou plískanicí,
// (3) zaváté koleje z Korsku. Stejné pixelové měřítko jako hra: plátno přístavu a kolejí 135×240 (×8), mapa 270×480 (×4); loď a vlak z PixelLabu
// (art/cine/d40_*.png, 1:1 z archu v bočním pohledu, pohybují se jen do stran), Wray a lopata ze hry, vše ostatní kreslené v kódu paletou Trench-24 s ditheringem.
import { off } from './cinema.js';
import { loadImage } from './assets.js';
import mapSrc from '../../art/world/hist_map.png';
import steamerSrc from '../../art/cine/d40_steamer.png';
import locoSrc from '../../art/cine/d40_locoL.png';
import boxSrc from '../../art/cine/d40_boxL.png';
import flatSrc from '../../art/cine/d40_flatL.png';
import sandSrc from '../../art/cine/prop_sandbag_wall.png';
import flagSrc from '../../art/cine/prop_flag_heg.png';
import lanternSrc from '../../art/cine/prop_lantern_post.png';
import signSrc from '../../art/cine/prop_signpost.png';
import shipIc from '../../art/cine/hist_icon_ship.png';
import subIc from '../../art/cine/hist_icon_sub.png';
import trainIc from '../../art/cine/hist_icon_train.png';
import mapJson from '../../art/world/hist_map.json';

const shov = import.meta.glob('../../art/cine/anim/shovel_hegemony_*.png', { eager: true, import: 'default' });
const civ = import.meta.glob('../../art/cine/civ_wray_*.png', { eager: true, import: 'default' });
const W = 135, H = 240, MW = 270, MH = 480;
const P = { ink: '#0e0d0c', dark: '#1c1a17', mud0: '#2b2722', mud1: '#3d3730', mud2: '#524a3f', mud3: '#6b6152', sand: '#857a68', bone: '#a39782', pale: '#c4b8a0', white: '#e3d9c3',
  steel: '#666d70', grey: '#8a9295', water: '#2a3138', navy: '#141a2c', dusk: '#4b4560', rust: '#7e3b2a', rust2: '#5c2a22', fire: '#a85a36', gold: '#d98f3f', yellow: '#c9c26a', olive: '#6f7148' };
const B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const by = (x, y) => (B[y & 3][x & 3] + 0.5) / 16;
const hash = (x, y, s = 0) => { let n = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const load = (s) => loadImage(s).catch(() => null);
const toCanvas = (img) => { if (!img) return null; const o = off(img.width, img.height); o.getContext('2d').drawImage(img, 0, 0); return o; };
function footOf(c) {
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  for (let y = c.height - 1; y >= 0; y--) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) return y + 1;
  return c.height;
}
const flipped = (c) => { const o = off(c.width, c.height), g = o.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return o; };
// sníh na střechách: nad nejvyšším neprůhledným pixelem každého sloupce se přidá bílá čepice 1–2 px
function snowCap(c, seed) {
  const o = off(c.width, c.height + 3), g = o.getContext('2d'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  g.drawImage(c, 0, 3);
  for (let x = 0; x < c.width; x++) for (let y = 0; y < c.height; y++) if (d[(y * c.width + x) * 4 + 3] > 0) {
    const h = hash(x, 1, seed) > 0.5 ? 2 : 1;
    g.fillStyle = P.white; g.fillRect(x, 3 + y - h, 1, h); if (hash(x, 2, seed) > 0.7) { g.fillStyle = P.pale; g.fillRect(x, 3 + y - h - 1, 1, 1); }
    break;
  }
  return o;
}

export async function makeDay40Scenes() {
  const art = off(W, H), g = art.getContext('2d');
  const map = off(MW, MH), mg = map.getContext('2d');
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const field = (y0, y1, cols, f, x0 = 0, x1 = W) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const v = Math.max(0, Math.min(0.999, f(x, y))); const u = v * (cols.length - 1), i = Math.floor(u); px(u - i > by(x, y) ? cols[Math.min(cols.length - 1, i + 1)] : cols[i], x, y); } };
  const feet = new Map();
  const put = (c, cx, foot, ctx = g) => { if (!c) return; if (!feet.has(c)) feet.set(c, footOf(c)); ctx.drawImage(c, Math.round(cx - c.width / 2), Math.round(foot - feet.get(c))); };
  const R = {
    steamer: toCanvas(await load(steamerSrc)), loco: toCanvas(await load(locoSrc)), box: toCanvas(await load(boxSrc)), flat: toCanvas(await load(flatSrc)),
    lantern: toCanvas(await load(lanternSrc)), sign: toCanvas(await load(signSrc)),
    ship: await load(shipIc), sub: await load(subIc), train: await load(trainIc), mapImg: await load(mapSrc),
  };
  R.steamerL = flipped(R.steamer);
  R.sandbag = toCanvas(await load(sandSrc)); R.flag = toCanvas(await load(flagSrc)); R.mg = toCanvas(await load('/assets/props/mg_north-east.png'));
  R.walkE = (await Promise.all([...Array(8).keys()].map((i) => load(`/assets/soldiers/hegemony@walk_east_${i}.png`)))).filter(Boolean).map(toCanvas); R.walkW = R.walkE.map(flipped);
  { const c = R.loco, d = c.getContext('2d'), im = d.getImageData(0, 0, c.width, c.height), a = im.data; // oranžové ozdoby lokomotivy → tmavě rudý pruh Hegemonie
    for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 0 && a[i] > a[i + 1] + 35 && a[i] > a[i + 2] + 55) { a[i] = 126; a[i + 1] = 42; a[i + 2] = 34; }
    d.putImageData(im, 0, 0); }
  R.locoS = snowCap(R.loco, 3); R.boxS = snowCap(R.box, 5); R.flatS = snowCap(R.flat, 7);
  const wray = {};
  for (const d of ['east', 'south-east', 'north-east', 'west']) wray[d] = toCanvas(await load(civ[`../../art/cine/civ_wray_${d}.png`]));
  const dig = (await Promise.all(Object.keys(shov).sort().map((k) => load(shov[k])))).filter(Boolean).map(toCanvas).slice(3, 9);

  // ---------- 1. přístav Port Ember před svítáním ----------
  const sleet = (t, amount, seed) => {
    for (let i = 0; i < amount; i++) {
      const sp = 38 + hash(i, 1, seed) * 22, x0 = hash(i, 2, seed) * (W + 40), y = ((t * sp + hash(i, 3, seed) * H) % (H + 8)) - 4, x = (x0 - y * 0.35 + 200) % (W + 20) - 10;
      px(hash(i, 4, seed) > 0.5 ? P.pale : P.grey, x, y, 1, 3); px(P.grey, x - 1, y - 1, 1, 1);
    }
  };
  const smoke = (t, x, y0, n = 5, dx = 7) => { for (let k = 0; k < n; k++) { const a = (t * 0.3 + k / n) % 1, cx = x + a * dx + Math.sin(a * 5 + k), cy = y0 - a * 30, r = 1 + Math.round(a * 4); g.fillStyle = `rgba(${a < 0.35 ? '28,26,23' : '120,112,100'},${0.9 * (1 - a * 0.8)})`; g.fillRect(Math.round(cx - r), Math.round(cy - r), 2 * r, 2 * r); } };
  const glow = (cx, cy, r, c, a) => { const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(Math.round(cx - r), Math.round(cy - r), r * 2, r * 2); };
  const HY = 78; // obzor moře
  const harborBg = off(W, H); { // statické pozadí: nebe, město na ostrově, moře, nábřeží
    const bg = harborBg.getContext('2d'), p = (c, x, y, w = 1, h = 1) => { bg.fillStyle = c; bg.fillRect(Math.round(x), Math.round(y), w, h); };
    const fl = (y0, y1, cols, f) => { for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) { const v = Math.max(0, Math.min(0.999, f(x, y))); const u = v * (cols.length - 1), i = Math.floor(u); p(u - i > by(x, y) ? cols[Math.min(cols.length - 1, i + 1)] : cols[i], x, y); } };
    fl(0, HY, [P.ink, P.navy, P.dusk, P.rust2, P.fire], (x, y) => (y / HY) ** 2.1 * 0.97 + 0.04 * hash(x >> 1, y >> 1, 3));
    for (let i = 0; i < 26; i++) p(P.pale, Math.floor(hash(i, 1, 9) * W), Math.floor(hash(i, 2, 9) * 30), 1, 1); // poslední hvězdy
    // pevnost a město na ostrově (vlevo): věž, hradby, komíny, rozsvícená okna
    p(P.ink, 0, HY - 22, 54, 22);
    for (const [bx, bw, bh] of [[0, 9, 26], [10, 7, 18], [18, 8, 30], [27, 6, 21], [34, 9, 16], [44, 8, 24]]) { p(P.ink, bx, HY - bh, bw, bh); p(P.mud0, bx + 1, HY - bh + 1, bw - 2, 1); for (let k = 0; k < bh - 5; k += 5) for (let j = 2; j < bw - 2; j += 3) if (hash(bx + j, k, 5) > 0.45) p(P.gold, bx + j, HY - bh + 4 + k, 1, 2); }
    p(P.ink, 19, HY - 38, 6, 8); p(P.ink, 21, HY - 41, 2, 3); p(P.yellow, 21, HY - 36, 2, 3); // maják nad věží
    for (const cx of [13, 31, 47]) p(P.ink, cx, HY - 34, 2, 8);
    for (const [bx, bw, bh] of [[56, 7, 20], [64, 9, 28], [74, 6, 15]]) { p(P.ink, bx, HY - bh, bw, bh); p(P.mud0, bx + 1, HY - bh + 1, bw - 2, 1); for (let k = 0; k < bh - 5; k += 5) for (let j = 2; j < bw - 2; j += 3) if (hash(bx + j, k, 6) > 0.45) p(P.gold, bx + j, HY - bh + 4 + k, 1, 2); }
    // moře: tmavé, vlny, hlubší tón vpředu
    fl(HY, 172, [P.navy, P.water, P.steel], (x, y) => 0.05 + ((y - HY) / 94) * 0.8 + 0.06 * hash(x >> 1, y, 6));
    for (let i = 0; i < 40; i++) { const x = 4 + Math.floor(hash(i, 1, 20) * 76), y = HY + 2 + Math.floor(hash(i, 2, 20) * 28); if (hash(i, 3, 20) > 0.3) p(P.rust, x, y, 1, 2); }
    // mlha na pravém horizontu (kde se ukáže periskop): pás světlého ditheringu
    for (let y = HY - 8; y < HY + 26; y++) for (let x = 40; x < W; x++) { const dens = clamp01((x - 40) / 70) * (1 - Math.abs(y - (HY + 8)) / 18); if (dens > 0 && dens * 1.1 > by(x, y) * 1.4) p(hash(x, y, 4) > 0.55 ? P.sand : P.mud3, x, y); }
    // nábřeží z kamene: kostky, hrana, kotevní pachole
    fl(172, H, [P.mud2, P.mud1, P.mud0], (x, y) => 0.15 + ((y - 172) / 68) * 0.7 + 0.1 * hash(x >> 2, y >> 1, 7));
    for (let y = 176; y < H; y += 8) for (let x = ((y >> 3) & 1) * 6; x < W; x += 12) { p(P.ink, x, y, 1, 8); p(P.mud3, x + 1, y + 1, 10, 1); }
    for (let x = 0; x < W; x += 12) p(P.ink, x, 176, 12, 1);
    p(P.ink, 0, 171, W, 2); p(P.mud3, 0, 173, W, 1);
    for (const bx of [12, 52, 96]) { p(P.ink, bx - 1, 166, 6, 7); p(P.steel, bx, 167, 4, 4); p(P.grey, bx, 167, 4, 1); }
    // louže a sníh na dlažbě
    for (let i = 0; i < 140; i++) { const x = Math.floor(hash(i, 1, 2) * W), y = 178 + Math.floor(hash(i, 2, 2) * 60); p(hash(i, 3, 2) > 0.6 ? P.white : P.pale, x, y, 1 + (i & 1), 1); }
  }
  const wave = (t) => { // vlny: světlé čárky, které se pomalu posouvají
    for (let i = 0; i < 70; i++) { const y = HY + 4 + Math.floor(hash(i, 1, 8) * 86), x = (hash(i, 2, 8) * W + t * (3 + (y - HY) * 0.05)) % W; px((y - HY) > 40 ? P.grey : P.steel, x, y, 2 + (i % 3), 1); }
  };
  const periscope = (x, y, a, t) => { // tyč s hlavicí a V stopa za ní; a = 0..1 jen mění délku, nikdy průhlednost
    if (a <= 0) return;
    const L = Math.round(3 + 4 * a);
    px(P.steel, x, y - L, 2, L); px(P.pale, x, y - L, 1, L); px(P.white, x - 2, y - L - 1, 4, 2); px(P.ink, x - 2, y - L + 1, 1, 1);
    for (let k = 1; k < 10 * a + 3; k++) { px(P.white, x + 1 + k, y + (k >> 1), 1, 1); px(P.pale, x + 1 + k, y - (k >> 1) + 1, 1, 1); px(P.grey, x + 1 + k, y + (k >> 1) + 1, 1, 1); }
    const r = 3 + Math.floor(((t * 2.2) % 1) * 7); for (let k = -r; k <= r; k++) if ((k & 1) === 0) px(P.pale, x + k, y + 3 + (Math.abs(k) > r * 0.6 ? 1 : 0), 1, 1);
  };
  const harbor = (t, o = {}) => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; feet.clear();
    g.drawImage(harborBg, 0, 0);
    wave(t);
    // lucerny: dvě na nábřeží, rozsvěcí se po pokynu `lamps` (čas od začátku scény); plamen pod hlavou lucerny pulsuje
    const lamps = o.lamps ?? 0, lit = clamp01((t - lamps) / 0.5);
    for (const lx of [22, 116]) {
      put(R.lantern, lx, 170);
      if (lit > 0) { const fl2 = 0.8 + 0.2 * Math.sin(t * 9 + lx); glow(lx, 150, 20 + 3 * fl2, '217,143,63', 0.38 * lit * fl2); px(P.yellow, lx, 146, 2, 2); }
    }
    // parník: z přístavu vyplouvá doprava, před mlhou zastaví, otočí se a vrací se zpět k nábřeží
    const s0 = o.steamerAt ?? 9999, u = t - s0;
    if (u > -0.01) {
      const out = Math.min(1, clamp01(u / 3.2)), back = clamp01((u - 4.2) / 3.6), turned = u > 3.9;
      const sx = 24 + 52 * out - 52 * back, bobY = Math.sin(t * 1.6) > 0 ? 0 : 1;
      put(turned ? R.steamerL : R.steamer, sx, 128 + bobY);
      // zášleh na vodě pod trupem a kouř z komína (komín je ve sprite napravo / nalevo od středu)
      for (let k = 0; k < 6; k++) px(P.grey, sx - 40 + k * 14 + Math.floor(t * 4) % 3, 128 + bobY + 1, 6, 1);
      smoke(t, sx + (turned ? 8 : -8), 105 + bobY, 5, turned ? -9 : 9);
    }
    // periskop: dvakrát za sebou, na kraji mlhy
    const p1 = o.peri1 ?? 9999, p2 = o.peri2 ?? 9999;
    periscope(112, 100, Math.min(clamp01((t - p1) / 0.3), clamp01((p1 + 1.5 - t) / 0.4)), t);
    periscope(98, 94, Math.min(clamp01((t - p2) / 0.3), clamp01((p2 + 1.5 - t) / 0.4)), t);
    // Wray na nábřeží s poznámkami, dívá se na moře (zpráva pro Special Shipping Desk)
    put(wray[(Math.floor(t / 1.6) % 2) ? 'north-east' : 'east'], 72, 180 - (Math.floor(t * 1.4) % 2));
    sleet(t, 90, 11);
    return {};
  };

  // ---------- 2. zaváté koleje z Korsku (svět široký 340 px, kamera ukazuje 135) ----------
  const WW = 900, rail = off(WW, H), rg = rail.getContext('2d');
  const rp = (c, x, y, w = 1, h = 1) => { rg.fillStyle = c; rg.fillRect(Math.round(x), Math.round(y), w, h); };
  const RY = 158; // horní hrana kolejí
  { // pozadí: zamračené nebe, step bez konce, telegrafní sloupy, koleje, závěje
    const fl = (y0, y1, cols, f) => { for (let y = y0; y < y1; y++) for (let x = 0; x < WW; x++) { const v = Math.max(0, Math.min(0.999, f(x, y))); const u = v * (cols.length - 1), i = Math.floor(u); rp(u - i > by(x, y) ? cols[Math.min(cols.length - 1, i + 1)] : cols[i], x, y); } };
    fl(0, 100, [P.steel, P.grey, P.bone, P.pale], (x, y) => 0.1 + (y / 100) * 0.85 + 0.07 * (vnoise(x / 18, y / 6, 4) - 0.5) + 0.03 * hash(x >> 1, y, 3));
    for (let x = 0; x < WW; x++) { const hy = 99 + Math.round(2 * vnoise(x / 22, 0, 6)); rp(P.mud3, x, hy, 1, 4); rp(P.pale, x, hy, 1, 1); } // linie obzoru
    fl(102, H, [P.white, P.pale, P.bone, P.sand], (x, y) => 0.12 + ((y - 102) / 138) * 0.6 + 0.2 * (vnoise(x / 11, y / 3, 9) - 0.5) + 0.05 * hash(x, y, 2));
    for (const tx of [30, 112, 196, 280, 364, 448, 532, 616, 700, 784, 866]) { const ty = 100 + Math.round((tx % 7)); rp(P.ink, tx, ty - 34 + 10, 2, 34); rp(P.ink, tx - 4, ty - 24, 10, 1); rp(P.mud3, tx - 4, ty - 25, 10, 1); rp(P.ink, tx - 3, ty - 24, 1, 2); rp(P.ink, tx + 4, ty - 24, 1, 2); } // sloupy s izolátory
    for (let x = 26; x < WW - 6; x++) { const yy = 98 + ((x / 4) & 1) * 0 + Math.round(1.5 * Math.sin(x * 0.045) + 3); if ((x & 1) === 0) rp(P.ink, x, yy); }
    // těleso trati: štěrk, pražce, dvě kolejnice s lesklou hranou
    rp(P.mud2, 0, RY - 3, WW, 2); rp(P.ink, 0, RY - 4, WW, 1);
    for (let x = 0; x < WW; x += 5) { rp(P.mud1, x, RY, 3, 6); rp(P.ink, x + 3, RY, 1, 6); }
    rp(P.ink, 0, RY - 1, WW, 2); rp(P.steel, 0, RY - 1, WW, 1); rp(P.pale, 0, RY - 1, WW, 1);
    for (let x = 0; x < WW; x++) if ((x & 7) < 3) rp(P.grey, x, RY + 6, 1, 1);
    rp(P.ink, 0, RY + 5, WW, 1);
    // výhybka na pravém konci: odbočka (koleje se rozdělí)
    for (let x = 760; x < 900; x++) { const dy = Math.round(Math.max(0, (x - 774) * 0.28)); rp(P.ink, x, RY + 6 + dy, 1, 2); rp(P.steel, x, RY + 6 + dy, 1, 1); rp(P.mud1, x, RY + 8 + dy, 1, 1); }
    for (let x = 768; x < 890; x += 6) rp(P.mud1, x, RY + 8 + Math.round(Math.max(0, (x - 774) * 0.28)), 3, 3);
    // nádražní budova a vodárna v dálce (za tratí), střechy zasypané sněhem, rozsvícené okno
    for (const [bx, kind] of [[420, 'st'], [610, 'tw']]) { const y0 = 128; if (kind === 'st') { rp(P.ink, bx - 1, y0 - 1, 43, 31); rp(P.rust2, bx, y0, 41, 30); rp(P.mud1, bx, y0 + 10, 41, 20); for (let k = 0; k < 4; k++) rp(P.ink, bx + 4 + k * 9, y0 + 14, 5, 7), rp(k === 1 ? P.gold : P.mud0, bx + 5 + k * 9, y0 + 15, 3, 5); for (let r = 0; r < 8; r++) { rp(P.ink, bx - 3 + r, y0 - 8 + r, 47 - 2 * r, 1); rp(P.white, bx - 2 + r, y0 - 7 + r, 45 - 2 * r, 1); } rp(P.ink, bx + 30, y0 - 14, 4, 8); rp(P.white, bx + 30, y0 - 15, 4, 1); } else { rp(P.ink, bx - 1, y0 - 24, 24, 24); rp(P.mud2, bx, y0 - 23, 22, 22); rp(P.ink, bx + 3, y0, 3, 30); rp(P.ink, bx + 16, y0, 3, 30); rp(P.mud3, bx + 4, y0, 1, 30); for (let r = 0; r < 6; r++) { rp(P.ink, bx - 2 + r, y0 - 30 + r, 26 - 2 * r, 1); rp(P.white, bx - 1 + r, y0 - 29 + r, 24 - 2 * r, 1); } rp(P.ink, bx + 22, y0 - 8, 9, 2); rp(P.steel, bx + 23, y0 - 8, 7, 1); } }
    // závěje: bílé vrstvy s ditheringem po stranách tělesa a navátý sníh na hraně
    for (let x = 0; x < WW; x++) { const hgt = 7 + Math.round(6 * vnoise(x / 14, 3, 11) + 3 * vnoise(x / 4, 5, 12)); for (let y = 0; y < hgt; y++) { const yy = RY + 14 - y; rp(y > hgt - 2 ? P.white : (hash(x, y, 13) > 0.55 ? P.pale : P.bone), x, yy); } }
    for (let x = 0; x < WW; x++) { const hgt = 4 + Math.round(5 * vnoise(x / 9, 8, 14)); for (let y = 0; y < hgt; y++) rp(y === hgt - 1 ? P.white : P.pale, x, RY + 28 - y); }
  }
  const trainParts = [ // [sprite, střed x, foot y]: plošinový vůz, dva vagony, lokomotiva s tendrem, k signálu
    [R.flatS, 90], [R.boxS, 239], [R.boxS, 385], [R.boxS, 531], [R.locoS, 678],
  ];
  const railScene = (t, o = {}) => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; feet.clear();
    const cam = o.cam ?? 0;
    g.drawImage(rail, -Math.round(cam), 0);
    const X = (wx) => wx - cam; // svět → plátno
    // vlak: stojí, kola zasypaná sněhem
    for (const [spr, cx] of trainParts) put(spr, X(cx), RY + 2);
    // závěje přes kola: bílé hrbolky před sprity
    for (let x = 0; x < WW; x++) { const hgt = 3 + Math.round(3 * vnoise(x / 6, 21, 15)); for (let y = 0; y < hgt; y++) { const sx = X(x); if (sx < -1 || sx > W) continue; px(y === hgt - 1 ? P.white : (hash(x, y, 16) > 0.5 ? P.pale : P.bone), sx, RY + 3 - y); } }
    // hlídka na plošinovém voze (zrno hlídá Hegemonie): pytlový val s kulometem, vlajka, dva vojáci jdou po pytlích tam a zpět
    const top = RY + 2 - 44, fx0 = X(90);
    put(R.sandbag, fx0 + 40, top + 1); put(R.mg, fx0 + 40, top - 5); put(R.flag, fx0 - 56, top + 2);
    for (const [ph, sp] of [[0, 9], [2.1, 7]]) { const span = 70, u = ((t * sp + ph * 20) % (span * 2)), fwd = u < span, xx = fwd ? u : span * 2 - u, fr = Math.floor(t * 8) % R.walkE.length; put((fwd ? R.walkE : R.walkW)[fr], fx0 - 50 + xx - (xx > 76 ? 0 : 0), top + 2); }
    // tendr a lokomotiva: pára z komína a z kopule (stoupá a rozplývá se, nezastaví)
    smoke(t, X(678) + 52, RY - 62, 7, 10); smoke(t + 0.5, X(678) - 8, RY - 58, 5, 7);
    // semafor se zvednutým ramenem (červená) před lokomotivou
    const sx0 = X(830); put(R.sign, sx0, RY + 5);
    px(P.ink, sx0 - 7, RY - 28, 14, 2); px(P.rust, sx0 - 6, RY - 28, 9, 2); px(P.red || P.rust, sx0 + 2, RY - 31, 3, 3); px(P.rust2, sx0 + 3, RY - 30, 1, 1);
    // topiči/strojníci: dva s lopatou u výhybky, třetí jde po trati s hrncem čaje (neustále se hýbou)
    const wk = [[X(796), 0], [X(814), 0.45]];
    for (const [wx, ph] of wk) { const fr = dig[Math.floor(t * 5.5 + ph * 6) % dig.length]; put(fr, wx, RY + 17);
      const a = (t * 1.1 + ph) % 1; px(P.white, wx + 8 + Math.round(a * 8), RY + 6 - Math.round(Math.sin(a * Math.PI) * 9), 2, 2); px(P.pale, wx + 9 + Math.round(a * 8), RY + 7 - Math.round(Math.sin(a * Math.PI) * 9), 1, 1); }
    // sněžení: dvě vrstvy různě rychlé, vrstvy se pomalu posouvají do boku
    for (let layer = 0; layer < 2; layer++) for (let i = 0; i < (layer ? 70 : 45); i++) { const sp = layer ? 26 : 14, x = (hash(i, 1, 30 + layer) * (W + 30) - t * (layer ? 7 : 3) + 300) % (W + 30) - 10, y = ((t * sp + hash(i, 2, 30 + layer) * H) % (H + 6)) - 3; px(layer ? P.white : P.pale, x, y, layer ? 2 : 1, layer ? 2 : 1); }
    return { camMax: WW - W };
  };

  // ---------- 3. mapa světa s loděmi, ponorkami a vlakem (pixelová mapa ×2, okno 270×480) ----------
  const subs = mapJson.subs, rails = mapJson.routes.rail;
  const alongRoute = (pts, u) => { // bod na lomené čáře podle podílu 0..1
    let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
    let r = clamp01(u) * L; for (let i = 0; i < seg.length; i++) { if (r <= seg[i] || i === seg.length - 1) { const k = seg[i] ? Math.min(1, r / seg[i]) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; } r -= seg[i]; }
    return pts[pts.length - 1];
  };
  const mapScene = (t, o = {}) => {
    const cam = o.cam ?? 110; // vodorovná poloha okna v pixelech mapy ×2 (mapa 960×476)
    mg.setTransform(1, 0, 0, 1, 0, 0); mg.imageSmoothingEnabled = false; mg.clearRect(0, 0, MW, MH);
    mg.fillStyle = P.dark; mg.fillRect(0, 0, MW, MH);
    mg.drawImage(R.mapImg, 0, 2, 480, 236, -Math.round(cam), 2, 960, 472);
    const X = (x) => x * 2 - cam, Y = (y) => y * 2 + 4;
    const icon = (img, x, y, s) => { if (!img) return; const w = Math.round(img.width * s), h = Math.round(img.height * s); mg.drawImage(img, Math.round(x - w / 2), Math.round(y - h + 4), w, h); };
    const ring = (x, y, ph, col, maxR) => { const r = Math.round(2 + ((ph * 0.5) % 1) * maxR); mg.fillStyle = col; for (let a = 0; a < 24; a++) { const aa = (a / 24) * Math.PI * 2; if (a & 1) continue; mg.fillRect(Math.round(x + Math.cos(aa) * r), Math.round(y + Math.sin(aa) * r * 0.7), 1, 1); } };
    const pe = mapJson.places.portember;
    // Port Ember: lucerny pulzují nad pevností
    const pulse = 0.5 + 0.5 * Math.sin(t * 4);
    mg.fillStyle = pulse > 0.5 ? P.gold : P.yellow; mg.fillRect(Math.round(X(pe[0])), Math.round(Y(pe[1]) - 26), 2, 2);
    // ponorky číhají na moři; kolem nich kruhy
    for (const [sx, sy] of subs) { ring(X(sx), Y(sy), t * 0.9 + sx, P.pale, 18); icon(R.sub, X(sx) + Math.sin(t * 0.8 + sx) * 2, Y(sy), 0.62); }
    // parník vyplouvá z Port Ember na severozápad k ponorce, zastaví a vrací se
    const ud = o.shipAt != null ? t - o.shipAt : -1;
    if (ud >= 0) { const go = clamp01(ud / 3), back = clamp01((ud - 3.6) / 3); const k = go * (1 - back); const x = pe[0] + (97 - pe[0]) * k, y = pe[1] + (90 - pe[1]) * k; icon(R.ship, X(x), Y(y), 0.62); if (ud > 2.4 && ud < 4.2) ring(X(97), Y(90), (ud - 2.4) * 2, P.rust, 14); }
    // vlak z Korsku: jede po železnici na západ a zastaví na zasněžené trati (od času `trainAt`), sněžení houstne
    const ut = o.trainAt != null ? t - o.trainAt : -1;
    if (ut >= 0) {
      const stopU = 0.17, uu = Math.min(stopU, ut * 0.07), [tx, ty] = alongRoute(rails, uu);
      icon(R.train, X(tx), Y(ty), 0.62);
      const blocked = ut * 0.07 >= stopU;
      if (blocked) { mg.fillStyle = P.rust; mg.fillRect(Math.round(X(tx)) + 14, Math.round(Y(ty)) - 24, 7, 7); mg.fillStyle = P.white; mg.fillRect(Math.round(X(tx)) + 15, Math.round(Y(ty)) - 22, 5, 2); }
      // záplava sněhu podél tratě východně od vlaku
      for (let i = 0; i < 70; i++) { const u2 = stopU + hash(i, 1, 50) * 0.18, [sx, sy] = alongRoute(rails, u2), a = clamp01((ut - 1.2) / 2); if (hash(i, 2, 50) < a) { mg.fillStyle = hash(i, 3, 50) > 0.4 ? P.white : P.pale; mg.fillRect(Math.round(X(sx)) + Math.round((hash(i, 4, 50) - 0.5) * 14), Math.round(Y(sy)) + Math.round((hash(i, 5, 50) - 0.5) * 8), 3, 2); } }
    }
    for (let y = 446; y < MH; y++) for (let x = 0; x < MW; x++) { const v = (y - 446) / 34; mg.fillStyle = v + 0.12 * (hash(x >> 1, y, 71) - 0.5) > 0.45 ? P.dark : (hash(x, y, 72) > 0.5 ? P.mud0 : P.mud1); mg.fillRect(x, y, 1, 1); }
    for (let x = 0; x < MW; x++) { const h2 = 3 + Math.round(3 * vnoise(x / 9, 2, 73)); for (let y = 0; y < h2; y++) { mg.fillStyle = y === 0 ? P.white : P.pale; mg.fillRect(x, 446 + h2 - y, 1, 1); } }
    // sníh přes celé okno, po pádu času hustší
    const dens = o.snow ?? 0.3, n = Math.floor(30 + 90 * dens);
    for (let i = 0; i < n; i++) { const x = (hash(i, 1, 60) * (MW + 30) - t * 6 + 400) % (MW + 30) - 10, y = ((t * (18 + 12 * hash(i, 3, 60)) + hash(i, 2, 60) * MH) % (MH + 8)) - 4; mg.fillStyle = hash(i, 4, 60) > 0.4 ? P.white : P.pale; mg.fillRect(Math.round(x), Math.round(y), 2, 2); }
    return { portX: X(pe[0]), portY: Y(pe[1]) };
  };
  return { art, map, harbor, railScene, mapScene };
}
