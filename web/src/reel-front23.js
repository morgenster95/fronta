// Day reel Day 23 (2. 12. 2026): den po plynu, smutný a krátký. Jen počet mrtvých, pohřeb, generálové k mužům, vyčerpaní vojáci, výzva.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, camPath, subtitles, transitions, fxLayers, slam, clamp01, easeOut, dayTitle } from './reel-kit.js';
import { makeFight } from './fight-fx.js';
import { makeFront23Scenes } from './cinema-front23.js';
import script from '../../marketing/reels/front23.script.json';
import D from '../../marketing/reels/front23.data.json';

const files = import.meta.glob('../../marketing/reels/front23.vo.json', { eager: true, import: 'default' });

const CSS = `${BASE}${FX_CSS}
#f23-art { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; object-fit: cover; opacity: 0; }
.f23-lead { position: absolute; left: 5%; right: 5%; top: 8%; display: flex; gap: 16px; align-items: center; background: rgba(14,13,12,0.94); border: 4px solid #d98f3f; padding: 12px 14px; opacity: 0; }
.f23-lead img { width: 132px; height: 186px; image-rendering: pixelated; border: 3px solid #524a3f; flex: none; }
.f23-lead .k { font-family: 'Silkscreen', monospace; font-size: 18px; color: #d98f3f; } .f23-lead .nm { font-family: 'Silkscreen', monospace; font-size: 30px; color: #e3d9c3; line-height: 1.05; margin: 6px 0; } .f23-lead .q { font-family: 'VT323', monospace; font-size: 32px; color: #e3d9c3; line-height: 1.05; }
.f23-stamp { position: absolute; left: 0; right: 0; top: 19%; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 6px 6px 0 #0e0d0c; opacity: 0; font-size: 40px; }
.f23-stamp b { display: block; font-size: 170px; line-height: 1; font-weight: 400; color: #c8553d; margin: 6px 0; } .f23-stamp small { display: block; font-family: 'VT323', monospace; font-size: 38px; color: #c9b99a; margin-top: 8px; }
#f23-cta { position: absolute; left: 6%; right: 6%; top: 19%; text-align: center; background: rgba(14,13,12,0.95); border: 4px solid #c9c26a; padding: 16px; opacity: 0; }
#f23-cta .big { font-family: 'Silkscreen', monospace; font-size: 46px; color: #c9c26a; line-height: 1.1; } #f23-cta .sm { font-family: 'VT323', monospace; font-size: 32px; color: #e3d9c3; margin-top: 8px; }
#f23-cta .url { font-family: 'Silkscreen', monospace; font-size: 24px; color: #e3d9c3; margin-top: 10px; border-top: 2px solid #524a3f; padding-top: 10px; }
`;

