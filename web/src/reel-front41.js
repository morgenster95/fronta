// Day reel Day 41 (20. 12. 2026): ztráty (Casualties 79 / 101, tanky 3 + 5, Roll call 1367 / 1467), sestřelené letadlo, zimní balíčky (nová scéna polní pošty), představení Pals (karty ze hry, jména vojáků ve snímcích jsou vymyšlená).
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, slam, clamp01, easeOut, ease, dayTitle } from './reel-kit.js';
import { makePostScenes } from './cinema-d41.js';
import p1 from '../../marketing/reels/pals/p1_card.png';
import p2 from '../../marketing/reels/pals/p2_create.png';
import p3 from '../../marketing/reels/pals/p3_squad.png';
import p4 from '../../marketing/reels/pals/p4_invite.png';
import script from '../../marketing/reels/front41.script.json';
import D from '../../marketing/reels/front41.data.json';


const files = import.meta.glob('../../marketing/reels/front41.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
#f41-art { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; image-rendering: pixelated; opacity: 0; }
.f41 { position: absolute; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; }
.f41 .row { display: flex; justify-content: center; gap: 28px; }
.f41 .col { background: rgba(14,13,12,0.82); border-bottom: 6px solid currentColor; padding: 12px 14px 10px; min-width: 190px; }
.f41 .col b { display: block; font-size: 92px; line-height: 1; font-weight: 400; } #f41-army .col b { font-size: 64px; } #f41-army .col { min-width: 150px; } #f41-army .row { gap: 16px; }
.f41 .col small { display: block; font-size: 22px; letter-spacing: 0.08em; color: #c9b99a; margin-top: 4px; }
.f41 .cap { font-size: 34px; margin-bottom: 12px; background: rgba(14,13,12,0.82); display: inline-block; padding: 4px 14px; }
.f41 .card { background: rgba(14,13,12,0.9); border: 4px solid #c9b99a; padding: 14px 20px; font-size: 40px; line-height: 1.15; } .f41 .card small { display: block; font-family: 'VT323', monospace; font-size: 30px; color: #c9b99a; margin-top: 6px; letter-spacing: 0.04em; }
.f41 .chip { display: inline-block; background: #d98f3f; color: #0e0d0c; border: 5px solid #0e0d0c; padding: 8px 18px; font-size: 38px; text-shadow: none; box-shadow: 6px 6px 0 rgba(14,13,12,0.8); }
.f41 .big { font-size: 84px; line-height: 1.05; }
.f41pn { position: absolute; left: 50%; image-rendering: auto; border: 4px solid #0e0d0c; box-shadow: 7px 7px 0 rgba(14,13,12,0.75); opacity: 0; transform-origin: 50% 40%; }
#f41-hl { position: absolute; border: 3px solid #d98f3f; box-shadow: 0 0 0 2px #0e0d0c; opacity: 0; }
.t1st { position: absolute; left: 0; right: 0; top: 30%; height: 330px; opacity: 0; }
.t1st canvas { position: absolute; width: 256px; height: 256px; image-rendering: pixelated; top: 20px; }
.t1st .ped { position: absolute; width: 190px; height: 26px; top: 252px; background: radial-gradient(ellipse at 50% 50%, rgba(14,13,12,0.85), rgba(14,13,12,0)); }
.t1st .fl { position: absolute; top: 300px; font-family: 'Silkscreen', monospace; font-size: 30px; letter-spacing: 0.08em; background: rgba(14,13,12,0.88); padding: 4px 10px; }
`;

export async function startDay41Reel({ cam, life, soldiers, tex }) {
  let vo = files['../../marketing/reels/front41.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo), END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sub = subtitles(vo);
  const fx = transitions([[tt.snow - 0.1, 'black', 0.35], [tt.ask - 0.1, 'black', 0.3], [tt.send - 0.1, 'black', 0.3], [tt.pals - 0.1, 'black', 0.35], [tt.beside - 0.1, 'black', 0.3], [tt.army - 0.1, 'black', 0.35], [tt.cta - 0.1, 'black', 0.4]]);
  const SFX = [[tt.day, 'bell', 0], [tt.fell, 'drum', 0], [tt.plane, 'drum', 0], [tt.snow, 'drum', 0], [tt.ask, 'drum', 0], [tt.send, 'drum', 0], [tt.pals, 'bell', 0], [tt.make, 'drum', 0], [tt.inv, 'drum', 0], [tt.join, 'drum', 0], [tt.beside, 'drum', 0], [tt.army, 'bell', 0], [tt.cta, 'drum', 0], [END - 1.1, 'bell', 0]];
  const hs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 0 && s.slot?.line === 'front' && s.y > 1000 && s.y < 1300), cs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 1 && s.slot?.line === 'front' && s.y > 1000 && s.y < 1400);
  const hMax = Math.max(...hs0.map((s) => s.y)), cMin = Math.min(...cs0.map((s) => s.y));
  const hs = hs0.filter((s) => s.y > hMax - 30).sort((a, b) => a.x - b.x), cs = cs0.filter((s) => s.y < cMin + 30).sort((a, b) => a.x - b.x);
  const hRef = hs[Math.floor(hs.length * 0.5)] || soldiers[0], cRef = cs[Math.floor(cs.length * 0.5)] || hRef;
  life.debug.quiet?.(true);
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
    <div id="f41-fell" class="f41" style="left:6%;right:6%;top:15%"><div class="cap" style="font-size:26px;display:block;margin:0 auto 6px;width:max-content">8 TANKS ROLLED OUT</div><div class="cap">FELL TODAY: <span id="f41-sum">0</span></div><div class="row"><div class="col" style="color:#8a9295"><b id="f41-h">0</b><small>HEGEMONY</small></div><div class="col" style="color:#c9c26a"><b id="f41-c">0</b><small>CONCORD</small></div></div></div>
    <div id="f41-plane" class="f41" style="left:6%;right:6%;top:21%"><div class="card">PLANE DOWN<small>HEGEMONY PILOT PULLED OUT ALIVE</small></div></div>
    <div id="f41-snow" class="f41" style="left:6%;right:6%;top:15%"><div class="card">SNOW ON THE RAILS<small>STORES RUN THIN ON BOTH SIDES</small></div></div>
    <div id="f41-ask" class="f41" style="left:6%;right:6%;top:15%"><div class="card" style="font-size:36px">DORNSTEIN: SEND PARCELS<small style="font-size:34px">ALDERMERE: PACK YOUR SACKS</small></div></div>
    <div id="f41-send" class="f41" style="left:6%;right:6%;top:15%"><div class="card" style="font-size:44px;border-color:#d98f3f">1 NEW SOLDIER = 1 PARCEL<small style="font-size:34px">WAGONS CLOSE ON CHRISTMAS EVE</small></div></div>
    <div id="f41-new" class="f41" style="left:6%;right:6%;top:15%"><div class="chip" style="font-size:64px">NEW: PALS</div></div>
    <img id="f41-p1" class="f41pn" src="${p1}"><img id="f41-p2" class="f41pn" src="${p2}"><img id="f41-p3" class="f41pn" src="${p3}"><img id="f41-p4" class="f41pn" src="${p4}">
    <div id="f41-hl"></div>
    <div id="f41-cp1" class="f41" style="left:6%;right:6%;top:15%"><span class="chip">PALS BUTTON ON YOUR CARD</span></div>
    <div id="f41-cp2" class="f41" style="left:6%;right:6%;top:15%"><span class="chip">PICK A BADGE</span></div>
    <div id="f41-cp3" class="f41" style="left:6%;right:6%;top:15%"><span class="chip">2 TO 8 PALS</span></div>
    <div id="f41-cp4" class="f41" style="left:6%;right:6%;top:15%"><span class="chip">JOIN OR SAY NO</span></div>
    <div id="f41-bes" class="f41" style="left:6%;right:6%;top:15%"><div class="card" style="border-color:#d98f3f">A PAL TAKES THE PLACE<br>BESIDE YOU<small>NO CHAT. A NAME AND A SHARED DIARY.</small></div></div>
    <div id="f41-army" class="f41" style="left:6%;right:6%;top:15%"><div class="cap">ON THE LINE NOW</div><div class="row"><div class="col" style="color:#8a9295"><b id="f41-ah">0</b><small>HEGEMONY</small></div><div class="col" style="color:#c9c26a"><b id="f41-ac">0</b><small>CONCORD</small></div></div></div>
    <div id="f41-cta" class="f41" style="left:6%;right:6%;top:17%"><div class="cap" style="font-size:38px">PICK A SIDE</div></div>
    <div id="f41-st" class="t1st"><canvas id="f41-ch" width="32" height="32" style="left:4%"></canvas><canvas id="f41-cc" width="32" height="32" style="right:4%"></canvas>
      <div class="ped" style="left:calc(4% + 33px)"></div><div class="ped" style="right:calc(4% + 33px)"></div>
      <div class="fl" style="left:calc(4% + 38px);color:#a7b4bb">HEGEMONY</div><div class="fl" style="right:calc(4% + 46px);color:#c9c26a">CONCORD</div></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  const ps = await makePostScenes();
  ps.art.id = 'f41-art'; root.prepend(ps.art);
  const paint = fxLayers(root);
  const day = dayTitle(root);
  const $ = (s) => root.querySelector(s);
  const game = document.querySelector('canvas');
  const num = (sel, v, t, a, d = 0.8) => { $(sel).textContent = Math.round(v * easeOut(clamp01((t - a) / d))); };
  const win = (t, a, b) => Math.min(ease(clamp01((t - a) / 0.25)), clamp01((b - t) / 0.2));
  const DIRS = ['south', 'south-west', 'west', 'north-west', 'north', 'north-east', 'east', 'south-east'];
  const ctxH = $('#f41-ch').getContext('2d'), ctxC = $('#f41-cc').getContext('2d');
  const drawSprite = (g, key, dir) => {
    const tx = tex[key]?.[dir] || tex[key]?.south; g.clearRect(0, 0, 32, 32);
    if (!tx?.source?.resource) return;
    const f = tx.frame; g.imageSmoothingEnabled = false;
    g.drawImage(tx.source.resource, f.x, f.y, f.width, f.height, (32 - f.width) / 2, 32 - f.height, f.width, f.height);
  };
  // panel s kartou ze hry: velikost podle poměru stran, vjede zespodu
  const PAN = [[p1, '#f41-p1', 860 / 560, 286, 240, tt.pals, tt.make], [p2, '#f41-p2', 860 / 1150, 540, 190, tt.make, tt.inv], [p3, '#f41-p3', 860 / 1300, 540, 190, tt.inv, tt.join], [p4, '#f41-p4', 860 / 900, 440, 190, tt.join, tt.beside]]; // [obrázek, prvek, poměr stran, výška, top, od, do]
  const dropsAt = [tt.send + 1.0, tt.send + 2.3, tt.send + 3.6];

  function frame(t) {
    const f = fx(t);
    const postOn = t >= tt.snow - 0.05 && t < tt.pals - 0.05;
    ps.art.style.opacity = postOn ? 1 : 0;
    if (postOn) {
      if (t < tt.ask) ps.post(t - tt.snow, 0, { drops: [] });
      else if (t < tt.send) ps.post(t - tt.ask + 20, 1, { drops: [] });
      else ps.post(t - tt.send + 40, 0, { drops: dropsAt.map((a) => a - tt.send + 40) });
    }
    // mapa: ztráty u Hegemonie, pak Concord, letadlo, panely Pals na ztmavené mapě, spolu u linie
    const u = (a, b) => ease(clamp01((t - a) / (b - a)));
    let x, y, z = 3;
    if (t < tt.fell + 2.5) { x = hRef.x - 60 + 30 * u(0, tt.fell + 2.5); y = hRef.y - 14; }
    else if (t < tt.snow) { x = cRef.x - 40 + 20 * u(tt.fell + 2.5, tt.snow); y = cRef.y + 10; }
    else if (t < tt.pals + 0.05) { x = hRef.x; y = hRef.y - 14; }
    else if (t < tt.beside) { x = hRef.x - 20; y = hRef.y - 10; z = 2.6; }
    else if (t < tt.army) { x = hRef.x + 30 * u(tt.beside, tt.army); y = hRef.y - 14; z = 3.4; }
    else if (t < tt.cta) { x = hRef.x - 60 + 40 * u(tt.army, tt.cta); y = hRef.y - 14; }
    else { x = (hRef.x + cRef.x) / 2; y = (hMax + cMin) / 2; z = 2.6; }
    cam.set(x, y, z);
    const panels = t >= tt.pals && t < tt.beside - 0.05;
    const dim = t > END - 1.1 ? 0.5 * clamp01((t - END + 1.1) / 0.3) : 0;
    if (game) game.style.filter = `sepia(0.2) brightness(${((panels ? 0.42 : 0.9) - dim).toFixed(2)}) contrast(1.08) saturate(0.85)`;
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    day(t, { n: D.label, sub: 'SNOW ON THE LINE', from: 0.2, to: tt.fell - 0.1, subAt: 1.0 });
    slam($('#f41-fell'), t, tt.fell + 0.2, tt.plane - 0.15, 1.2, 0);
    num('#f41-h', D.fell[0], t, tt.fell + 0.5); num('#f41-c', D.fell[1], t, tt.fell + 0.5); num('#f41-sum', D.fell[0] + D.fell[1], t, tt.fell + 0.5);
    $('#f41-plane').style.opacity = win(t, tt.plane + 0.2, tt.snow - 0.15);
    $('#f41-snow').style.opacity = win(t, tt.snow + 0.2, tt.ask - 0.1);
    $('#f41-ask').style.opacity = win(t, tt.ask + 0.2, tt.send - 0.1);
    $('#f41-send').style.opacity = win(t, tt.send + 0.2, tt.pals - 0.1);
    $('#f41-new').style.opacity = win(t, tt.pals + 0.1, tt.make - 0.1);
    // panely Pals
    $('#f41-hl').style.opacity = 0;
    for (const [i, [, sel, ratio, ph, top, a, b]] of PAN.entries()) {
      const w = Math.round(ph * ratio);
      const el = $(sel), k = Math.min(easeOut(clamp01((t - a) / 0.45)), clamp01((b - t) / 0.2));
      el.style.width = `${w}px`; el.style.top = `${top + (1 - k) * 30}px`; el.style.marginLeft = `${-w / 2}px`; el.style.opacity = t >= a && t < b ? k : 0;
      if (i === 0 && t >= a && t < b) { const s = w / 860; Object.assign($('#f41-hl').style, { left: `${270 - w / 2 + 305 * s + 4}px`, top: `${top + 305 * s + 4}px`, width: `${250 * s}px`, height: `${80 * s}px`, opacity: (0.55 + 0.45 * Math.sin(t * 8)) * k }); }
    }
    $('#f41-cp1').style.opacity = win(t, tt.pals + 1.0, tt.make - 0.05);
    $('#f41-cp2').style.opacity = win(t, tt.make + 0.7, tt.inv - 0.05);
    $('#f41-cp3').style.opacity = win(t, tt.inv + 0.5, tt.join - 0.05);
    $('#f41-cp4').style.opacity = win(t, tt.join + 0.5, tt.beside - 0.05);
    $('#f41-bes').style.opacity = win(t, tt.beside + 0.2, tt.army - 0.1);
    slam($('#f41-army'), t, tt.army + 0.1, tt.cta - 0.15, 1.2, 0);
    num('#f41-ah', D.army[0], t, tt.army + 0.4); num('#f41-ac', D.army[1], t, tt.army + 0.4);
    const stOn = t >= tt.cta + 0.1 && t < END - 1.1;
    $('#f41-st').style.opacity = stOn ? 1 : 0;
    if (stOn) { const k = Math.floor(t / 0.11); drawSprite(ctxH, 'hegemony', DIRS[k % 8]); drawSprite(ctxC, 'concord', DIRS[(k + 4) % 8]); }
    slam($('#f41-cta'), t, tt.cta + 0.1, END - 1.1, 1.2, 0);
    const logo = t >= END - 1.1, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.1) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>AND</i> IRON</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
