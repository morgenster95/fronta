// Reel „YOUR SOLDIER“ (21. 12. 2026, pro nové hráče): vesnice Kaltmark → komentář HEGEMONY → salut → brána Hardenbergu → skutečný hrdina na mapě (gamegardeners)
// → noc (bojuje, i když spíš) → deník (skutečné zápisy) → rod pokračuje → výzva. Filmové scény v cinema-yours.js, mapa přes reel kamery.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, slam, clamp01, easeOut, ease } from './reel-kit.js';
import { makeYoursScenes } from './cinema-yours.js';
import script from '../../marketing/reels/yoursoldier.script.json';

const files = import.meta.glob('../../marketing/reels/yoursoldier.vo.json', { eager: true, import: 'default' });
const HERO = 'gamegardeners';
const DIARY = [['DAY 31', 'Matthias Gamegardener walked into W-F22 and asked where the war was. A shell answered before anyone else could.'], ['DAY 34', 'Matthias offered to read the newspaper aloud. The audience asked for the advertisements first, then the racing results, and the war last.'], ['DAY 42', 'Matthias threw a bundle of grenades from the parapet. It struck the side of Alder 3, but the tank did not stop.']];
const CSS = `${BASE}${FX_CSS}
#ys-art { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; image-rendering: pixelated; opacity: 0; }
.ys { position: absolute; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; }
.ys .cap { font-size: 34px; background: rgba(14,13,12,0.85); display: inline-block; padding: 4px 14px; }
.ys .card { background: rgba(14,13,12,0.92); border: 4px solid #c9b99a; padding: 14px 20px; font-size: 38px; line-height: 1.15; text-shadow: none; } .ys .card small { display: block; font-family: 'VT323', monospace; font-size: 32px; color: #c9b99a; margin-top: 6px; }
.ys .ig { display: inline-block; background: #e3d9c3; color: #0e0d0c; border: 6px solid #0e0d0c; padding: 10px 18px; font-size: 30px; text-shadow: none; text-align: left; white-space: nowrap; } .ys .ig small { display: block; font-family: 'VT323', monospace; font-size: 28px; color: #524a3f; }
.ys .ent { background: rgba(14,13,12,0.92); border-left: 8px solid #d98f3f; padding: 8px 14px; margin-bottom: 10px; text-align: left; text-shadow: none; font-family: 'VT323', monospace; font-size: 29px; line-height: 1.0; } .ys .ent b { display: block; font-family: 'Silkscreen', monospace; font-weight: 400; font-size: 24px; color: #d98f3f; margin-bottom: 4px; }
.ys .lin { display: flex; justify-content: center; align-items: flex-end; gap: 30px; } .ys canvas { width: 192px; height: 192px; image-rendering: pixelated; }
.t1st { position: absolute; left: 0; right: 0; top: 30%; height: 330px; opacity: 0; }
.t1st canvas { position: absolute; width: 256px; height: 256px; image-rendering: pixelated; top: 20px; }
.t1st .ped { position: absolute; width: 190px; height: 26px; top: 252px; background: radial-gradient(ellipse at 50% 50%, rgba(14,13,12,0.85), rgba(14,13,12,0)); }
.t1st .fl { position: absolute; top: 300px; font-family: 'Silkscreen', monospace; font-size: 30px; letter-spacing: 0.08em; background: rgba(14,13,12,0.88); padding: 4px 10px; }
`;

