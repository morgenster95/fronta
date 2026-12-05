// Filmové scény reelu o kopání miny (5. 12. 2026). Kreslené v kódu, sprity a rekvizity ze hry 1:1 (voják 19×30 px).
//  • quarry   – lom za soumraku (135×240): vlajka Hegemonie, kolejnice, vlak s trámy, bednami a krumpáči jede zleva
//  • adit     – vstup do štoly (90×160): násep z PixelLabu, lucerna, řada ženistů s nářadím
//  • cut      – řez zemí (135×240): tunel Hegemonie pod zemí nikoho, kopáči; fáze 'plan' | 'counter' | 'rule'
//  • listen   – zákop Concordu (90×160): ženista poslouchá u stěny, druhý kope zpětný tunel
import { off } from './cinema.js';
import { P, hash, by, clamp, sprite, loadAny } from './cinema-leaders.js';
import aditSrc from '../../web/public/assets/props/mine_adit.png';
import cratesSrc from '../../art/cine/prop_crates_s.png';
import lanternSrc from '../../art/cine/prop_lantern_post.png';
import barrelsSrc from '../../art/cine/prop_barrels.png';

export async function makeDigScenes(tex = {}, anims = {}) {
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

  const R = { adit: await loadAny(aditSrc), crates: await loadAny(cratesSrc), lantern: await loadAny(lanternSrc), barrels: await loadAny(barrelsSrc) };
  const sp = { hegS: await S('hegemony', 'south'), hegE: await S('hegemony', 'east'), hegW: await S('hegemony', 'west'), conS: await S('concord', 'south'), conW: await S('concord', 'west'), conE: await S('concord', 'east'), conN: await S('concord', 'north'),
    sapE: await S('hegemony_sapper', 'east'), sapS: await S('hegemony_sapper', 'south'), csapW: await S('concord_sapper', 'west'), csapS: await S('concord_sapper', 'south'), csapN: await S('concord_sapper', 'north'),
    walkH: A('hegemony', 'walk', 'east'), walkHS: A('hegemony', 'walk', 'south') };
  // vlajka (kreslená v kódu): Hegemonie = ocelově šedá s rezavým pruhem, Concord = olivová se žlutou hvězdou
  const flag = (x, y, side, t) => { px(P.ink, x - 1, y, 2, 30); px(P.mud3, x, y, 1, 30); for (let yy = 0; yy < 9; yy++) for (let xx = 0; xx < 15; xx++) { const w = Math.round(Math.sin(t * 3 + xx * 0.45) * 1); const rust = side === 0 && yy >= 3 && yy < 6; px(yy === 0 || yy === 8 || xx === 14 ? P.ink : side === 0 ? (rust ? P.rust : P.steel) : P.olive2, x + 1 + xx, y + 1 + yy + w); } if (side === 1) px(P.yellow, x + 7, y + 4, 2, 2); };
  const scenes = {
    // ---- lom za soumraku s vlakem (135×240) ----
    quarry(t, dur = 8) {
      size(135, 240);
      const HZ = 70;
      field(0, 0, W, HZ, [P.navy, P.dusk, P.rust, P.fire], (x, y) => (y / HZ) ** 1.3 + 0.05 * hash(x >> 2, y >> 1, 3));
      for (let k = 0; k < 14; k++) px(hash(k, 5, 9) > 0.6 ? P.white : P.pale, Math.round(hash(k, 1, 9) * W), Math.round(hash(k, 2, 9) * HZ * 0.45));
      // stěny lomu: stupňovité skály s ditheringem
      for (let x = 0; x < W; x++) { const top = Math.round(HZ - 6 - 22 * (Math.sin(x / 11) * 0.5 + 0.5) - 8 * hash(x >> 3, 1, 4)); for (let y = top; y < HZ + 54; y++) { const n = by(x, y), shade = clamp((y - top) / 60 + 0.1 * hash(x >> 1, y >> 1, 6)); px(shade + (n - 0.5) * 0.35 > 0.5 ? P.mud2 : shade + (n - 0.5) * 0.35 > 0.25 ? P.mud3 : P.sand, x, y); if (y === top) px(P.ink, x, y); } }
      for (let k = 0; k < 40; k++) px(P.ink, Math.round(hash(k, 3, 8) * W), HZ + Math.round(hash(k, 4, 8) * 50), 2, 1);
      flag(104, HZ - 30, 0, t);
      // zem lomu: štěrk, dvě kolejnice a pražce
      field(0, HZ + 54, W, H, [P.mud1, P.mud2, P.mud3], (x, y) => 0.3 + 0.25 * hash(x >> 1, y >> 1, 11) + 0.2 * Math.sin(y / 9));
      const ry = 170;
      for (let x = 0; x < W; x += 6) px(P.ink, x, ry + 2, 3, 12);
      px(P.ink, 0, ry + 4, W, 2); px(P.steel, 0, ry + 4, W, 1); px(P.ink, 0, ry + 10, W, 2); px(P.steel, 0, ry + 10, W, 1);
      // vlak: plošinový vůz zleva doprava (od 0 do poloviny)
      const u = clamp(t / dur), cx = -70 + u * 190;
      px(P.ink, cx, ry - 4, 66, 18); px(P.mud1, cx + 1, ry - 3, 64, 12); px(P.mud3, cx + 1, ry - 3, 64, 2);
      for (const wx of [10, 24, 42, 56]) { px(P.ink, cx + wx, ry + 9, 7, 7); px(P.steel, cx + wx + 1, ry + 10, 5, 5); px(P.ink, cx + wx + 3, ry + 12, 1, 1); }
      for (let k = 0; k < 9; k++) { px(P.ink, cx + 3 + k * 7, ry - 14, 6, 11); px(P.sand, cx + 4 + k * 7, ry - 13, 4, 9); px(P.mud3, cx + 4 + k * 7, ry - 13, 4, 2); }     // trámy
      if (R.crates) g.drawImage(R.crates, Math.round(cx + 40), Math.round(ry - 4 - R.crates.height));
      for (let k = 0; k < 3; k++) { px(P.ink, cx + 6 + k * 3, ry - 22, 1, 8); px(P.steel, cx + 5 + k * 3, ry - 23, 3, 1); }                                    // krumpáče
      for (let k = 0; k < 5; k++) { const sx = (cx + 70 - k * 14), pt = Math.round(Math.sin(t * 8 + k) * 1); px(P.mud3, sx, ry - 6, 2 + (k % 2), 1); px(P.pale, sx + 1, ry - 7 + pt, 1, 1); }  // dým z lokomotivy se nekreslí, jen prach
      // vojáci vykládají
      put(at(sp.walkH, t, 7) || sp.hegE, 108, 216); put(sp.hegS, 80, 226); put(sp.hegS, 60, 220); put(at(sp.walkH, t, 7, 3) || sp.hegE, 24, 232);
      glow(100, 60, 38, 0.3, '240,170,70');
      vignette(0.45);
    },
    // ---- vstup do štoly (90×160): násep z PixelLabu, lucerna, řada ženistů ----
    adit(t, dur = 8) {
      size(90, 160);
      field(0, 0, W, 70, [P.navy, P.dusk, P.rust2], (x, y) => (y / 70) ** 1.2 + 0.05 * hash(x >> 2, y >> 1, 3));
      field(0, 70, W, H, [P.mud1, P.mud2, P.mud3], (x, y) => 0.25 + 0.3 * hash(x >> 1, y >> 1, 12) + 0.2 * Math.sin(y / 8));
      px(P.ink, 0, 70, W, 1);
      if (R.adit) { const k = 1.5; const w = Math.round(R.adit.width * k), h = Math.round(R.adit.height * k); g.imageSmoothingEnabled = false; g.drawImage(R.adit, Math.round(45 - w / 2), 108 - h, w, h); }
      glow(45, 96, 34 + 2 * Math.sin(t * 9), 0.3, '240,170,70');
      if (R.lantern) g.drawImage(R.lantern, 6, 108 - R.lantern.height);
      // řada ženistů s nářadím jde ke štole zleva doprava a mizí v otvoru
      const u = clamp(t / dur);
      for (let k = 0; k < 4; k++) { const x = -14 + k * 20 + u * 66, w = at(sp.walkH, t, 7, k * 2) || sp.hegE; if (x < 40) put(w, x, 134 + (k % 2) * 4); }
      for (let k = 0; k < 5; k++) { const x = 8 + k * 17; px(P.ink, x, 140, 7, 3); px(P.sand, x + 1, 140, 5, 1); }                       // trámy na zemi
      vignette(0.5);
    },
    // ---- řez zemí (135×240): tunel pod zemí nikoho ----
    cut(t, ph = 'plan') {
      size(135, 240);
      const GY = 70;                                                                                                                  // povrch
      field(0, 0, W, GY, [P.navy, P.dusk, P.rust], (x, y) => (y / GY) ** 1.2 + 0.04 * hash(x >> 2, y >> 1, 3));
      field(0, GY, W, H, [P.mud0, P.mud1, P.mud2], (x, y) => 0.15 + 0.5 * ((y - GY) / (H - GY)) * 0.3 + 0.25 * hash(x >> 1, y >> 1, 14) + 0.1 * Math.sin(x / 13 + y / 9));
      for (let k = 0; k < 70; k++) px(P.ink, Math.round(hash(k, 1, 33) * W), GY + 4 + Math.round(hash(k, 2, 33) * (H - GY - 6)), 2, 1);
      px(P.ink, 0, GY - 1, W, 2); px(P.mud3, 0, GY + 1, W, 1);
      // vlevo zákop Hegemonie s vlajkou, vpravo zákop Concordu (bunkr a drát nad zemí)
      flag(14, GY - 34, 0, t); put(sp.hegS, 24, GY + 1); put(sp.hegS, 8, GY + 1);
      flag(118, GY - 34, 1, t); put(sp.conN || sp.conS, 112, GY + 1); put(sp.conN || sp.conS, 126, GY + 1);
      for (let x = 44; x < 100; x += 6) { px(P.ink, x, GY - 8, 1, 8); px(P.mud3, x, GY - 7, 1, 6); if (x < 94) px(P.steel, x, GY - 5, 6, 1); }                  // drát v zemi nikoho
      // tunel Hegemonie: vodorovná chodba v hloubce, roste zleva doprava
      const tunnelY = 138, tx0 = 14, grow = ph === 'plan' ? clamp(t / 5) : 1, tx1 = tx0 + Math.round(grow * 88);
      const tun = (x0, x1, y, h) => { px(P.ink, x0, y - 2, x1 - x0, h + 4); px(P.dark, x0, y, x1 - x0, h); for (let x = x0; x < x1; x += 8) { px(P.mud3, x, y - 1, 2, h + 2); px(P.sand, x, y - 1, 2, 1); } px(P.mud3, x0, y - 2, x1 - x0, 1); };
      px(P.ink, 11, GY, 8, tunnelY - GY + 6); px(P.dark, 12, GY, 6, tunnelY - GY + 4);                                                       // šachta dolů
      tun(14, tx1, tunnelY, 16);
      glow(tx1 - 6, tunnelY + 8, 22 + 2 * Math.sin(t * 9), 0.45, '240,170,70');
      // kopáči Hegemonie (od hlavy tunelu dozadu), vozík s hlínou
      const nD = ph === 'rule' ? 5 : 3;
      for (let k = 0; k < nD; k++) put(sp.sapE || sp.hegE, tx1 - 10 - k * 14, tunnelY + 16);
      px(P.ink, tx1 - 6, tunnelY + 14, 4, 4);
      if (ph === 'rule') { const sz = 14 + 10 * clamp((t - 0.5) / 2.5); px(P.ink, tx1 + 2, tunnelY + 15 - sz, 18, sz + 1); px(P.rust, tx1 + 3, tunnelY + 16 - sz, 16, sz - 1); px(P.gold, tx1 + 3, tunnelY + 16 - sz, 16, 2); }   // nálož roste
      if (ph !== 'plan') {                                                                                                          // zpětný tunel Concordu zprava
        const cx1 = 116 - Math.round((ph === 'rule' ? 0.55 : clamp(t / 4)) * 62), cy = tunnelY + 40;
        px(P.ink, 117, GY, 8, cy - GY + 6); px(P.dark, 118, GY, 6, cy - GY + 4);
        tun(cx1, 120, cy, 14);
        put(sp.csapW || sp.conW, cx1 + 8, cy + 14); put(sp.csapW || sp.conW, cx1 + 24, cy + 14);
        glow(cx1 + 4, cy + 8, 16, 0.35, '240,170,70');
      }
      vignette(0.5);
    },
    // ---- zákop Concordu: odposlech (90×160) ----
    listen(t) {
      size(90, 160);
      field(0, 0, W, 60, [P.navy, P.dusk, P.rust2], (x, y) => (y / 60) ** 1.2 + 0.05 * hash(x >> 2, y >> 1, 3));
      field(0, 60, W, H, [P.mud0, P.mud1, P.mud2], (x, y) => 0.2 + 0.3 * hash(x >> 1, y >> 1, 15) + 0.1 * Math.sin(x / 10));
      px(P.ink, 0, 60, W, 2);
      // zadní stěna zákopu s trámy a pytli nahoře
      for (let x = 0; x < W; x += 10) { px(P.ink, x, 62, 3, 40); px(P.mud3, x, 62, 2, 40); }
      for (let y = 62; y < 100; y += 6) px(P.ink, 0, y, W, 1);
      for (let x = 0; x < W; x += 12) { px(P.ink, x, 54, 11, 8); px(P.sand, x + 1, 55, 9, 3); px(P.mud3, x + 1, 58, 9, 3); }
      // ženista přitiskl ucho k trámu / dřevěné tyči, druhý kope zpětný tunel
      const nod = Math.round(Math.sin(t * 2.2) * 1);
      px(P.ink, 33, 96, 4, 30); px(P.sand, 34, 96, 2, 30);                                                                            // tyč stetoskopu
      put(sp.csapS || sp.conS, 34, 134 - (Math.floor(t * 1.6) % 2));
      px(P.ink, 54, 98, 18, 24); px(P.dark, 55, 99, 16, 22);                                                                          // začátek zpětného tunelu
      put(sp.csapN || sp.conN, 62, 126 + nod);
      for (let k = 0; k < 4; k++) { const u = ((t * 1.2 + k / 4) % 1); px(P.pale, 38 - u * 6, 92 - u * 8, 1, 1); px(P.bone, 28 + Math.sin(u * 6) * 2, 96 - u * 12, 1, 1); }
      glow(63, 110, 16, 0.3, '240,170,70');
      for (let k = 0; k < 8; k++) px(P.pale, Math.round(hash(k, 4, 8) * W), Math.round(hash(k, 5, 8) * 140), 1, 1);
      vignette(0.5);
    },
  };
  return { canvas, draw(name, t, a, b) { scenes[name](t, a, b); } };
}
