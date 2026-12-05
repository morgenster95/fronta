// Day reel Day 26 (5. 12. 2026): Bone Quarry dobyt, tunel (mina) na mapě hry, plán inženýrů, DIG, noční raid, padlí (menší), výzva.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, slam, clamp01, easeOut, dayTitle, win } from './reel-kit.js';
import { makeFront26Scenes } from './cinema-front26.js';
import script from '../../marketing/reels/front26.script.json';
import D from '../../marketing/reels/front26.data.json';

const files = import.meta.glob('../../marketing/reels/front26.vo.json', { eager: true, import: 'default' });

const CSS = `${BASE}${FX_CSS}
#f26-art { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; object-fit: cover; opacity: 0; }
.f26-stamp { position: absolute; left: 0; right: 0; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; font-size: 34px; }
.f26-stamp b { display: block; font-size: 96px; line-height: 1; font-weight: 400; color: #c8553d; margin: 4px 0; } .f26-stamp small { display: block; font-family: 'VT323', monospace; font-size: 34px; color: #c9b99a; margin-top: 6px; }
.f26-lead { position: absolute; left: 5%; right: 5%; top: 10%; display: flex; gap: 16px; align-items: center; background: rgba(14,13,12,0.94); border: 4px solid #8a9295; padding: 12px 14px; opacity: 0; }
.f26-lead img { width: 132px; height: 186px; image-rendering: pixelated; border: 3px solid #524a3f; flex: none; }
.f26-lead .k { font-family: 'Silkscreen', monospace; font-size: 18px; color: #c4b8a0; } .f26-lead .nm { font-family: 'Silkscreen', monospace; font-size: 30px; color: #e3d9c3; line-height: 1.05; margin: 6px 0; } .f26-lead .q { font-family: 'VT323', monospace; font-size: 30px; color: #e3d9c3; line-height: 1.05; }
#f26-card { position: absolute; left: 7%; right: 7%; top: 9%; background: #e3d9c3; border: 5px solid #0e0d0c; box-shadow: 8px 8px 0 #0e0d0c; padding: 16px 18px; opacity: 0; color: #2b2722; font-family: 'VT323', monospace; }
#f26-card .hd { font-family: 'Silkscreen', monospace; font-size: 18px; color: #7e3b2a; border-bottom: 2px solid #857a68; padding-bottom: 6px; margin-bottom: 10px; display: flex; justify-content: space-between; }
#f26-card .row { display: flex; gap: 16px; align-items: center; } #f26-card img { width: 120px; height: 150px; image-rendering: pixelated; object-fit: contain; background: #cdbf9f; border: 3px solid #857a68; flex: none; }
#f26-card .nm { font-family: 'Silkscreen', monospace; font-size: 30px; line-height: 1.05; } #f26-card .ln { font-size: 30px; line-height: 1.05; margin-top: 4px; }
#f26-card .ft { margin-top: 10px; border-top: 2px solid #857a68; padding-top: 6px; font-family: 'Silkscreen', monospace; font-size: 16px; color: #7e3b2a; }
.f26-lbl { position: absolute; left: 0; right: 0; text-align: center; font-family: 'Silkscreen', monospace; font-size: 38px; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; line-height: 1.1; }
.f26-lbl small { display: block; font-family: 'VT323', monospace; font-size: 34px; color: #d98f3f; margin-top: 4px; }
#f26-cta, #f26-dig { position: absolute; left: 6%; right: 6%; top: 19%; text-align: center; background: rgba(14,13,12,0.95); border: 4px solid #c9c26a; padding: 16px; opacity: 0; }
#f26-dig { border-color: #d98f3f; }
#f26-cta .big, #f26-dig .big { font-family: 'Silkscreen', monospace; font-size: 46px; color: #c9c26a; line-height: 1.1; } #f26-dig .big { color: #d98f3f; }
#f26-cta .sm, #f26-dig .sm { font-family: 'VT323', monospace; font-size: 32px; color: #e3d9c3; margin-top: 8px; }
#f26-cta .url, #f26-dig .url { font-family: 'Silkscreen', monospace; font-size: 24px; color: #e3d9c3; margin-top: 10px; border-top: 2px solid #524a3f; padding-top: 10px; }
`;

