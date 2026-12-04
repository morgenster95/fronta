// FRONT NEWS, shrnutí Day 1–5 (8.–14. 11. 2026, YouTube 16:9; /?reel=news15&vacant=700, jen vývojový server). Pět dní v jednom díle, pro nové diváky.
// Fronta se plní podle skutečných příchozích (data news15.data.json = spojené news1–5), kapitola na den, tabulka dne, kresby cine-trench (order, crater, picket, wire).
// Odkaz mudandiron.app a Discord stále ve spodním rohu, na konci velký. Hlas news15.script.json.
import { cues, camPath, subtitles, transitions, fxLayers, clamp01 } from './reel-kit.js';
import { NEWS_CSS, makeNewsUI } from './news-kit.js';
import { makeTrenchCine } from './cine-trench.js';
import script from '../../marketing/reels/news15.script.json';
import data from '../../marketing/reels/news15.data.json';

const files = import.meta.glob('../../marketing/reels/news15.vo.json', { eager: true, import: 'default' });
const TICKER = 'FIRST FIVE DAYS OF THE WAR · 370 SOLDIERS ENLISTED · VERDEL RIDGE TAKEN BY CONCORD · HILL 304: HEGEMONY 97 · CONCORD 79 · ENLIST: COMMENT HEGEMONY OR CONCORD ON @MUDANDIRON · PLAY FREE: MUDANDIRON.APP · ';

