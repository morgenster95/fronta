// Day reel Day 27 (6. 12. 2026): hrdina Gideon Chloe, mina roste (obě strany kopou/naslouchají, výsledek neznají), padlí, síla, výzva.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, slam, clamp01, easeOut, dayTitle, win } from './reel-kit.js';
import { makeFront27Scenes } from './cinema-front27.js';
import script from '../../marketing/reels/front27.script.json';
import D from '../../marketing/reels/front27.data.json';

const files = import.meta.glob('../../marketing/reels/front27.vo.json', { eager: true, import: 'default' });

const CSS = `${BASE}${FX_CSS}
#f27-art { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; object-fit: cover; opacity: 0; }
.f27-stamp { position: absolute; left: 0; right: 0; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; font-size: 34px; }
.f27-stamp b { display: block; font-size: 96px; line-height: 1; font-weight: 400; color: #c8553d; margin: 4px 0; } .f27-stamp small { display: block; font-family: 'VT323', monospace; font-size: 34px; color: #c9b99a; margin-top: 6px; }
.f27-lead { position: absolute; left: 5%; right: 5%; top: 10%; display: flex; gap: 16px; align-items: center; background: rgba(14,13,12,0.94); border: 4px solid #8a9295; padding: 12px 14px; opacity: 0; }
.f27-lead img { width: 132px; height: 186px; image-rendering: pixelated; border: 3px solid #524a3f; flex: none; }
.f27-lead .k { font-family: 'Silkscreen', monospace; font-size: 18px; color: #c4b8a0; } .f27-lead .nm { font-family: 'Silkscreen', monospace; font-size: 30px; color: #e3d9c3; line-height: 1.05; margin: 6px 0; } .f27-lead .q { font-family: 'VT323', monospace; font-size: 30px; color: #e3d9c3; line-height: 1.05; }
#f27-card { position: absolute; left: 7%; right: 7%; top: 9%; background: #e3d9c3; border: 5px solid #0e0d0c; box-shadow: 8px 8px 0 #0e0d0c; padding: 16px 18px; opacity: 0; color: #2b2722; font-family: 'VT323', monospace; }
#f27-card .hd { font-family: 'Silkscreen', monospace; font-size: 18px; color: #7e3b2a; border-bottom: 2px solid #857a68; padding-bottom: 6px; margin-bottom: 10px; display: flex; justify-content: space-between; }
#f27-card .row { display: flex; gap: 16px; align-items: center; } #f27-card img { width: 120px; height: 150px; image-rendering: pixelated; object-fit: contain; background: #cdbf9f; border: 3px solid #857a68; flex: none; }
#f27-card .nm { font-family: 'Silkscreen', monospace; font-size: 30px; line-height: 1.05; } #f27-card .ln { font-size: 30px; line-height: 1.05; margin-top: 4px; }
#f27-card .ft { margin-top: 10px; border-top: 2px solid #857a68; padding-top: 6px; font-family: 'Silkscreen', monospace; font-size: 16px; color: #7e3b2a; }
.f27-lbl { position: absolute; left: 0; right: 0; text-align: center; font-family: 'Silkscreen', monospace; font-size: 38px; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; line-height: 1.1; }
.f27-lbl small { display: block; font-family: 'VT323', monospace; font-size: 34px; color: #d98f3f; margin-top: 4px; }
#f27-cta, #f27-dig { position: absolute; left: 6%; right: 6%; top: 19%; text-align: center; background: rgba(14,13,12,0.95); border: 4px solid #c9c26a; padding: 16px; opacity: 0; }
#f27-dig { border-color: #d98f3f; }
#f27-cta .big, #f27-dig .big { font-family: 'Silkscreen', monospace; font-size: 46px; color: #c9c26a; line-height: 1.1; } #f27-dig .big { color: #d98f3f; }
#f27-cta .sm, #f27-dig .sm { font-family: 'VT323', monospace; font-size: 32px; color: #e3d9c3; margin-top: 8px; }
#f27-cta .url, #f27-dig .url { font-family: 'Silkscreen', monospace; font-size: 24px; color: #e3d9c3; margin-top: 10px; border-top: 2px solid #524a3f; padding-top: 10px; }
`;

