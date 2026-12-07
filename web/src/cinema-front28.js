// Filmové scény Day reelu Day 28 (7. 12. 2026). Kreslené v kódu, sprity ze hry 1:1 (voják 19×30 px), plátno 90×160.
//  • dig    – řez zemí: ženisté Hegemonie (všichni, ve směně) kopou tunel pod zemí nikoho, tunel postupně roste až pod zákop Concordu
//  • speech – sál v hlavním městě Concordu: President Hale u pultíku s černou stuhou, vlajky v smutku, svíčky, novináři se zábleskami
import { off } from './cinema.js';
import flagConSrc from '../../art/cine/prop_flag_con.png';
import { P, hash, by, clamp, sprite, tinted, loadAny } from './cinema-leaders.js';

export async function makeFront28Scenes(tex = {}, anims = {}) {
  const W = 90, H = 160;
  const canvas = off(W, H);
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const glow = (x, y, r, a, rgb) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  const field = (x0, y0, x1, y1, cols, f) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const v = clamp(f(x, y)) * 0.999, u = v * (cols.length - 1), i = Math.floor(u); px(u - i > by(x, y) ? cols[i + 1] : cols[i], x, y); } };
  const vignette = (a) => { const gr = g.createRadialGradient(W / 2, H * 0.55, W * 0.3, W / 2, H * 0.55, W * 1.1); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
  const feet = new Map();
  const footOf = (c) => { if (!feet.has(c)) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let f = c.height; for (let y = c.height - 1; y >= 0 && f === c.height; y--) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) { f = y + 1; break; } feet.set(c, f); } return feet.get(c); };
  const put = (c, cx, foot, flip = false) => { if (!c) return; g.save(); if (flip) { g.translate(Math.round(cx + c.width / 2), 0); g.scale(-1, 1); g.drawImage(c, 0, Math.round(foot - footOf(c))); } else g.drawImage(c, Math.round(cx - c.width / 2), Math.round(foot - footOf(c))); g.restore(); };
  const S = async (k, d) => sprite(tex[k]?.[d], null) || tinted(await loadAny(`/assets/soldiers/${k}_${d}.png`), null);
  const sp = { sapE: await S('hegemony_sapper', 'east'), sapW: await S('hegemony_sapper', 'west'), idleC: sprite(tex.concord?.north, null), hale: await S('leader_hale', 'south'), conS: sprite(tex.concord?.south, null) };
  const flag = tinted(await loadAny(flagConSrc), null);

  const scenes = {
    // u = 0..1 průběh kopání (0 = začátek, 1 = čelba pod zákopem Concordu); kamera drží čelbu vpravo a zem se posouvá
    dig(t, u) {
      const LEN = 230, face = 8 + u * LEN, off0 = face - 60; // svět: x 0 = zákop Hegemonie, x ≈ 245 = zákop Concordu
      const wx = (x) => x - off0;
      field(0, 0, W, 40, [P.navy, P.dusk, P.mud0], (x, y) => 0.15 + 0.55 * (y / 40) + 0.08 * hash(x >> 2, y >> 1, 81));
      for (let k = 0; k < 4; k++) px(P.dusk, ((t * 3 + k * 25) % 110) - 10, 18 + k * 3, 24, 2);
      field(0, 40, W, H, [P.mud1, P.mud2, P.mud1, P.mud0], (x, y) => 0.25 + 0.4 * hash((x + Math.round(off0)) >> 1, y >> 1, 82) + 0.1 * Math.sin(y / 7 + (x + off0) / 11));
      px(P.sand, 0, 40, W, 2);
      // povrch: zákop Hegemonie na začátku, drát a zákop Concordu na konci
      const surf = (x0, x1, col) => { const a = Math.max(0, wx(x0)), b = Math.min(W, wx(x1)); if (b > a) { px(P.ink, a, 40, b - a, 12); px(col, a, 42, b - a, 8); px(P.ink, a, 36, b - a, 2); } };
      surf(-40, 22, P.dark); surf(236, 300, P.dark);
      for (let x = 40; x < 230; x += 14) { const sx = wx(x); if (sx > -3 && sx < W + 3) { px(P.ink, sx, 34, 1, 7); px(P.steel, sx - 3, 36, 7, 1); } }
      // tunnel: vodorovná chodba y 100..130 od x = 6 po čelbu; trámové rámy po 12 px, lucerny po 36 px
      const t0 = wx(6), t1 = wx(face);
      px(P.ink, Math.max(0, t0 - 6), 98, Math.min(W, t1) - Math.max(0, t0 - 6), 34);
      px(P.dark, Math.max(0, t0 - 6), 101, Math.min(W, t1) - Math.max(0, t0 - 6), 28);
      for (let x = 6; x < face - 2; x += 12) { const sx = wx(x); if (sx > -3 && sx < W) { px(P.mud3, sx, 98, 2, 34); px(P.mud3, sx - 1, 98, 6, 2); } }
      for (let x = 30; x < face - 8; x += 36) { const sx = wx(x); if (sx > 0 && sx < W) { px(P.ink, sx, 101, 1, 4); px(P.gold, sx - 1, 105, 3, 3); glow(sx, 106, 16, 0.3 + 0.05 * Math.sin(t * 9 + x), '240,170,70'); } }
      px(P.mud3, Math.max(0, t0), 130, Math.max(0, Math.min(W, t1) - Math.max(0, t0)), 1); // kolejnice vozíku
      // čelba v záři lampy, hlína odlétá
      glow(wx(face) - 4, 116, 26, 0.34 + 0.05 * Math.sin(t * 11), '240,170,70');
      px(P.mud2, wx(face) - 3, 101, 4, 28);
      for (let k = 0; k < 7; k++) px(P.sand, wx(face) - 2 + Math.round(hash(k, Math.floor(t * 5), 3) * 6), 104 + Math.round(hash(k, 4, 3) * 24), 1, 1);
      // dva ženisté u čelby, oba čelem ke směru kopání (na východ, k Concordu); druhý předává kbelík
      for (let k = 0; k < 2; k++) {
        const x = face - 9 - k * 20, sx = wx(x); if (sx < -10 || sx > W + 10 || x < 8) continue;
        const bob = Math.sin(t * 7 + k * 1.7) > 0.6 ? -1 : 0;
        put(sp.sapE, sx, 131 + bob);
      }
      for (let k = 0; k < 5; k++) { const x = face - 14 - ((t * 24 + k * 31) % 110), sx = wx(x); if (x > 8 && sx > 0 && sx < W) { px(P.ink, sx, 118, 4, 3); px(P.mud3, sx + 1, 116, 2, 2); } } // kbelíky s hlínou míří zpět
      // Concord nahoře naslouchá, až čelba dojde pod jeho zákop
      if (u > 0.82) { const sx = wx(250); if (sx > 0 && sx < W) put(sp.idleC, sx, 50); }
      vignette(0.55);
    },
    speech(t) {
      field(0, 0, W, 112, [P.ink, P.olive4, P.dark], (x, y) => 0.2 + 0.25 * ((x % 8) < 4 ? 1 : 0) + 0.08 * hash(x >> 2, y >> 1, 91) + 0.15 * (1 - y / 112));
      px(P.ink, 0, 80, W, 2); for (let x = 0; x < W; x += 14) px(P.ink, x, 0, 3, 112);
      // znak Concordu (žlutá hvězda v kruhu) za řečníkem
      for (let y = -12; y <= 12; y++) { const w = Math.round(Math.sqrt(144 - y * y)); px(P.ink, 45 - w - 1, 36 + y, 2 * w + 2, 1); px(P.olive, 45 - w, 36 + y, 2 * w, 1); }
      const star = [[0,-8,1],[0,-7,1],[-1,-6,3],[-1,-5,3],[-8,-3,17],[-6,-2,13],[-4,-1,9],[-3,0,7],[-3,1,7],[-4,2,9],[-4,3,3],[2,3,3],[-5,4,2],[4,4,2]];
      for (const [x, y, w] of star) px(P.yellow, 45 + x, 36 + y, w, 1);
      glow(45, 36, 30, 0.1, '220,220,160');
      // podlaha: prkna
      field(0, 112, W, H, [P.mud2, P.mud1, P.mud0], (x, y) => 0.3 + 0.2 * ((Math.floor((x + (y > 130 ? 6 : 0)) / 12) % 2) ? 1 : 0) + 0.3 * ((y - 112) / 48) + 0.06 * hash(x, y, 92));
      for (let y = 112; y < H; y += 6) px(P.ink, 0, y, W, 1);
      // vlajky v smutku po stranách, přes ně černá stuha
      if (flag) { put(flag, 16, 114); put(flag, 74, 114); }
      for (const fx of [16, 74]) { for (let k = 0; k < 8; k++) px(P.ink, fx - 4 + k, 84 + k, 2, 2); }
      // pultík, řečník, svíčky
      px(P.ink, 33, 118, 24, 28); px(P.mud2, 34, 119, 22, 26); px(P.mud3, 34, 119, 22, 2); px(P.ink, 38, 121, 14, 10); px(P.yellow, 44, 123, 2, 6); px(P.yellow, 42, 125, 6, 2); // pult s hvězdou
      px(P.ink, 33, 118, 24, 3); px(P.dark, 34, 119, 22, 2); // černá stuha přes přední stranu
      put(sp.hale, 45, 120);
      px(P.steel, 44, 113, 1, 6); px(P.grey, 43, 112, 3, 2); // mikrofon
      for (const cx of [37, 53]) { px(P.white, cx, 114, 2, 5); px(P.gold, cx, 111 + (Math.sin(t * 12 + cx) > 0 ? 1 : 0), 2, 3); glow(cx + 1, 112, 10, 0.3 + 0.05 * Math.sin(t * 10 + cx), '240,180,90'); }
      // novináři v popředí: siluety hlav a ramen, občas blesk fotoaparátu
      for (let k = 0; k < 7; k++) { const x = 6 + k * 13 + (k % 2) * 3, y = 147 + (k % 3) * 3; px(P.ink, x, y, 7, 4); px(P.ink, x - 2, y + 4, 11, 12); }
      const fl = Math.floor(t * 3.2); for (let k = 0; k < 2; k++) { const on = hash(fl, k, 5) > 0.55 && (t * 3.2) % 1 < 0.18; if (on) { const x = 10 + Math.floor(hash(fl, k, 6) * 70); px(P.white, x, 146, 4, 3); glow(x + 2, 147, 18, 0.45, '255,250,220'); } }
      vignette(0.5);
    },
  };
  return { canvas, draw(name, t, a) { scenes[name](t, a); } };
}
