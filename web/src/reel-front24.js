// Day reel Day 24 (3. 12. 2026): letadlo z jihu spadlo do země nikoho, vítr roznesl papíry, dopis pro maršála, Kharsun k Hegemonii a Zahran ke Concordu.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, slam, clamp01, easeOut, dayTitle, typed } from './reel-kit.js';
import { makeFront24Scenes } from './cinema-front24.js';
import script from '../../marketing/reels/front24.script.json';
import D from '../../marketing/reels/front24.data.json';

const files = import.meta.glob('../../marketing/reels/front24.vo.json', { eager: true, import: 'default' });

const CSS = `${BASE}${FX_CSS}
#f24-art { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; object-fit: cover; opacity: 0; }
.f24-lbl { position: absolute; left: 0; right: 0; text-align: center; font-family: 'Silkscreen', monospace; font-size: 34px; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; line-height: 1.1; }
.f24-lbl small { display: block; font-family: 'VT323', monospace; font-size: 32px; color: #d98f3f; margin-top: 4px; }
#f24-letter { position: absolute; left: 7%; right: 7%; top: 5%; background: #e3d9c3; border: 5px solid #0e0d0c; box-shadow: 8px 8px 0 #0e0d0c; padding: 16px 18px 20px; opacity: 0; color: #2b2722; font-family: 'VT323', monospace; }
#f24-letter .to { font-family: 'Silkscreen', monospace; font-size: 20px; color: #7e3b2a; border-bottom: 2px solid #857a68; padding-bottom: 8px; margin-bottom: 8px; }
#f24-letter .tx { font-size: 30px; line-height: 1.05; min-height: 128px; white-space: pre-line; }
#f24-letter .seal { position: absolute; right: 14px; bottom: -22px; width: 54px; height: 54px; border-radius: 50%; background: #a8392a; border: 4px solid #5c2a22; }
#f24-letter .seal:after { content: ''; position: absolute; left: 14px; top: 14px; width: 18px; height: 18px; border-radius: 50%; background: #e3d9c3; opacity: 0.8; }
.f24-stamp { position: absolute; left: 0; right: 0; top: 19%; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 6px 6px 0 #0e0d0c; opacity: 0; font-size: 40px; }
.f24-stamp b { display: block; font-size: 170px; line-height: 1; font-weight: 400; color: #c8553d; margin: 6px 0; } .f24-stamp small { display: block; font-family: 'VT323', monospace; font-size: 38px; color: #c9b99a; margin-top: 8px; }
#f24-cta { position: absolute; left: 6%; right: 6%; top: 19%; text-align: center; background: rgba(14,13,12,0.95); border: 4px solid #c9c26a; padding: 16px; opacity: 0; }
#f24-cta .big { font-family: 'Silkscreen', monospace; font-size: 46px; color: #c9c26a; line-height: 1.1; } #f24-cta .sm { font-family: 'VT323', monospace; font-size: 32px; color: #e3d9c3; margin-top: 8px; }
#f24-cta .url { font-family: 'Silkscreen', monospace; font-size: 24px; color: #e3d9c3; margin-top: 10px; border-top: 2px solid #524a3f; padding-top: 10px; }
`;

const LETTER = 'Kharsun offers its Sand Corps\nand its southern harbour.\nWe ask one thing:\nhelp against Zahran.';

export async function startDay24Reel({ cam, soldiers, tex, anims }) {
  let vo = files['../../marketing/reels/front24.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo);
  const END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sc = await makeFront24Scenes(tex, anims);
  // dopad letadla tesně po začátku věty „Both sides watched it burn“
  const Timp = tt.crash + 0.1, tFall = Math.max(tt.fall + 2.4, Timp - 3.4);
  const sub = subtitles(vo);
  const fx = transitions([[tFall, 'black', 0.4], [Timp, 'flash'], [tt.wreck, 'black', 0.6], [tt.letter, 'black', 0.5], [tt.read, 'black', 0.4], [tt.zahran - 0.1, 'whip'], [tt.count, 'black', 0.5], [tt.cta, 'black', 0.5]].sort((a, b) => a[0] - b[0]));
  const SFX = [[Timp, 'drum', 0], [tt.letter, 'bell', 0], [tt.count, 'bell', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];

  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
    <div id="f24-dim" style="position:absolute;inset:0;background:#0e0d0c;opacity:0"></div>
    <div id="f24-letter"><div class="to">TO THE MARSHAL OF THE HEGEMONY</div><div class="tx"></div><div class="seal"></div></div>
    <div id="f24-l1" class="f24-lbl" style="top:40.5%">KHARSUN<small>JOINS THE HEGEMONY</small></div>
    <div id="f24-l2" class="f24-lbl" style="top:68.5%">ZAHRAN<small>STANDS WITH CONCORD</small></div>
    <div id="f24-count" class="f24-stamp">SOLDIERS FELL<b>0</b><small>THE GENERALS ANSWER TOMORROW</small></div>
    <div id="f24-cta"><div class="big">PICK<br>A SIDE</div><div class="sm">comment HEGEMONY or CONCORD</div><div class="url">mudandiron.app</div></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  sc.canvas.id = 'f24-art'; root.prepend(sc.canvas);
  const paint = fxLayers(root);
  const day = dayTitle(root);
  const $ = (s) => root.querySelector(s);
  const show = (sel, o) => { const el = $(sel); if (el) el.style.opacity = o; };

  function frame(t) {
    const f = fx(t);
    cam.set(0, 0, 1);
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    day(t, { n: D.label, sub: 'THE PLANE FROM THE SOUTH', from: 0.2, to: tt.fall - 0.1, subAt: 1.0 });
    const scene = t < tFall ? ['cockpit', t]
      : t < tt.wreck ? ['fall', t - tFall, Timp - tFall]
      : t < tt.letter ? ['wreck', t - tt.wreck, tt.pages - tt.wreck]
      : t < tt.read ? ['reading', t - tt.letter]
      : t < tt.count ? ['alliance', t - tt.read, tt.zahran - tt.read]
      : ['alliance', t - tt.read, tt.zahran - tt.read];
    sc.draw(...scene);
    show('#f24-art', 1);
    show('#f24-dim', t < tt.count - 0.3 ? 0 : Math.min(0.62, (t - tt.count + 0.3) / 0.5));
    slam($('#f24-letter'), t, tt.letter + 0.4, tt.read - 0.3, 1.25, -4);
    $('#f24-letter .tx').textContent = typed(LETTER, t, tt.letter + 1.4, 15);
    slam($('#f24-l1'), t, tt.read + 1.2, tt.count - 0.2, 1.2, 0);
    slam($('#f24-l2'), t, tt.zahran + 1.0, tt.count - 0.2, 1.2, 0);
    slam($('#f24-count'), t, tt.count + 0.1, tt.cta - 0.2, 1.3, -1);
    $('#f24-count b').textContent = Math.round(D.fell * easeOut(clamp01((t - tt.count) / 1.4)));
    slam($('#f24-cta'), t, tt.cta + 0.2, END - 1.3, 1.25, -2);
    const logo = t >= END - 1.3, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.3) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>&amp;</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
