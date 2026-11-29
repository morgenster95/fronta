// Příběhový reel „The men who sign the orders“ (29. 11. 2026; /?reel=leaders&vacant=700): představení vůdců stran a rubriky News from the world v Gazette, na výšku, ~45 s.
// NENÍ Day reel. Scény (kanceláře vůdců, tiskárna) jsou kreslené v kódu (web/src/cinema-leaders.js) a půjdou použít i v dalších Day reelech.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, slam, clamp01, win } from './reel-kit.js';
import { makeLeaderScenes } from './cinema-leaders.js';
import vaneSrc from '../../art/leaders/final/vane.png';
import haleSrc from '../../art/leaders/final/kerth_hale.png';
import script from '../../marketing/reels/leaders.script.json';

const files = import.meta.glob('../../marketing/reels/leaders.vo.json', { eager: true, import: 'default' });

const CSS = `${BASE}${FX_CSS}
#ld-art { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; object-fit: cover; opacity: 0; }
.ld-card { position: absolute; left: 7%; right: 7%; background: rgba(14,13,12,0.94); border: 4px solid #d98f3f; padding: 10px 14px; opacity: 0; text-align: center; }
.ld-card .k { font-family: 'Silkscreen', monospace; font-size: 22px; color: #d98f3f; letter-spacing: 0.1em; }
.ld-card .n { font-family: 'Silkscreen', monospace; font-size: 32px; color: #e3d9c3; line-height: 1.1; margin-top: 2px; }
.ld-card .s { font-family: 'Silkscreen', monospace; font-size: 22px; color: #c9c26a; margin-top: 6px; letter-spacing: 0.06em; }
.ld-card .q { font-family: 'VT323', monospace; font-size: 32px; color: #e3d9c3; margin-top: 8px; line-height: 1.02; border-top: 2px solid #524a3f; padding-top: 8px; }
#ld-heg { top: 15%; border-color: #8a9295; } #ld-con { top: 15%; border-color: #c9c26a; }
#ld-title { position: absolute; left: 0; right: 0; top: 38%; padding: 22px 0 26px; background: rgba(14,13,12,0.86); text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; }
#ld-title .k { font-size: 28px; letter-spacing: 0.16em; color: #c9b99a; } #ld-title b { display: block; font-size: 76px; font-weight: 400; color: #d98f3f; line-height: 1.05; } #ld-title .p { font-size: 22px; color: #e3d9c3; margin-top: 10px; }
.ld-paper { position: absolute; left: 6%; right: 6%; top: 15%; background: #cdbf9c; color: #2a2118; border: 4px solid #0e0d0c; padding: 14px 16px 18px; opacity: 0; box-shadow: 8px 8px 0 rgba(14,13,12,0.7); }
.ld-paper .mast { text-align: center; border-bottom: 3px double #2a2118; padding-bottom: 6px; font-family: 'Silkscreen', monospace; font-size: 30px; letter-spacing: 1px; }
.ld-paper .sub { font-family: 'Silkscreen', monospace; font-size: 18px; text-align: center; color: #7a2a1c; margin: 8px 0; letter-spacing: 0.1em; }
.ld-paper .row { display: flex; gap: 14px; align-items: flex-start; margin-top: 8px; }
.ld-paper img { width: 132px; height: 186px; image-rendering: pixelated; border: 4px solid #2a2118; background: #0e0d0c; flex: none; }
.ld-paper h4 { margin: 0 0 6px; font-family: 'Silkscreen', monospace; font-size: 26px; font-weight: 400; text-transform: uppercase; line-height: 1.1; }
.ld-paper p { margin: 0; font-family: 'VT323', monospace; font-size: 36px; line-height: 1.04; }
.ld-paper .by { margin-top: 8px; font-family: 'VT323', monospace; font-size: 28px; font-style: italic; color: #5b4a35; }
#ld-cta { position: absolute; left: 6%; right: 6%; top: 40%; text-align: center; background: rgba(14,13,12,0.95); border: 4px solid #d98f3f; padding: 18px; opacity: 0; }
#ld-cta .big { font-family: 'Silkscreen', monospace; font-size: 38px; color: #d98f3f; line-height: 1.15; } #ld-cta .sm { font-family: 'VT323', monospace; font-size: 32px; color: #e3d9c3; margin-top: 8px; }
#ld-cta .url { font-family: 'Silkscreen', monospace; font-size: 24px; color: #e3d9c3; margin-top: 10px; border-top: 2px solid #524a3f; padding-top: 10px; }
`;

