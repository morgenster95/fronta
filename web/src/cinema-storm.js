// Filmové scény reelu STORM (výzva RAID + Storm Platoon, 4. 12. 2026). Kreslené v kódu, sprity vojáků ze hry 1:1 (19×30 px).
//  • crawl   – noc v zemi nikoho: čtyři raideři se plazí pod světlicí, drát, krátery, val nepřítele na obzoru (135×240)
//  • jump    – útok na zákop: raider klekne a hodí granát, obránce padne (135×240)
//  • patches – nášivky Storm Platoon obou stran na pytlech (90×160)
import { off } from './cinema.js';
import { P, hash, by, clamp, sprite, loadAny } from './cinema-leaders.js';
import patchHeg from '../../docs/mockups/storm/hegemony_e.png';
import patchCon from '../../docs/mockups/storm/concord_e.png';

export async function makeStormScenes(tex = {}, anims = {}) {
  const canvas = off(135, 240);
  let g = canvas.getContext('2d'), W = 135, H = 240;
  const size = (w, h) => { if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } W = w; H = h; g = canvas.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; };
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const glow = (x, y, r, a, rgb) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const field = (x0, y0, x1, y1, cols, f) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const v = clamp(f(x, y)) * 0.999, u = v * (cols.length - 1), i = Math.floor(u); px(u - i > by(x, y) ? cols[Math.min(cols.length - 1, i + 1)] : cols[i], x, y); } };
  const vignette = (a) => { const gr = g.createRadialGradient(W / 2, H * 0.55, W * 0.3, W / 2, H * 0.55, W * 1.1); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
  const A = (k, a, d) => (anims[k]?.[a]?.[d] || []).map((t) => sprite(t, null)).filter(Boolean);
  const S = async (k, d) => sprite(tex[k]?.[d], null) || (await loadAny(`/assets/soldiers/${k}_${d}.png`).then((i) => { if (!i) return null; const c = off(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); return c; }));
  const feet = new Map();
  const footOf = (c) => { if (!feet.has(c)) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let f = c.height; for (let y = c.height - 1; y >= 0; y--) { let hit = false; for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) { hit = true; break; } if (hit) { f = y + 1; break; } } feet.set(c, f); } return feet.get(c); };
  const put = (c, cx, foot) => { if (c) g.drawImage(c, Math.round(cx - c.width / 2), Math.round(foot - footOf(c))); };
  const at = (arr, t, fps) => (arr?.length ? arr[Math.floor(t * fps) % arr.length] : null);
  const once = (arr, t, fps) => (arr?.length ? arr[Math.min(arr.length - 1, Math.floor(t * fps))] : null);
  const R = { heg: await loadAny(patchHeg), con: await loadAny(patchCon) };
  const sp = { hegN: await S('hegemony', 'north'), conS: await S('concord', 'south'),
    crawlN: A('hegemony', 'crawl', 'north'), runN: A('hegemony', 'run', 'north'), kneelN: A('hegemony', 'kneel', 'north'), nadeN: A('hegemony', 'grenade', 'north'),
    fireS: A('concord', 'fire', 'south'), fallS: A('concord', 'fall', 'south'), lieS: A('concord', 'lying-wounded', 'south') };
  const stars = (h, n) => { for (let k = 0; k < n; k++) px(hash(k, 5, 9) > 0.6 ? P.white : P.pale, Math.round(hash(k, 1, 9) * W), Math.round(hash(k, 2, 9) * h * 0.8)); };
  const sandbags = (x0, x1, y) => { const dirt = [P.mud1, P.mud2, P.mud3, P.olive2, P.sand]; for (let x = x0; x < x1; x += 7) for (let r = 0; r < 2; r++) { const xx = x + (r % 2) * 3, n = hash(xx, y + r, 41); if (n < 0.07) continue; const yy = y + r * 4 + (n > 0.8 ? 1 : 0), col = n < 0.4 ? P.mud3 : dirt[Math.floor(hash(xx, r, 42) * dirt.length)]; px(P.ink, xx, yy, 8, 5); px(col, xx + 1, yy + 1, 6, 3); if (n > 0.5) { px(P.mud0, xx + 1, yy + 2, 3, 2); } } };

  const scenes = {
    // ---- noc, světlice, raideři se plazí k nepřátelskému valu ----
    crawl(t, run) {
      size(135, 240);
      const hy = 70;
      field(0, 0, W, hy, [P.ink, P.navy, P.dark], (x, y) => (y / hy) ** 1.2 + 0.05 * hash(x >> 2, y >> 1, 3)); stars(60, 50);
      const fx = 28 + ((t * 9) % 90), fy = 8 + ((t * 11) % 60);      // světlice padá a houpe se
      const lit = (x, y) => clamp(1 - Math.hypot(x - fx, (y - fy) * 0.6) / 120) * (0.6 + 0.4 * Math.sin(t * 7));
      field(0, hy, W, H, [P.ink, P.mud0, P.mud1, P.mud2], (x, y) => 0.1 + 0.55 * lit(x, y) + 0.12 * hash(x >> 2, y >> 2, 6));
      for (let x = 0; x < W; x += 2) px(P.ink, x, hy - 1 - (hash(x >> 2, 2, 2) > 0.6 ? 1 : 0), 2, 3);      // nepřátelský val
      for (let k = 0; k < 6; k++) if (Math.floor(t * 5 + k) % 4 === 0) { const x = 8 + k * 22; px(P.yellow, x, hy - 1); px(P.white, x, hy - 2); }
      for (let x = 0; x < W; x += 7) { px(P.mud3, x, 100, 1, 3); px(P.mud3, x + 1, 99, 5, 1); px(P.mud2, x + 2, 101, 3, 1); }
      for (const [cx, cy] of [[22, 128], [100, 120], [64, 150], [112, 170], [14, 188]]) { px(P.ink, cx - 6, cy, 13, 3); px(P.mud0, cx - 4, cy - 1, 9, 1); }
      for (const [x0, y0, ph] of [[18, 196, 0], [50, 176, 1], [84, 192, 2], [116, 170, 3]]) put(at(run ? sp.runN : sp.crawlN, t + ph * 0.3, run ? 9 : 6) || sp.hegN, x0, y0 - t * (run ? 22 : 5.5));
      glow(fx, fy, 40, 0.5 * (0.6 + 0.4 * Math.sin(t * 7)), '250,230,160'); px(P.white, fx, fy, 2, 2);
      vignette(0.55);
    },
    home(t) { scenes.crawl(t + 6, true); },
    // ---- raider hodí granát do zákopu, obránce padne (jeden proti jednomu) ----
    jump(t) {
      size(135, 240);
      field(0, 0, W, 80, [P.ink, P.navy, P.dusk], (x, y) => (y / 80) ** 1.2 + 0.05 * hash(x >> 2, y >> 1, 3)); stars(50, 40);
      field(0, 80, W, H, [P.mud0, P.mud1, P.mud0], (x, y) => 0.3 + 0.35 * hash(x >> 2, y >> 2, 6));
      px(P.ink, 0, 104, W, 20); sandbags(0, W, 106);
      for (let x = 0; x < W; x += 7) { px(P.mud3, x, 150, 1, 3); px(P.mud3, x + 1, 149, 5, 1); }
      const tN = 2.0, tB = 2.4;                                                         // dopad granátu a výbuch
      const rx = 66, ry = t < 1.0 ? 215 - t * 55 : 160;                                  // raider doběhne a klekne
      const defender = t < tB ? at(sp.fireS, t, 5) || sp.conS : t < tB + 0.9 ? once(sp.fallS, t - tB, 7) : once(sp.lieS, t - tB - 0.9, 1) || sp.conS;
      put(defender, 66, 117);
      put(t < 1.0 ? at(sp.runN, t, 8) : t < 1.8 ? once(sp.nadeN, t - 1.0, 9) || at(sp.kneelN, t, 1) : at(sp.kneelN, t, 1) || sp.hegN, rx, ry);
      if (t >= 1.5 && t < tN) { const u = (t - 1.5) / (tN - 1.5); px(P.pale, 66 + Math.sin(u * 3) * 2, 140 - 22 * u - 22 * Math.sin(u * Math.PI), 2, 2); }
      if (t >= tN) { const u = t - tN; if (u < 0.45) { glow(66, 114, 26 + u * 40, 0.8 * (1 - u / 0.45), '250,200,110'); for (let k = 0; k < 14; k++) px(k % 2 ? P.fire : P.yellow, 66 + (hash(k, 1, 5) - 0.5) * u * 70, 114 - hash(k, 2, 5) * u * 60, 2, 2); } }
      if (Math.floor(t * 4) % 3 === 0 && t < tB) px(P.yellow, 60, 114, 2, 2);          // záblesk výstřelu obránce
      vignette(0.45);
    },
    // ---- nášivky Storm Platoon (90×160) ----
    patches(t) {
      size(90, 160);
      field(0, 0, W, H, [P.ink, P.dark, P.mud0], (x, y) => 0.3 + 0.4 * (y / H) + 0.1 * hash(x >> 2, y >> 2, 4));
      sandbags(0, W, 138); sandbags(0, W, 148);
      const pulse = 0.5 + 0.5 * Math.sin(t * 4);
      glow(45, 46, 34, 0.25 + 0.2 * pulse, '200,200,210'); glow(45, 100, 34, 0.25 + 0.2 * pulse, '217,180,60');
      if (R.heg) g.drawImage(R.heg, 32, 32); if (R.con) g.drawImage(R.con, 32, 86);
      for (let k = 0; k < 10; k++) { const a = (t * 0.7 + k / 10) % 1; px(P.white, 45 + Math.cos(k * 2.1) * 26 * a, 46 + (k % 2 ? 0 : 54) + Math.sin(k * 3.7) * 18 * a, 1, 1); }
      vignette(0.5);
    },
  };
  return { canvas, draw(name, t, ...args) { scenes[name]?.(Math.max(0, t), ...args); } };
}
