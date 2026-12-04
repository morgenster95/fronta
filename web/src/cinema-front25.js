// Filmové scény Day reelu Day 25 (4. 12. 2026). Kreslené v kódu, sprity a rekvizity ze hry 1:1 (voják 19×30 px).
//  • mess   – Mess Hall (90×160): stanová hala s kamny a konvicí, vlevo kout Hegemonie, vpravo kout Concordu, nástěnka u vchodu (hi = zvýraznění)
//  • border – jižní hranice za soumraku (135×240): poušť, silnice, závora, dvojitá stráž Kharsunu a Zahranu, vůz obchodníka odjíždí
import { off } from './cinema.js';
import { P, hash, by, clamp, sprite, loadAny } from './cinema-leaders.js';
import benchSrc from '../../art/cine/prop_bench.png';
import boardSrc from '../../art/cine/prop_notice_board.png';
import barrelsSrc from '../../art/cine/prop_barrels.png';
import cratesSrc from '../../art/cine/prop_crates_s.png';
import signSrc from '../../art/cine/prop_signpost.png';
import lanternSrc from '../../art/cine/prop_lantern_post.png';
import cartSrc from '../../web/public/assets/props/cart_horse_anim.png';
import khRifle from '../../art/cine/kharsun_b/kharsun_rifleman_south.png';
import khStd from '../../art/cine/kharsun_b/kharsun_standard_south.png';
import zhRifle from '../../art/cine/zahran/zahran_rifleman_south.png';
import zhStd from '../../art/cine/zahran/zahran_standard_south.png';

