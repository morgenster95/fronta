// Filmové scény Day 44 (23. 12. 2026, výhody patronů): sklad ubytovatele (stužka), detail kabátu s medailí, noviny na stole při svíčce, zákop v noci s ohněm a psem,
// deník s obálkou, důstojnická jídelna s oknem do zimní noci. Plátno 135×240 (×8), sprity a rekvizity ze hry 1:1, paleta Trench-24 s ditheringem.
import { off } from './cinema.js';
import { loadImage } from './assets.js';

const PROP = import.meta.glob('../../art/cine/prop_{desk_con,flag_con,stove,crates_s,barrels,mail_sack,lantern_post,soup_pot,armchair_con,wallmap,oillamp,stool}.png', { eager: true, import: 'default' });
const W = 135, H = 240;
const P = { ink: '#0e0d0c', dark: '#1c1a17', mud0: '#2b2722', mud1: '#3d3730', mud2: '#524a3f', mud3: '#6b6152', sand: '#857a68', bone: '#a39782', pale: '#c4b8a0', white: '#e3d9c3',
  steel: '#666d70', grey: '#8a9295', navy: '#141a2c', dusk: '#4b4560', rust: '#7e3b2a', rust2: '#5c2a22', fire: '#a85a36', gold: '#d98f3f', yellow: '#c9c26a', skin: '#db9b71', ol0: '#33351f', ol1: '#474a2a', ol2: '#5f6138', ol3: '#7c7c4a' };
const SNOW = ['#7f8a9b', '#a3aebb', '#c4cdd6', '#d6dde2'];
const WOOD = [P.ink, P.dark, P.mud0, P.mud1, P.mud2, P.mud3, P.sand, P.bone];
const WARM = [P.ink, P.dark, P.rust2, P.rust, P.fire, P.gold, P.yellow];
const COAT = [P.ink, P.dark, P.ol0, P.ol1, P.ol2, P.ol3, P.bone];
const PAPER = [P.dark, P.mud1, P.mud3, P.sand, P.bone, P.pale, P.white];
const NIGHT = [P.navy, '#1f2740', '#2c3a58', '#4a5872'];
const B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const by = (x, y) => (B[y & 3][x & 3] + 0.5) / 16;
const hash = (x, y, s = 0) => { let n = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const vn = (x, y, s) => { const a = Math.floor(x), b = Math.floor(y), f = x - a, h = y - b, u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h); return (hash(a, b, s) * (1 - u) + hash(a + 1, b, s) * u) * (1 - v) + (hash(a, b + 1, s) * (1 - u) + hash(a + 1, b + 1, s) * u) * v; };
const c01 = (v) => Math.max(0, Math.min(1, v));
const toC = (img) => { const o = off(img.width, img.height); o.getContext('2d', { willReadFrequently: true }).drawImage(img, 0, 0); return o; };
// rekvizity z archů mají občas kousek sousední buňky: nech jen kusy aspoň 12 % největšího
const clean = (c) => {
  const w = c.width, h = c.height, x = c.getContext('2d'), im = x.getImageData(0, 0, w, h), id = new Int32Array(w * h), n = [0];
  for (let i = 0; i < w * h; i++) if (im.data[i * 4 + 3] > 40 && !id[i]) { const k = n.length, st = [i]; n.push(0); id[i] = k; while (st.length) { const q = st.pop(); n[k]++; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = q % w + dx, Y = (q / w | 0) + dy, j = Y * w + X; if (X >= 0 && X < w && Y >= 0 && Y < h && !id[j] && im.data[j * 4 + 3] > 40) { id[j] = k; st.push(j); } } } }
  const m = Math.max(...n); for (let i = 0; i < w * h; i++) if (n[id[i]] < m * 0.12) im.data[i * 4 + 3] = 0;
  x.putImageData(im, 0, 0); return c;
};
const footOf = (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let y = c.height - 1; y >= 0; y--) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 40) return y + 1; return c.height; };

export { P, SNOW, WOOD, NIGHT, by, hash, vn, c01, toC, footOf };