export async function startDay26Reel({ cam, soldiers, tex, anims }) {
  let vo = files['../../marketing/reels/front26.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo);
  const END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sc = await makeFront26Scenes(tex, anims);
  const fr = () => window.__front;
  const site = () => fr()?.mineFx?.sites?.[0] || null;
  const sub = subtitles(vo);
  const fx = transitions([[tt.hero - 0.1, 'whip'], [tt.plan, 'black', 0.5], [tt.mapmine, 'black', 0.5], [tt.raid, 'black', 0.6], [tt.count, 'black', 0.5], [tt.cta, 'black', 0.5]].sort((a, b) => a[0] - b[0]));
  const SFX = [[tt.day, 'bell', 0], [tt.plan, 'drum', 0], [tt.mapmine, 'drum', 0], [tt.raid, 'drum', 0], [tt.count, 'bell', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];

  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
    <div id="f26-dim" style="position:absolute;inset:0;background:#0e0d0c;opacity:0"></div>
    <div id="f26-win" class="f26-stamp" style="top:16%">BONE QUARRY<b>300 : 262</b><small>HEGEMONY FIRST</small></div>
    <div id="f26-card"></div>
    <div id="f26-lead" class="f26-lead"><img src="/assets/leaders/vane.png" alt=""><div><div class="k">MARSHAL OF THE HEGEMONY</div><div class="nm">LUDWIG VON BRANDT</div><div class="q">“You were told to take the Bone Quarry. Now you are told to keep it.”</div></div></div>
    <div id="f26-plan" class="f26-lbl" style="top:11%">THE PLAN<small>a tunnel under the Concord trench</small></div>
    <div id="f26-mine" class="f26-lbl" style="top:11%">THE TUNNEL<small>mine goes up in two days</small></div>
    <div id="f26-dig" class="f26-dig"><div class="big">SAPPERS<br>COMMENT<br>DIG</div><div class="sm">both sides · Hegemony digs, Concord stops it</div></div>
    <div id="f26-raid" class="f26-lbl" style="top:10%">NIGHT RAID<small>${D.raidH} Hegemony · ${D.raidC} Concord</small></div>
    <div id="f26-count" class="f26-stamp" style="top:30%">FELL TODAY<b style="font-size:70px">${D.fellH} · ${D.fellC}</b><small>HEGEMONY · CONCORD</small></div>
    <div id="f26-cta"><div class="big">PICK<br>A SIDE</div><div class="sm">comment HEGEMONY or CONCORD</div><div class="url">mudandiron.app</div></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  sc.canvas.id = 'f26-art'; root.prepend(sc.canvas);
  const paint = fxLayers(root);
  const day = dayTitle(root);
  const $ = (s) => root.querySelector(s);
  const show = (sel, o) => { const el = $(sel); if (el) el.style.opacity = o; };

  function frame(t) {
    const f = fx(t);
    const s0 = site();
    const ex = s0 ? s0.x : 0, ey = s0 ? s0.y : 0, hx = s0 ? s0.head.x : 0, hy = s0 ? s0.head.y : 0;
    let x = ex, y = ey - 10, z = 1.7 + 0.25 * clamp01(t / tt.brandt);
    if (t >= tt.mapmine && t < tt.raid) { const u = clamp01((t - tt.mapmine) / Math.max(1, tt.call - tt.mapmine + 2)); x = ex + (hx - ex) * u; y = ey + (hy - ey) * u; z = 3.2; }
    if (t >= tt.count) { x = ex; y = ey - 40; z = 1.5; }
    cam.set(x, y, z * (1 + 0.04 * f.punch));
    for (const q of soldiers) if (q.sprite && q.vacant && q.sprite.alpha < 1) q.sprite.alpha = 1; // žádní duchové
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    day(t, { n: D.label, sub: 'THE BONE QUARRY', from: 0.2, to: tt.win - 0.1, subAt: 1.0 });
    const drawn = t >= tt.plan && t < tt.mapmine ? ['plan', t - tt.plan] : t >= tt.raid && t < tt.count ? ['night', t - tt.raid, tt.count - tt.raid] : null;
    if (drawn) sc.draw(...drawn);
    show('#f26-art', drawn ? 1 : 0);
    slam($('#f26-win'), t, tt.win + 0.1, tt.hero - 0.1, 1.3, 0);
    { const el = $('#f26-card'), on = t >= tt.hero + 0.2 && t < tt.brandt - 0.1;
      if (on && !el.dataset.k) { el.dataset.k = 1; el.innerHTML = `<div class="hd"><span>SOLDIER CARD</span><span>MUD &amp; IRON</span></div><div class="row"><img src="/assets/soldiers/hegemony_south.png" alt=""><div><div class="nm">${D.heroName}</div><div class="ln">${D.heroSub}</div><div class="ln">Deciding rifle at the Bone Quarry</div><div class="ln">Wounded on the line</div></div></div><div class="ft">BONE QUARRY · TAKEN BY THE HEGEMONY</div>`; }
      el.style.opacity = on ? win(t, tt.hero + 0.2, tt.brandt - 0.15, 0.15) : 0; }
    slam($('#f26-lead'), t, tt.brandt + 0.2, tt.plan - 0.1, 1.2, 1);
    slam($('#f26-plan'), t, tt.plan + 0.2, tt.mapmine - 0.1, 1.2, 0);
    slam($('#f26-mine'), t, tt.mapmine + 0.2, tt.call - 0.1, 1.2, 0);
    slam($('#f26-dig'), t, tt.call + 0.2, tt.raid - 0.2, 1.2, 0);
    slam($('#f26-raid'), t, tt.raid + 0.2, tt.count - 0.1, 1.2, 0);
    show('#f26-dim', t < tt.count - 0.3 ? 0 : Math.min(0.55, (t - tt.count + 0.3) / 0.5));
    slam($('#f26-count'), t, tt.count + 0.1, tt.cta - 0.2, 1.3, -1);
    slam($('#f26-cta'), t, tt.cta + 0.2, END - 1.3, 1.25, -2);
    const logo = t >= END - 1.3, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.3) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>&amp;</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3 && !(t >= tt.brandt && t < tt.plan)) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