export async function startNews15Reel({ cam, life, map, soldiers, tex, anims }) {
  let vo = files['../../marketing/reels/news15.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 14 + 0.2; c = s + d + 0.3; return [s, d, text, id]; }) };
    vo.seconds = c + 3;
  }
  const C = cues(vo);
  const at = C.at, END = vo.seconds;
  const T = map.tile;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], at(l[2])]));
  const mid = ((map.front[0] + map.front[1]) / 2) * T;
  const real = soldiers.filter((s) => !s.vacant && s.handle);
  const frontH = real.filter((s) => s.faction === 0 && s.slot?.line === 'front').sort((a, b) => a.x - b.x);
  const frontC = real.filter((s) => s.faction === 1 && s.slot?.line === 'front').sort((a, b) => a.x - b.x);
  const hRef = frontH[Math.floor(frontH.length * 0.55)] || real[0], cRef = frontC[Math.floor(frontC.length * 0.45)] || real[0];

  const joinAt = new Map(data.joins.map(([t, h]) => [h, Date.parse(t)]));
  const T0 = Date.parse('2026-11-08T18:00:00Z'), T1 = Date.parse('2026-11-14T13:00:00Z');
  // čas fronty běží přes dny: den N začíná u své kapitoly
  const marks = [[tt.d1 - 0.5, T0], [tt.d2, Date.parse('2026-11-10T13:00:00Z')], [tt.d3, Date.parse('2026-11-11T13:00:00Z')], [tt.d4, Date.parse('2026-11-12T13:00:00Z')], [tt.d5, Date.parse('2026-11-13T13:00:00Z')], [tt.hill, T1]];
  const clockOf = (t) => {
    if (t <= marks[0][0]) return 0;
    for (let i = 1; i < marks.length; i++) if (t < marks[i][0]) { const [a, ma] = marks[i - 1], [b, mb] = marks[i]; return ma + (mb - ma) * clamp01((t - a) / (b - a)); }
    return T1;
  };
  const curve = data.curve.map(([t, h, c]) => [Date.parse(t), h, c]);
  const countAt = (ms) => { let r = [0, 0]; for (const [x, h, c] of curve) if (x <= ms) r = [h, c]; return r; };
  const shownAt = (q, t) => !q.vacant && joinAt.has(q.handle) && joinAt.get(q.handle) <= clockOf(t);

  const K = [[0, hRef.x - 300, mid - 20, 1.3, 'cut'], [tt.ident - 0.01, hRef.x + 200, mid - 20, 1.35]];
  const dayCams = [['d1', hRef], ['d2', cRef], ['d3', cRef], ['d4', hRef], ['d5', hRef]];
  for (const [id, r] of dayCams) { const a = tt[id], b = tt[id + 'b'] || a + 8; K.push([a, r.x - 260, r.y - 10, 2.0, 'cut'], [b - 0.01, r.x + 40, r.y - 10, 2.1], [b, r.x + 280, r.y - 10, 2.2, 'cut']); }
  K.push([tt.hill, hRef.x - 300, mid - 30, 1.4, 'cut'], [tt.tot - 0.01, hRef.x + 300, mid - 30, 1.5], [tt.tot, hRef.x - 340, mid - 40, 1.2, 'cut'], [END, hRef.x + 340, mid - 40, 1.25]);
  const camK = camPath(K);
  const sub = subtitles(vo);
  const fx = transitions([[tt.ident, 'black', 0.5], [tt.d1, 'black', 0.5], [tt.d2, 'black', 0.5], [tt.d3, 'black', 0.5], [tt.d4, 'black', 0.5], [tt.d4b, 'whip'], [tt.d5, 'black', 0.5], [tt.hill, 'black', 0.5], [tt.tot, 'black', 0.5], [tt.cta, 'black', 0.5]]);
  const SFX = [[tt.ident, 'drum', 0], [tt.d3, 'drum', 0], [tt.hill, 'drum', 0], [END - 1.5, 'end', 0]];

  document.body.classList.add('reel');
  const style = document.createElement('style');
  style.textContent = NEWS_CSS + `
#rn-link { position: absolute; right: 18px; bottom: 36px; font-family: 'Silkscreen', monospace; font-size: 15px; color: #e3d9c3; background: rgba(14,13,12,0.8); border-right: 4px solid #d98f3f; padding: 4px 10px; letter-spacing: 0.06em; opacity: 0; text-align: right; }
#rn-end { position: absolute; left: 0; right: 0; top: 18%; text-align: center; opacity: 0; font-family: 'Silkscreen', monospace; color: #e3d9c3; }
#rn-end .a { font-size: 64px; letter-spacing: 0.06em; text-shadow: 4px 4px 0 #0e0d0c; background: rgba(14,13,12,0.78); display: inline-block; padding: 10px 34px; border-top: 3px solid #d98f3f; border-bottom: 3px solid #d98f3f; }
#rn-end .b { font-size: 26px; margin-top: 14px; text-shadow: 3px 3px 0 #0e0d0c; background: rgba(14,13,12,0.78); display: inline-block; padding: 6px 18px; }`;
  document.head.appendChild(style);
  const boards = [
    [tt.d1b + 1.0, tt.d2 - 0.1, `<div class="t">DAY 1</div><div class="row"><span>SOLDIERS ON THE LINE</span><b>120</b></div><div class="row"><span>HEGEMONY / CONCORD</span><b>57 / 63</b></div><div class="row"><span>WOUNDED / DEAD</span><b>3 / 0</b></div>`],
    [tt.d2b + 1.0, tt.d3 - 0.1, `<div class="t">DAY 2</div><div class="row"><span>NEW SOLDIERS</span><b>46</b></div><div class="row"><span>WOUNDED / DEAD</span><b>3 / 0</b></div><div class="row"><span>MISSING</span><b>2</b></div>`],
    [tt.d3b + 1.0, tt.d4 - 0.1, `<div class="t">DAY 3 · VERDEL RIDGE</div><div class="row"><span>CONCORD</span><b>100</b></div><div class="row"><span>HEGEMONY</span><b>94</b></div><div class="row"><span>FIRST DEAD</span><b>5 H · 1 C</b></div>`],
    [tt.d4b + 1.2, tt.d5 - 0.1, `<div class="t">DAY 4</div><div class="row"><span>HEGEMONY WIRE</span><b>24%</b></div><div class="note">wiring parties called</div>`],
    [tt.d5b + 1.0, tt.hill - 0.1, `<div class="t">DAY 5</div><div class="row"><span>WIRING PARTIES</span><b>67 MEN</b></div><div class="row"><span>DEAD · HEGEMONY</span><b>9</b></div><div class="row"><span>DEAD · CONCORD</span><b>0</b></div>`],
    [tt.hill + 0.3, tt.tot - 0.1, `<div class="t">THE RACE FOR HILL 304</div><div class="row"><span>HEGEMONY</span><b>97</b></div><div class="bar"><i style="width:97%;background:#8f8a82"></i></div><div class="row"><span>CONCORD</span><b>79</b></div><div class="bar"><i style="width:79%;background:#8a8a52"></i></div>`],
  ];
  const chapters = [[tt.d1, 'DAY 1 · THE FIRST SOLDIER'], [tt.d2, 'DAY 2 · SNIPERS AND STORM'], [tt.d3, 'DAY 3 · VERDEL RIDGE'], [tt.d4, 'DAY 4 · UNDER THE GUNS'], [tt.d5, 'DAY 5 · THE WIRE'], [tt.tot, 'THE WAR GOES ON']];
  const ui = makeNewsUI({ day: 5, ticker: TICKER, chapters, lts: [], boards });
  document.body.appendChild(ui.root);
  const link = document.createElement('div'); link.id = 'rn-link'; link.innerHTML = 'PLAY FREE · MUDANDIRON.APP<br>DISCORD.GG/JDPKSTQSXG'; ui.root.appendChild(link);
  const endEl = document.createElement('div'); endEl.id = 'rn-end'; endEl.innerHTML = '<div class="a">MUDANDIRON.APP</div><br><div class="b">FOLLOW @MUDANDIRON · COMMENT HEGEMONY OR CONCORD · DISCORD.GG/JDPKSTQSXG</div>'; ui.root.appendChild(endEl);
  const ct = makeTrenchCine(tex, anims);
  ct.canvas.id = 'rn-film';
  ui.root.prepend(ct.canvas);
  const paint = fxLayers(ui.root);
  const game = document.querySelector('canvas');
  life.debug.quiet?.(true);
  const fmt = (ms) => { const d = new Date(ms); return `NOV ${d.getUTCDate()} · ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`; };

  function frame(t) {
    const f = fx(t);
    for (const q of soldiers) if (q.sprite) { if (q.vacant && q.sprite.alpha < 1) q.sprite.alpha = 1; q.sprite.visible = shownAt(q, t); }
    const [x, y, z] = t < tt.ident ? camK(Math.max(t, 0.001)) : camK(t);
    cam.set(x, y, z);
    // kresby: rozkaz WIRE (den 4), kráter se známkou (konec dne 4), drátaři a světlice (den 5)
    const film = t >= tt.d4 && t < tt.d4b ? ['order', t - tt.d4, {}] : t >= tt.d4b && t < tt.d5 ? ['crater', t - tt.d4b, {}]
      : t >= tt.d5 && t < tt.d5b ? ['picket', t - tt.d5, {}] : null;
    if (film) ct.draw(film[0], film[1], film[2]);
    ui.show('#rn-film', film ? 1 : 0);
    ui.show('#rn-link', t > tt.ident + 1 && t < tt.tot ? 1 : 0);
    ui.show('#rn-end', t >= tt.cta - 0.2 && t < tt.out - 0.2 ? 1 : 0);
    const night = (t >= tt.d4 && t < tt.d5b);
    if (game) game.style.filter = 'sepia(0.22) contrast(1.06) saturate(0.9)';
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    const ms = clockOf(t), cnt = countAt(ms);
    const ident = t >= tt.ident && t < tt.d1 - 0.25 ? { date: 'NOVEMBER 8–14 · DAYS 1 TO 5' } : t >= tt.out + 0.4 ? { date: 'NEXT: DAYS 5 TO 10' } : null;
    const clockOn = t >= tt.d1 && t < tt.tot;
    ui.update(t, {
      ident, night, sub: sub(t), hideChrome: t < tt.ident,
      clock: clockOn ? { t: fmt(ms), c: `<b>HEGEMONY ${cnt[0]}</b> · <u>CONCORD ${cnt[1]}</u>` } : null,
    });
  }

  window.__reel = { seconds: END, sfx: SFX, frame, ready: true };
}
