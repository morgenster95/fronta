// Day reel Day 39 (18. 12. 2026): „novinky na kartě“: střelec Concordu zasáhne vojáka Hegemonie (animace zásahu na mapě hry), jizvy a nemesis na kartě Marka Jennyschradea (skutečná karta ze hry),
// nové bojové medaile, sdílecí karta Konrada Sebse, výzva sdílet, ztráty dne.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, slam, clamp01, easeOut, ease, dayTitle } from './reel-kit.js';
import { makeFight } from './fight-fx.js';
import silImg from '../../marketing/reels/f39/hero_sil.png';
import shareImg from '../../marketing/reels/f39/sebs_share.png';
import script from '../../marketing/reels/front39.script.json';
import D from '../../marketing/reels/front39.data.json';

const files = import.meta.glob('../../marketing/reels/front39.vo.json', { eager: true, import: 'default' });
const MED = (id, side) => `/assets/medals/combat/${id}-${side}.png`;
const CSS = `${BASE}${FX_CSS}
.f39 { position: absolute; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; }
.f39 .row { display: flex; justify-content: center; gap: 28px; }
.f39 .col { background: rgba(14,13,12,0.82); border-bottom: 6px solid currentColor; padding: 12px 18px 10px; min-width: 200px; }
.f39 .col b { display: block; font-size: 120px; line-height: 1; font-weight: 400; } .f39 .col small { display: block; font-size: 22px; letter-spacing: 0.08em; color: #c9b99a; margin-top: 4px; }
.f39 .cap { font-size: 34px; margin-bottom: 12px; background: rgba(14,13,12,0.82); display: inline-block; padding: 4px 14px; }
.f39 .np { font-size: 30px; letter-spacing: 0.06em; color: #a7b4bb; background: rgba(14,13,12,0.88); padding: 4px 12px; }
.f39 .hit { font-size: 64px; color: #d0452f; background: rgba(14,13,12,0.9); border: 5px solid #d0452f; padding: 8px 22px; letter-spacing: 0.06em; }
#f39-dim { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 50%, rgba(14,13,12,0.86), rgba(14,13,12,0.95)); opacity: 0; }
.f39 .lbl { font-size: 21px; letter-spacing: 0.06em; background: rgba(14,13,12,0.9); border: 4px solid #d98f3f; color: #d98f3f; padding: 8px 20px; display: inline-block; }
.f39 .panel { position: relative; background: #2a2420; border: 6px solid #a7b4bb; padding: 0; }
.f39 .panel img { display: block; width: 100%; image-rendering: pixelated; }
.f39 .mg2 { display: flex; justify-content: center; gap: 22px; } .f39 .mc b { display: block; font-weight: 400; font-size: 14px; color: #c9b99a; margin-bottom: 6px; text-shadow: none; } .f39 .mi { display: flex; gap: 6px; }
.f39 .mi div { width: 66px; } .f39 .mi img { width: 46px; image-rendering: pixelated; display: block; margin: 0 auto; }
.f39 .mi small { display: block; font-size: 20px; color: #e3d9c3; margin-top: 4px; text-shadow: none; }
.f39 .sct { font-size: 18px; letter-spacing: 0.1em; color: #a7b4bb; text-align: left; margin-bottom: 8px; text-shadow: none; }
.f39 .scw { display: flex; gap: 14px; align-items: flex-start; } .f39 .sil { width: 112px; flex: none; } .f39 .sil img { width: 112px; height: auto; image-rendering: pixelated; }
.f39 .sl { flex: 1; text-align: left; font-family: 'VT323', monospace; font-size: 31px; line-height: 1.1; text-shadow: none; }
.f39 .sl p { margin: 0 0 6px; opacity: 0; } .f39 .sl i { display: inline-block; width: 12px; height: 12px; border-radius: 6px; background: #c9402d; margin-right: 8px; } .f39 .sl u { color: #d98f3f; }
.f39 .nem { margin-top: 12px; padding: 8px 8px; font-family: 'VT323', monospace; font-size: 30px; color: #e3d9c3; text-align: left; border: 4px solid #d98f3f; opacity: 0; text-shadow: none; } .f39 .nem u { color: #d98f3f; }
.f39 .mgrp { background: rgba(14,13,12,0.88); padding: 14px 18px 12px; margin-bottom: 18px; }
.f39 .mgrp h4 { margin: 0 0 12px; font-weight: 400; font-size: 24px; letter-spacing: 0.08em; color: #c9b99a; }
.f39 .btn { font-size: 54px; padding: 16px 40px; background: #3a342d; border: 5px solid #a7b4bb; color: #e3d9c3; display: inline-block; }
`;