export async function makeFront25Scenes(tex = {}, anims = {}) {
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
  const R = { bench: await loadAny(benchSrc), board: await loadAny(boardSrc), barrels: await loadAny(barrelsSrc), crates: await loadAny(cratesSrc), sign: await loadAny(signSrc), lantern: await loadAny(lanternSrc), cart: await loadAny(cartSrc) };
  const sp = { heg: await S('hegemony', 'south'), con: await S('concord', 'south'), hegE: await S('hegemony', 'east'), conW: await S('concord', 'west'),
    eatH: A('hegemony', 'eat', 'south'), eatC: A('concord', 'eat', 'south'), smokeH: A('hegemony', 'smoke', 'south'), warmC: A('concord', 'warmhands', 'south'), smokeC: A('concord', 'smoke', 'south'), warmH: A('hegemony', 'warmhands', 'south'), idleH: A('hegemony', 'idle', 'south'), idleC: A('concord', 'idle', 'south'),
    khRifle: await toCanvas(khRifle), khStd: await toCanvas(khStd), zhRifle: await toCanvas(zhRifle), zhStd: await toCanvas(zhStd) };

  const scenes = {
    // ---- Mess Hall (90×160): stan, kamna s konvicí, koutky stran, nástěnka ----
    mess(t, hi = 0) {
      size(90, 160);
      // plátnová zeď se švy a prověšenou střechou
      field(0, 0, W, 98, [P.mud2, P.mud3, P.sand, P.mud3], (x, y) => 0.25 + 0.35 * (y / 98) + 0.08 * hash(x >> 2, y >> 1, 5) + (((x + 7) % 22) < 1 ? -0.18 : 0));
      for (let x = 0; x < W; x++) { const sag = 14 + Math.round(5 * Math.sin(x / W * Math.PI)); px(P.ink, x, sag, 1, 2); px(P.mud1, x, sag + 2, 1, 1); for (let y = 0; y < sag; y++) px(y > sag - 3 ? P.mud1 : P.dark, x, y); }
      for (let x = 11; x < W; x += 22) for (let y = 17; y < 98; y += 6) px(P.mud1, x, y, 1, 3);             // šev se stehy
      px(P.ink, 0, 98, W, 2);
      // podlaha z prken a slámy
      for (let y = 100; y < H; y++) for (let x = 0; x < W; x++) { const pl = (x / 10) | 0, n = hash(pl, (y >> 3) + pl, 91); px(x % 10 === 0 || y % 8 === 0 ? P.ink : n < 0.33 ? P.mud1 : n < 0.66 ? P.mud0 : P.mud2, x, y); }
      for (let k = 0; k < 26; k++) px(P.sand, Math.round(hash(k, 1, 7) * W), 102 + Math.round(hash(k, 2, 7) * 56), 3, 1);
      // křídou čára mezi kouty (každá strana má svůj kout)
      for (let y = 102; y < H; y += 3) px(P.pale, 44, y, 1, 2);
      // tyč stanu uprostřed (od hřebene až k zemi, s patkou), lano a kolíky
      px(P.ink, 43, 12, 5, 94); px(P.mud3, 44, 12, 3, 94); px(P.mud1, 46, 12, 1, 94); for (let y = 16; y < 100; y += 12) px(P.mud1, 44, y, 3, 1);
      px(P.ink, 40, 104, 11, 3); px(P.mud2, 41, 104, 9, 1);
      for (let k = 0; k < 2; k++) for (let i = 0; i < 18; i++) px(P.mud1, k ? 47 + i * 1.5 : 43 - i * 1.5, 14 + i * 0.9);       // lana ke stěnám
      // litinová kamna u zadní stěny (kreslená v kódu 1:1, 0,6×1,4 m ≈ 10×24 px) s komínem a konvicí
      px(P.ink, 63, 36, 4, 56); px(P.steel, 64, 36, 2, 56);                                                                            // komín
      px(P.ink, 59, 80, 14, 21); px(P.steel, 60, 81, 12, 8); px(P.mud3, 60, 89, 12, 11); px(P.ink, 63, 91, 6, 6); px(P.fire, 64, 92, 4, 4); px(P.yellow, 65, 93, 2, 2);     // tělo, dvířka s ohněm
      px(P.ink, 58, 78, 16, 3); px(P.steel, 59, 79, 14, 1); px(P.ink, 60, 101, 3, 3); px(P.ink, 69, 101, 3, 3);                           // deska a nohy
      glow(66, 94, 26 + 2 * Math.sin(t * 9), 0.34, '217,120,50');
      px(P.ink, 61, 72, 9, 7); px(P.steel, 62, 73, 7, 5); px(P.pale, 62, 73, 2, 1); px(P.ink, 70, 74, 4, 2); px(P.ink, 61, 70, 9, 2); px(P.mud3, 63, 69, 5, 1);                 // konvice
      for (let k = 0; k < 7; k++) { const u = ((t * 0.7 + k / 7) % 1); px(P.pale, 73 + Math.sin(u * 7 + k) * 2, 72 - u * 20, 1 + (k % 2), 1); }                   // pára z hrdla
      // cedule s rozkazy stojí na zemi u zadní stěny (nohy na podlaze), při „board“ zvýrazněná
      if (R.board) g.drawImage(R.board, 3, 100 - R.board.height);
      if (hi > 0) { glow(17, 84, 26 + 4 * Math.sin(t * 6), 0.5 * hi, '255,230,150'); const a = 0.55 + 0.45 * Math.sin(t * 8); px(P.gold, 2, 69, 30, 1); px(P.gold, 2, 101, 30, 1); px(P.gold, 2, 69, 1, 33); px(P.gold, 32, 69, 1, 33); g.globalAlpha = a; px(P.white, 3, 70, 28, 1); g.globalAlpha = 1; }
      // petrolejka nad stolem (z kódu): lucerna visí z hřebene stanu
      px(P.ink, 21, 14, 1, 14); px(P.ink, 19, 28, 5, 6); px(P.yellow, 20, 29, 3, 4); glow(21, 31, 30 + 2 * Math.sin(t * 11), 0.26, '250,200,110');
      // kout Hegemonie (vlevo): lavice a tři muži jedí, jeden kouří
      const table = (x0, x1, y) => { px(P.ink, x0, y, x1 - x0, 9); px(P.mud2, x0 + 1, y + 1, x1 - x0 - 2, 3); px(P.mud1, x0 + 1, y + 4, x1 - x0 - 2, 1); px(P.mud3, x0 + 2, y + 1, 8, 1); px(P.ink, x0 + 2, y + 9, 3, 11); px(P.ink, x1 - 5, y + 9, 3, 11); px(P.mud0, x0 + 3, y + 9, 1, 10); px(P.mud0, x1 - 4, y + 9, 1, 10); for (let x = x0 + 5; x < x1 - 6; x += 9) { px(P.pale, x, y - 1, 3, 1); px(P.ink, x, y - 2, 3, 1); } };   // dlouhý stůl s miskami
      const bob = (ph) => (Math.floor(t * 1.6 + ph) % 2 ? 1 : 0);                                                                       // dýchání, ať i vojáci bez animace žijí
      put(at(sp.eatH, t, 4) || sp.heg, 20, 128 - bob(0)); put(at(sp.smokeH, t, 2.5, 1) || sp.heg, 34, 128 - bob(0.5));
      table(10, 44, 118);
      put(at(sp.eatC, t, 3.6, 1) || sp.con, 56, 128 - bob(0.3)); put(at(sp.warmC, t, 3, 2) || at(sp.smokeC, t, 2.5) || sp.con, 72, 128 - bob(0.8));
      table(50, 88, 118);
      // hrnek na kamnech a poslední světlo dveří
      vignette(0.5);
    },

    // ---- jižní hranice za soumraku (135×240) ----
    border(t, dur = 20) {
      size(135, 240);
      const HZ = 88;
      field(0, 0, W, HZ, [P.navy, P.dusk, P.rust, P.fire], (x, y) => (y / HZ) ** 1.4 + 0.05 * hash(x >> 2, y >> 1, 3));
      for (let k = 0; k < 18; k++) px(hash(k, 5, 9) > 0.6 ? P.white : P.pale, Math.round(hash(k, 1, 9) * W), Math.round(hash(k, 2, 9) * HZ * 0.4));
      // nízké slunce na obzoru
      for (let yy = -9; yy <= 9; yy++) for (let xx = -9; xx <= 9; xx++) { const d = xx * xx + yy * yy; if (d <= 81 && HZ - 4 + yy < HZ) px(d < 40 ? P.yellow : P.gold, 96 + xx, HZ - 4 + yy); }
      glow(96, HZ - 4, 46, 0.35, '250,170,70');
      // dvě řady dun s ditheringem
      const dune = (base, amp, ph, cols) => { for (let x = 0; x < W; x++) { const top = Math.round(base + Math.sin(x / 17 + ph) * amp + Math.sin(x / 7 + ph * 2) * amp * 0.3); for (let y = top; y < H; y++) { const v = clamp((y - top) / 40), u = v * (cols.length - 1) * 0.999, i = Math.floor(u); px(u - i > by(x, y) ? cols[Math.min(cols.length - 1, i + 1)] : cols[i], x, y); } } };
      // vzdálené město z hliněných cihel s kopulí a minaretem (siluety na obzoru), pak dvě řady světlých dun s vlnkami písku
      const town = (x0, w, h, col) => { px(P.ink, x0 - 1, HZ - h - 1, w + 2, h + 2); px(col, x0, HZ - h, w, h); for (let k = 0; k < w - 3; k += 5) px(P.dark, x0 + 2 + k, HZ - h + 3, 2, 3); };
      town(8, 14, 9, P.rust2); town(24, 10, 14, P.mud3); town(36, 16, 7, P.rust2); town(100, 12, 8, P.mud3); town(114, 16, 11, P.rust2);
      px(P.ink, 41, HZ - 22, 4, 16); px(P.mud3, 42, HZ - 21, 2, 15); px(P.ink, 40, HZ - 24, 6, 3); px(P.gold, 42, HZ - 27, 2, 3);                    // minaret
      for (let yy = -5; yy <= 0; yy++) for (let xx = -6; xx <= 6; xx++) if (xx * xx + yy * yy * 2 <= 36) px(yy === -5 || Math.abs(xx) === 6 ? P.ink : P.bone, 107 + xx, HZ - 11 + yy);   // kopule
      dune(HZ + 2, 4, 0, [P.fire, P.gold, P.olive3]);
      dune(HZ + 18, 5, 2.2, [P.olive3, P.yellow, P.pale]);
      for (let y = HZ + 20; y < H; y += 5) for (let x = 0; x < W; x++) { const n = Math.sin(x / 5 + y * 0.9) + hash(x >> 1, y, 21); if (n > 1.6) px(P.white, x, y + (x % 3)); else if (n < -0.6) px(P.gold, x, y + 1); }       // vlnky větru v písku
      // silnice z popředí k obzoru (perspektiva), vyjeté koleje
      for (let y = HZ + 20; y < H; y++) { const d = (y - HZ - 20) / (H - HZ - 20), hw = 4 + d * 34, cx = 62 + Math.sin(y / 18) * 5 * (1 - d); for (let x = Math.round(cx - hw); x < cx + hw; x++) px(by(x, y) > 0.5 ? P.white : P.pale, x, y); px(P.mud3, Math.round(cx - hw * 0.45), y); px(P.mud3, Math.round(cx + hw * 0.45), y); }
      // palmy a kameny u cesty
      const palm = (x, y, hgt, lean) => { for (let k = 0; k < hgt; k++) { px(P.ink, x + Math.round(k * lean * 0.12) - 2, y - k, 5, 1); px(P.mud3, x + Math.round(k * lean * 0.12) - 1, y - k, 3, 1); if (k % 3 === 0) px(P.mud1, x + Math.round(k * lean * 0.12) - 1, y - k, 3, 1); } const tx = x + Math.round(hgt * lean * 0.12), ty = y - hgt; for (let f = 0; f < 9; f++) { const an = (f / 8) * Math.PI - Math.PI, len = 13 + (f % 2) * 4; for (let r = 1; r <= len; r++) { const sway = Math.sin(t * 2 + f) * 0.6; { const fx0 = tx + Math.cos(an) * r, fy0 = ty + Math.sin(an) * r * 0.55 + r * r * 0.04 + sway; px(P.ink, fx0, fy0 + 1, 2, 2); px(r < 5 ? P.olive3 : P.olive, fx0, fy0, 2, 2); } } } px(P.ink, tx - 1, ty + 1, 2, 2); };
      for (const [rx, ry] of [[24, 224], [100, 232], [70, 168], [52, 214]]) { px(P.ink, rx, ry - 3, 8, 4); px(P.mud3, rx + 1, ry - 2, 6, 2); px(P.sand, rx + 1, ry - 3, 4, 1); }
      // závora přes silnici, dvě stráže zleva (Kharsun) a zprava (Zahran), vždy dva = dvojitá služba
      const bx0 = 14, bx1 = 112, by0 = 150;
      px(P.ink, bx0 - 2, by0 - 14, 5, 38); px(P.mud3, bx0 - 1, by0 - 14, 3, 36); px(P.ink, bx1 - 2, by0 - 14, 5, 38); px(P.mud3, bx1 - 1, by0 - 14, 3, 36);
      for (let x = bx0 + 2; x < bx1 - 2; x++) { const col = ((x >> 3) % 2) ? P.white : P.rust; px(P.ink, x, by0 - 1, 1, 7); px(col, x, by0, 1, 5); }
      if (R.sign) g.drawImage(R.sign, 56, by0 - 26);
      const br = (ph) => (Math.floor(t * 1.5 + ph) % 2 ? 1 : 0), sw = (ph) => Math.round(Math.sin(t * 1.4 + ph));                       // stráže dýchají a přešlapují
      put(sp.khRifle, 28 + sw(0), by0 + 24 - br(0)); put(sp.khRifle, 42 + sw(1.5), by0 + 30 - br(0.6)); put(sp.zhRifle, 90 + sw(3), by0 + 24 - br(0.3)); put(sp.zhRifle, 104 + sw(4.5), by0 + 30 - br(0.9));
      put(sp.khStd, 8, by0 + 14 - br(0.2)); put(sp.zhStd, 126, by0 + 14 - br(0.7));
      palm(6, 196, 26, 3); palm(14, 206, 20, -2); palm(129, 200, 24, -3); palm(120, 210, 18, 2);                                   // palmy za vozem (vůz je nejblíž kameře)
      // vůz obchodníka odjíždí (zleva doprava), prach za ním
      const fw0 = R.cart ? R.cart.width / 9 : 72, cartCar = -fw0 - 2 + clamp(t / dur) * (W + fw0 + 6), fr = Math.floor(t * 8) % 9;
      if (R.cart) { const fw = R.cart.width / 9; px(P.ink, Math.round(cartCar) + 6, 218, 56, 2); g.drawImage(R.cart, fr * fw, 0, fw, R.cart.height, Math.round(cartCar), 190, fw, R.cart.height); for (let k = 0; k < 8; k++) { const u = (t * 1.5 + k / 8) % 1; px(P.sand, Math.round(cartCar) - 4 - u * 22, 218 - u * 10 - (k % 3), 2, 1); } }
      // vlající prapory nahoře na závorových stožárech
      for (const [fx0, col] of [[bx0 - 1, P.olive2], [bx1 - 1, P.rust]]) for (let y = 0; y < 6; y++) for (let x = 0; x < 9; x++) px(y === 0 || y === 5 ? P.ink : col, fx0 + x, by0 - 14 + y + Math.round(Math.sin(t * 5 + x * 0.7) * 1));
      // zlatý prach ve vzduchu
      for (let k = 0; k < 30; k++) px(P.gold, Math.round((hash(k, 1, 8) * W + t * 6) % W), Math.round(HZ + hash(k, 2, 8) * 140), 1, 1);
      vignette(0.45);
    },
  };
  return { canvas, draw(name, t, a, b) { scenes[name](t, a, b); } };
}
