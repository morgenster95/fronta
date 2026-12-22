// Filmové scény reelu „The rifle remembers“ (22. 12. 2026, rodové pušky): detail pažby (nůž vyřezává zářez), kryt s lucernou (družstvo si pušku nechá),
// čerstvý kříž ve sněhu za svítání (pes čeká, nástupce dostane pušku). Plátno 135×240 (×8), sprity ze hry 1:1, puška = sprite z karty 1:1, paleta Trench-24 s ditheringem.
import { off } from './cinema.js';
import { loadImage } from './assets.js';
import { drawWeapon } from './weapon-art.js';
import cratesSrc from '../../art/cine/prop_crates_s.png';
import bunkSrc from '../../art/cine/prop_bunk.png';
import rackSrc from '../../art/cine/prop_rifle_rack.png';

const W = 135, H = 240;
const P = { ink: '#0e0d0c', dark: '#1c1a17', mud0: '#2b2722', mud1: '#3d3730', mud2: '#524a3f', mud3: '#6b6152', sand: '#857a68', bone: '#a39782', pale: '#c4b8a0', white: '#e3d9c3',
  steel: '#666d70', grey: '#8a9295', navy: '#141a2c', dusk: '#4b4560', rust: '#7e3b2a', rust2: '#5c2a22', fire: '#a85a36', gold: '#d98f3f', yellow: '#c9c26a', skin: '#db9b71' };
const SNOW = ['#7f8a9b', '#a3aebb', '#c4cdd6', '#d6dde2'];
const B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const by = (x, y) => (B[y & 3][x & 3] + 0.5) / 16;
const hash = (x, y, s = 0) => { let n = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const vn = (x, y, s) => { const a = Math.floor(x), b = Math.floor(y), f = x - a, h = y - b, u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h); return (hash(a, b, s) * (1 - u) + hash(a + 1, b, s) * u) * (1 - v) + (hash(a, b + 1, s) * (1 - u) + hash(a + 1, b + 1, s) * u) * v; };
const c01 = (v) => Math.max(0, Math.min(1, v));
const toC = (img) => { const o = off(img.width, img.height); o.getContext('2d', { willReadFrequently: true }).drawImage(img, 0, 0); return o; };
const footOf = (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let y = c.height - 1; y >= 0; y--) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 40) return y + 1; return c.height; };