export async function startDay23Reel({ cam, soldiers, tex, anims }) {
  let vo = files['../../marketing/reels/front23.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo);
  const END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const live = soldiers.filter((s) => !s.vacant && s.sprite && s.status === 0 && !s.wounded);
  const front = (f) => live.filter((s) => s.faction === f && s.slot?.line === 'front').sort((a, b) => a.x - b.x);
  const fH = front(0), fC = front(1);
  const at = (l, u) => l[Math.floor(l.length * u)] || l[0] || soldiers[0];
  const posOf = (q) => (q?.sprite ? { x: q.sprite.x, y: q.sprite.y } : q);
  const A = posOf(at(fC, 0.5)), B = posOf(at(fH, 0.5)), E = posOf(at(fC, 0.8));

  const fight = await makeFight({ anims, soldiers, tex });
  const sc = await makeFront23Scenes(tex, anims);
  // úvod na mapě: padlí v zákopu (leží), kolem klid
  const fallen = [];
  for (let i = 0; i < 6; i++) fallen.push({ x: A.x - 50 + i * 20, y: A.y + 4, key: i % 2 ? 'concord' : 'concord' });
  fallen.forEach((p, i) => fight.puppet({ x: p.x, y: p.y, from: 0, to: tt.dead + 0.1, keys: [{ t0: 0, key: p.key, dir: 'south' }, { t0: 0.2 + i * 0.25, key: p.key, anim: 'fall', dir: 'south', fps: 5 }, { t0: 1.4 + i * 0.25, key: p.key, anim: 'lying-wounded', dir: 'south', fps: 1 }] }));

  let hidden = [];
  window.__reelPost = (t) => {
    for (const o of hidden) o.visible = true;
    hidden = [];
    if (t < tt.dead + 0.2) for (const q of live) if (q.sprite && Math.abs(q.sprite.x - A.x) < 70 && Math.abs(q.sprite.y - A.y) < 30 && q.sprite.visible) { q.sprite.visible = false; hidden.push(q.sprite); if (q.dogSprite?.visible) { q.dogSprite.visible = false; hidden.push(q.dogSprite); } }
  };
  const K = [[0, A.x, A.y - 6, 3.6, 'cut'], [tt.dead - 0.01, A.x + 10, A.y - 6, 3.9], [tt.count, A.x, A.y - 20, 1.6, 'cut'], [tt.hale - 0.01, A.x + 60, A.y - 20, 1.6],
    [tt.cta, E.x, E.y - 8, 3.0, 'cut'], [END, E.x + 40, E.y - 8, 3.2]];
  const camAt = camPath(K.sort((p, q) => p[0] - q[0]));
  const sub = subtitles(vo);
  const fx = transitions([[tt.dead, 'black', 0.5], [tt.burial, 'black', 0.5], [tt.count, 'black', 0.4], [tt.hale, 'black', 0.5], [tt.vane, 'black', 0.4], [tt.tired, 'black', 0.5], [tt.cta, 'black', 0.5]].sort((a, b) => a[0] - b[0]));
  const SFX = [[tt.day, 'bell', 0], [tt.count, 'bell', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];

  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
    <div id="f23-leadH" class="f23-lead"><img src="/assets/leaders/hale.png" alt=""><div><div class="k">PRESIDENT OF THE CONCORD</div><div class="nm">ELIAS HALE</div><div class="q">“We told every man. I wish we had told them twice.”</div></div></div>
    <div id="f23-leadV" class="f23-lead" style="border-color:#8a9295"><img src="/assets/leaders/vane.png" alt=""><div><div class="k" style="color:#c4b8a0">MARSHAL OF THE HEGEMONY</div><div class="nm">LUDWIG VON BRANDT</div><div class="q">“Discipline is a mask. Those who wore one are here to hear it.”</div></div></div>
    <div id="f23-count" class="f23-stamp">SOLDIERS FELL<b>0</b><small>THE DEADLIEST DAY OF THE WAR</small></div>
    <div id="f23-cta"><div class="big">THE WAR<br>GOES ON</div><div class="sm">pick a side<br>comment HEGEMONY or CONCORD</div><div class="url">mudandiron.app</div></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  sc.canvas.id = 'f23-art'; root.prepend(sc.canvas);
  const paint = fxLayers(root);
  const day = dayTitle(root);
  const $ = (s) => root.querySelector(s);
  const show = (sel, o) => { const el = $(sel); if (el) el.style.opacity = o; };

  function frame(t) {
    const f = fx(t);
    const [x, y, z] = camAt(t);
    cam.set(x, y, z * (1 + 0.04 * f.punch));
    for (const q of soldiers) if (q.sprite && q.vacant && q.sprite.alpha < 1) q.sprite.alpha = 1;
    fight.update(t);
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    day(t, { n: D.label, sub: 'THE DAY AFTER THE GAS', from: 0.2, to: tt.dead - 0.1, subAt: 1.0 });
    const drawn = t >= tt.burial && t < tt.count ? ['burial', t - tt.burial]
      : t >= tt.hale && t < tt.vane ? ['rally', t - tt.hale, 1]
      : t >= tt.vane && t < tt.tired ? ['rally', t - tt.vane, 0]
      : t >= tt.tired && t < tt.cta ? ['barracks', t - tt.tired] : null;
    if (drawn) sc.draw(drawn[0], drawn[1], drawn[2]);
    show('#f23-art', drawn ? 1 : 0);
    slam($('#f23-leadH'), t, tt.hale + 0.2, tt.vane - 0.1, 1.2, -1);
    slam($('#f23-leadV'), t, tt.vane + 0.2, tt.tired - 0.1, 1.2, 1);
    slam($('#f23-count'), t, tt.count + 0.1, tt.hale - 0.2, 1.3, -1);
    $('#f23-count b').textContent = Math.round(D.fell * easeOut(clamp01((t - tt.count) / 1.6)));
    slam($('#f23-cta'), t, tt.cta + 0.2, END - 1.3, 1.25, -2);
    const logo = t >= END - 1.3, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.3) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>&amp;</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3 && !(t >= tt.hale && t < tt.tired)) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
