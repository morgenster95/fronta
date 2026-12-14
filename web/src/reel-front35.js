// Day reel Day 35 (14. 12. 2026), krátký: letadlo Concordu v poli (Wray a farmář, scéna z novin „A plane in a field“), pilot naživu, ztráty, výzva.
// Fakta jen z novin Dne 35 (chronicle: „Plane down“ Nils Koalaman naživu a těžce raněný, „A plane in a field“, padlí H 72 / C 70).
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, slam, clamp01, easeOut, ease, dayTitle } from './reel-kit.js';
import { makeDay35Scenes } from './cinema-d35.js';
import script from '../../marketing/reels/front35.script.json';
import D from '../../marketing/reels/front35.data.json';

const files = import.meta.glob('../../marketing/reels/front35.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
#f35-art { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; image-rendering: pixelated; opacity: 0; }
.f35 { position: absolute; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; }
.f35 .row { display: flex; justify-content: center; gap: 28px; }
.f35 .col { background: rgba(14,13,12,0.82); border-bottom: 6px solid currentColor; padding: 12px 18px 10px; min-width: 200px; }
.f35 .col b { display: block; font-size: 120px; line-height: 1; font-weight: 400; } .f35 .col small { display: block; font-size: 22px; letter-spacing: 0.08em; color: #c9b99a; margin-top: 4px; }
.f35 .cap { font-size: 34px; margin-bottom: 12px; background: rgba(14,13,12,0.82); display: inline-block; padding: 4px 14px; }
.f35 .big { font-size: 46px; line-height: 1.1; background: rgba(14,13,12,0.9); border: 4px solid #c9c26a; color: #c9c26a; padding: 16px; }
.f35 .bub { display: inline-block; background: #e3d9c3; color: #0e0d0c; border: 6px solid #0e0d0c; padding: 10px 18px; font-size: 30px; line-height: 1.15; text-shadow: none; white-space: nowrap; }
.f35 .bub small { display: block; font-family: 'VT323', monospace; font-size: 28px; color: #524a3f; text-align: left; margin-bottom: 2px; }
.f35 .card { background: rgba(14,13,12,0.9); border: 4px solid #c9b99a; padding: 14px 20px; font-size: 40px; line-height: 1.15; } .f35 .card small { display: block; font-family: 'VT323', monospace; font-size: 30px; color: #c9b99a; margin-top: 6px; }
.t1st { position: absolute; left: 0; right: 0; top: 30%; height: 330px; opacity: 0; }
.t1st canvas { position: absolute; width: 256px; height: 256px; image-rendering: pixelated; top: 20px; }
.t1st .ped { position: absolute; width: 190px; height: 26px; top: 252px; background: radial-gradient(ellipse at 50% 50%, rgba(14,13,12,0.85), rgba(14,13,12,0)); }
.t1st .fl { position: absolute; top: 300px; font-family: 'Silkscreen', monospace; font-size: 30px; letter-spacing: 0.08em; background: rgba(14,13,12,0.88); padding: 4px 10px; }
`;

export async function startDay35Reel({ cam, life, soldiers, tex }) {
  let vo = files['../../marketing/reels/front35.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo), END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sub = subtitles(vo);
  const fx = transitions([[tt.fell - 0.1, 'black', 0.4], [tt.cta - 0.1, 'black', 0.4]]);
  const SFX = [[tt.day, 'bell', 0], [tt.ask, 'drum', 0], [tt.pilot, 'drum', 0], [tt.fell, 'bell', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];
  const hs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 0 && s.slot?.line === 'front' && s.y > 1000 && s.y < 1300), cs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 1 && s.slot?.line === 'front' && s.y > 1300);
  const hMax = Math.max(...hs0.map((s) => s.y)), cMin = Math.min(...cs0.map((s) => s.y));
  const hs = hs0.filter((s) => s.y > hMax - 30).sort((a, b) => a.x - b.x), cs = cs0.filter((s) => s.y < cMin + 30).sort((a, b) => a.x - b.x);
  const hRef = hs[Math.floor(hs.length * 0.5)] || soldiers[0], cRef = cs[Math.floor(cs.length * 0.5)] || hRef;
  life.debug.quiet?.(true);
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
    <div id="f35-bw" class="f35" style="left:6%;top:48%"><div class="bub"><small>WRAY</small>Whose plane is it?</div></div>
    <div id="f35-bf" class="f35" style="right:6%;top:42%"><div class="bub"><small>FARMER</small>The sky's.</div></div>
    <div id="f35-pilot" class="f35" style="left:6%;right:6%;top:21%"><div class="card">NILS KOALAMAN<small>CONCORD PILOT · ALIVE, BADLY HURT</small></div></div>
    <div id="f35-fell" class="f35" style="left:6%;right:6%;top:19%"><div class="cap">FELL TODAY: <span id="f35-sum">0</span></div><div class="row"><div class="col" style="color:#8a9295"><b id="f35-h">0</b><small>HEGEMONY</small></div><div class="col" style="color:#8c8a5c"><b id="f35-c">0</b><small>CONCORD</small></div></div></div>
    <div id="f35-cta" class="f35" style="left:6%;right:6%;top:17%"><div class="cap" style="font-size:38px">PICK A SIDE</div></div>
    <div id="f35-st" class="t1st"><canvas id="f35-ch" width="32" height="32" style="left:4%"></canvas><canvas id="f35-cc" width="32" height="32" style="right:4%"></canvas>
      <div class="ped" style="left:calc(4% + 33px)"></div><div class="ped" style="right:calc(4% + 33px)"></div>
      <div class="fl" style="left:calc(4% + 38px);color:#a7b4bb">HEGEMONY</div><div class="fl" style="right:calc(4% + 46px);color:#c9c26a">CONCORD</div></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  const d35 = await makeDay35Scenes();
  d35.canvas.id = 'f35-art'; root.prepend(d35.canvas);
  const paint = fxLayers(root);
  const day = dayTitle(root);
  const $ = (s) => root.querySelector(s);
  const game = document.querySelector('canvas');
  const num = (sel, v, t, a, d = 0.8) => { $(sel).textContent = Math.round(v * easeOut(clamp01((t - a) / d))); };
  const win = (t, a, b) => Math.min(ease(clamp01((t - a) / 0.25)), clamp01((b - t) / 0.2));
  const DIRS = ['south', 'south-west', 'west', 'north-west', 'north', 'north-east', 'east', 'south-east'];
  const ctxH = $('#f35-ch').getContext('2d'), ctxC = $('#f35-cc').getContext('2d');
  const drawSprite = (g, key, dir) => {
    const tx = tex[key]?.[dir] || tex[key]?.south; g.clearRect(0, 0, 32, 32);
    if (!tx?.source?.resource) return;
    const f = tx.frame; g.imageSmoothingEnabled = false;
    g.drawImage(tx.source.resource, f.x, f.y, f.width, f.height, (32 - f.width) / 2, 32 - f.height, f.width, f.height);
  };
  const leave = tt.sky + 1.7;

  function frame(t) {
    const f = fx(t);
    const filmOn = t < tt.fell - 0.05;
    const pos = d35.draw(t, { leave });
    $('#f35-art').style.opacity = filmOn ? 1 : 0;
    // kamera na mapě po scéně: Hegemonie → Concord (ztráty), pak mezi liniemi (výzva)
    const u = (a, b) => ease(clamp01((t - a) / (b - a)));
    let x, y, z = 3;
    if (t < tt.cta) { x = hRef.x - 60 + 40 * u(tt.fell, tt.cta); y = hRef.y - 14; } else { x = (hRef.x + cRef.x) / 2; y = (hMax + cMin) / 2; z = 2.6; }
    cam.set(x, y, z);
    const dim = t > END - 1.1 ? 0.5 * clamp01((t - END + 1.1) / 0.3) : 0;
    if (game) game.style.filter = `sepia(0.2) brightness(${(0.9 - dim).toFixed(2)}) contrast(1.08) saturate(0.85)`;
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    day(t, { n: D.label, sub: 'A PLANE IN A FIELD', from: 0.2, to: tt.wray - 0.1, subAt: 1.0 });
    // dialog: Wray se ptá, farmář odpoví (bubliny nad hlavami, pozice podle scény)
    const bw = $('#f35-bw'), bf = $('#f35-bf');
    bw.style.opacity = win(t, tt.ask + 0.3, tt.sky - 0.05); bf.style.opacity = win(t, tt.sky + 0.1, leave + 1.2);
    bw.style.left = `${Math.max(4, Math.min(34, (pos.wx / 135) * 100 - 14))}%`;
    $('#f35-pilot').style.opacity = win(t, tt.pilot + 0.1, tt.fell - 0.1);
    slam($('#f35-fell'), t, tt.fell + 0.2, tt.cta - 0.15, 1.2, 0);
    num('#f35-h', D.fell[0], t, tt.fell + 0.5); num('#f35-c', D.fell[1], t, tt.fell + 0.5); num('#f35-sum', D.fell[0] + D.fell[1], t, tt.fell + 0.5);
    const stOn = t >= tt.cta + 0.1 && t < END - 1.1;
    $('#f35-st').style.opacity = stOn ? 1 : 0;
    if (stOn) { const k = Math.floor(t / 0.11); drawSprite(ctxH, 'hegemony', DIRS[k % 8]); drawSprite(ctxC, 'concord', DIRS[(k + 4) % 8]); }
    slam($('#f35-cta'), t, tt.cta + 0.1, END - 1.1, 1.2, 0);
    const logo = t >= END - 1.1, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.1) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>AND</i> IRON</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