export async function makeRifleScenes() {
  const art = off(W, H), g = art.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingEnabled = false;
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const img = async (s) => toC(await loadImage(s));
  const anim = (n, k) => Promise.all([...Array(k).keys()].map((i) => img(`/assets/soldiers/hegemony@${n}_${i}.png`)));
  const [hatE, hatW, talkW, talkE, jogW, pointE, idleS] = await Promise.all([anim('hat_east', 9), anim('hat_west', 9), anim('talk_west', 9), anim('talk_east', 9), anim('jog_west', 8), anim('point_east', 9), anim('idle_south', 4)]);
  const [dog, cross, crates, bunk, rack] = await Promise.all([img('/assets/props/dog_shepherd_sit.png'), img('/assets/graves/heg_cross1.png'), img(cratesSrc), img(bunkSrc), img(rackSrc)]);
  const feet = new Map();
  const put = (c, cx, foot, flip = false) => {
    if (!feet.has(c)) feet.set(c, footOf(c));
    const x = Math.round(cx - c.width / 2), y = Math.round(foot - feet.get(c));
    if (flip) { g.save(); g.translate(x + c.width, y); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore(); } else g.drawImage(c, x, y);
  };
  const shadow = (cx, y, w) => { for (let k = 0; k < 3; k++) for (let x = -w + k * 2; x <= w - k * 2; x++) if (by((cx + x) | 0, y + k) < 0.7) px('rgba(20,22,34,0.45)', cx + x, y - 1 + k); };
  // malá puška do scény (1,25 m = 22 px): svisle opřená nebo vodorovně
  const small = (x, y, lying) => {
    if (lying) { px(P.ink, x - 1, y - 1, 24, 4); px(P.rust, x, y, 13, 2); px(P.rust2, x, y + 1, 5, 1); px(P.steel, x + 7, y - 1, 4, 1); px(P.steel, x + 13, y, 9, 1); }
    else for (let k = 0; k < 23; k++) { const xx = x + Math.round(k * 0.22), yy = y - k; px(P.ink, xx - 1, yy, 4, 1); px(k < 14 ? (k < 5 ? P.fire : P.rust) : P.steel, xx, yy, k < 14 ? 2 : 1, 1); }
  };
  // teplé světlo: ditherované zesvětlení po stupních
  const RAMP = [P.ink, P.dark, P.mud0, P.mud1, P.mud2, P.mud3, P.sand, P.bone];
  const lvl = (v, x, y) => { const u = c01(v) * (RAMP.length - 1), i = Math.floor(u); return RAMP[Math.min(RAMP.length - 1, i + (u - i > by(x, y) ? 1 : 0))]; };

  // ---- detail pažby: zářezy n → n+1 (k = 0..1 postup řezu), light = kde je lucerna; count = kolik zářezů už prošlo světlo (počítání)
  const guns = [];
  for (let n = 0; n < 6; n++) { const c = document.createElement('canvas'); await drawWeapon(c, 0, 0, n); guns.push(c); }
  const data = guns.map((c) => c.getContext('2d').getImageData(0, 0, c.width, c.height).data);
  const diff = (a, b) => { const o = [], w = guns[0].width; for (let i = 0; i < data[a].length; i += 4) if (data[a][i] !== data[b][i] || data[a][i + 1] !== data[b][i + 1]) o.push([(i / 4) % w, (i / 4 / w) | 0]); return o.sort((p, q) => p[1] - q[1]); };
  const strokes = [0, 1, 2, 3].map((n) => diff(n, n + 1));
  const stock = (t, { n, k = -1, count = -1, day = false }) => {
    const fl = 0.93 + 0.07 * Math.sin(t * 8.3) * Math.sin(t * 5.1), gx = 30, gy = 92;
    // bedna pod puškou: široká prkna se šmouhami dřeva, hřebíky, světlo zleva shora
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const row = Math.floor((y + 6) / 34), seam = (y + 6) % 34, d = Math.hypot((x - 34) / 100, (y - 70) / 120);
      let v = (day ? 0.62 : 0.60 * fl) - d * (day ? 0.3 : 0.52) + (vn(x / 26 + row * 9, y / 1.6, 31 + row) - 0.5) * 0.17;
      if (seam < 2) v = 0.04; else if (seam === 2) v += 0.1;
      px(lvl(v, x, y), x, y);
    }
    for (let r = 0; r < 7; r++) for (const nx of [9, 122]) { px(P.ink, nx, r * 34 + 8, 3, 3); px(P.steel, nx, r * 34 + 8, 2, 2); }
    if (day) for (let x = 0; x < W; x++) { const h = 14 + Math.round(vn(x / 13, 1, 41) * 12), b = 222 - Math.round(vn(x / 11, 3, 42) * 10); for (let y = 0; y < h; y++) px(SNOW[y > h - 3 ? 1 : hash(x, y, 4) > 0.8 ? 2 : 3], x, y); for (let y = b; y < H; y++) px(SNOW[y < b + 2 ? 3 : 2], x, y); }
    // stín pušky a puška 1:1 (vidět pažbu a závěr, hlaveň pokračuje mimo obraz)
    g.save(); g.filter = 'brightness(0)'; g.globalAlpha = 0.6; g.drawImage(guns[0], gx + 3, gy + 6); g.restore();
    g.drawImage(guns[n], gx, gy);
    if (count >= 0) for (let i = 0; i < Math.min(n, 4); i++) { const a = count - i; if (a > 0 && a < 1.15) for (const [x, y] of strokes[i]) { px(P.gold, gx + x - 1, gy + y); px(P.gold, gx + x + 1, gy + y); px('#fff6dc', gx + x, gy + y); } }
    if (k >= 0) {
      const S = strokes[n], done = Math.round(c01(k) * S.length);
      for (let i = 0; i < done; i++) px('#fff6dc', gx + S[i][0], gy + S[i][1]);
      const [tx, ty] = S[Math.min(S.length - 1, done)], wob = Math.floor(t * 9) % 2, away = Math.max(0, k - 1) * 60, X = gx + tx + away, Y = gy + ty + wob + away;
      // hobliny
      for (let i = 0; i < 7; i++) { const a = (t * 1.3 + i / 7) % 1; if (k < 1) px(i % 2 ? P.gold : P.fire, X - 3 - a * 9 + i, Y + 2 + a * a * 34, 2, 1); }
      // nůž: čepel od hrotu šikmo vpravo dolů, střenka, pěst v rukavici a rukáv kabátu
      for (let i = 0; i < 20; i++) { const w = i < 7 ? 1 + (i >> 1) : 5; px(P.ink, X + i, Y + i - 1, 1, w + 2); px(P.grey, X + i, Y + i, 1, w); px(P.white, X + i, Y + i, 1, 1); }
      for (let i = 20; i < 24; i++) { px(P.ink, X + i, Y + i - 3, 1, 11); px(P.gold, X + i, Y + i - 2, 1, 2); px(P.steel, X + i, Y + i, 1, 6); }
      // rukavice a rukáv: v osách nože (a = podél čepele, b = kolmo), zaoblená pěst se čtyřmi prsty a palcem
      for (let yy = 8; yy < 110; yy++) for (let xx = 8; xx < 110; xx++) {
        const a = (xx + yy) / 2 - 2, q = (yy - xx) / 2; let c = null;
        if (a > 21 && a < 26 && Math.abs(q - 1) < 3.5) c = Math.abs(q - 1) > 2.6 ? P.ink : q < 0 ? P.fire : P.rust;
        if (a >= 25 && a < 47) { const f = Math.floor((a - 25) / 5.5), u = ((a - 25) % 5.5) / 5.5, r = 9.5 + 1.8 * Math.sin(u * 3.14) - (f === 3 ? 1.5 : 0); if (q > -r + 1 && q < 9) c = q < -r + 2 || q > 8 ? P.ink : (u < 0.13 && q < 3) ? P.ink : q < -5 ? P.bone : by(xx, yy) < (q + 7) / 15 ? P.mud3 : P.sand; }
        if (a >= 27 && a < 40 && Math.abs(q - 5) < 3.4) c = Math.abs(q - 5) > 2.4 || a < 28 ? P.ink : q < 5 ? P.bone : P.sand;
        if (a >= 46 && a < 51 && Math.abs(q) < 12) c = Math.abs(q) > 11 || a < 47 ? P.ink : q < -4 ? P.sand : P.mud2;
        if (a >= 51 && Math.abs(q) < 15 + (a - 51) * 0.1) c = Math.abs(q) > 14 + (a - 51) * 0.1 || a < 52 ? P.ink : by(xx, yy) < (q + 13) / 24 + 0.12 * Math.sin(a / 5) ? '#3f474b' : q < -9 ? P.grey : P.steel;
        if (c) px(c, X + xx, Y + yy);
      }
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((x - 60) / 92, (y - 112) / 135); if (d > 0.85 && by(x, y) < (d - 0.85) * (day ? 1.2 : 2.4)) px(P.ink, x, y); }
  };

  // ---- kryt: trámy, zemní stěny, lucerna, puška na bedně, tři muži z družstva
  const dugout = (t) => {
    const fl = 0.92 + 0.08 * Math.sin(t * 7.7) * Math.sin(t * 4.3), lx = 67, ly = 88, F = 168;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const d = Math.hypot((x - lx) / 74, (y - ly) / 88); let v = 0.98 * fl - d * 0.6;
      if (y < 52) { v -= 0.12; if ((y % 13) < 2) v = 0.05; else v += (vn(x / 20, y / 1.5, 51) - 0.5) * 0.14; } // strop z kulatiny
      else if (y < F - 20) { const c = x % 15; v += c === 0 ? -0.4 : c === 1 ? 0.06 : (vn(x / 1.5, y / 18, 52 + ((x / 15) | 0)) - 0.5) * 0.16; if (y === 96 || y === 97) v -= 0.2; }
      else { v += (vn(x / 7, y / 3, 53) - 0.5) * 0.22 - 0.04; if (y < F - 17) v = 0.03; }
      px(lvl(v, x, y), x, y);
    }
    for (const bx of [4, 124]) { px(P.ink, bx - 1, 50, 9, F - 68); for (let y = 50; y < F - 20; y++) for (let x = 0; x < 7; x++) px(lvl(0.5 * fl - Math.abs(y - ly) / 260 + (x < 2 ? 0.1 : 0) + (vn(x, y / 9, 54) - 0.5) * 0.15, bx + x, y), bx + x, y); }
    px(P.ink, 0, 50, W, 7); for (let x = 0; x < W; x++) for (let y = 51; y < 56; y++) px(lvl(0.55 * fl - Math.abs(x - lx) / 190 + (y === 51 ? 0.12 : 0), x, y), x, y);
    // drobky hlíny ze stropu při vzdáleném dopadu
    for (let i = 0; i < 12; i++) { const a = (t * 0.5 + hash(i, 1, 61)) % 1.6; if (a < 1) px(i % 2 ? P.sand : P.mud3, 14 + hash(i, 2, 62) * 108, 57 + a * a * 90); }
    put(bunk, 22, F - 12); put(rack, 112, F - 13);
    // lucerna na háku
    const sw = Math.round(Math.sin(t * 1.3) * 1.2);
    px(P.ink, lx, 57, 1, 13); px(P.ink, lx - 4 + sw, 70, 9, 13); px(P.steel, lx - 3 + sw, 71, 7, 2); px(P.yellow, lx - 2 + sw, 74, 5, 6); px('#fff6dc', lx - 1 + sw, 75 + (Math.floor(t * 8) % 2), 3, 4); px(P.steel, lx - 3 + sw, 81, 7, 1);
    // muži: vlevo sundá helmu a drží ji, vpravo se dívá a krátce promluví, prostřední za bednou čistí pušku
    shadow(38, F, 9); shadow(98, F + 2, 9);
    put(hatE[Math.min(8, Math.max(0, Math.floor((t - 1.2) * 5)))], 38, F - (t > 3 && Math.floor(t * 1.1) % 2 ? 1 : 0));
    put(t < 2.6 ? talkW[Math.floor(t * 3) % 2 ? 0 : 6] : hatW[Math.min(8, Math.floor((t - 2.6) * 5))], 98, F + 2);
    put(talkE[[0, 6, 7, 6][Math.floor(t * 1.6) % 4]], 68, F + 1);
    const ty = F - 8; // bedna jako stůl (0,6 m = 10 px + deska)
    px(P.ink, 47, ty - 2, 42, 17); for (let y = 0; y < 15; y++) for (let x = 0; x < 40; x++) px(y < 3 ? lvl(0.86 * fl - (y === 2 ? 0.2 : 0), x, y) : y % 6 === 3 ? P.mud0 : lvl(0.5 * fl + (vn(x / 9, y, 55) - 0.5) * 0.2, x, y), 48 + x, ty - 1 + y);
    small(56, ty - 2, true);
    const rag = 58 + Math.round((Math.sin(t * 4.2) * 0.5 + 0.5) * 14); px(P.ink, rag - 1, ty - 5, 7, 5); px(P.white, rag, ty - 4, 5, 3); px(P.pale, rag, ty - 2, 5, 1); px(P.skin, rag + 1, ty - 5, 3, 2);
    put(crates, 20, F + 26);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((x - 67) / 84, (y - 118) / 118); if (d > 0.8 && by(x, y) < (d - 0.8) * 2.2) px(P.ink, x, y); }
  };

  // ---- kříž ve sněhu za svítání: had = false (puška opřená o kříž, nástupce přichází), true (nástupce má pušku, pes u něj)
  const FL = [...Array(70).keys()].map((n) => [hash(n, 3, 71) * W, hash(n, 5, 72) * H, 9 + hash(n, 7, 73) * 14, hash(n, 9, 74)]);
  const HZ = 100, GY = 148;
  const grave = (t, had) => {
    const SKY = [P.navy, P.dusk, P.rust2, P.fire, P.gold];
    for (let y = 0; y < HZ; y++) for (let x = 0; x < W; x++) { const v = c01(0.02 + (y / HZ) ** 1.5 * 0.9 - Math.abs(x - 92) / 420 + (vn(x / 30, y / 5, 75) - 0.5) * 0.2) * 3.99, i = Math.floor(v); px(SKY[Math.min(4, i + (v - i > by(x, y) ? 1 : 0))], x, y); }
    // vzdálený hřeben a pahýly stromů, sloupy s dráty
    for (let x = 0; x < W; x++) { const h = HZ - 5 - Math.round(vn(x / 24, 2, 76) * 13); px('#3a3a4c', x, h, 1, HZ - h); px('#8a8f9e', x, h, 1, 1); }
    for (const [x, h, s] of [[12, 40, 1], [30, 26, -1], [120, 46, -1], [104, 22, 1]]) { for (let y = 0; y < h; y++) px(P.ink, x + Math.round(Math.sin(y / 9) * 1.2), HZ + 4 - y, y < h * 0.6 ? 3 : 2, 1); for (let k = 0; k < 7; k++) { px(P.ink, x + s * k + 1, HZ + 4 - Math.round(h * 0.62) - k, 2, 1); if (k < 5) px(P.ink, x - s * k + 1, HZ + 4 - Math.round(h * 0.8) - k, 1, 1); } px(SNOW[2], x, HZ + 3 - h, 2, 1); }
    // sníh: vlny závějí, teplý odlesk od východu
    for (let y = HZ; y < H; y++) for (let x = 0; x < W; x++) { const n = vn(x / 22, y / 6, 77) * 0.7 + vn(x / 7, y / 2.4, 78) * 0.3, v = c01(0.28 + (y - HZ) / 260 + (n - 0.5) * 0.75) * 2.99, i = Math.floor(v); let c = SNOW[Math.min(3, i + (v - i > by(x, y) ? 1 : 0))]; if (y < HZ + 26 && by(x, y) < 0.3 - (y - HZ) / 90 - Math.abs(x - 92) / 300) c = '#c99a7a'; px(c, x, y); }
    // stopy nástupce ve sněhu (zprava)
    const hx = had ? 92 : Math.max(92, 146 - t * 17), walking = !had && hx > 92;
    for (let x = 134; x > hx + 6; x -= 7) px(SNOW[0], x, GY + 7 + ((x / 7) & 1) * 3, 3, 2);
    // čerstvá hlína, kříž s helmou, puška
    for (let y = -4; y < 9; y++) for (let x = -14; x <= 14; x++) if ((x / 14) ** 2 + (y / 8) ** 2 < 1 - hash(x, y, 79) * 0.25) px(by(x + 60, y + GY) < 0.45 + y * 0.04 ? P.mud1 : P.mud2, 62 + x, GY - 6 + y);
    put(cross, 62, GY - 4); 
    if (!had) small(69, GY - 1, false);
    // kamarád vlevo: helma dole, pak ukáže na pušku; po předání stojí
    shadow(26, GY + 2, 9);
    const pt = t - 4.0;
    put(!had ? (pt > 0 ? pointE[Math.min(6, Math.floor(pt * 6))] : hatE[t < 1.1 ? 8 : Math.max(0, 8 - Math.floor((t - 1.1) * 5))]) : hatE[Math.min(8, Math.max(0, Math.floor((t - 0.5) * 5)))], 26, GY + 2 - (Math.floor(t * 1.2) % 2 && (had || pt < 0) ? 1 : 0));
    // pes čeká u kříže, pak sedí vedle nástupce (hlava občas)
    const dx = had ? 112 : 46, dy = had ? GY + 9 : GY + 10; shadow(dx, dy, 7); put(dog, dx, dy, had || t > 2.2);
    // nástupce: přichází bez pušky, zastaví, dostane ji
    shadow(hx, GY + 8, 9);
    put(had ? idleS[Math.floor(t * 3) % 4] : walking ? jogW[Math.floor(t * 7) % 8] : talkW[Math.floor(t * 1.4) % 2 ? 0 : 6], hx, GY + 8);
    for (const [fx, fy, sp, r] of FL) px(r > 0.8 ? '#fff' : SNOW[3], (fx + Math.sin(t * 0.8 + r * 9) * 4 - t * 3 + W * 4) % W, (fy + t * sp) % H, r > 0.85 ? 2 : 1, r > 0.85 ? 2 : 1);
  };
  return { art, stock, dugout, grave, dog, small, W, H };
}
