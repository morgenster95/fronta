// Reel „Kopání miny“ (5. 12. 2026): Hegemonie vyhrála Bone Quarry, mina, ženisti obou stran se hlásí komentářem DIG.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, slam, clamp01 } from './reel-kit.js';
import { makeDigScenes } from './cinema-dig.js';
import script from '../../marketing/reels/dig.script.json';

const files = import.meta.glob('../../marketing/reels/dig.vo.json', { eager: true, import: 'default' });

const CSS = `${BASE}${FX_CSS}
#dg-art { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; object-fit: cover; opacity: 0; }
.dg-lbl { position: absolute; left: 0; right: 0; text-align: center; font-family: 'Silkscreen', monospace; font-size: 40px; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; line-height: 1.1; }
.dg-lbl small { display: block; font-family: 'VT323', monospace; font-size: 34px; color: #d98f3f; margin-top: 4px; }
#dg-cta, #dg-cta2 { position: absolute; left: 6%; right: 6%; top: 17%; text-align: center; background: rgba(14,13,12,0.95); border: 4px solid #d98f3f; padding: 16px; opacity: 0; }
#dg-cta .big, #dg-cta2 .big { font-family: 'Silkscreen', monospace; font-size: 54px; color: #d98f3f; line-height: 1.05; } #dg-cta .sm, #dg-cta2 .sm { font-family: 'VT323', monospace; font-size: 34px; color: #e3d9c3; margin-top: 8px; }
#dg-cta .url, #dg-cta2 .url { font-family: 'Silkscreen', monospace; font-size: 24px; color: #e3d9c3; margin-top: 10px; border-top: 2px solid #524a3f; padding-top: 10px; }
`;

export async function startDigReel({ cam, soldiers, tex, anims }) {
  let vo = files['../../marketing/reels/dig.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo);
  const END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sc = await makeDigScenes(tex, anims);
  const sub = subtitles(vo);
  const fx = transitions([[tt.train, 'whip'], [tt.tunnellers, 'whip'], [tt.history, 'black', 0.4], [tt.plan, 'whip'], [tt.counter, 'black', 0.4], [tt.call, 'whip'], [tt.rule, 'black', 0.4], [tt.cta, 'black', 0.5]]);
  const SFX = [[0, 'bell', 0], [tt.plan, 'drum', 0], [tt.counter, 'drum', 0], [tt.call, 'bell', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];

  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
    <div id="dg-t1" class="dg-lbl" style="top:12%">BONE QUARRY<small>taken by the Hegemony</small></div>
    <div id="dg-t2" class="dg-lbl" style="top:12%">THE TUNNELLERS<small>timber, rails, picks</small></div>
    <div id="dg-t3" class="dg-lbl" style="top:12%">A MINE<small>under the Concord line</small></div>
    <div id="dg-t4" class="dg-lbl" style="top:12%">CONCORD LISTENS<small>and digs back</small></div>
    <div id="dg-t5" class="dg-lbl" style="top:12%">MORE DIGGERS<small>bigger blast</small></div>
    <div id="dg-cta" class="dgc"><div class="big">SAPPERS<br>COMMENT<br>DIG</div><div class="sm">both sides · Hegemony digs, Concord stops it</div><div class="url">mudandiron.app</div></div>
    <div id="dg-cta2" class="dgc"><div class="big">COMMENT<br>DIG</div><div class="sm">sappers of both sides</div><div class="url">mudandiron.app</div></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  sc.canvas.id = 'dg-art'; root.prepend(sc.canvas);
  const paint = fxLayers(root);
  const $ = (s) => root.querySelector(s);
  const show = (sel, o) => { const el = $(sel); if (el) el.style.opacity = o; };

  function frame(t) {
    const f = fx(t);
    cam.set(0, 0, 1);
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    let drawn = null;
    if (t < tt.tunnellers) drawn = ['quarry', t, tt.tunnellers];
    else if (t < tt.history) drawn = ['adit', t - tt.tunnellers, tt.history - tt.tunnellers];
    else if (t < tt.plan) drawn = ['old', t - tt.history];
    else if (t < tt.counter) drawn = ['cut', t - tt.plan, 'plan'];
    else if (t < tt.call) drawn = t < tt.counter + 3.2 ? ['listen', t - tt.counter] : ['cut', t - tt.counter - 3.2, 'counter'];
    else if (t < tt.rule) drawn = ['listen', t - tt.call];
    else if (t < tt.cta) drawn = ['cut', t - tt.rule, 'rule'];
    else drawn = ['blast', t - tt.cta];
    sc.draw(...drawn);
    show('#dg-art', 1);
    slam($('#dg-t1'), t, 0.3, tt.train - 0.1, 1.2, 0);
    slam($('#dg-t2'), t, tt.train + 0.2, tt.history - 0.1, 1.2, 0);
    slam($('#dg-t3'), t, tt.plan + 0.2, tt.counter - 0.1, 1.2, 0);
    slam($('#dg-t4'), t, tt.counter + 0.2, tt.call - 0.1, 1.2, 0);
    slam($('#dg-t5'), t, tt.rule + 0.2, tt.cta - 0.1, 1.2, 0);
    slam($('#dg-cta'), t, tt.call + 0.2, tt.rule - 0.2, 1.2, 0);
    slam($('#dg-cta2'), t, tt.cta + 1.9, END - 1.3, 1.25, -2);
    const logo = t >= END - 1.3, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.3) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>&amp;</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.textContent = s; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
