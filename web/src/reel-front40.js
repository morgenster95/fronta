// Day reel Day 40 (19. 12. 2026): příběh z novin „Frost on the rails, submarines in the Sound“ (Wray, Port Ember): mapa, přístav, zaváté koleje, pak tanky a ztráty.
// Fakta jen z novin Dne 40 (chronicle: tanky 3 Hegemonie a 5 Concordu, padlí H 74 / C 104, Roll call 1362 / 1463, zpráva Port Ember).
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, slam, clamp01, easeOut, ease, dayTitle } from './reel-kit.js';
import { makeDay40Scenes } from './cinema-d40.js';
import script from '../../marketing/reels/front40.script.json';
import D from '../../marketing/reels/front40.data.json';

const files = import.meta.glob('../../marketing/reels/front40.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
#f40-map { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; image-rendering: pixelated; opacity: 0; }
#f40-art { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; image-rendering: pixelated; opacity: 0; }
.f40 { position: absolute; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; }
.f40 .row { display: flex; justify-content: center; gap: 28px; }
.f40 .col { background: rgba(14,13,12,0.82); border-bottom: 6px solid currentColor; padding: 12px 14px 10px; min-width: 190px; }
.f40 .col b { display: block; font-size: 92px; line-height: 1; font-weight: 400; } #f40-army .col b { font-size: 64px; } #f40-army .col { min-width: 150px; } #f40-army .row { gap: 16px; }
.f40 .col small { display: block; font-size: 22px; letter-spacing: 0.08em; color: #c9b99a; margin-top: 4px; }
.f40 .cap { font-size: 34px; margin-bottom: 12px; background: rgba(14,13,12,0.82); display: inline-block; padding: 4px 14px; }
.f40 .big { font-size: 46px; line-height: 1.1; background: rgba(14,13,12,0.9); border: 4px solid #c9c26a; color: #c9c26a; padding: 16px; }
.f40 .bub { display: inline-block; background: #e3d9c3; color: #0e0d0c; border: 6px solid #0e0d0c; padding: 10px 18px; font-size: 30px; line-height: 1.15; text-shadow: none; white-space: nowrap; }
.f40 .bub small { display: block; font-family: 'VT323', monospace; font-size: 28px; color: #524a3f; text-align: left; margin-bottom: 2px; }
.f40 .card { background: rgba(14,13,12,0.9); border: 4px solid #c9b99a; padding: 14px 20px; font-size: 40px; line-height: 1.15; } .f40 .card small { display: block; font-family: 'VT323', monospace; font-size: 30px; color: #c9b99a; margin-top: 6px; }
.t1st { position: absolute; left: 0; right: 0; top: 30%; height: 330px; opacity: 0; }
.t1st canvas { position: absolute; width: 256px; height: 256px; image-rendering: pixelated; top: 20px; }
.t1st .ped { position: absolute; width: 190px; height: 26px; top: 252px; background: radial-gradient(ellipse at 50% 50%, rgba(14,13,12,0.85), rgba(14,13,12,0)); }
.t1st .fl { position: absolute; top: 300px; font-family: 'Silkscreen', monospace; font-size: 30px; letter-spacing: 0.08em; background: rgba(14,13,12,0.88); padding: 4px 10px; }
`;

export async function startDay40Reel({ cam, life, soldiers, tex }) {
  let vo = files['../../marketing/reels/front40.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo), END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sub = subtitles(vo);
  const fx = transitions([[tt.pilots - 0.1, 'black', 0.35], [tt.korsk - 0.1, 'black', 0.35], [tt.cars - 0.1, 'black', 0.35], [tt.fell - 0.1, 'black', 0.4], [tt.cta - 0.1, 'black', 0.4]]);
  const SFX = [[tt.day, 'bell', 0], [tt.pilots, 'drum', 0], [tt.steamers, 'drum', 0], [tt.peri, 'drum', 0], [tt.korsk, 'drum', 0], [tt.cars, 'drum', 0], [tt.caps, 'drum', 0], [tt.fell, 'bell', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];
  const hs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 0 && s.slot?.line === 'front' && s.y > 1000 && s.y < 1300), cs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 1 && s.slot?.line === 'front' && s.y > 1300);
  const hMax = Math.max(...hs0.map((s) => s.y)), cMin = Math.min(...cs0.map((s) => s.y));
  const hs = hs0.filter((s) => s.y > hMax - 30).sort((a, b) => a.x - b.x), cs = cs0.filter((s) => s.y < cMin + 30).sort((a, b) => a.x - b.x);
  const hRef = hs[Math.floor(hs.length * 0.5)] || soldiers[0], cRef = cs[Math.floor(cs.length * 0.5)] || hRef;
  life.debug.quiet?.(true);
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
    <div id="f40-c1" class="f40" style="left:6%;right:6%;top:21%"><div class="card">PORT EMBER<small>NEUTRAL · NORDHAVEN SOUND</small></div></div>
    <div id="f40-c2" class="f40" style="left:6%;right:6%;top:21%"><div class="card">TWO STEAMERS TURNED BACK<small>VALEN RIFLE PARTS FOR THE LEAGUE</small></div></div>
    <div id="f40-c3" class="f40" style="left:6%;right:6%;top:21%"><div class="card">PERISCOPE WAKE<small>SEEN TWICE INSIDE THE FOG LINE</small></div></div>
    <div id="f40-c4" class="f40" style="left:6%;right:6%;top:21%"><div class="card">KORSK LINE CLOSED<small>SNOW ON THE STEPPE TRACKS · SECOND MORNING</small></div></div>
    <div id="f40-c5" class="f40" style="left:6%;right:6%;top:21%"><div class="card">GRAIN CARS BANKED<small>FOR OSTWALL AND HOLLENWERK</small></div></div>
    <div id="f40-c6" class="f40" style="left:6%;right:6%;top:19%"><div class="card" style="font-size:36px">DORNSTEIN: NO TRAIN TIMES<small style="font-size:34px">ALDERMERE: NO SAILING SCHEDULES</small></div></div>
    <div id="f40-fell" class="f40" style="left:6%;right:6%;top:15%"><div class="cap" style="font-size:26px;display:block;margin:0 auto 6px;width:max-content">8 TANKS ROLLED OUT</div><div class="cap">FELL TODAY: <span id="f40-sum">0</span></div><div class="row"><div class="col" style="color:#8a9295"><b id="f40-h">0</b><small>HEGEMONY</small></div><div class="col" style="color:#8c8a5c"><b id="f40-c">0</b><small>CONCORD</small></div></div></div>
    <div id="f40-army" class="f40" style="left:6%;right:6%;top:15%"><div class="cap">ON THE LINE NOW</div><div class="row"><div class="col" style="color:#8a9295"><b id="f40-ah">0</b><small>HEGEMONY</small></div><div class="col" style="color:#8c8a5c"><b id="f40-ac">0</b><small>CONCORD</small></div></div></div>
    <div id="f40-cta" class="f40" style="left:6%;right:6%;top:17%"><div class="cap" style="font-size:38px">PICK A SIDE</div></div>
    <div id="f40-st" class="t1st"><canvas id="f40-ch" width="32" height="32" style="left:4%"></canvas><canvas id="f40-cc" width="32" height="32" style="right:4%"></canvas>
      <div class="ped" style="left:calc(4% + 33px)"></div><div class="ped" style="right:calc(4% + 33px)"></div>
      <div class="fl" style="left:calc(4% + 38px);color:#a7b4bb">HEGEMONY</div><div class="fl" style="right:calc(4% + 46px);color:#c9c26a">CONCORD</div></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  const d40 = await makeDay40Scenes();
  d40.art.id = 'f40-art'; d40.map.id = 'f40-map'; root.prepend(d40.art); root.prepend(d40.map);
  const paint = fxLayers(root);
  const day = dayTitle(root);
  const $ = (s) => root.querySelector(s);
  const game = document.querySelector('canvas');
  const num = (sel, v, t, a, d = 0.8) => { $(sel).textContent = Math.round(v * easeOut(clamp01((t - a) / d))); };
  const win = (t, a, b) => Math.min(ease(clamp01((t - a) / 0.25)), clamp01((b - t) / 0.2));
  const DIRS = ['south', 'south-west', 'west', 'north-west', 'north', 'north-east', 'east', 'south-east'];
  const ctxH = $('#f40-ch').getContext('2d'), ctxC = $('#f40-cc').getContext('2d');
  const drawSprite = (g, key, dir) => {
    const tx = tex[key]?.[dir] || tex[key]?.south; g.clearRect(0, 0, 32, 32);
    if (!tx?.source?.resource) return;
    const f = tx.frame; g.imageSmoothingEnabled = false;
    g.drawImage(tx.source.resource, f.x, f.y, f.width, f.height, (32 - f.width) / 2, 32 - f.height, f.width, f.height);
  };
  const CAM_PORT = 110, CAM_EAST = 690;

  function frame(t) {
    const f = fx(t);
    const mapOn = t < tt.pilots - 0.05 || (t >= tt.korsk - 0.05 && t < tt.cars - 0.05);
    const harbOn = t >= tt.pilots - 0.05 && t < tt.korsk - 0.05;
    const railOn = t >= tt.cars - 0.05 && t < tt.fell - 0.05;
    $('#f40-map').style.opacity = mapOn ? 1 : 0;
    $('#f40-art').style.opacity = harbOn || railOn ? 1 : 0;
    if (mapOn) {
      const east = t >= tt.korsk - 0.05, ke = clamp01((t - tt.korsk) / Math.max(1, tt.cars - tt.korsk - 1));
      d40.mapScene(t, { cam: east ? CAM_PORT + (CAM_EAST - CAM_PORT) * ease(ke) : CAM_PORT, shipAt: t < tt.pilots ? 0.9 : null, trainAt: east ? tt.korsk : null, snow: east ? 0.3 + 0.7 * ke : 0.35 });
    }
    if (harbOn) d40.harbor(t - tt.pilots, { lamps: 0.9, steamerAt: tt.steamers - tt.pilots, peri1: tt.peri - tt.pilots + 0.4, peri2: tt.peri - tt.pilots + 2.4 });
    if (railOn) d40.railScene(t - tt.cars, { cam: 865 * ease(clamp01((t - tt.cars) / Math.max(1, tt.caps - tt.cars))) });
    // kamera hry po scénách: ztráty u Hegemonie, pak Concord, pak mezi liniemi
    const u = (a, b) => ease(clamp01((t - a) / (b - a)));
    let x, y, z = 3;
    if (t < tt.cta) { x = hRef.x - 60 + 40 * u(tt.fell, tt.cta); y = hRef.y - 14; } else { x = (hRef.x + cRef.x) / 2; y = (hMax + cMin) / 2; z = 2.6; }
    cam.set(x, y, z);
    const dim = t > END - 1.1 ? 0.5 * clamp01((t - END + 1.1) / 0.3) : 0;
    if (game) game.style.filter = `sepia(0.2) brightness(${(0.9 - dim).toFixed(2)}) contrast(1.08) saturate(0.85)`;
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    day(t, { n: D.label, sub: 'FROST ON THE RAILS', from: 0.2, to: tt.pilots - 0.1, subAt: 1.0 });
    $('#f40-c1').style.opacity = win(t, tt.day + 2.2, tt.pilots - 0.1);
    $('#f40-c2').style.opacity = win(t, tt.steamers + 0.3, tt.peri - 0.05);
    $('#f40-c3').style.opacity = win(t, tt.peri + 0.3, tt.korsk - 0.15);
    $('#f40-c4').style.opacity = win(t, tt.korsk + 0.3, tt.cars - 0.15);
    $('#f40-c5').style.opacity = win(t, tt.cars + 0.3, tt.caps - 0.1);
    $('#f40-c6').style.opacity = win(t, tt.caps + 0.2, tt.fell - 0.2);
    slam($('#f40-fell'), t, tt.fell + 0.2, tt.army - 0.15, 1.2, 0);
    num('#f40-h', D.fell[0], t, tt.fell + 0.5); num('#f40-c', D.fell[1], t, tt.fell + 0.5); num('#f40-sum', D.fell[0] + D.fell[1], t, tt.fell + 0.5);
    slam($('#f40-army'), t, tt.army + 0.1, tt.cta - 0.15, 1.2, 0);
    num('#f40-ah', D.army[0], t, tt.army + 0.4); num('#f40-ac', D.army[1], t, tt.army + 0.4);
    const stOn = t >= tt.cta + 0.1 && t < END - 1.1;
    $('#f40-st').style.opacity = stOn ? 1 : 0;
    if (stOn) { const k = Math.floor(t / 0.11); drawSprite(ctxH, 'hegemony', DIRS[k % 8]); drawSprite(ctxC, 'concord', DIRS[(k + 4) % 8]); }
    slam($('#f40-cta'), t, tt.cta + 0.1, END - 1.1, 1.2, 0);
    const logo = t >= END - 1.1, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.1) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>AND</i> IRON</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