export async function startDay27Reel({ cam, soldiers, tex, anims }) {
  let vo = files['../../marketing/reels/front27.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo);
  const END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sc = await makeFront27Scenes(tex, anims);
  const fr = () => window.__front;
  const site = () => fr()?.mineFx?.sites?.[0] || null;
  const sub = subtitles(vo);
  const fx = transitions([[tt.hero - 0.1, 'whip'], [tt.mapmine, 'black', 0.5], [tt.count, 'black', 0.5], [tt.cta, 'black', 0.5]].sort((a, b) => a[0] - b[0]));
  const SFX = [[tt.day, 'bell', 0], [tt.mapmine, 'drum', 0], [tt.count, 'bell', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];

  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
    <div id="f27-dim" style="position:absolute;inset:0;background:#0e0d0c;opacity:0"></div>
    <div id="f27-card"></div>
    <div id="f27-mine" class="f27-lbl" style="top:11%">THE TUNNEL<small>still growing · nobody knows how it ends</small></div>
    <div id="f27-listen" class="f27-lbl" style="top:11%">LISTENING<small>Concord hears something</small></div>
    <div id="f27-gen" class="f27-lbl" style="top:11%">TWO GENERALS<small>one of them is wrong</small></div>
    <div id="f27-count" class="f27-stamp" style="top:24%">FELL TODAY<b style="font-size:70px">${D.fellH} · ${D.fellC}</b><small>HEGEMONY · CONCORD</small></div>
    <div id="f27-new" class="f27-stamp" style="top:56%;font-size:30px">ON THE FRONT<b style="font-size:48px">${D.strH} · ${D.strC}</b><small>+${D.newH} · +${D.newC} new today</small></div>
    <div id="f27-cta"><div class="big">SAPPERS:<br>DIG<br>OR PICK A SIDE</div><div class="sm">comment DIG, HEGEMONY or CONCORD</div><div class="url">mudandiron.app</div></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  sc.canvas.id = 'f27-art'; root.prepend(sc.canvas);
  const paint = fxLayers(root);
  const day = dayTitle(root);
  const $ = (s) => root.querySelector(s);
  const show = (sel, o) => { const el = $(sel); if (el) el.style.opacity = o; };
  const scene = (t) => {
    if (t < tt.hero) return ['tunnel', t];
    if (t < tt.shovel) return ['hum', t - tt.hero];
    if (t < tt.shot) return ['shovel', t - tt.shovel];
    if (t < tt.mapmine) return ['shot', t - tt.shot];
    return null;
  };

  function frame(t) {
    const f = fx(t);
    const s0 = site();
    const ex = s0 ? s0.x : 0, ey = s0 ? s0.y : 0, hx = s0 ? s0.head.x : 0, hy = s0 ? s0.head.y : 0;
    let x = ex, y = ey - 10, z = 3.2;
    if (t >= tt.mapmine && t < tt.count) { const u = clamp01((t - tt.mapmine) / Math.max(1, tt.generals - tt.mapmine)); x = ex + (hx - ex) * u; y = ey + (hy - ey) * u; }
    if (t >= tt.count) { x = ex; y = ey - 40; z = 1.5; }
    cam.set(x, y, z * (1 + 0.04 * f.punch));
    for (const q of soldiers) if (q.sprite && q.vacant && q.sprite.alpha < 1) q.sprite.alpha = 1;
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    day(t, { n: D.label, sub: 'THE TUNNEL', from: 0.2, to: tt.hero - 0.2, subAt: 1.0 });
    const drawn = scene(t);
    if (drawn) sc.draw(...drawn);
    show('#f27-art', drawn ? 1 : 0);
    { const el = $('#f27-card'), on = t >= tt.hero + 0.1 && t < tt.hero + 3.2;
      if (on && !el.dataset.k) { el.dataset.k = 1; el.innerHTML = `<div class="hd"><span>SOLDIER CARD</span><span>MUD &amp; IRON</span></div><div class="row"><img src="/assets/soldiers/hegemony_sniper_south.png" alt=""><div><div class="nm">${D.heroName}</div><div class="ln">${D.heroSub}</div></div></div><div class="ft">FELL AT SECTOR S-F8 · HIS HOUSE CONTINUES</div>`; }
      el.style.opacity = on ? win(t, tt.hero + 0.1, tt.hero + 3.2, 0.15) : 0; }
    slam($('#f27-mine'), t, tt.mapmine + 0.2, tt.listen - 0.1, 1.2, 0);
    slam($('#f27-listen'), t, tt.listen + 0.2, tt.generals - 0.1, 1.2, 0);
    slam($('#f27-gen'), t, tt.generals + 0.2, tt.count - 0.1, 1.2, 0);
    show('#f27-dim', t < tt.count - 0.3 ? 0 : Math.min(0.55, (t - tt.count + 0.3) / 0.5));
    slam($('#f27-count'), t, tt.count + 0.1, tt.cta - 0.2, 1.3, -1);
    slam($('#f27-new'), t, tt.new + 0.1, tt.cta - 0.2, 1.3, -1);
    slam($('#f27-cta'), t, tt.cta + 0.2, END - 1.3, 1.25, -2);
    const logo = t >= END - 1.3, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.3) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>&amp;</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
