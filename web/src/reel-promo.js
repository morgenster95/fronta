// Promo video MUD AND IRON (~30 s). Jen herní fakta, žádné lore ani čísla. Záběry přímo na mapě hry (Hegemonie sever, Concord jih).
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, slam, clamp01, ease } from './reel-kit.js';
import { makeFight } from './fight-fx.js';
import script from '../../marketing/reels/promo.script.json';

const files = import.meta.glob('../../marketing/reels/promo.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
.pr { position: absolute; left: 6%; right: 6%; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; top: 16%; }
.pr .big { font-size: 40px; line-height: 1.15; background: rgba(14,13,12,0.9); border: 4px solid #c9c26a; color: #c9c26a; padding: 14px; }
.pr .sm { font-family: 'VT323', monospace; font-size: 38px; margin-top: 12px; background: rgba(14,13,12,0.82); display: inline-block; padding: 4px 14px; }
.pr .row { display: flex; gap: 14px; justify-content: center; }
.pr .col { background: rgba(14,13,12,0.88); border-bottom: 6px solid currentColor; padding: 10px 14px; font-size: 30px; white-space: nowrap; }
#rd-big.logo span { font-size: 46px; white-space: nowrap; }
`;

export async function startPromoReel({ cam, life, soldiers, anims, tex }) {
  let vo = files['../../marketing/reels/promo.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo), END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sub = subtitles(vo);
  const fx = transitions([[tt.side - 0.1, 'whip'], [tt.life - 0.1, 'black', 0.4], [tt.heir - 0.1, 'whip'], [tt.raid - 0.1, 'whip'], [tt.cta - 0.1, 'black', 0.4]]);
  const SFX = [[tt.hook, 'drum', 0], [tt.side, 'bell', 0], [tt.raid, 'drum', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];
  const live = soldiers.filter((s) => !s.vacant && s.handle && s.slot?.line === 'front');
  const hs = live.filter((s) => s.faction === 0).sort((a, b) => b.y - a.y), cs = live.filter((s) => s.faction === 1).sort((a, b) => a.y - b.y);
  const hRef = hs[Math.floor(hs.length / 2)] || soldiers[0], cRef = cs[Math.floor(cs.length / 2)] || hRef;
  // padá hrdina, nástupce (soused) dojde na jeho místo; oba skuteční vojáci se na dobu scény schovají, herci stojí na místě od začátku scény
  const row = hs.filter((q) => q.y > hs[0].y - 30).sort((a, b) => a.x - b.x), mi = Math.floor(row.length / 2);
  const hero = row[mi], heir = row[Math.min(row.length - 1, mi + 2)];
  const fight = await makeFight({ anims, soldiers, tex });
  const T0 = tt.heir - 0.05, TF = tt.heir + 1.1, T1 = tt.raid - 0.05;
  fight.puppet({ x: hero.x, y: hero.y, from: T0, to: T1, hide: hero, keys: [{ t0: T0, key: 'hegemony', anim: 'idle', dir: 'south', fps: 4, loop: true }, { t0: TF - 0.35, key: 'hegemony', anim: 'duck', dir: 'south', fps: 4 }, { t0: TF, key: 'hegemony', anim: 'fall', dir: 'south', fps: 7 }, { t0: TF + 0.95, key: 'hegemony', anim: 'lying-wounded', dir: 'east', fps: 1 }] });
  fight.puppet({ x: heir.x, y: heir.y, from: T0, to: T1, hide: heir, keys: [{ t0: T0, key: 'hegemony', anim: 'idle', dir: 'south', fps: 4, loop: true }, { t0: TF + 1.0, key: 'hegemony', anim: 'walk', dir: 'west', fps: 6, loop: true, move: [hero.x + 7, heir.y, 0.9] }, { t0: TF + 1.9, key: 'hegemony', anim: 'idle', dir: 'south', fps: 4, loop: true }] });
  life.debug.quiet?.(true);
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
    <div id="pr-hook" class="pr"><div class="big">TWO ARMIES<br>ONE FRONT</div></div>
    <div id="pr-side" class="pr"><div class="row"><div class="col" style="color:#8a9295">HEGEMONY</div><div class="col" style="color:#c9b99a">CONCORD</div></div><div class="sm">comment your side</div></div>
    <div id="pr-life" class="pr"><div class="big">YOUR SOLDIER<br>FIGHTS WITHOUT YOU</div></div>
    <div id="pr-heir" class="pr"><div class="big">HE FALLS.<br>HIS HEIR RISES.</div></div>
    <div id="pr-raid" class="pr"><div class="big">NIGHT RAID</div><div class="sm">cut the wire · hold the line</div></div>
    <div id="pr-cta" class="pr"><div class="big">COMMENT<br>TO ENLIST</div><div class="sm">mudandiron.app</div></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  const paint = fxLayers(root);
  const $ = (s) => root.querySelector(s);
  const game = document.querySelector('canvas');

  function frame(t) {
    const f = fx(t);
    const u = (a, b) => ease(clamp01((t - a) / (b - a)));
    let x, y, z = 3; const dy = (t >= tt.heir && t < tt.raid) ? -84 : -30;
    if (t < tt.side) { x = hRef.x - 60 + 30 * u(0, tt.side); y = hRef.y - 14; }
    else if (t < tt.heir) { x = cRef.x - 60 + 40 * u(tt.side, tt.heir); y = cRef.y - 14; }
    else if (t < tt.raid) { x = hero.x + 6; y = hero.y - 14; z = 4; }
    else { x = cRef.x - 70 + 70 * u(tt.raid, END); y = cRef.y - 14; }
    cam.set(x, y + dy, z);
    fight.update(t);
    if (game) game.style.filter = t > tt.raid ? 'brightness(0.55) contrast(1.15) saturate(0.7) hue-rotate(-12deg)' : 'sepia(0.2) brightness(0.88) contrast(1.1)';
    if (t > tt.raid && Math.floor(t * 1.5) !== Math.floor((t - 0.04) * 1.5)) life.debug.shell?.(x + 40 + ((t * 53) % 80), y + 8, false);
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    slam($('#pr-hook'), t, tt.hook + 0.1, tt.side - 0.15, 1.25, 0);
    slam($('#pr-side'), t, tt.side + 0.1, tt.life - 0.15, 1.25, 0);
    slam($('#pr-life'), t, tt.life + 0.1, tt.heir - 0.15, 1.25, 0);
    slam($('#pr-heir'), t, tt.heir + 0.1, tt.raid - 0.15, 1.25, 0);
    slam($('#pr-raid'), t, tt.raid + 0.1, tt.cta - 0.15, 1.25, -1);
    slam($('#pr-cta'), t, tt.cta + 0.2, END - 1.3, 1.25, -2);
    const logo = t >= END - 1.3, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.3) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>AND</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
