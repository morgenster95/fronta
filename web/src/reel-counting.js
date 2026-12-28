// COUNTING REEL (28. 12. 2026, podle originálu od uživatele): čisté pole, jeden souvislý odjezd kamery, vlevo Hegemonie, vpravo Concord.
// výzva → 2 komentáře → 2 vojáci → družstva (20) → čety (60) → roty → obě armády. Členění i počty jsou skutečné (counting.data.json).
import { off } from './cinema.js';
import { loadImage } from './assets.js';
import { P, by, hash, vn, c01, toC, footOf } from './cinema-d44.js';
import { cues } from './reel-kit.js';
import script from '../../marketing/reels/counting.script.json';
import D from '../../marketing/reels/counting.data.json';

const vos = import.meta.glob('../../marketing/reels/counting.vo.json', { eager: true, import: 'default' });
const W = 1080, H = 1920, DX = 23, DY = 19, SK = 0.2; // rozestup vojáků (px hry), zkosení řad dozadu doprava jako v originálu
const sm = (t) => { const x = c01(t); return x * x * (3 - 2 * x); };
const SIDE = [{ key: 'hegemony', name: 'HEGEMONY', who: 'HUGO', col: ['#3f5f82', '#e3d9c3'], tint: '#6f9ed2', ink: '#9dc0e6' }, { key: 'concord', name: 'CONCORD', who: 'WALTER', col: ['#8a8f3a', '#f2ead2'], tint: '#c3b445', ink: '#d8cf6a' }];
const DG = { 0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '111', '001', '111'], 4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '010', '010', '010'], 8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111'] };

