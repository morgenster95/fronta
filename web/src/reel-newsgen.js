// FRONT NEWS, obecná epizoda řízená konfigurací (od Day 6; Day 1–5 mají vlastní scénáře). Stejný styl jako reel-news5.js:
// znělka, kapitoly, tabulky, spodní titulky, lišta, hodiny s počtem vojáků, kresby z cine-trench.js a záběry přímo na mapě hry (fronta se plní podle skutečných příchozích).
// Konfigurace marketing/reels/news<N>.cfg.json: časy se zadávají jako id věty ze scénáře news<N>.script.json, volitelně s posunem „id+0.4“ ("end" = konec videa).
//   cams [[od, do, kdo, zoom, dx0, dx1]]  kdo = 'H' | 'C' | 'M' (střed fronty) | handle;  films [[od, do, druh, opce]];  rain / night [[od, do]];
//   boards [[od, do, html]];  lts [[od, do, titulek, podtitulek]];  shells [od, do];  fights [{handle, kind: 'fire'|'die', from, to}];  sfx [[čas, zvuk]];
//   clock {from, to, t0, t1} = hodiny fronty (ISO), count0 = výchozí počty.
import { cues, camPath, subtitles, transitions, fxLayers, clamp01 } from './reel-kit.js';
import { NEWS_CSS, makeNewsUI } from './news-kit.js';
import { makeFight } from './fight-fx.js';
import { makeTrenchCine } from './cine-trench.js';