export async function startDay39Reel({ cam, life, soldiers, anims, tex }) {
  let vo = files['../../marketing/reels/front39.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo), END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sub = subtitles(vo);
  const fx = transitions([[tt.shot + 2.2, 'black', 0.4], [tt.card, 'black', 0.5], [tt.medals, 'flash'], [tt.share, 'flash'], [tt.fell, 'black', 0.5]]);

  // scéna zásahu na mapě: obecný odstřelovač Hegemonie na první linii a voják Concordu naproti (skutečné vojáky na těch místech nahradí herci)
  const hs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 0 && s.slot?.line === 'front' && s.y > 1000 && s.y < 1300), cs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 1 && s.slot?.line === 'front' && s.y > 1300);
  const hMax = Math.max(...hs0.map((s) => s.y));
  const modeY = (arr) => { const m = {}; arr.forEach((s) => { m[s.y] = (m[s.y] || 0) + 1; }); return +Object.entries(m).sort((a, b) => b[1] - a[1])[0][0]; };
  const cMin = modeY(cs0);
  const hs = hs0.filter((s) => s.y > hMax - 30).sort((a, b) => a.x - b.x), cs = cs0.filter((s) => Math.abs(s.y - cMin) < 3).sort((a, b) => a.x - b.x);
  const target = hs[Math.floor(hs.length * 0.4)], hRef = hs[Math.floor(hs.length * 0.5)];
  const shooter = cs.reduce((b, s) => (Math.abs(s.x - target.x) < Math.abs(b.x - target.x) ? s : b), cs[0]);
  const posOf = (q) => (q?.sprite ? { x: q.sprite.x, y: q.sprite.y } : { x: q.x, y: q.y });
  const SP = posOf(shooter), TP = posOf(target);

  life.debug.quiet?.(true);
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  const medCol = (side, kind, label) => `<div class="mc"><b>${label}</b><div class="mi">${(kind === 'wound' ? [2, 5, 10] : [3, 6, 10]).map((k) => `<div><img src="${MED(kind + '-' + k, side)}"><small>${k}</small></div>`).join('')}</div></div>`;
  const medGrp = (side, name, col) => `<div class="mgrp" style="color:${col}"><h4>${name}</h4><div class="mg2">${medCol(side, 'wound', 'WOUNDS SURVIVED')}${medCol(side, 'kill', 'KILLS')}</div></div>`;
  root.innerHTML = `
    <div id="f39-dim"></div>
    <div id="f39-hit" class="f39" style="left:0;right:0;top:24%"><span class="hit">HIT · LEG</span></div>
    <div id="f39-scars" class="f39" style="left:5%;right:5%;top:20%"><div class="lbl" style="margin-bottom:14px">${D.who}</div>
      <div class="panel" style="padding:14px 14px 12px"><div class="sct">SCARS</div><div class="scw"><div class="sil"><img src="${silImg}"></div><div class="sl">${D.scars.map((r, i) => `<p id="f39-sc${i}"><i></i>${r[0]} · Day ${r[1]} · shot by <u>${r[2]}</u></p>`).join('')}</div></div>
      <div id="f39-nem" class="nem">⚔ NEMESIS: <u>${D.nemesis}</u></div></div></div>
    <div id="f39-medals" class="f39" style="left:5%;right:5%;top:20%"><div class="lbl" style="margin-bottom:18px">NEW BATTLE MEDALS</div>${medGrp('heg', 'HEGEMONY', '#8a9295')}${medGrp('con', 'CONCORD', '#8c8a5c')}</div>
    <div id="f39-share" class="f39" style="left:50%;top:21%;width:300px;margin-left:-150px"><div class="panel"><img src="${shareImg}"></div></div>
    <div id="f39-btn" class="f39" style="left:0;right:0;top:15.5%"><span class="btn" id="f39-btntxt">SHARE</span></div>
    <div id="f39-fell" class="f39" style="left:6%;right:6%;top:19%"><div class="cap">FELL TODAY: <span id="f39-sum">0</span></div><div class="row"><div class="col" style="color:#8a9295"><b id="f39-h">0</b><small>HEGEMONY</small></div><div class="col" style="color:#8c8a5c"><b id="f39-c">0</b><small>CONCORD</small></div></div></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  const paint = fxLayers(root);
  const day = dayTitle(root);
  const $ = (s) => root.querySelector(s);
  const game = document.querySelector('canvas');
  const num = (sel, v, t, a, d = 0.8) => { $(sel).textContent = Math.round(v * easeOut(clamp01((t - a) / d))); };
  const win = (t, a, b) => Math.min(ease(clamp01((t - a) / 0.25)), clamp01((b - t) / 0.2));

  const fight = await makeFight({ anims, soldiers, tex });
  // scéna 1: střelec Concordu na první linii stojí od začátku, v tt.shot+0.5 vystřelí (animace fire, sever)
  const FIRE = tt.shot + 0.5;
  fight.puppet({ x: SP.x, y: SP.y, from: -1, to: tt.shot + 2.2, hide: shooter, keys: [{ t0: -1, key: 'concord', dir: 'north' }, { t0: FIRE, key: 'concord', anim: 'fire', dir: 'north', fps: 8 }] });
  // scéna 2: voják Concordu na místě Norberta Ronna stojí obrácený k severu, zásah a pád (fall, pak lying-wounded)
  const HITT = tt.shot + 3.0;
  fight.puppet({ x: TP.x, y: TP.y, from: tt.shot + 2.2, to: tt.card, hide: target, keys: [{ t0: tt.shot + 2.2, key: 'hegemony', dir: 'south' }, { t0: HITT, key: 'hegemony', anim: 'fall', dir: 'south', fps: 10 }, { t0: HITT + 1.0, key: 'hegemony', anim: 'lying-wounded', dir: 'south', fps: 1 }] });

  const SFX = [[tt.day, 'bell', 0], [FIRE + 0.35, 'shoot', 0], [HITT, 'stamp', 0], [tt.card, 'reveal', 0], [tt.nem, 'stamp', 0], [tt.medals, 'medal', 0], [tt.share, 'reveal', 0], [tt.fell, 'bell', 0], [END - 1.3, 'end', 0]];

  function frame(t) {
    fight.update(t);
    const f = fx(t);
    // ---- kamera na mapě (jen scény 1 a 2; ostatní jsou karty přes ztmavení)
    let x = SP.x, y = SP.y - 14, z = 5;
    if (t >= tt.shot + 2.2) { x = TP.x; y = TP.y - 6; z = 6.5; }
    if (t >= tt.card) { x = hRef.x; y = hRef.y; z = 3; }
    cam.set(x, y, z);
    if (game) game.style.filter = `sepia(0.22) brightness(${(0.9 - (t > END - 1.1 ? 0.5 * clamp01((t - END + 1.1) / 0.3) : 0)).toFixed(2)}) contrast(1.08) saturate(0.85)`;
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    day(t, { n: D.label, sub: 'WHAT IS NEW', from: 0.2, to: tt.shot + 0.2, subAt: 1.0 });
    // jmenovka odstřelovače, zásah
    $('#f39-hit').style.opacity = t >= HITT + 0.05 && t < tt.card - 0.3 ? 1 : 0;
    // ztmavení a karty
    const cardsOn = t >= tt.card && t < tt.fell - 0.25;
    $('#f39-dim').style.opacity = cardsOn ? 1 : 0;
    slam($('#f39-scars'), t, tt.card + 0.25, tt.medals - 0.1, 1.12, 0);
    D.scars.forEach((_, i) => { $('#f39-sc' + i).style.opacity = clamp01((t - (tt.card + 0.5 + i * 0.35)) / 0.2); });
    $('#f39-nem').style.opacity = t >= tt.nem ? 1 : 0; $('#f39-nem').style.borderColor = t >= tt.nem && Math.floor((t - tt.nem) * 4) % 2 ? '#e3d9c3' : '#d98f3f';
    slam($('#f39-medals'), t, tt.medals + 0.1, tt.share - 0.1, 1.12, 0);
    slam($('#f39-share'), t, tt.share + 0.15, tt.fell - 0.3, 1.1, 0);
    const bt = t >= tt.cta ? 'SHARE IT' : 'TAP SHARE';
    $('#f39-btntxt').textContent = bt;
    $('#f39-btn').style.opacity = t >= tt.share + 0.5 && t < tt.fell - 0.3 ? 1 : 0;
    slam($('#f39-fell'), t, tt.fell + 0.2, END - 1.2, 1.2, 0);
    num('#f39-h', D.fell[0], t, tt.fell + 0.5); num('#f39-c', D.fell[1], t, tt.fell + 0.5); num('#f39-sum', D.fell[0] + D.fell[1], t, tt.fell + 0.5);
    const logo = t >= END - 1.1, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.1) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>AND</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
