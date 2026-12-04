// Filmové scény reelu STORM (výzva RAID + Storm Platoon, 4. 12. 2026). Kreslené v kódu, sprity vojáků ze hry 1:1 (19×30 px).
// Zákop je pro video vlastní: rovný, široký, bez uliček; patou stojí vojáci vždy na prknech v zákopu nebo na zemi před okopem.
//  • crawl / home – noc v zemi nikoho: raideři se plazí (všichni stejným směrem), pak běží domů (135×240)
//  • trench(kind) – záběry uvnitř zákopu: 'shovel' (lopatka), 'nade' (granát), 'shot' (přestřelka přes okraj) (135×240)
//  • patches – nášivky Storm Platoon obou stran na pytlech (90×160)
import { off } from './cinema.js';
import { P, hash, by, clamp, sprite, loadAny } from './cinema-leaders.js';
import patchHeg from '../../docs/mockups/storm/hegemony_e.png';
import patchCon from '../../docs/mockups/storm/concord_e.png';

const shovels = import.meta.glob('../../art/cine/anim/shovel_*.png', { eager: true, import: 'default' });
const SH_FOOT = { concord: 39.5, hegemony: 41.5 };

export async function makeStormScenes(tex = {}, anims = {}) {
  const canvas = off(135, 240);
  let g = canvas.getContext('2d'), W = 135, H = 240;
  const size = (w, h) => { if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } W = w; H = h; g = canvas.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; };
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const glow = (x, y, r, a, rgb) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const field = (x0, y0, x1, y1, cols, f) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const v = clamp(f(x, y)) * 0.999, u = v * (cols.length - 1), i = Math.floor(u); px(u - i > by(x, y) ? cols[Math.min(cols.length - 1, i + 1)] : cols[i], x, y); } };
  const vignette = (a) => { const gr = g.createRadialGradient(W / 2, H * 0.55, W * 0.3, W / 2, H * 0.55, W * 1.1); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
  const night = (a) => { g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(70,80,140,${a})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; };
  const A = (k, a, d) => (anims[k]?.[a]?.[d] || []).map((t) => sprite(t, null)).filter(Boolean);
  const S = async (k, d) => sprite(tex[k]?.[d], null);
  // pata podle kotvy ze hry (life.js): řádek 30 + (výška − 32) / 2; lopatkové snímky mají vlastní patu
  const putF = (c, cx, foot, row = null) => { if (c) g.drawImage(c, Math.round(cx - c.width / 2), Math.round(foot - (row ?? 30 + (c.height - 32) / 2))); };
  const at = (arr, t, fps) => (arr?.length ? arr[Math.floor(Math.max(0, t) * fps) % arr.length] : null);
  const once = (arr, t, fps) => (arr?.length ? arr[Math.min(arr.length - 1, Math.floor(Math.max(0, t) * fps))] : null);
  const R = { heg: await loadAny(patchHeg), con: await loadAny(patchCon) };
  const shv = async (side) => Promise.all(Object.keys(shovels).filter((k) => k.includes(`shovel_${side}_`)).sort().map(async (k) => { const i = await loadAny(shovels[k]); const c = off(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); return c; }));
  const sp = { hegS: await S('hegemony', 'south'), conN: await S('concord', 'north'),
    shC: await shv('concord'), shH: await shv('hegemony'),
    crawlS: A('hegemony', 'crawl', 'south'), runS: A('hegemony', 'run', 'south'), runN: A('hegemony', 'run', 'north'), crawlN: A('hegemony', 'crawl', 'north'),
    hFireS: A('hegemony', 'fire', 'south'), hFallS: A('hegemony', 'fall', 'south'), hGrenS: A('hegemony', 'grenade', 'south'),
    cFireN: A('concord', 'fire', 'north'), cDieN: A('concord', 'die', 'north'), cDuckN: A('concord', 'duck', 'north'), cKneelN: A('concord', 'kneel', 'north'),
    cDieE: A('concord', 'die', 'east') };
  const stars = (h, n) => { for (let k = 0; k < n; k++) px(hash(k, 5, 9) > 0.6 ? P.white : P.pale, Math.round(hash(k, 1, 9) * W), Math.round(hash(k, 2, 9) * h * 0.8)); };
  const sandbags = (x0, x1, y) => { const dirt = [P.mud1, P.mud2, P.mud3, P.olive2, P.sand]; for (let x = x0; x < x1; x += 7) for (let r = 0; r < 2; r++) { const xx = x + (r % 2) * 3, n = hash(xx, y + r, 41); if (n < 0.07) continue; const yy = y + r * 4 + (n > 0.8 ? 1 : 0), col = n < 0.4 ? P.mud3 : dirt[Math.floor(hash(xx, r, 42) * dirt.length)]; px(P.ink, xx, yy, 8, 5); px(col, xx + 1, yy + 1, 6, 3); if (n > 0.5) px(P.mud0, xx + 1, yy + 2, 3, 2); } };
  const wireCoil = (x, y) => { for (let k = 0; k < 14; k++) { px(P.mud3, x + k, y + Math.round(Math.sin(k * 1.2) * 2)); } px(P.ink, x - 1, y - 3, 1, 7); px(P.ink, x + 14, y - 3, 1, 7); };

  // ---- vlastní zákop pro video: rovný, široký; Y=106 okop (pytle), 124–188 dno s prkny, pata vojáků v zákopu Y_IN, před okopem země nikoho Y_OUT ----
  const Y_OUT = 98, Y_IN = 176;
  const trenchBg = (lit) => {
    field(0, 0, W, 108, [P.mud0, P.mud1, P.mud2, P.mud1], (x, y) => 0.3 + 0.3 * hash(x >> 1, y >> 1, 6) + lit * 0.3);       // země nikoho
    for (let k = 0; k < 4; k++) { const cx = 14 + k * 36, cy = 44 + (k % 2) * 22; px(P.ink, cx - 7, cy, 15, 3); px(P.mud0, cx - 5, cy - 1, 11, 1); }  // krátery
    wireCoil(8, 60); wireCoil(62, 52); wireCoil(104, 62);
    for (let x = 0; x < W; x += 8) { px(P.mud3, x, 72, 1, 3); }                                                                  // kůly
    field(0, 108, W, 126, [P.mud0, P.mud1], (x, y) => 0.4 + 0.3 * hash(x, y, 3)); sandbags(0, W, 108); sandbags(0, W, 117);     // okop
    field(0, 126, W, 196, [P.mud0, P.mud1, P.mud2], (x, y) => 0.2 + 0.25 * hash(x >> 1, y >> 1, 8) + (y > 150 ? 0.15 : 0));    // dno
    for (let x = 0; x < W; x++) { const post = x % 34 < 3; for (let y = 126; y < 156; y++) px(post ? P.mud2 : (x % 6 === 0 ? P.mud0 : P.mud1), x, y); } // bednění a sloupky
    px(P.mud2, 0, 126, W, 2); px(P.ink, 0, 154, W, 2);
    for (let y = 164; y < 188; y += 4) for (let x = 0; x < W; x += 1) { const board = Math.floor(x / 9), c = (board + y) % 8 === 0 ? P.mud3 : P.mud2; px(x % 9 === 0 ? P.ink : c, x, y, 1, 3); px(P.ink, x, y + 3); } // prkna
    field(0, 196, W, 240, [P.mud0, P.mud1], (x, y) => 0.3 + 0.4 * hash(x >> 1, y >> 1, 12)); sandbags(0, W, 190);              // záda zákopu
    for (const [x, y] of [[20, 214], [96, 222]]) { px(P.ink, x, y, 13, 9); px(P.olive2, x + 1, y + 1, 11, 7); px(P.mud3, x + 1, y + 4, 11, 1); } // bedny
  };
  const tracer = (t, x, y0, y1, ph) => { const u = (t * 7 + ph) % 1; if (u < 0.55) { const y = y0 + (y1 - y0) * (u / 0.55); px(P.yellow, x, y, 1, 7); px(P.white, x, y + (y1 > y0 ? 6 : 0), 1, 1); } };
  const flash = (x, y, t, on) => { if (on && Math.floor(t * 12) % 2 === 0) { px(P.white, x, y, 2, 2); px(P.yellow, x - 1, y + 1, 4, 1); } };

  const scenes = {
    // ---- noc, světlice, raideři se plazí k nepřátelskému valu (všichni nahoru) ----
    crawl(t, run) {
      size(135, 240);
      const hy = 70;
      field(0, 0, W, hy, [P.ink, P.navy, P.dark], (x, y) => (y / hy) ** 1.2 + 0.05 * hash(x >> 2, y >> 1, 3)); stars(60, 50);
      const fx = 28 + ((t * 9) % 90), fy = 8 + ((t * 11) % 60);
      const lit = (x, y) => clamp(1 - Math.hypot(x - fx, (y - fy) * 0.6) / 120) * (0.6 + 0.4 * Math.sin(t * 7));
      field(0, hy, W, H, [P.ink, P.mud0, P.mud1, P.mud2], (x, y) => 0.1 + 0.55 * lit(x, y) + 0.12 * hash(x >> 2, y >> 2, 6));
      for (let x = 0; x < W; x += 2) px(P.ink, x, hy - 1 - (hash(x >> 2, 2, 2) > 0.6 ? 1 : 0), 2, 3);
      for (let k = 0; k < 6; k++) if (Math.floor(t * 5 + k) % 4 === 0) { const x = 8 + k * 22; px(P.yellow, x, hy - 1); px(P.white, x, hy - 2); }
      for (let x = 0; x < W; x += 7) { px(P.mud3, x, 100, 1, 3); px(P.mud3, x + 1, 99, 5, 1); px(P.mud2, x + 2, 101, 3, 1); }
      for (const [cx, cy] of [[22, 128], [100, 120], [64, 150], [112, 170], [14, 188]]) { px(P.ink, cx - 6, cy, 13, 3); px(P.mud0, cx - 4, cy - 1, 9, 1); }
      for (const [x0, y0, ph] of [[18, 196, 0], [50, 176, 1], [84, 192, 2], [116, 170, 3]]) putF(at(run ? sp.runN : sp.crawlN, t + ph * 0.3, run ? 9 : 6) || sp.hegS, x0, y0 - t * (run ? 22 : 5.5));
      glow(fx, fy, 40, 0.5 * (0.6 + 0.4 * Math.sin(t * 7)), '250,230,160'); px(P.white, fx, fy, 2, 2);
      vignette(0.55);
    },
    home(t) { scenes.crawl(t + 6, true); },
    // ---- záběry uvnitř zákopu: Concord v zákopu míří na sever, Hegemonie venku míří na jih, v zákopu se bojuje lopatkou ----
    trench(kind, t) {
      size(135, 240);
      trenchBg(0.3 + 0.2 * Math.sin(t * 6));
      const T = Math.max(0, t);
      if (kind === 'shovel') {
        // Concord vlevo (rámce míří doprava), Hegemonie vpravo (míří doleva); pata podle lopatkových snímků
        const hit = 0.85, fr = (a) => (T < hit + 1.1 ? once(a, Math.min(T, hit + 0.3), 10) : a[a.length - 1]);
        const dying = T > hit + 0.1;
        putF(dying ? once(sp.cDieE, T - hit - 0.1, 9) : once(sp.shC, T, 10), 56, Y_IN, dying ? null : SH_FOOT.concord);
        putF(once(sp.shH, T, 10), 72, Y_IN, SH_FOOT.hegemony);
        for (const [x, ph] of [[16, 0], [112, 0.4]]) {                      // dva páry přes okop: Concord střílí nahoru, raider venku dolů
          const dead = x > 100 && T > 2.2;
          putF(dead ? once(sp.cDieN, T - 2.2, 9) : at(sp.cFireN, T + ph, 8) || sp.conN, x, Y_IN);
          putF(T > 2.6 && x > 100 ? once(sp.hFallS, T - 2.6, 8) : at(sp.hFireS, T + ph, 8) || sp.hegS, x, Y_OUT);
          if (!dead) { tracer(T, x - 2, Y_IN - 28, Y_OUT, ph); flash(x + 3, Y_IN - 20, T, true); }
          tracer(T, x + 2, Y_OUT + 6, Y_IN - 30, ph + 0.5); flash(x + 4, Y_OUT - 8, T, T < 2.6 || x < 100);
        }
        if (T > hit && T < hit + 0.25) glow(64, Y_IN - 14, 14, 0.5, '250,230,160');
      } else if (kind === 'shot') {
        for (const [x, ph] of [[28, 0], [68, 0.3], [106, 0.6]]) {
          const dieC = x === 68 && T > 1.3, fallH = x === 106 && T > 2.0;
          putF(dieC ? once(sp.cDieN, T - 1.3, 9) : at(sp.cFireN, T + ph, 8) || sp.conN, x, Y_IN);
          putF(fallH ? once(sp.hFallS, T - 2.0, 8) : at(sp.hFireS, T + ph, 8) || sp.hegS, x, Y_OUT);
          if (!dieC) { tracer(T, x - 2, Y_IN - 28, Y_OUT, ph); flash(x + 3, Y_IN - 20, T, true); }
          if (!fallH) { tracer(T, x + 2, Y_OUT + 6, Y_IN - 30, ph + 0.5); flash(x + 4, Y_OUT - 8, T, true); }
        }
      } else if (kind === 'nade') {
        const tL = 0.5, tE = 1.15;                                            // hod a výbuch
        putF(T < 1.7 ? once(sp.hGrenS, T, 8) : sp.hegS, 68, Y_OUT);
        const defs = [[44, sp.cDuckN, 0.0], [68, sp.cFireN, 0.1], [92, sp.cKneelN, 0.2]];
        for (const [x, a, d] of defs) { const dead = T > tE + d; putF(dead ? once(sp.cDieN, T - tE - d, 9) : (a === sp.cKneelN ? once(a, T, 6) : at(a, T, 7)) || sp.conN, x, Y_IN); }
        if (T > tL && T < tE) { const u = (T - tL) / (tE - tL), gx = 68 + 2 * u, gy = Y_OUT - 26 + (Y_IN - 40 - (Y_OUT - 26)) * u - 30 * Math.sin(u * Math.PI); px(P.ink, gx - 1, gy - 1, 5, 5); px(P.bone, gx, gy, 3, 3); px(P.white, gx, gy, 1, 1); for (let k = 1; k < 4; k++) px(P.pale, gx + 1, gy - k * 4 * (1 - u) , 1, 1); }
        if (T >= tE) { const u = T - tE; if (u < 0.6) { const r = 6 + u * 55, a = 1 - u / 0.6; glow(68, Y_IN - 14, r + 14, 0.9 * a, '250,200,110');
          for (let yy = -r; yy <= r; yy += 1) for (let xx = -r; xx <= r; xx += 1) if (xx * xx + yy * yy < r * r * 0.45 && by(xx + 70, yy + 70) < a) px(hash(xx, yy, 3) > 0.5 ? P.yellow : P.fire, 68 + xx, Y_IN - 14 + yy * 0.7);
          for (let k = 0; k < 22; k++) px(k % 3 ? P.mud3 : P.white, 68 + (hash(k, 1, 5) - 0.5) * u * 120, Y_IN - 14 - hash(k, 2, 5) * u * 90 + u * u * 40, 2, 2); } }
      }
      night(0.2);
      glow(100, 20, 55, 0.18 + 0.06 * Math.sin(T * 5), '250,230,160');
      vignette(0.5);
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
  return { canvas, draw(name, ...a) { if (name === 'trench') scenes.trench(a[0], Math.max(0, a[1])); else scenes[name]?.(Math.max(0, a[0]), ...a.slice(1)); } };
}
