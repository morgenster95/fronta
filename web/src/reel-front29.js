// Day reel Day 29 (8. 12. 2026), velice krátký: mlha, kolik padlo, nemocnice, sliby hlavních měst, noční raid, počty, výzva. Záběry přímo na mapě hry.
// Fakta jen z novin Dne 29 (chronicle: padlí H 59 / C 74, zasažených 227 / 240, nemocnice 38/38 obou stran, „Both capitals promise help“).
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, slam, clamp01, easeOut, ease, dayTitle } from './reel-kit.js';
import script from '../../marketing/reels/front29.script.json';
import D from '../../marketing/reels/front29.data.json';

const files = import.meta.glob('../../marketing/reels/front29.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
.f29 { position: absolute; left: 6%; right: 6%; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; }
#f29-fell { top: 19%; } #f29-hit { top: 19%; } #f29-raid { top: 21%; } #f29-army { top: 19%; } #f29-cta { top: 21%; }
.f29 .row { display: flex; justify-content: center; gap: 28px; }
.f29 .col { background: rgba(14,13,12,0.82); border-bottom: 6px solid currentColor; padding: 12px 18px 10px; min-width: 200px; }
.f29 .col b { display: block; font-size: 120px; line-height: 1; font-weight: 400; } .f29 .col small { display: block; font-size: 22px; letter-spacing: 0.08em; color: #c9b99a; margin-top: 4px; }
.f29 .cap { font-size: 34px; margin-bottom: 12px; background: rgba(14,13,12,0.82); display: inline-block; padding: 4px 14px; }
.f29 .big { font-size: 46px; line-height: 1.1; background: rgba(14,13,12,0.9); border: 4px solid #c9c26a; color: #c9c26a; padding: 16px; } .f29 .sm { font-family: 'VT323', monospace; font-size: 34px; color: #e3d9c3; margin-top: 10px; background: rgba(14,13,12,0.8); display: inline-block; padding: 2px 12px; }
.f29 .url { font-size: 24px; margin-top: 10px; }
`;

export async function startDay29Reel({ cam, life, soldiers }) {
  let vo = files['../../marketing/reels/front29.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo), END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sub = subtitles(vo);
  const fx = transitions([[tt.fell - 0.1, 'whip'], [tt.help - 0.1, 'black', 0.4], [tt.raid - 0.1, 'whip'], [tt.army - 0.1, 'black', 0.5], [tt.cta - 0.1, 'black', 0.4]]);
  const SFX = [[tt.fell, 'bell', 0], [tt.raid, 'drum', 0], [tt.army, 'bell', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];
  const hs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 0 && s.slot?.line === 'front' && s.y > 1000 && s.y < 1300), cs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 1 && s.slot?.line === 'front' && s.y > 1300);
  const hMax = Math.max(...hs0.map((s) => s.y)), cMin = Math.min(...cs0.map((s) => s.y));
  const hs = hs0.filter((s) => s.y > hMax - 30).sort((a, b) => a.x - b.x), cs = cs0.filter((s) => s.y < cMin + 30).sort((a, b) => a.x - b.x);
  const hRef = hs[Math.floor(hs.length * 0.5)] || soldiers[0], cRef = cs[Math.floor(cs.length * 0.5)] || hRef;
  life.debug.quiet?.(true);
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
    <div id="f29-fell" class="f29"><div class="cap">FELL TODAY: <span id="f29-sum">0</span></div><div class="row"><div class="col" style="color:#8a9295"><b id="f29-h">0</b><small>HEGEMONY</small></div><div class="col" style="color:#8c8a5c"><b id="f29-c">0</b><small>CONCORD</small></div></div></div>
    <div id="f29-hit" class="f29"><div class="cap">HIT: <span id="f29-hs">0</span></div><div class="row"><div class="col" style="color:#c9b99a"><b style="font-size:64px">HOSPITALS<br>FULL</b><small>BEDS: 38/38 · 38/38</small></div></div></div>
    <div id="f29-raid" class="f29"><div class="big">NIGHT RAID<br>TONIGHT</div><div class="sm">comment RAID<br>or press RAID on your card</div></div>
    <div id="f29-army" class="f29"><div class="cap">HOLD THE LINE: <span id="f29-as">0</span></div><div class="row"><div class="col" style="color:#8a9295"><b id="f29-ah" style="font-size:64px">0</b><small>HEGEMONY</small></div><div class="col" style="color:#8c8a5c"><b id="f29-ac" style="font-size:64px">0</b><small>CONCORD</small></div></div></div>
    <div id="f29-cta" class="f29"><div class="big">PICK<br>A SIDE</div><div class="sm">comment HEGEMONY or CONCORD</div><div class="url">mudandiron.app</div></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  const paint = fxLayers(root);
  const day = dayTitle(root);
  const $ = (s) => root.querySelector(s);
  const game = document.querySelector('canvas');
  const num = (sel, v, t, a, d = 1.3) => { $(sel).textContent = Math.round(v * easeOut(clamp01((t - a) / d))); };

  function frame(t) {
    const f = fx(t);
    // kamera: Hegemonie → Concord → země nikoho → zpět; mlha jako tmavý odstín
    const u = (a, b) => ease(clamp01((t - a) / (b - a)));
    let x, y, z = 3;
    if (t < tt.help) { x = hRef.x - 60 + 30 * u(0, tt.help); y = hRef.y - 14; }
    else if (t < tt.raid) { x = cRef.x - 60 + 30 * u(tt.help, tt.raid); y = cRef.y - 14; }
    else { x = hRef.x - 70 + 70 * u(tt.raid, END); y = hRef.y - 14; z = 3; }
    cam.set(x, y, z);
    if (game) game.style.filter = 'sepia(0.25) brightness(0.8) contrast(1.1) saturate(0.75)';
    if (t > tt.help - 0.1 && t < tt.raid && Math.floor(t * 1.5) !== Math.floor((t - 0.04) * 1.5)) life.debug.shell?.(x + 40 + ((t * 53) % 80), y + 8, false);
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    day(t, { n: D.label, sub: 'FOG ON THE FRONT', from: 0.2, to: tt.fell - 0.1, subAt: 1.0 });
    slam($('#f29-fell'), t, tt.fell + 0.1, tt.hit - 0.15, 1.25, 0);
    num('#f29-h', D.fell[0], t, tt.fell + 0.3, 0.7); num('#f29-c', D.fell[1], t, tt.fell + 0.3, 0.7); num('#f29-sum', D.fell[0] + D.fell[1], t, tt.fell + 0.3, 0.7);
    slam($('#f29-hit'), t, tt.hit + 0.1, tt.help - 0.15, 1.25, 0); num('#f29-hs', D.hit[0] + D.hit[1], t, tt.hit + 0.3, 0.7);
    slam($('#f29-raid'), t, tt.raid + 0.1, tt.army - 0.2, 1.25, -1);
    slam($('#f29-army'), t, tt.army + 0.1, tt.cta - 0.15, 1.25, 0);
    num('#f29-ah', D.army[0], t, tt.army + 0.3, 0.9); num('#f29-ac', D.army[1], t, tt.army + 0.3, 0.9); num('#f29-as', D.army[0] + D.army[1], t, tt.army + 0.3, 0.9);
    slam($('#f29-cta'), t, tt.cta + 0.2, END - 1.3, 1.25, -2);
    const logo = t >= END - 1.3, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.3) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>AND</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