export async function startNewsGenReel(N, { cam, life, map, soldiers, tex, anims }, { script, data, cfg, vo: voIn }) {
  let vo = voIn;
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 14 + 0.2; c = s + d + 0.3; return [s, d, text, id]; }) };
    vo.seconds = c + 3;
  }
  const C = cues(vo);
  const END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  tt.end = END;
  const T = (v) => { if (typeof v === 'number') return v; const m = /^([a-z0-9_]+)([+-][\d.]+)?$/i.exec(v); return tt[m[1]] + (m[2] ? +m[2] : 0); };
  const tile = map.tile;
  const mid = ((map.front[0] + map.front[1]) / 2) * tile;
  const real = soldiers.filter((s) => !s.vacant && s.handle);
  const side = (f) => real.filter((s) => s.faction === f && s.slot?.line === 'front').sort((a, b) => a.x - b.x);
  const fH = side(0), fC = side(1);
  const hRef = fH[Math.floor(fH.length * 0.55)] || real[0], cRef = fC[Math.floor(fC.length * 0.45)] || real[0];
  const by = (h) => soldiers.find((s) => s.handle === h);
  const who = (k) => (k === 'T' ? (window.__front?.obsFx || hRef) : k === 'H' ? hRef : k === 'C' ? cRef : k === 'M' ? { x: hRef.x, y: mid } : by(k) || hRef);

  const joinAt = new Map(data.joins.map(([t, h]) => [h, Date.parse(t)]));
  const clk = cfg.clock, T0 = Date.parse(clk.t0), T1 = Date.parse(clk.t1);
  const cA = T(clk.from), cB = T(clk.to);
  const clockOf = (t) => (t < cA ? T0 : t < cB ? T0 + (T1 - T0) * clamp01((t - cA) / (cB - cA)) : T1);
  const curve = data.curve.map(([t, h, c]) => [Date.parse(t), h, c]);
  const countAt = (ms) => { let r = cfg.count0; for (const [x, h, c] of curve) if (x <= ms) r = [h, c]; return r; };
  const shownAt = (q, t) => !q.vacant && (joinAt.has(q.handle) ? joinAt.get(q.handle) <= clockOf(t) : true);

  const fight = await makeFight({ anims, soldiers, tex });
  for (const f of cfg.fights || []) {
    const s = by(f.handle) || (f.side === 1 ? cRef : hRef);
    const key = s.faction === 0 ? 'hegemony' : 'concord';
    const a = f.kind === 'die' ? { anim: 'die', dir: 'west', fps: 8 } : { anim: 'fire', dir: s.faction === 0 ? 'south' : 'north', fps: 6, loop: true };
    fight.puppet({ x: s.x, y: s.y, from: T(f.from), to: T(f.to), hide: s, keys: [{ t0: T(f.from) + (f.kind === 'die' ? 1.2 : 0), key, ...a }] });
  }
  const shells = [];
  if (cfg.shells) for (let t = T(cfg.shells[0]) + 0.3, k = 0; t < T(cfg.shells[1]) - 0.3; t += 0.5 + ((k * 37) % 5) * 0.12, k++) shells.push([t, ((k * 53) % 11) / 10 - 0.5, ((k * 29) % 7) / 6, k % 3 === 0]);
  let si = 0;

  const K = [[0, hRef.x - 300, mid - 20, 1.3, 'cut']];
  // 6. 12. (uživatel): kamera sleduje úseky, kde vojáci v dané době opravdu jsou (dřív pevný bod, často prázdný zákop); úsek se střídá podle scény a dílu
  const shownMs = (q, ms) => (joinAt.has(q.handle) ? joinAt.get(q.handle) <= ms : true);
  const cluster = (f, ms, rank) => {
    const arr = side(f).filter((q) => shownMs(q, ms));
    if (!arr.length) return null;
    const W = 700, wins = arr.map((q) => ({ x0: q.x, n: arr.filter((r) => r.x >= q.x && r.x < q.x + W).length })).sort((a, b) => b.n - a.n);
    const picks = [];
    for (const w of wins) if (picks.every((p) => Math.abs(p.x0 - w.x0) > W * 1.2)) picks.push(w);
    const w = picks[rank % picks.length], inW = arr.filter((r) => r.x >= w.x0 && r.x < w.x0 + W);
    return { x: w.x0 + W / 2, y: inW.map((r) => r.y).sort((a, b) => a - b)[Math.floor(inW.length / 2)] };
  };
  let ci = 0;
  for (const [a, b, k, z, dx0 = -240, dx1 = 60] of [...cfg.cams].sort((p, q) => T(p[0]) - T(q[0]))) { ci++; const ms = clockOf((T(a) + T(b)) / 2); const dyn = k === 'H' ? cluster(0, ms, ci + N) : k === 'C' ? cluster(1, ms, ci + N) : null; const r = dyn || who(k), yy = k === 'M' ? r.y - 30 : r.y - 14; K.push([T(a), r.x + dx0, yy, z, 'cut'], [T(b) - 0.01, r.x + dx1, yy, z + 0.1]); }
  const camK = camPath(K);
  const sub = subtitles(vo);
  const cuts = [[tt.ident, 'black', 0.5], ...cfg.chapters.map(([id]) => [tt[id], 'black', 0.5]), ...(cfg.whips || []).map((id) => [tt[id], 'whip']), [tt.out, 'black', 0.6]];
  const fx = transitions(cuts.sort((a, b) => a[0] - b[0]));
  const SFX = [[tt.ident, 'drum', 0], [END - 1.5, 'end', 0], ...(cfg.sfx || []).map(([t, n]) => [T(t), n, 0])];
  for (const [t, , , big] of shells) if (big) SFX.push([+t.toFixed(2), 'stamp', 0]);

  document.body.classList.add('reel');
  const style = document.createElement('style');
  style.textContent = NEWS_CSS + `
#rn-rain { inset: 0; width: 100%; height: 100%; opacity: 0; image-rendering: pixelated; }
#rn-board .names { font-size: 21px; text-align: center; line-height: 1.25; color: #e3d9c3; margin-top: 6px; }`;
  document.head.appendChild(style);
  const lts = (cfg.lts || []).map(([a, b, h, s]) => [T(a), T(b), h, s]);
  const boards = (cfg.boards || []).map(([a, b, h]) => [T(a), T(b), h]);
  const chapters = cfg.chapters.map(([id, title]) => [tt[id], title]);
  const ui = makeNewsUI({ day: cfg.day, ticker: cfg.ticker, chapters, lts, boards });
  document.body.appendChild(ui.root);
  const ct = makeTrenchCine(tex, anims);
  ct.canvas.id = 'rn-film';
  ui.root.prepend(ct.canvas);
  const rainC = document.createElement('canvas'); rainC.id = 'rn-rain'; rainC.width = 240; rainC.height = 135;
  ui.root.insertBefore(rainC, ui.root.querySelector('#rn-grain'));
  const rg = rainC.getContext('2d');
  const paint = fxLayers(ui.root);
  const game = document.querySelector('canvas');
  life.debug.quiet?.(true);
  const fmt = (ms) => { const d = new Date(ms); return `NOV ${d.getUTCDate()} · ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`; };
  const inAny = (list, t) => (list || []).some(([a, b]) => t >= T(a) && t < T(b));
  const films = (cfg.films || []).map(([a, b, kind, o]) => [T(a), T(b), kind, o || {}]);

  function frame(t) {
    const f = fx(t);
    fight.update(t);
    for (const q of soldiers) if (q.sprite) { if (q.vacant && q.sprite.alpha < 1) q.sprite.alpha = 1; q.sprite.visible = shownAt(q, t); if (q.dogSprite) q.dogSprite.visible = q.sprite.visible; }
    const [x, y, z] = camK(Math.max(t, 0.001));
    cam.set(x, y, z);
    while (si < shells.length && shells[si][0] <= t) { const [, dx, dy, big] = shells[si]; life.debug.shell?.(x + dx * 420, hRef.y + 10 - dy * 70, big); si++; }
    const fl = films.find(([a, b]) => t >= a && t < b);
    if (fl) ct.draw(fl[2], t - fl[0] + (fl[3].skip || 0), fl[3]);
    ui.show('#rn-film', fl ? 1 : 0);
    const raining = inAny(cfg.rain, t);
    ui.show('#rn-rain', raining ? 1 : 0);
    if (raining) { rg.clearRect(0, 0, 240, 135); rg.fillStyle = 'rgba(170,180,195,0.45)'; for (let k = 0; k < 90; k++) { const p = (k * 0.618) % 1, q = (k * 0.754) % 1, yy = ((q * 170 + t * 220) % 150) - 8; rg.fillRect(Math.round((p * 240 - yy * 0.25 + 240) % 240), Math.round(yy), 1, 3); } }
    const night = inAny(cfg.night, t) || raining;
    if (game) game.style.filter = 'sepia(0.22) contrast(1.06) saturate(0.9)';
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    const ms = clockOf(t), cnt = countAt(ms);
    const ident = t >= tt.ident && t < T(cfg.chapters[0][0]) - 0.25 ? { date: cfg.date } : t >= tt.out + 0.4 ? { date: cfg.next } : null;
    ui.update(t, {
      ident, night, sub: sub(t), hideChrome: t < tt.ident,
      clock: t >= cA - 0.1 && t < tt.out ? { t: fmt(ms), c: `<b>HEGEMONY ${cnt[0]}</b> · <u>CONCORD ${cnt[1]}</u>` } : null,
    });
  }

  window.__reel = { seconds: END, sfx: SFX, frame, ready: true };
}