export async function startYourSoldierReel({ cam, life, soldiers, tex }) {
  let vo = files['../../marketing/reels/yoursoldier.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo), END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sub = subtitles(vo);
  const fx = transitions([[tt.enlist + 1.9, 'flash', 0.3], [tt.gate - 0.1, 'black', 0.3], [tt.post - 0.1, 'black', 0.3], [tt.night - 0.1, 'black', 0.4], [tt.diary - 0.1, 'black', 0.3], [tt.heir - 0.1, 'black', 0.3], [tt.cta - 0.1, 'black', 0.3]]);
  const SFX = [[tt.village, 'bell', 0], [tt.enlist + 1.9, 'boomv', 0.3], [tt.gate, 'drum', 0], [tt.post, 'drum', 0], [tt.night, 'drum', 0], [tt.diary, 'bell', 0], [tt.heir, 'drum', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];
  const hero = soldiers.find((s) => s.handle === HERO && s.slot) || soldiers.find((s) => !s.vacant && s.faction === 0 && s.slot?.line === 'front');
  const hs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 0 && s.slot?.line === 'front' && s.y > 1000 && s.y < 1300), cs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 1 && s.slot?.line === 'front' && s.y > 1300);
  const hMax = Math.max(...hs0.map((s) => s.y)), cMin = Math.min(...cs0.map((s) => s.y));
  const hRef = hs0[0], cRef = cs0[0];
  life.debug.quiet?.(true);
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
    <div id="ys-ig" class="ys" style="left:10%;top:24%"><div class="ig"><small>@you</small>HEGEMONY</div></div>
    <div id="ys-name" class="ys" style="left:6%;right:6%;top:15%"><div class="card">${(hero.name || 'MATTHIAS GAMEGARDENER').toUpperCase()}<small>RIFLEMAN · POST ${hero.slot?.code || 'W-F22'}</small></div></div>
    <div id="ys-arrow" class="ys" style="left:0;right:0;top:37%;font-size:60px;color:#d98f3f">▼</div>
    <div id="ys-sleep" class="ys" style="left:6%;right:6%;top:15%"><div class="card" style="border-color:#d98f3f">YOU SLEEP<small>HE STAYS ON THE LINE</small></div></div>
    <div id="ys-diary" class="ys" style="left:5%;right:5%;top:11%"><div class="cap" style="margin-bottom:14px">HIS DIARY</div>${DIARY.map(([d, t]) => `<div class="ent"><b>${d}</b>${t}</div>`).join('')}</div>
    <div id="ys-heir" class="ys" style="left:6%;right:6%;top:18%"><div class="card">THE NEXT SOLDIER<small>CARRIES THE NAME</small></div><div class="lin" style="margin-top:20px"><canvas id="ys-c1" width="32" height="32"></canvas><div class="cap" style="font-size:80px;margin-bottom:60px">+</div><canvas id="ys-c2" width="32" height="32"></canvas></div></div>
    <div id="ys-cta" class="ys" style="left:6%;right:6%;top:17%"><div class="cap" style="font-size:38px">PICK A SIDE</div></div>
    <div id="ys-st" class="t1st"><canvas id="ys-ch" width="32" height="32" style="left:4%"></canvas><canvas id="ys-cc" width="32" height="32" style="right:4%"></canvas>
      <div class="ped" style="left:calc(4% + 33px)"></div><div class="ped" style="right:calc(4% + 33px)"></div>
      <div class="fl" style="left:calc(4% + 38px);color:#a7b4bb">HEGEMONY</div><div class="fl" style="right:calc(4% + 46px);color:#c9c26a">CONCORD</div></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  const S = await makeYoursScenes();
  S.art.id = 'ys-art'; root.prepend(S.art);
  const paint = fxLayers(root);
  const $ = (s) => root.querySelector(s);
  const game = document.querySelector('canvas');
  const win = (t, a, b) => Math.min(ease(clamp01((t - a) / 0.25)), clamp01((b - t) / 0.2));
  const u = (t, a, b) => ease(clamp01((t - a) / (b - a)));
  const DIRS = ['south', 'south-west', 'west', 'north-west', 'north', 'north-east', 'east', 'south-east'];
  const ctx = (id) => $(id).getContext('2d');
  const drawSprite = (g, key, dir) => {
    const tx = tex[key]?.[dir] || tex[key]?.south; g.clearRect(0, 0, 32, 32);
    if (!tx?.source?.resource) return;
    const f = tx.frame; g.imageSmoothingEnabled = false;
    g.drawImage(tx.source.resource, f.x, f.y, f.width, f.height, (32 - f.width) / 2, 32 - f.height, f.width, f.height);
  };
  const ctxH = ctx('#ys-ch'), ctxC = ctx('#ys-cc');

  function frame(t) {
    const f = fx(t);
    const film = t < tt.post - 0.05 ? 1 : 0;
    if (t < tt.gate - 0.05) S.village(t, t < tt.enlist + 1.9 ? 'farmer' : 'soldier', t - (tt.enlist + 1.9)); else if (t < tt.post - 0.05) S.gate(t - tt.gate + 0.2);
    $('#ys-art').style.opacity = film;
    // mapa: hrdina; post = den, noc = tmavé, deník = zeslabené pozadí
    let x = hero.x, y = hero.y - 6, z = 5;
    if (t >= tt.post && t < tt.night) { z = 4 + 1.5 * u(t, tt.post, tt.night); }
    if (t >= tt.diary && t < tt.heir) { x = hero.x + 30 * u(t, tt.diary, tt.heir); z = 3; }
    if (t >= tt.heir && t < tt.cta) { x = hRef.x; y = hRef.y - 14; z = 3; }
    if (t >= tt.cta) { x = (hRef.x + cRef.x) / 2; y = (hMax + cMin) / 2; z = 2.6; }
    cam.set(x, y, z);
    const night = t >= tt.night && t < tt.diary;
    const dim = t > END - 1.1 ? 0.5 * clamp01((t - END + 1.1) / 0.3) : 0;
    if (game) game.style.filter = night ? `sepia(0.15) hue-rotate(-12deg) brightness(${(0.5 - dim).toFixed(2)}) contrast(1.15) saturate(0.8)` : t >= tt.diary && t < tt.heir ? 'sepia(0.2) brightness(0.45) contrast(1.05) saturate(0.7)' : `sepia(0.2) brightness(${(0.9 - dim).toFixed(2)}) contrast(1.08) saturate(0.85)`;
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    $('#ys-ig').style.opacity = win(t, tt.enlist + 0.5, tt.enlist + 1.8);
    $('#ys-name').style.opacity = win(t, tt.post + 0.4, tt.night - 0.3); $('#ys-name').style.top = '55%';
    $('#ys-arrow').style.opacity = win(t, tt.post + 0.4, tt.night - 0.3) * (Math.floor(t * 3) % 2 ? 1 : 0.55);
    $('#ys-sleep').style.opacity = win(t, tt.night + 0.3, tt.diary - 0.2);
    $('#ys-diary').style.opacity = win(t, tt.diary + 0.2, tt.heir - 0.15);
    $('#ys-heir').style.opacity = win(t, tt.heir + 0.2, tt.cta - 0.15);
    if (t >= tt.heir && t < tt.cta) { drawSprite(ctx('#ys-c1'), 'hegemony', 'south'); drawSprite(ctx('#ys-c2'), 'hegemony', 'south'); }
    const stOn = t >= tt.cta + 0.1 && t < END - 1.1;
    $('#ys-st').style.opacity = stOn ? 1 : 0;
    if (stOn) { const k = Math.floor(t / 0.11); drawSprite(ctxH, 'hegemony', DIRS[k % 8]); drawSprite(ctxC, 'concord', DIRS[(k + 4) % 8]); }
    slam($('#ys-cta'), t, tt.cta + 0.1, END - 1.1, 1.2, 0);
    const logo = t >= END - 1.1, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.1) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>AND</i> IRON</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