export async function startCountingReel({ life }) {
  let vo = Object.values(vos)[0];
  if (!vo) { let c = 0; vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.12; return [s, d, text, id]; }) }; vo.seconds = c + 1.8; }
  const C = cues(vo), T = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])])), END = vo.seconds;
  life?.debug?.quiet?.(true); document.body.classList.add('reel');

  // ---- sprity (Concord, čelem k nám) ----
  const man = await (await fetch('/assets/soldiers/manifest.json')).json(), img = async (s) => toC(await loadImage(s)), S = {};
  await Promise.all(SIDE.flatMap((sd, f) => [...new Set(['rifleman', ...D.sides[f].companies.flatMap((c) => c.platoons.flatMap((p) => Object.keys(p)))])].map(async (r) => { const k = r === 'rifleman' ? sd.key : `${sd.key}_${r}`, w = man[k]?.anims?.walk?.south; S[f + r] = { st: await img(`/assets/soldiers/${k}_south.png`), w: w ? await Promise.all(w.map((x) => img(`/assets/soldiers/${x}`))) : null }; })));
  const feet = new Map(), foot = (c) => { if (!feet.has(c)) feet.set(c, footOf(c)); return feet.get(c); };
  const tints = new Map(), tint = (c, col, k) => { const n = Math.round(c01(k) * 4); if (!n) return c; const key = `${col}${n}`; let m = tints.get(c); if (!m) tints.set(c, (m = {})); if (!m[key]) { const o = off(c.width, c.height), q = o.getContext('2d'); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = n * 0.085; q.fillStyle = col; q.fillRect(0, 0, o.width, o.height); m[key] = o; } return m[key]; };

  // ---- sestava: družstvo = velitel u středu vpředu + tři řady; četa = 3 družstva vedle sebe; rota = 4 čety za sebou; roty ve 4 sloupcích, zrcadlově po obou stranách ----
  const men = [], flags = [], IN = 26, SQW = 3 * DX + 11, PLH = 100, CW = 3 * SQW + 44, CH = 4 * PLH + 56;
  SIDE.forEach((sd, f) => {
    const s = f ? 1 : -1;
    D.sides[f].companies.forEach((c, order) => {
      const first = !order, col = order % 4, row = Math.floor(order / 4), lone = order === D.sides[f].companies.length - 1 && !col ? 1 : 0, X = IN + (col + lone) * CW, Y = -row * CH;
      const ps = c.platoons.map((r) => ({ r, n: Object.values(r).reduce((a, b) => a + b, 0) }));
      if (first) { const i = ps.findIndex((p) => p.n === 30 && p.r.rifleman); [ps[0], ps[i]] = [ps[i], ps[0]]; }
      ps.forEach((p, pi) => {
        const bag = Object.entries(p.r).flatMap(([r, k]) => Array(k).fill(r)); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(hash(i, c.n * 9 + pi + f * 77, 961) * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
        if (first && !pi) { const j = bag.indexOf('rifleman'); [bag[0], bag[j]] = [bag[j], bag[0]]; }
        const nsq = Math.max(1, Math.min(3, Math.ceil(p.n / 6))); let i = 0;
        for (let qi = 0; qi < nsq; qi++) {
          const n = Math.floor(p.n / nsq) + (qi < p.n % nsq ? 1 : 0), lvl = first ? (!pi ? (!qi ? 1 : 2) : 3) : 4;
          for (let k = 0; k < n; k++) {
            const lead = !k, r = lead ? 0 : 1 + Math.floor((k - 1) / 3), cc = lead ? 0 : (k - 1) % 3, dy = pi * PLH + r * DY + (r ? 3 : 0);
            const m = { x: s * (X + qi * SQW + cc * DX + dy * SK), y: Y - dy + (hash(i, 5, 962) - 0.5) * 2, f, r: bag[i++], lvl, order, pi, qi, k, lead, ph: hash(men.length, 3, 960), hero: first && !pi && !qi && lead }; men.push(m);
            if (lead) flags.push({ m, kind: 'pennant', a: sd.col[0], b: sd.col[1], h: 98 });
          }
        }
      });
      flags.push({ kind: 'banner', a: sd.col[0], b: sd.col[1], n: c.n, h: 118, x: f ? X - 15 : -(X + 3 * SQW + 6), y: Y + 8, order, lvl: first ? 3 : 4 });
    });
  });
  const HERO = [0, 1].map((f) => men.find((m) => m.hero && m.f === f)), nc = Math.max(...D.sides.map((q) => q.companies.length));
  const box = [...men, ...flags.filter((f) => f.x != null)].reduce((b, m) => [Math.min(b[0], m.x), Math.max(b[1], m.x), Math.min(b[2], m.y), Math.max(b[3], m.y)], [9e9, -9e9, 9e9, -9e9]);
  // příchod: každý celek naskočí ve vlně od středu ven, obě strany zároveň
  const wave4 = (o) => T.total - 0.55 + ((o - 1) * 1.7) / nc;
  const t0 = (m) => m.lvl === 1 ? T.squad - 0.35 + m.k * 0.055 : m.lvl === 2 ? T.platoon - 0.35 + (m.qi - 1) * 0.2 + m.k * 0.02 : m.lvl === 3 ? T.company - 0.4 + (m.pi - 1) * 0.28 + m.qi * 0.07 + m.k * 0.008 : wave4(m.order) + m.pi * 0.05 + m.k * 0.005;
  for (const m of men) m.t0 = m.hero ? T.one + 0.55 + m.f * 0.12 : t0(m);
  for (const f of flags) { f.t0 = f.m ? (f.m.hero ? T.squad : f.m.t0 + 0.08) : f.order ? wave4(f.order) + 0.1 : T.company + 0.8; if (f.m) { f.x = f.m.x; f.y = f.m.y; } }
  const items = [...men.map((m) => ({ y: m.y, m })), ...flags.map((f) => ({ y: f.y + 0.5, f }))].sort((a, b) => a.y - b.y);

  // ---- pole: jemný zimní trávník se sněhem, žádné předměty ----
  const GS = 512, ground = off(GS, GS), gg = ground.getContext('2d'), id = gg.createImageData(GS, GS), rgb = (h) => [1, 3, 5].map((q) => parseInt(h.slice(q, q + 2), 16)), RAMP = ['#a9b4a4', '#bcc6b6', '#ccd3c8', '#dbe0d8'].map(rgb);
  const per = (x, y, sx, sy, s) => { const u = x / GS, v = y / GS, f = (a, b) => vn(a / sx, b / sy, s); return (f(x, y) * (1 - u) + f(x - GS, y) * u) * (1 - v) + (f(x, y - GS) * (1 - u) + f(x - GS, y - GS) * u) * v; };
  for (let y = 0; y < GS; y++) for (let x = 0; x < GS; x++) { const n = per(x, y, 90, 34, 971) * 0.6 + per(x, y, 26, 9, 972) * 0.3 + per(x, y, 7, 3, 973) * 0.1, u = c01((n - 0.26) * 2.1) * 2.99, i = Math.floor(u), c = RAMP[i], d = RAMP[Math.min(3, i + 1)], k = u - i, o = (y * GS + x) * 4; for (let q = 0; q < 3; q++) id.data[o + q] = c[q] + (d[q] - c[q]) * (0.7 * k + 0.3 * (k > by(x, y) ? 1 : 0)); id.data[o + 3] = 255; }
  gg.putImageData(id, 0, 0);
  const vig = off(W / 4, H / 4), vg = vig.getContext('2d'); { const G = vg.createRadialGradient(W / 8, H / 8, H / 14, W / 8, H / 8, H / 6.4); G.addColorStop(0, 'rgba(60,66,58,0)'); G.addColorStop(1, 'rgba(48,54,50,0.62)'); vg.fillStyle = G; vg.fillRect(0, 0, W / 4, H / 4); }

  // ---- vlajky: látka po sloupcích, vlní se ----
  const R0 = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const star = (q, cx, cy, r, c) => { q.fillStyle = c; q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.42 : r; q.lineTo(cx + Math.cos(a) * k, cy + Math.sin(a) * k); } q.fill(); };
  const cloth = (f) => { const pen = f.kind === 'pennant', w = pen ? 34 : 40, h = pen ? 14 : 44, o = off(w, h), q = o.getContext('2d'); if (pen) for (let x = 0; x < w; x++) { const e = (h / 2) * (1 - x / w), m = h / 2; R0(q, f.a, x, Math.round(m - e), 1, Math.max(1, Math.round(e))); R0(q, f.b, x, Math.round(m), 1, Math.round(e)); }
    else { R0(q, f.a, 0, 0, w, h); R0(q, f.b, 0, 0, w, 3); R0(q, f.b, 0, h - 3, w, 3); const t = String(f.n), u = t.length > 1 ? 4 : 5, tw = t.length * 3 * u + (t.length - 1) * u; [...t].forEach((c, i) => DG[c].forEach((row, y) => [...row].forEach((b, x) => { if (b === '1') R0(q, f.b, Math.round((w - tw) / 2) + (i * 4 + x) * u, Math.round((h - 5 * u) / 2) + y * u, u, u); }))); }
    return o; };
  for (const f of flags) f.cl = cloth(f);

  // ---- obraz a text ----
  const root = document.createElement('div'); root.id = 'ct';
  root.innerHTML = `<style>#ct{position:fixed;inset:0;z-index:99999;background:#bcc6b6;overflow:hidden}#ct canvas{position:absolute;inset:0;width:100%;height:100%}
#ct .bx{position:absolute;left:0;right:0;top:14.5%;padding:20px 0 24px;background:linear-gradient(180deg,rgba(14,13,12,0),rgba(14,13,12,.8) 16%,rgba(14,13,12,.8) 84%,rgba(14,13,12,0));font:400 34px/1.2 'Silkscreen',monospace;color:#e3d9c3;text-align:center;white-space:nowrap;text-shadow:4px 4px 0 #0e0d0c;opacity:0}#ct .bx em{font-style:normal;color:#f0b45a}#ct .bx.n em{font-size:76px;line-height:1}#ct .bx.j em{font-size:52px;line-height:1.05}#ct .bx i{font-style:normal}#ct .bx i.h{color:#9dc0e6}#ct .bx i.c{color:#d8cf6a}#ct .cn{position:absolute;left:0;right:0;bottom:20.5%;display:flex;gap:112px;font:400 21px/1.15 'Silkscreen',monospace;text-align:center;text-shadow:3px 3px 0 #0e0d0c;opacity:0}#ct .cn div{flex:1;padding:8px 0;background:rgba(14,13,12,.8)}#ct .cn b{display:block;font-weight:400;font-size:40px;color:#e3d9c3}</style><canvas width="${W}" height="${H}"></canvas><div class="bx"></div><div class="cn"><div style="color:#9dc0e6"><b></b>HEGEMONY</div><div style="color:#d8cf6a"><b></b>CONCORD</div></div>`;
  document.body.appendChild(root); const cv = root.querySelector('canvas'), g = cv.getContext('2d'), bx = root.querySelector('.bx'), cn = root.querySelector('.cn'), cb = [...cn.querySelectorAll('b')];
  await document.fonts.load("20px 'Silkscreen'");
  const shows = Object.entries(script.text).filter(([, x]) => x).map(([k, x]) => ({ t: T[k] - 0.08, x: x.replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\|/g, '<br>').replace('HEGEMONY OR CONCORD', '<i class="h">HEGEMONY</i> OR <i class="c">CONCORD</i>'), c: /COMMENT\*/.test(x) ? 'j' : /^\*[\d,]+\*\|/.test(x) ? 'n' : '' })).sort((a, b) => a.t - b.t);
  shows[0].t = 0; shows.forEach((s, i) => { s.end = Math.min(shows[i + 1]?.t ?? END, s.t + 9); });

  // ---- kamera: jen dozadu; střed se plynule přesouvá z vojáka na střed celku ----
  const fitAll = Math.min((W - 24) / (box[1] - box[0] + 24), 780 / (box[3] - box[2] + 60)), midY = (box[2] + box[3]) / 2 - 15 + 162 / fitAll; // armáda mezi titulkem a pruhem s počty
  const KEY = [[0, 11.4, -15], [T.name + 0.2, 10, -15], [T.squad + 0.2, 4.7, -34], [T.platoon + 0.5, 1.9, -44], [T.company + 1.0, 1.45, -190], [T.total + 1.5, fitAll * 1.05, midY], [END, fitAll, midY]].map(([t, z, y]) => [t, Math.log(z), y]);
  const herm = (n) => { const s = KEY.map((k, i) => { if (!i || i === KEY.length - 1) return 0; const a = (k[n] - KEY[i - 1][n]) / (k[0] - KEY[i - 1][0]), b = (KEY[i + 1][n] - k[n]) / (KEY[i + 1][0] - k[0]); return a * b > 0 ? (2 * a * b) / (a + b) : 0; }); return (t) => { let i = 0; while (i < KEY.length - 2 && t > KEY[i + 1][0]) i++; const a = KEY[i], b = KEY[i + 1], h = b[0] - a[0], q = c01((t - a[0]) / h), q2 = q * q, q3 = q2 * q; return a[n] * (2 * q3 - 3 * q2 + 1) + h * s[i] * (q3 - 2 * q2 + q) + b[n] * (3 * q2 - 2 * q3) + h * s[i + 1] * (q3 - q2); }; };
  const Z = herm(1), CY = herm(2), M0 = T.squad + 0.5, scroll = (t) => 15 * Math.max(0, t - M0);
  const pop = (a) => (a <= 0 ? 0 : a >= 0.28 ? 1 : ((k) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2)(a / 0.28));
  const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  let last = '';

  function frame(t) {
    const z = Math.exp(Z(t)), cx = 0, cy = CY(t), sx = W / 2, sy = 1112, X = (x) => sx + (x - cx) * z, Y = (y) => sy + (y - cy) * z, near = z > 1.6;
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    { const s = GS * Math.max(1, z * 0.55 + 0.9) * 1.0, px = X(0), py = Y(-scroll(t)); for (let y = (((py % s) + s) % s) - s; y < H; y += s) for (let x = (((px % s) + s) % s) - s; x < W; x += s) g.drawImage(ground, Math.floor(x), Math.floor(y), Math.ceil(s) + 1, Math.ceil(s) + 1); }
    g.drawImage(vig, 0, 0, W, H);
    const tk = c01((1.9 - z) / 1.1);
    for (const { m, f } of items) {
      if (m) {
        const k = pop(t - m.t0); if (k <= 0) continue; const px = X(m.x), py = Y(m.y); if (px < -40 * z || px > W + 40 * z || py < -5 || py > H + 50 * z) continue;
        const a = S[m.f + m.r] || S[m.f + 'rifleman'], go = t > M0 && m.t0 + 0.4 < t; let fr = a.st, dy = Math.floor(t * 1.1 + m.ph * 7) % 3 === 0 ? 1 : 0;
        if (go) { if (a.w) { fr = a.w[Math.floor(t * 8 + (m.k % 2) * 0) % a.w.length]; dy = 0; } else dy = Math.floor(t * 4) % 2; }
        const sh = tint(fr, SIDE[m.f].tint, tk), w = fr.width * z, h = fr.height * z;
        g.fillStyle = 'rgba(40,46,38,0.34)'; g.beginPath(); g.ellipse(px, py - 0.5 * z, 9 * z * k, 3 * z * k, 0, 0, 7); g.fill();
        g.imageSmoothingEnabled = !near; g.drawImage(sh, Math.round(px - (w * k) / 2), Math.round(py - (foot(fr) * k - dy) * z), Math.round(w * k), Math.round(h * k));
      } else {
        const k = pop((t - f.t0) * 0.75); if (k <= 0) continue; const pen = f.kind === 'pennant', px = X(f.x + (pen ? -9 : 0)), py = Y(f.y), hh = f.h * z * k, pw = Math.max(1.5, (pen ? 2.2 : 3.4) * z); if (px < -90 * z || px > W + 40 * z || py < -5 || py - hh > H) continue;
        const boost = pen ? 1 : 1 + 0.7 * tk, HH = hh * boost, cw = f.cl.width, ch = f.cl.height, fz = z * boost * k;
        if (pen && z < 0.62) continue; // z dálky nesou jednotku jen velké prapory
        R('#1c1712', px - pw * 0.8, py - HH, pw * 1.6, HH); R('#6e4a2c', px - pw * 0.42, py - HH, pw * 0.84, HH);
        g.fillStyle = '#1c1712'; const dm = (r) => { g.beginPath(); g.moveTo(px, py - HH - r * 2.2); g.lineTo(px + r, py - HH - r * 0.8); g.lineTo(px, py - HH + r * 0.6); g.lineTo(px - r, py - HH - r * 0.8); g.fill(); }; dm(3.6 * fz); g.fillStyle = '#e0a83c'; dm(2.5 * fz);
        g.imageSmoothingEnabled = !near; const step = pen ? 1 : 2, top = py - HH + 5 * fz, ph = f.x * 0.03 + f.y * 0.02;
        const wave = (x) => Math.sin(x * 0.2 - t * 5 + ph) * (pen ? 2.4 : 2.0) * (x / cw) + (pen ? x * 0.12 : 0);
        for (let x = 0; x < cw; x += step) { const y = top + wave(x) * fz, x0 = px + pw * 0.6 + x * fz * 0.94; g.fillStyle = '#1c1712'; const e = pen ? (ch / 2) * (1 - x / cw) : ch / 2, my = y + (ch / 2) * fz, o = Math.max(1, 0.9 * fz); g.fillRect(x0 - (x ? 0 : o), my - e * fz - o, step * fz + 1.2 + (x + step >= cw ? o : 0), 2 * e * fz + 2 * o); }
        for (let x = 0; x < cw; x += step) { const y = top + wave(x) * fz, x0 = px + pw * 0.6 + x * fz * 0.94, lt = Math.cos(x * 0.2 - t * 5 + ph); g.drawImage(f.cl, x, 0, step, ch, x0, y, step * fz + 0.8, ch * fz); if (!pen || near) { const e = pen ? (ch / 2) * (1 - x / cw) : ch / 2; g.fillStyle = lt > 0 ? `rgba(255,250,230,${0.12 * lt})` : `rgba(20,16,12,${-0.2 * lt})`; g.fillRect(x0, y + (ch / 2 - e) * fz, step * fz + 0.8, 2 * e * fz); } }
      }
    }
    g.imageSmoothingEnabled = false;
    // komentáře → vojáci
    HERO.forEach((h, f) => {
      const sd = SIDE[f], hx = X(h.x), hy = Y(h.y), a = t + 0.5 - f * 0.1, b = h.t0 - t;
      if (a > 0 && b > 0) { const k = Math.min(pop(a), pop(b * 1.2)), u = 6.6 * k; g.font = `${Math.round(8 * u)}px 'Silkscreen'`; const w = g.measureText(sd.name).width + 10 * u, h1 = 17 * u, bx0 = hx, y = hy - 22 * z - h1 / 2 + Math.sin(t * 3 + f * 2) * 6; const sh = (e, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(bx0 - w / 2 - e, y - e, w + 2 * e, h1 + 2 * e, 4 * u); g.fill(); g.beginPath(); g.moveTo(bx0 - 5 * u - e, y + h1 - 1); g.lineTo(bx0 + 5 * u + e, y + h1 - 1); g.lineTo(bx0 - 2 * u, y + h1 + 7 * u + e * 1.6); g.fill(); }; sh(u, '#1c1712'); sh(0, '#f4ecd8'); g.fillStyle = f ? '#5d6120' : '#2f4a68'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sd.name, bx0, y + h1 / 2); }
      if (t > T.name - 0.05 && t < T.platoon) { const k = Math.min(pop(t - T.name + 0.05), pop((T.platoon - t) * 0.9)), px = Math.max(22, 4 * z) * k; g.font = `${px}px 'Silkscreen'`; const w = g.measureText(sd.who).width + px, y = hy + 4 * z; R('rgba(28,23,18,0.9)', hx - w / 2, y, w, px * 1.45); g.fillStyle = sd.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sd.who, hx, y + px * 0.72);
        const d = Math.min(pop(t - T.name - 0.75), pop((T.squad - 0.1 - t) * 1.2)) * z; if (d > 0) { const x = hx + (f ? 1 : -1) * 13 * z, q = hy - 13 * z; R('#1c1712', x - 4.5 * d, q - 5.5 * d, 10 * d, 11 * d); R('#7a3b2a', x - 3.5 * d, q - 4.5 * d, 7 * d, 9 * d); R('#e8dcc3', x + 3.5 * d, q - 4.5 * d, d, 9 * d); R('#e0a83c', x - 2 * d, q - 2.5 * d, 4 * d, d); R('#e0a83c', x - 2 * d, q - 0.5 * d, 3 * d, d); } }
    });
    // volné místo mezi armádami: na které straně budeš stát ty
    if (t > T.cta - 0.1) { const k = pop((t - T.cta + 0.1) * 0.8), p = 0.5 + 0.5 * Math.sin(t * 6), ex = W / 2, ey = 1412, r = 40 * k; g.fillStyle = `rgba(240,180,70,${0.35 + 0.3 * p})`; g.beginPath(); g.ellipse(ex, ey, r * (1.25 + 0.15 * p), r * (0.6 + 0.07 * p), 0, 0, 7); g.fill(); g.strokeStyle = '#1c1712'; g.lineWidth = 8 * k; g.beginPath(); g.ellipse(ex, ey, r, r * 0.46, 0, 0, 7); g.stroke(); g.strokeStyle = '#ffd35e'; g.lineWidth = 4.5 * k; g.stroke();
      const px = 34 * k; g.font = `${px}px 'Silkscreen'`; const w = g.measureText('@YOU').width + px * 0.8; R('rgba(28,23,18,0.94)', ex - w / 2, ey + 26 * k, w, px * 1.4); g.fillStyle = '#ffd35e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('@YOU', ex, ey + 26 * k + px * 0.7); }
    // počty stran
    cn.style.opacity = c01((t - T.sides + 0.15) / 0.15); cb.forEach((e, f) => { const v = D.sides[f].total.toLocaleString('en-US'); if (e.textContent !== v) e.textContent = v; });
    const s = shows.find((q) => t >= q.t && t < q.end); if (s && s.x !== last) { bx.innerHTML = s.x; bx.className = `bx ${s.c}`; last = s.x; } bx.style.opacity = s ? Math.min(s === shows[0] ? (t > s.end - 0.08 ? c01((s.end - t) / 0.08) : 1) : c01((t - s.t) / 0.1), s === shows.at(-1) ? 1 : c01((s.end - t) / 0.08)) : 0;
  }
  window.__reel = { seconds: END, sfx: [[HERO[0].t0, 'stamp', 0]], frame, ready: true, T, info: { n: men.length, box, fitAll } };
}
