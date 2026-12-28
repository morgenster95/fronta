// Video na konec výběru PATRONS (28. 12. 2026, /?reel=patrons, jen vývojový server): co patron dostane, ukázané na skutečné frontě.
// Stužka (karta) → pes ve hře → hvězda ve hře a odjezd kamery → žádná výhoda → výzva. Bez jmen patronů, bez cen (ty jsou na obrázcích výběru).
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, camPath, subtitles, transitions, fxLayers, slam, clamp01, win } from './reel-kit.js';
import script from '../../marketing/reels/patrons.script.json';

const files = import.meta.glob('../../marketing/reels/patrons.vo.json', { eager: true, import: 'default' });
const DOG = 'dominicanknght', STAR = 'mszertao'; // jen poloha kamery, jména se neukazují
const CSS = `${BASE}${FX_CSS}
.pt { position: absolute; left: 6%; right: 6%; text-align: center; opacity: 0; font-family: 'Silkscreen', monospace; color: #e3d9c3; }
.pt .b { display: inline-block; background: rgba(14,13,12,0.92); border: 4px solid #d98f3f; padding: 12px 20px; font-size: 38px; line-height: 1.15; white-space: nowrap; }
.pt small { display: block; font-family: 'VT323', monospace; font-size: 33px; color: #c9b99a; line-height: 1.1; }
#pt-rib img { height: 190px; image-rendering: pixelated; background: rgba(14,13,12,0.9); border: 4px solid #c9a35a; padding: 14px 26px; }
#pt-cta .url { font-size: 23px; color: #d98f3f; margin-top: 12px; }
`;
export async function startPatronsReel({ cam, map, soldiers }) {
  let vo = files['../../marketing/reels/patrons.vo.json'];
  if (!vo) { let c = 0; vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 14 + 0.25; c = s + d + 0.25; return [s, d, text, id]; }) }; vo.seconds = c + 2.6; }
  const C = cues(vo), END = vo.seconds, tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const by = (h, f) => soldiers.find((q) => q.handle === h && q.slot) || soldiers.find((q) => q.slot && !q.vacant && q.faction === f && q.dogSprite) || soldiers.find((q) => q.slot && !q.vacant);
  const F = soldiers.filter((q) => q.slot?.line === 'front' && !q.vacant && q.faction === 1 && q.status === 0), dogs = soldiers.filter((q) => q.dogSprite);
  const R = F.find((q) => !dogs.some((d) => Math.abs(d.x - q.x) < 110) && F.filter((o) => Math.abs(o.x - q.x) < 50).length > 5) || F[0], D = by(DOG, 1), G = by(STAR, 0), mid = ((map.front[0] + map.front[1]) / 2) * map.tile;
  const camAt = camPath([
    [0, D.x - 260, mid, 1.5, 'cut'], [tt.bonds - 0.01, D.x - 120, mid, 1.7],
    [tt.bonds, R.x + 4, R.y - 46, 4.4, 'cut'], [tt.post - 0.01, R.x + 10, R.y - 46, 4.7],
    [tt.post, D.x + 4, D.y - 16, 5.4, 'cut'], [tt.mess - 0.01, D.x + 12, D.y - 16, 6],
    [tt.mess, G.x, G.y - 24, 5.4, 'cut'], [tt.mess + 1.9, G.x, G.y - 24, 5.6], [tt.fair - 0.3, G.x, G.y + 60, 1.1], [END, G.x + 90, G.y + 90, 1.0],
  ]);
  const sub = subtitles(vo), fx = transitions([[tt.bonds, 'flash', 0.25], [tt.post, 'flash', 0.25], [tt.mess, 'flash', 0.25]]);
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
    <div class="pt" id="pt-hook" style="top:26%"><div class="b">PATRONS KEEP<br>THIS FRONT ALIVE</div></div>
    <div class="pt" id="pt-bonds" style="top:16%"><div class="b">WAR BONDS<small>a ribbon on your soldier</small></div></div>
    <div class="pt" id="pt-rib" style="top:27%"><img src="/assets/medals/war-bonds.png"></div>
    <div class="pt" id="pt-post" style="top:16%"><div class="b">FIELD POST<small>a trench dog with its own name</small></div></div>
    <div class="pt" id="pt-mess" style="top:16%"><div class="b">OFFICERS' MESS<small>a gold star over your soldier</small></div></div>
    <div class="pt" id="pt-fair" style="top:30%"><div class="b">NO ADVANTAGE.<br>ONLY HONOUR.</div></div>
    <div class="pt" id="pt-cta" style="top:32%"><div class="b">JOIN THE PATRONS<div class="url">patreon.com/cw/MudandIron</div><small>the game stays free</small></div></div>
    <div id="rd-sub"></div>`;
  document.body.appendChild(root);
  const paint = fxLayers(root), $ = (s) => root.querySelector(s);
  function frame(t) {
    const [x, y, z] = camAt(t); cam.set(x, y, z);
    for (const q of soldiers) if (q.sprite && q.vacant && q.sprite.alpha < 1) q.sprite.alpha = 1;
    window.__starR = t < tt.mess ? 0 : 15; // hvězda až u úrovně, ke které patří
    paint(fx(t));
    slam($('#pt-hook'), t, 0, tt.bonds - 0.1, 1.15, 0);
    for (const [id, a, b] of [['bonds', tt.bonds, tt.post], ['post', tt.post, tt.mess], ['mess', tt.mess, tt.fair]]) $(`#pt-${id}`).style.opacity = win(t, a + 0.1, b - 0.1, 0.15);
    slam($('#pt-rib'), t, tt.bonds + 0.9, tt.post - 0.1, 1.4, 0);
    slam($('#pt-fair'), t, tt.fair, tt.cta - 0.1, 1.2, 0);
    slam($('#pt-cta'), t, tt.cta, END + 1, 1.2, 0);
    const s = sub(t), el = $('#rd-sub');
    if (s && t < tt.fair) { el.style.opacity = 1; el.style.top = '69%'; if (el.dataset.text !== s) { el.dataset.text = s; el.innerHTML = `<span>${s}</span>`; } } else el.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: [[tt.bonds, 'drum', 0], [+(tt.bonds + 0.9).toFixed(2), 'stamp', 0], [tt.post, 'drum', 0], [tt.mess, 'drum', 0], [tt.cta, 'end', 0]], frame, ready: true };
}