export async function startLeadersReel({ tex, anims }) {
  let vo = files['../../marketing/reels/leaders.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo);
  const END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sub = subtitles(vo);
  const fx = transitions([[tt.heg, 'black', 0.4], [tt.con, 'whip'], [tt.gaz, 'black', 0.4], [tt.cta, 'flash']].sort((x, y) => x[0] - y[0]));
  const SFX = [[tt.title, 'drum', 0], [tt.heg, 'drum', 0], [tt.con, 'drum', 0], [tt.gaz, 'drum', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];
  const PAPERS = [
    { img: vaneSrc, h: 'The marshal took the ridge', p: 'Marshal von Brandt received the news of Hill 304 standing up. Then he sat down. That is how the staff knew he was pleased.', by: 'Tomas Wray, from the Hegemony capital', at: tt.gaz2 ?? tt.gaz, to: tt.gaz3 ?? tt.cta },
    { img: haleSrc, h: 'A longer speech', p: 'President Hale put down his spoon when the ridge fell. "We will need a longer speech," he said.', by: 'Tomas Wray, from the Concord capital', at: tt.gaz3 ?? tt.gaz, to: tt.cta },
  ];

  document.body.classList.add('reel');
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);
  const root = document.createElement('div');
  root.id = 'rd';
  root.innerHTML = `
    <div id="ld-title"><div class="k">THE TRENCH GAZETTE PRESENTS</div><b>NEWS FROM<br>THE WORLD</b><div class="p">the men who sign the orders</div></div>
    <div id="ld-heg" class="ld-card"><div class="k">HEGEMONY</div><div class="n">MARSHAL<br>LUDWIG VON BRANDT</div><div class="s">soldier of three wars</div><div class="q">"Not a step, not a stone, not a man."</div></div>
    <div id="ld-con" class="ld-card"><div class="k">CONCORD</div><div class="n">PRESIDENT<br>ELIAS HALE</div><div class="s">once a teacher</div><div class="q">"Citizens defended citizens."</div></div>
    ${PAPERS.map((q, i) => `<div id="ld-paper${i}" class="ld-paper"><div class="mast">THE TRENCH GAZETTE</div><div class="sub">NEWS FROM THE WORLD</div><div class="row"><img src="${q.img}" alt=""><div><h4>${q.h}</h4><p>${q.p}</p><div class="by">${q.by}</div></div></div></div>`).join('')}
    <div id="ld-cta"><div class="big">EVERY MORNING<br>AT 13:00 UTC</div><div class="sm">the leaders answer what happens at the front<br>pick a side: HEGEMONY or CONCORD</div><div class="url">mudandiron.app</div></div>
    <div id="rd-big"></div>
    <div id="rd-sub"></div>
  `;
  document.body.appendChild(root);
  const $ = (s) => root.querySelector(s);
  const paint = fxLayers(root);
  const sc = await makeLeaderScenes(tex, anims);
  sc.canvas.id = 'ld-art'; root.prepend(sc.canvas);

  function frame(t) {
    const f = fx(t);
    const which = t < tt.heg ? ['press', t] : t < tt.con ? ['hegHQ', t - tt.heg] : t < tt.gaz ? ['conHall', t - tt.con] : ['press', t - tt.gaz];
    sc.draw(which[0], which[1]);
    $('#ld-art').style.opacity = 1;
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    const o = (sel, v) => { const el = $(sel); if (el) el.style.opacity = v; };
    o('#ld-title', t < tt.heg - 0.3 ? win(t, 0.2, tt.heg - 0.3, 0.4) : 0);
    slam($('#ld-heg'), t, tt.heg + 0.6, tt.con - 0.3, 1.2, -2);
    slam($('#ld-con'), t, tt.con + 0.6, tt.gaz - 0.3, 1.2, -2);
    PAPERS.forEach((q, i) => slam($(`#ld-paper${i}`), t, q.at + 0.2, q.to - 0.1, 1.2, i ? 2 : -2));
    slam($('#ld-cta'), t, tt.cta + 0.2, END - 1.3, 1.25, -2);
    const logo = t >= END - 1.3;
    const bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.3) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>&amp;</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo) {
      subEl.style.opacity = 1; subEl.style.top = t >= tt.heg && t < tt.gaz ? '7%' : 'auto'; subEl.style.bottom = t >= tt.heg && t < tt.gaz ? 'auto' : '11%';
      if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; }
    } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