export async function makeD44Scenes() {
  await Promise.all([document.fonts.load("8px 'Silkscreen'"), document.fonts.load("16px 'VT323'")]).catch(() => {});
  const art = off(W, H), g = art.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingEnabled = false;
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const img = async (s) => toC(await loadImage(s));
  const man = await (await fetch('/assets/soldiers/manifest.json')).json();
  const anim = (k, a, d) => Promise.all(man[k].anims[a][d].map((f) => img(`/assets/soldiers/${f}`)));
  const [salute, mug, rest, smoking, offW, talkE] = await Promise.all([anim('concord', 'salute', 'east'), anim('concord', 'mug', 'east'), anim('concord', 'rest', 'east'), anim('concord', 'smoking', 'east'), anim('concord_officer', 'walk', 'west'), anim('concord', 'talk', 'east')]);
  const [offWest, offSouth, dogSit, dogLie, bonds, post, star] = await Promise.all(['/assets/soldiers/concord_officer_west.png', '/assets/soldiers/concord_officer_south.png', '/assets/props/dog_collie_sit.png', '/assets/props/dog_collie_lie.png', '/assets/medals/war-bonds.png', '/assets/medals/field-post.png', '/assets/medals/officers-mess.png'].map(img));
  const R = Object.fromEntries(await Promise.all(Object.entries(PROP).map(async ([k, u]) => [k.match(/prop_(.+)\.png/)[1], clean(await img(u))])));
  R.soup_pot.getContext('2d').clearRect(17, 0, 9, 40); // úlomek sousední buňky archu
  const feet = new Map();
  const put = (c, cx, foot, flip = false) => {
    if (!feet.has(c)) feet.set(c, footOf(c));
    const x = Math.round(cx - c.width / 2), y = Math.round(foot - feet.get(c));
    if (flip) { g.save(); g.translate(x + c.width, y); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore(); } else g.drawImage(c, x, y);
  };
  const shadow = (cx, y, w) => { for (let k = 0; k < 3; k++) for (let x = -w + k * 2; x <= w - k * 2; x++) if (by((cx + x) | 0, y + k) < 0.7) px('rgba(14,13,12,0.5)', cx + x, y - 1 + k); };
  const tone = (ramp, v, x, y) => { const u = c01(v) * (ramp.length - 1), i = Math.floor(u); return ramp[Math.min(ramp.length - 1, i + (u - i > by(x, y) ? 1 : 0))]; };
  const vig = (cx, cy, rx, ry, k = 2.2, a = 0.82) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((x - cx) / rx, (y - cy) / ry); if (d > a && by(x, y) < (d - a) * k) px(P.ink, x, y); } };
  // text bez vyhlazení: vykreslí se bokem a pixely se prahují
  const tc = off(200, 24), tg = tc.getContext('2d', { willReadFrequently: true });
  const text = (s, x, y, color, font = "8px 'Silkscreen'", center = false) => {
    tg.clearRect(0, 0, 200, 24); tg.font = font; tg.textBaseline = 'alphabetic'; tg.fillStyle = '#000'; tg.fillText(s, 1, 16);
    const w = Math.ceil(tg.measureText(s).width), d = tg.getImageData(0, 0, 200, 24).data, x0 = center ? Math.round(x - w / 2) : x;
    for (let j = 0; j < 24; j++) for (let i = 0; i < Math.min(200, w + 2); i++) if (d[(j * 200 + i) * 4 + 3] > 120) px(color, x0 + i - 1, y + j - 16);
    return w;
  };
  const candle = (x, y, t) => {
    const f = Math.floor(t * 9) % 3;
    px(P.ink, x - 3, y - 13, 7, 14); px(P.pale, x - 2, y - 12, 5, 12); px(P.white, x - 2, y - 12, 2, 12); px(P.bone, x + 2, y - 10, 1, 10); px(P.ink, x, y - 15, 1, 3);
    px(P.fire, x - 1, y - 20, 3, 5); px(P.gold, x - 1, y - 19 - (f === 1 ? 1 : 0), 3, 4); px('#fff6dc', x, y - 19 + (f === 2 ? 1 : 0), 1, 4); px(P.gold, x, y - 22 - (f === 0 ? 1 : 0), 1, 2);
    px(P.ink, x - 7, y, 15, 3); px(P.steel, x - 6, y, 13, 1); px(P.mud3, x - 6, y + 1, 13, 1);
  };
  const lamp = (x, y, sw) => { px(P.ink, x, y - 30, 1, 30); px(P.ink, x - 4 + sw, y, 9, 13); px(P.steel, x - 3 + sw, y + 1, 7, 2); px(P.yellow, x - 2 + sw, y + 4, 5, 6); px('#fff6dc', x - 1 + sw, y + 5, 3, 4); px(P.steel, x - 3 + sw, y + 11, 7, 1); };

  // ---- sklad ubytovatele: police se složenými kabáty, bednami a botami, pult; ubytovatel přijde se stužkou, voják zasalutuje
  const store = (t) => {
    const fl = 0.93 + 0.07 * Math.sin(t * 7.1) * Math.sin(t * 4.4), lx = 70, ly = 82, F = 170;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const d = Math.hypot((x - lx) / 80, (y - ly) / 95); let v = 0.92 * fl - d * 0.55;
      if (y < F - 14) { const c = x % 11; v += (c === 0 ? -0.35 : c === 1 ? 0.05 : 0) + (vn(x / 1.4, y / 20, 11 + ((x / 11) | 0)) - 0.5) * 0.16; }
      else { const row = Math.floor((y - F + 14) / 9), s = (y - F + 14) % 9; v += (s === 0 ? -0.4 : 0) + (vn(x / 18 + row * 5, y / 2, 13) - 0.5) * 0.16 - 0.06; if ((x + row * 37) % 60 === 0) v -= 0.3; }
      px(tone(WOOD, v, x, y), x, y);
    }
    // police (0,45 m hluboké, tři patra): kabáty, boty, plechovky, balíky
    for (const [sx, sw] of [[4, 44], [88, 44]]) {
      px(P.ink, sx - 1, 84, 2, F - 98); px(P.ink, sx + sw - 1, 84, 2, F - 98);
      for (let r = 0; r < 3; r++) {
        const sy = 104 + r * 22; px(P.ink, sx - 1, sy, sw + 2, 4); for (let x = 0; x < sw; x++) { px(tone(WOOD, 0.62 * fl - Math.abs(sx + x - lx) / 190, x, sy), sx + x, sy); px(tone(WOOD, 0.4 * fl - Math.abs(sx + x - lx) / 190, x, sy + 1), sx + x, sy + 1); }
        for (let i = 0; i < 4; i++) {
          const x = sx + 2 + i * 10.5, k = Math.floor(hash(i, r, sx) * 3), dd = 0.72 * fl - Math.abs(x - lx) / 170;
          if (k === 0) for (let n = 0; n < 4; n++) for (let q = 0; q < 9; q++) { const yy = sy - 3 - n * 3; px(P.ink, x + q, yy + 2); px(tone(COAT, dd + (q < 2 ? 0.1 : 0) - n * 0.02, x + q, yy), x + q, yy); px(tone(COAT, dd - 0.14, x + q, yy + 1), x + q, yy + 1); } // složené kabáty
          else if (k === 1) { px(P.ink, x, sy - 10, 9, 10); for (let yy = 0; yy < 8; yy++) for (let q = 0; q < 7; q++) px(tone(WOOD, dd - 0.05 + (yy === 0 ? 0.15 : 0) - (yy === 4 ? 0.2 : 0), x + q, yy), x + 1 + q, sy - 9 + yy); px(P.rust, x + 3, sy - 9, 2, 8); } // balík s páskou
          else for (const q of [0, 5]) { px(P.ink, x + q, sy - 9, 4, 9); px(tone(WARM, dd * 0.45, x + q, sy), x + q + 1, sy - 8, 2, 7); px(P.ink, x + q + 3, sy - 3, 2, 3); } // boty
        }
      }
    }
    put(R.barrels, 112, F - 6); put(R.crates_s, 20, F - 5); put(R.mail_sack, 42, F - 6);
    lamp(lx, 70, Math.round(Math.sin(t * 1.4) * 1.2));
    // voják už stojí, ubytovatel přijde zprava, zastaví se u něj
    const ox = Math.max(71, 98 - t * 15), walk = ox > 71;
    shadow(54, F + 6, 9); shadow(ox, F + 6, 8);
    const st = t - 2.1;
    put(st < 0 ? salute[0] : salute[Math.min(5, Math.floor(st * 8))], 54, F + 6);
    if (walk) put(offW[Math.floor(t * 9) % 8], ox, F + 6); else put(offWest, ox, F + 6 - (Math.floor(t * 1.3) % 2 ? 0 : 0));
    if (!walk) { const n = Math.floor(t * 1.6) % 2; px(P.skin, ox - 8, F - 9 - n, 2, 2); px(P.ink, ox - 7, F - 8 - n, 4, 2); px(P.ol1, ox - 6, F - 9 - n, 4, 2); px(P.gold, ox - 10, F - 10 - n, 2, 3); px(P.white, ox - 10, F - 11 - n, 2, 1); }
    vig(64, 128, 78, 112);
  };

  // ---- detail kabátu: hrubé olivové sukno, klopa, popruh, mosazné knoflíky, na náprsní kapse medaile (z karty 1:1), dech a přejíždějící odlesk
  const coat = (t, medal = bonds) => {
    const br = Math.round(Math.sin(t * 1.9) * 1), fl = 0.95 + 0.05 * Math.sin(t * 6);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const yy = y + br, fold = vn(x / 17, yy / 46, 21) * 0.6 + vn(x / 7, yy / 30, 22) * 0.4, weave = (hash(x, yy, 23) - 0.5) * 0.1 + ((x + yy) % 3 === 0 ? -0.03 : 0);
      let v = 0.74 * fl - Math.hypot((x - 78) / 125, (y - 92) / 150) * 0.62 + (fold - 0.5) * 0.36 + weave;
      const edge = 40 + Math.round((yy - 120) * -0.05); if (x === edge || x === edge + 1) v = 0.06; else if (x === edge + 2) v += 0.13; // zapínání
      const lap = 40 + (112 - yy) * 0.55; if (yy < 112) { if (Math.abs(x - lap) < 1) v = 0.05; else if (x < lap && x > edge) v += 0.09; } // klopa
      px(tone(COAT, v, x, y), x, y);
    }
    // popruh přes rameno
    for (let y = 0; y < H; y++) for (let k = 0; k < 13; k++) { const x = 118 - Math.round((y + br) * 0.02) + k; if (x < W) px(k === 0 || k === 12 ? P.ink : k === 2 || k === 10 ? (y % 3 ? P.bone : P.mud3) : tone(WOOD, 0.62 - (k / 40) - y / 700, x, y), x, y); }
    // náprsní kapsa s chlopní
    const pk = 126 - br; px(P.ink, 60, pk, 46, 1); px(P.ink, 60, pk, 1, 50); px(P.ink, 105, pk, 1, 50); px(P.ink, 60, pk + 50, 46, 1);
    for (let i = 0; i <= 46; i++) { const h = pk + 12 + Math.round((1 - Math.abs(i - 23) / 23) * 5); px(P.ink, 60 + i, h); px(P.ol3, 60 + i, h - 2, i % 3 ? 1 : 0, 1); px(P.ol0, 60 + i, h + 1); }
    for (const [bx, b] of [[83, pk + 13], [33, 126 - br], [33, 176 - br], [31, 82 - br]]) { px(P.ink, bx - 3, b - 2, 7, 6); px(P.ink, bx - 2, b - 3, 5, 8); px(P.fire, bx - 2, b - 2, 5, 6); px(P.gold, bx - 2, b - 2, 4, 4); px('#fff6dc', bx - 1, b - 1, 1, 1); px(P.rust, bx, b + 1); }
    // medaile nad kapsou se stínem a odleskem
    const mx = 76, my = 97 - br, sw = Math.round(Math.sin(t * 2.2) * 0.6);
    g.save(); g.filter = 'brightness(0)'; g.globalAlpha = 0.55; g.drawImage(medal, mx + 2, my + 3); g.restore();
    g.drawImage(medal, 0, 0, 15, 8, mx, my, 15, 8); g.drawImage(medal, 0, 8, 15, 15, mx + sw, my + 8, 15, 15);
    const s = (t * 0.55) % 1.5; if (s < 1) { const q = Math.round(s * 34) - 8, md = g.getImageData(mx, my, 16, 23).data; for (let j = 0; j < 23; j++) for (const w of [0]) { const i = q - j / 2 + w | 0; if (i >= 0 && i < 15 && medal.getContext('2d').getImageData(i, j, 1, 1).data[3] > 40 && md[(j * 16 + i) * 4] > 90) px('#fff6dc', mx + i, my + j); } }
    vig(80, 110, 80, 118, 2.2, 0.75);
  };

  // ---- stůl při svíčce: noviny (paper) nebo deník s obálkou (diary)
  const table = (t, cx, cy) => {
    const fl = 0.94 + 0.06 * Math.sin(t * 8.1) * Math.sin(t * 5.3);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const row = Math.floor((x + 4) / 27), seam = (x + 4) % 27, d = Math.hypot((x - cx) / 105, (y - cy) / 125); let v = 0.66 * fl - d * 0.55 + (vn(x / 1.7, y / 26 + row * 9, 31 + row) - 0.5) * 0.17; if (seam < 1) v = 0.03; else if (seam === 1) v += 0.08; px(tone(WOOD, v, x, y), x, y); }
    return fl;
  };
  const sheet = (x0, y0, w, h, cx, cy, fl, seed, drop = 4) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (by(x0 + x, y0 + y) < 0.75) px(P.ink, x0 + x + 3, y0 + y + drop);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if ((x === 0 || x === w - 1) && hash(y, x, seed) > 0.8) continue; const X = x0 + x, Y = y0 + y; px(tone(PAPER, 0.98 * fl - Math.hypot((X - cx) / 190, (Y - cy) / 210) * 0.75 + (vn(X / 9, Y / 9, seed) - 0.5) * 0.08, X, Y), X, Y); }
  };
  const paper = (t) => {
    const cx = 112, cy = 78, fl = table(t, cx, cy), x0 = 9, y0 = 62, w = 112;
    sheet(x0, y0, w, 150, cx, cy, fl, 33);
    text('TRENCH GAZETTE', x0 + w / 2, y0 + 14, P.dark, undefined, true);
    px(P.dark, x0 + 5, y0 + 18, w - 10, 1); px(P.dark, x0 + 5, y0 + 20, w - 10, 1);
    text('THE FRONT STANDS', x0 + w / 2, y0 + 33, P.ink, undefined, true); text('IN THEIR DEBT', x0 + w / 2, y0 + 43, P.ink, undefined, true);
    px(P.mud3, x0 + 24, y0 + 48, w - 48, 1);
    // jméno: světlo ho zvýrazní, podtrhne ho tužka
    const nm = 'CALDER FENN', a = c01((t - 0.9) / 0.5);
    text(nm, x0 + w / 2, y0 + 62, P.rust2, undefined, true);
    const nw = 74; for (let i = 0; i < nw * a; i++) px(P.rust, x0 + w / 2 - nw / 2 + i, y0 + 65 + (hash(i, 1, 35) > 0.75 ? 1 : 0), 1, 1);
    text('BOUGHT WAR BONDS', x0 + w / 2, y0 + 77, P.dark, undefined, true); text('AND KEPT THE GUNS', x0 + w / 2, y0 + 87, P.dark, undefined, true); text('FED.', x0 + w / 2, y0 + 97, P.dark, undefined, true);
    px(P.dark, x0 + 5, y0 + 103, w - 10, 1);
    for (let c = 0; c < 2; c++) for (let r = 0; r < 14; r++) { const lx = x0 + 7 + c * 51, ly = y0 + 108 + r * 3; let x = 0; const end = r === 13 ? 22 : 45; while (x < end) { const l = 2 + Math.floor(hash(x, r + c * 20, 36) * 6); px(P.sand, lx + x, ly, Math.min(l, end - x), 1); x += l + 2; } }
    candle(113, 58, t); vig(66, 128, 84, 118);
  };
  const LINES = ['BISCUIT CAUGHT', 'A RAT AS BIG AS', 'ITSELF AND LAID', 'IT AT MY BOOTS.', 'THE SQUAD', 'CHEERED.'];
  const diary = (t, env = 2.6) => {
    const cx = 18, cy = 74, fl = table(t, cx, cy), x0 = 15, y0 = 64, w = 106, h = 92;
    px(P.ink, x0 - 4, y0 - 4, w + 9, h + 10); px(P.rust2, x0 - 3, y0 - 3, w + 7, h + 8); // kožené desky
    sheet(x0, y0, w, h, cx, cy, fl, 43, 2);
    for (let r = 0; r < 6; r++) px(P.bone, x0 + 5, y0 + 27 + r * 11, w - 10, 1);
    text('DAY 44', x0 + 8, y0 + 13, P.rust2);
    let n = Math.floor(Math.max(0, t - 0.2) * 34); const pen = [x0 + 8, y0 + 25];
    LINES.forEach((l, r) => { const s = l.slice(0, Math.max(0, n)); if (s) { const ww = text(s, x0 + 8, y0 + 25 + r * 11, P.navy); if (n <= l.length + 3) { pen[0] = x0 + 8 + ww; pen[1] = y0 + 25 + r * 11; } } n -= l.length; if (r === 5 && n > 0) { pen[0] = x0 + 74; pen[1] = y0 + 84; } });
    // tlapka od bláta v rohu stránky
    for (const [a, b, c, d] of [[92, 8, 5, 4], [90, 5, 2, 2], [93, 3, 2, 3], [96, 4, 2, 2]]) px(P.mud3, x0 + a, y0 + b, c, d);
    // tužka
    for (let i = 0; i < 24; i++) { px(P.ink, pen[0] + i + 1, pen[1] - i - 1, 3, 3); px(i < 3 ? P.ink : i < 6 ? P.pale : i > 21 ? P.steel : P.gold, pen[0] + i + 1, pen[1] - i - 1, 2, 2); }
    // obálka zespodu: zapečetěná, razítko
    const e = c01((t - env) / 0.5), ey = Math.round(240 - (1 - (1 - e) ** 3) * 121), ex = 22;
    if (e > 0) {
      sheet(ex, ey, 92, 52, cx, cy + 60, fl, 47);
      for (let i = 0; i < 46; i++) { const yy = ey + Math.round(i * 0.52); px(P.sand, ex + i, yy); px(P.sand, ex + 91 - i, yy); }
      px(P.ink, ex, ey, 92, 1); px(P.ink, ex, ey + 51, 92, 1); px(P.ink, ex, ey, 1, 52); px(P.ink, ex + 91, ey, 1, 52);
      for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) if (x * x + y * y <= 38) px(x * x + y * y > 24 ? P.rust2 : x + y < -3 ? P.fire : P.rust, ex + 46 + x, ey + 24 + y);
      text('FROM BEHIND', ex + 46, ey + 40, P.rust2, undefined, true); text('THE LINES', ex + 46, ey + 48, P.rust2, undefined, true);
    }
    candle(20, 58, t); vig(66, 128, 84, 118);
  };

  // ---- zákop v noci: předprseň s pytli a sněhem, záblesky na obzoru, oheň v trojnožce; voják se opírá, pes sedí, při dopadech si lehne k němu
  const FLK = [...Array(60).keys()].map((n) => [hash(n, 3, 71) * W, hash(n, 5, 72) * H, 10 + hash(n, 7, 73) * 14, hash(n, 9, 74)]);
  const trench = (t, shells) => {
    // shells = sekundy od začátku ostřelování (záporné = ještě klid)
    const F = 176, HZ = 92, hit = shells >= 0 ? Math.max(0, 1 - ((shells * 0.9) % 1) * 2.6) : Math.max(0, 0.35 - ((t * 0.31) % 1) * 1.4), k = shells >= 0 ? Math.floor(shells * 0.9) : Math.floor(t * 0.31), sx = [28, 104, 66, 118, 44][k % 5];
    const fl = 0.9 + 0.1 * Math.sin(t * 9.1) * Math.sin(t * 5.7), fx = 104, fy = F - 14;
    for (let y = 0; y < HZ; y++) for (let x = 0; x < W; x++) { const g0 = 0.1 + (y / HZ) * 0.62 + (vn(x / 26, y / 9, 61) - 0.5) * 0.24, d = Math.hypot((x - sx) / 46, (y - HZ + 4) / 42), f = hit * Math.max(0, 1 - d); px(f > 0.12 && by(x, y) < f * 1.3 ? (f > 0.75 ? '#fff6dc' : f > 0.5 ? P.gold : f > 0.28 ? P.fire : P.rust) : tone(NIGHT, g0, x, y), x, y); }
    for (let i = 0; i < 18; i++) { const x = Math.floor(hash(i, 1, 62) * W), y = Math.floor(hash(i, 2, 62) * 48); px((Math.floor(t * 2 + i) % 7) ? SNOW[1] : SNOW[3], x, y); }
    for (let x = 0; x < W; x++) { const h = HZ - 6 - Math.round(vn(x / 19, 2, 63) * 9); px('#10131f', x, h, 1, HZ - h + 8); }
    for (const [x, h, s] of [[16, 34, 1], [86, 24, -1], [122, 40, -1]]) { for (let y = 0; y < h; y++) px('#0b0d16', x + Math.round(Math.sin(y / 8)), HZ - y, y < h * 0.6 ? 3 : 2, 1); for (let q = 0; q < 6; q++) px('#0b0d16', x + s * q + 1, HZ - Math.round(h * 0.6) - q, 2, 1); }
    // pytle: tři řady, nestejně velké, nahoře sníh; světlo ohně zdola zprava
    for (let y = HZ + 2; y < F; y++) for (let x = 0; x < W; x++) { const c = x % 17, d = Math.hypot((x - fx) / 78, (y - fy) / 66); let v = 0.86 * fl - d * 0.62 + hit * 0.08; v += (c === 0 ? -0.35 : c === 1 ? 0.06 : 0) + (vn(x / 1.5, y / 17, 64 + ((x / 17) | 0)) - 0.5) * 0.17; if (y === 142 || y === 143) v -= 0.28; px(tone(WOOD, v, x, y), x, y); }
    for (let r = 0; r < 3; r++) for (let i = -1; i < 9; i++) {
      const w = 17 + Math.round(hash(i, r, 65) * 3), x0 = i * 18 + (r % 2 ? 9 : 0), y0 = HZ - 6 + r * 9;
      for (let y = 0; y < 10; y++) for (let x = 0; x < w; x++) { const cy2 = Math.min(y, 9 - y), cx2 = Math.min(x, w - 1 - x); if (cy2 + cx2 < 2) continue; const X = x0 + x, Y = y0 + y; if (X < 0 || X >= W) continue; const e = cy2 === 0 || cx2 === 0; px(e ? P.ink : tone(WOOD, 0.74 * fl - Math.hypot((X - fx) / 95, (Y - fy) / 105) * 0.5 - (y > 6 ? 0.14 : 0) + (y < 3 ? 0.08 : 0) + hit * 0.12, X, Y), X, Y); }
    }
    for (let x = 0; x < W; x++) { const h = 3 + Math.round(vn(x / 8, 4, 66) * 4); for (let y = 0; y < h; y++) px(SNOW[y === 0 ? 3 : y > h - 2 ? 0 : 1], x, HZ - 8 - h + 3 + y); }
    // laťový rošt a sníh na dně
    for (let y = F; y < H; y++) for (let x = 0; x < W; x++) { const s = (y - F) % 8, d = Math.hypot((x - fx) / 90, (y - fy) / 70); let v = 0.86 * fl - d * 0.5 + (vn(x / 20, y / 2, 67) - 0.5) * 0.18; if (s < 2) v = 0.04; px(tone(WOOD, v, x, y), x, y); const sn = vn(x / 11, y / 3.5, 68) * 0.75 + vn(x / 3, y / 1.8, 69) * 0.25 - 0.62 + (y - F) / 420; if (sn > 0 && s >= 2 && by(x, y) < sn * 9) px(SNOW[sn > 0.12 && by(x + 1, y) < 1.05 - d * 0.75 ? 2 : by(x, y) < 0.6 - d * 0.3 ? 1 : 0], x, y); }
    // oheň v trojnožce
    shadow(fx, F + 3, 10); put(R.soup_pot, fx, F + 4);
    for (let i = 0; i < 9; i++) { const a = (t * 0.7 + hash(i, 1, 69)) % 1; px(a < 0.5 ? P.gold : P.fire, fx - 4 + hash(i, 2, 69) * 9 + Math.sin(a * 7 + i) * 3, F - 6 - a * 46); }
    // voják a pes (pes se jen položí, když začne ostřelování)
    const down = shells > 0.5;
    shadow(52, F + 6, 9); shadow(73, F + 7, 9);
    put(shells < 0 ? smoking[t < 1.2 ? 0 : [1, 2, 3, 3, 2, 1, 0, 0][Math.floor((t - 1.2) * 2.2) % 8]] : rest[Math.floor(t * 1.5) % 3], 52, F + 6);
    if (down) put(dogLie, 72, F + 7, true); else put(dogSit, 73, F + 7, true);
    // hlína po dopadu
    if (shells >= 0) for (let i = 0; i < 22; i++) { const a = ((shells * 0.9) % 1) * 1.5 + hash(i, k, 70) * 0.2, vx = (hash(i, k, 71) - 0.5) * 80, x = sx + vx * a, y = HZ - 14 - 90 * a * (0.5 + hash(i, k, 72)) + 150 * a * a; if (y < F) px(i % 3 ? P.mud1 : P.mud3, x, y, 1 + (i % 2), 1 + (i % 2)); }
    for (const [x0, y0, sp, r] of FLK) px(r > 0.7 ? SNOW[3] : SNOW[1], (x0 + Math.sin(t * 0.9 + r * 9) * 4 - t * 4 + W * 9) % W, (y0 + t * sp) % H, r > 0.85 ? 2 : 1, r > 0.85 ? 2 : 1);
    vig(68, 134, 82, 118, 1.8, 0.86);
  };

  // ---- důstojnická jídelna: dřevěné obložení, okno se závěsy (noc, kopce, chalupa se světlem, padá sníh), kamna, vlajka, stůl s ubrusem a svíčkami
  const mess = (t) => {
    const fl = 0.95 + 0.05 * Math.sin(t * 6.7) * Math.sin(t * 4.1), F = 172, L = [[62, 128], [92, 128], [18, 150]];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const li = Math.max(...L.map(([a, b]) => 1 - Math.hypot((x - a) / 88, (y - b) / 92))); let v = 0.28 + li * 0.62 * fl;
      if (y < 48) v += (y % 15 < 2 ? -0.35 : 0) - 0.12 + (vn(x / 18, y / 2, 81) - 0.5) * 0.12;
      else if (y < 136) v += (x % 13 === 0 ? -0.2 : x % 13 === 1 ? 0.05 : 0) + (vn(x / 1.6, y / 22, 82 + ((x / 13) | 0)) - 0.5) * 0.12;
      else if (y < F - 14) { v -= 0.1; if (y < 139) v = y === 137 ? 0.75 : 0.1; else if ((x % 22 < 2) || y > F - 18) v -= 0.18; }
      else { const row = Math.floor((y - F) / 8), s = (y - F + 80) % 8; v += (s === 0 ? -0.32 : 0) + (vn(x / 16 + row * 7, y / 2, 83) - 0.5) * 0.15; }
      px(tone(WOOD, v, x, y), x, y);
    }
    // okno 0,95 × 1,2 m
    const wx = 66, wy = 85, ww = 25, wh = 31;
    px(P.ink, wx - 3, wy - 3, ww + 6, wh + 7); px(P.mud3, wx - 2, wy - 2, ww + 4, wh + 4); px(P.sand, wx - 2, wy - 2, ww + 4, 1);
    for (let y = 0; y < wh; y++) for (let x = 0; x < ww; x++) { let c = tone(NIGHT, 0.15 + y / wh * 0.6 + (vn(x / 8, y / 4, 84) - 0.5) * 0.25, x, y); const hill = 19 - Math.round(vn(x / 9, 1, 85) * 6); if (y >= hill) c = SNOW[y === hill ? 2 : y > 26 ? 1 : 0]; px(c, wx + x, wy + y); }
    px(P.pale, wx + 18, wy + 4, 3, 3); px(P.white, wx + 18, wy + 4, 2, 2); // měsíc
    px(P.ink, wx + 4, wy + 16, 8, 7); px(SNOW[3], wx + 3, wy + 15, 10, 2); px(P.gold, wx + 6, wy + 19, 2, 2); px(P.ink, wx + 10, wy + 12, 2, 3); px(P.steel, wx + 11 + (Math.floor(t * 2) % 2), wy + 9, 1, 2); // chalupa
    const fsh = (t * 0.45) % 1; if (fsh < 0.14) for (let x = 14; x < 24; x++) px(by(x, 1) < 0.6 ? P.fire : P.gold, wx + x, wy + 13 + (x % 3)); // daleká děla
    for (let i = 0; i < 14; i++) px(SNOW[3], wx + (hash(i, 1, 86) * ww + Math.sin(t + i) * 2 + ww) % ww, wy + (hash(i, 2, 86) * wh + t * 9) % wh);
    px(P.ink, wx + 12, wy, 1, wh); px(P.ink, wx, wy + 14, ww, 1);
    for (const [cx0, s] of [[wx - 6, 1], [wx + ww + 1, -1]]) for (let y = -4; y < wh + 6; y++) for (let x = 0; x < 6; x++) px(x === (s > 0 ? 5 : 0) ? P.ink : tone(COAT, 0.62 * fl - (x % 3 === 1 ? 0.2 : 0) - y / 180, cx0 + x, wy + y), cx0 + x, wy + y);
    px(P.gold, wx - 7, wy - 6, ww + 14, 1); px(P.ink, wx - 7, wy - 5, ww + 14, 1);
    for (let y = 0; y < 3; y++) px(SNOW[3 - y], wx + 1, wy + wh - 1 + y - 2, ww - 2, 1);
    // mapa na zdi, vlajka, kamna, křeslo
    g.drawImage(R.wallmap, 34, 92); put(R.flag_con, 118, F - 8); shadow(18, F - 7, 10); put(R.stove, 18, F - 7);
    px(P.ink, 16, 48, 5, F - 78); px(P.steel, 17, 48, 1, F - 78); px(P.mud1, 18, 48, 2, F - 78); // komín
    if (Math.floor(t * 7) % 3) { px(P.gold, 15, F - 16, 2, 1); }
    // muži za stolem: důstojník čelem, voják s hrnkem (stojí u stolu, celý vidět)
    shadow(100, F - 1, 8); put(offSouth, 100, F - 2 - (Math.floor(t * 0.9) % 2 ? 1 : 0) * 0);
    const T = [66, F - 13, 26, 14]; // stůl 1,5 m, 0,8 m vysoký, bílý ubrus
    px(P.ink, T[0] - 1, T[1] - 1, T[2] + 2, T[3] + 6);
    for (let y = 0; y < T[3]; y++) for (let x = 0; x < T[2]; x++) { const top = y < 5; px(top ? tone(PAPER, 0.96 * fl - y * 0.02, T[0] + x, T[1] + y) : tone(PAPER, 0.7 * fl - ((x + 2) % 6 < 2 ? 0.16 : 0) - y / 60, T[0] + x, T[1] + y), T[0] + x, T[1] + y); }
    for (const q of [2, T[2] - 4]) px(P.mud1, T[0] + q, T[1] + T[3], 2, 4);
    // svíčka, konvice, hrnky s párou
    const sx = T[0] + 13, sy = T[1] + 2; px(P.white, sx, sy - 6, 2, 6); px(P.gold, sx, sy - 9, 2, 3); px('#fff6dc', sx + (Math.floor(t * 8) % 2), sy - 8, 1, 2);
    px(P.ink, T[0] + 3, T[1] - 4, 6, 7); px(P.steel, T[0] + 4, T[1] - 3, 4, 5); px(P.grey, T[0] + 4, T[1] - 3, 1, 5); px(P.ink, T[0] + 9, T[1] - 2, 2, 1);
    px(P.ink, T[0] + 19, T[1] - 1, 4, 4); px(P.pale, T[0] + 20, T[1], 2, 2);
    for (let i = 0; i < 6; i++) { const a = (t * 0.5 + i / 6) % 1; if (by(i, a * 8 | 0) < 1 - a) px(P.pale, T[0] + (i % 2 ? 6 : 21) + Math.sin(a * 6 + i) * 2, T[1] - 5 - a * 13); }
    shadow(48, F + 3, 9); put(mug[Math.min(6, t < 0.8 ? 0 : [1, 2, 3, 4, 5, 5, 4, 3, 2, 2, 3, 4, 5, 5][Math.min(13, Math.floor((t - 0.8) * 3.2))])], 48, F + 3);
    // pes u kamen
    shadow(28, F + 13, 9); put(dogLie, 28, F + 13);
    vig(66, 134, 82, 116, 2, 0.84);
  };
  return { art, store, coat, paper, diary, trench, mess, dogSit, medals: { bonds, post, star }, W, H };
}
