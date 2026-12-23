// Náborový reel k příměří (23. 12. 2026): výstřel → ticho → lucerna → žebřík → setkání → zápas na mapě → výzva CHRISTMAS (i pro nováčky) → konec.
// Zápas a skupiny jsou skutečné scény hry (truce-fx.js), kreslené scény cinema-xmas.js.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, clamp01, ease } from './reel-kit.js';
import { makeFight } from './fight-fx.js';
import { makeXmasScenes } from './cinema-xmas.js';
import script from '../../marketing/reels/christmas.script.json';

const files = import.meta.glob('../../marketing/reels/christmas.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
#xm-art, #xm-snow { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; opacity: 0; }
#rd-sub span { display: inline-block; text-wrap: balance; }
.xm-t { position: absolute; left: 0; right: 0; top: 17%; text-align: center; font-family: 'Silkscreen', monospace; opacity: 0; background: linear-gradient(180deg, rgba(14,13,12,0), rgba(14,13,12,0.8) 18%, rgba(14,13,12,0.8) 82%, rgba(14,13,12,0)); padding: 24px 0; }
.xm-t .s { font-size: 24px; color: #c9b99a; text-shadow: 2px 2px 0 #0e0d0c; line-height: 1.3; } .xm-t .a { font-size: 60px; line-height: 1.15; color: #d98f3f; text-shadow: 3px 3px 0 #0e0d0c; } .xm-t .m { font-size: 36px; line-height: 1.2; color: #e3d9c3; text-shadow: 2px 2px 0 #0e0d0c; } .xm-t .m i { font-style: normal; color: #d98f3f; }
#xm-night { position: fixed; z-index: 1; pointer-events: none; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; mix-blend-mode: multiply; }
`;

export async function startChristmasReel({ cam, life, soldiers, tex, anims }) {
  let vo = files['../../marketing/reels/christmas.vo.json'];
  if (!vo) { let c = 0; vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) }; vo.seconds = c + 2.4; }
  const C = cues(vo), END = vo.seconds, tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])])), sub = subtitles(vo);
  const T = { raise: tt.lantern - 0.5, climb: tt.climb - 0.3, meet: tt.meet - 0.6, ball: tt.ball - 0.1, cta: tt.cta - 0.3, nw: tt.new - 0.2, end: tt.end - 0.3 };
  const SHOT = 1.4;
  const fx = transitions([[SHOT, 'flash', 0.2], [T.raise, 'black', 0.5], [T.climb, 'black', 0.4], [T.meet, 'black', 0.4], [T.ball, 'black', 0.4], [T.cta, 'black', 0.3], [T.end, 'black', 0.4]]);
  const SFX = [[SHOT, 'shoot', 0], [tt.lantern, 'bell', 0], [tt.cta, 'bell', 0], [END - 1.3, 'end', 0]];

  const hs = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 0 && s.slot?.line === 'front' && s.slot.d === 0 && !s.wounded);
  // rovný kus zákopu Hegemonie s co nejvíc skutečnými vojáky vedle sebe (jiný začátek než Day 44)
  const score = (a) => hs.filter((q) => q.y === a.y && Math.abs(q.x - a.x) < 110).length - soldiers.filter((q) => q.onWire && Math.hypot(q.x - a.x, q.y - a.y) < 200).length;
  const hero = hs.reduce((b, s) => { const n = score(s); return n > b[1] ? [s, n] : b; }, [hs[0], -99])[0], PX = hero.x, PY = hero.y;
  const fight = await makeFight({ anims, soldiers, tex }), S = await makeXmasScenes(), K = 'hegemony';
  fight.puppet({ x: PX, y: PY, from: 0, to: END + 1, keys: [{ t0: 0, key: K, anim: 'idle', dir: 'south', fps: 4, loop: true }, { t0: SHOT - 0.35, key: K, anim: 'fire', dir: 'south', fps: 9 }, { t0: SHOT + 0.9, key: K, anim: 'idle', dir: 'south', fps: 4, loop: true }] });

  life.debug.quiet?.(true);
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `<canvas id="xm-snow" width="135" height="240"></canvas><div class="xm-t" id="xm-1"><div class="s">COMMENT</div><div class="a">CHRISTMAS</div><div class="s">YOUR SOLDIER CLIMBS OUT</div></div><div class="xm-t" id="xm-2"><div class="s">NEW HERE? COMMENT</div><div class="m">HEGEMONY <i>CHRISTMAS</i></div><div class="s">OR</div><div class="m">CONCORD <i>CHRISTMAS</i></div></div><div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  S.art.id = 'xm-art'; root.prepend(S.art);
  const paint = fxLayers(root), $ = (s) => root.querySelector(s), game = document.querySelector('canvas:not(#xm-art):not(#xm-snow):not(#xm-night)'), sg = $('#xm-snow').getContext('2d');
  const night = document.createElement('canvas'); night.id = 'xm-night'; night.width = 135; night.height = 240; document.body.insertBefore(night, root);
  const ng = night.getContext('2d'), NC = ['#2c3854', '#3d4e70', '#5d6d88', '#929aa8', '#c8bba4', '#f0dfbc'], BY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  for (let y = 0; y < 240; y++) for (let x = 0; x < 135; x++) { const d = Math.hypot((x - 67) / 78, (y - 120) / 90), v = clamp01(1.18 - d) * 4.99, i = Math.floor(v); ng.fillStyle = NC[Math.min(5, i + (v - i > (BY[y & 3][x & 3] + 0.5) / 16 ? 1 : 0))]; ng.fillRect(x, y, 1, 1); }
  const rnd = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }, flakes = [...Array(80).keys()].map((n) => [rnd(n) * 135, rnd(n + 99) * 240, 12 + rnd(n + 7) * 18, rnd(n + 55)]);
  let hidden = [];
  window.__reelPost = () => {
    for (const o of hidden) o.visible = true; hidden = [];
    const hide = (o) => { if (o && o.visible) { o.visible = false; hidden.push(o); } }, fr = window.__front;
    for (const q of soldiers) { if (!q.sprite) continue; const dx = q.sprite.x - PX, dy = q.sprite.y - PY; if (Math.abs(dx) < 30 && dy > -30 && dy < 30) { hide(q.sprite); hide(q.dogSprite); } }
    hide(hero.sprite); hide(hero.dogSprite); hide(fr?.orderFx?.flash);
    for (const pl of fr?.planeFx?.planes || []) { hide(pl.body); hide(pl.shadow); }
  };
  const u = (t, a, b) => clamp01((t - a) / (b - a));
  function frame(t) {
    fight.update(t);
    const f = fx(t), G = window.__front?.truceFx?.groups || [], match = G.filter((q) => q.kind === 'match')[1] || { x: PX, y: PY + 120 }, chat = G.find((q) => q.kind === 'music') || match, chat2 = G.filter((q) => q.kind === 'chat')[1] || chat;
    let Z = null;
    if (t >= T.raise && t < T.climb) { S.raise(t - T.raise); Z = [1.06 + 0.14 * ease(u(t, T.raise, T.climb)), 67, 108]; }
    else if (t >= T.climb && t < T.meet) { S.climb(t - T.climb); Z = [1.2, 67, 146 - 30 * ease(u(t, T.climb + 0.6, T.meet))]; }
    else if (t >= T.meet && t < T.ball) { S.meet(t - T.meet); Z = [1.1 + 0.25 * ease(u(t, T.meet, T.ball)), 67, 146]; }
    const film = !!Z; S.art.style.opacity = film ? 1 : 0;
    if (film) { const lim = (Z[0] - 1) * 50, cl = (v) => Math.max(-lim, Math.min(lim, v)); S.art.style.transform = `translate(${cl((67.5 - Z[1]) / 135 * 100 * Z[0]).toFixed(2)}%, ${cl((112 - Z[2]) / 240 * 100 * Z[0]).toFixed(2)}%) scale(${Z[0].toFixed(3)})`; }
    let x = PX, y = PY + 10, z = 5.4 + 0.6 * u(t, 0, T.raise), br = 1.12;
    if (t >= T.ball && t < T.cta) { x = match.x + clamp01(0.5 + ((match.ball?.x ?? match.x) - match.x) / 100) * 16 - 8; y = match.y - 8; z = 7 + 0.4 * ease(u(t, T.ball, T.cta)); br = 1.02; }
    else if (t >= T.cta && t < T.nw) { x = chat.x; y = chat.y - 26; z = 6.2 - 0.6 * ease(u(t, T.cta, T.nw)); br = 1.02; }
    else if (t >= T.nw && t < T.end) { x = chat2.x; y = chat2.y - 26; z = 5.8 - 0.5 * ease(u(t, T.nw, T.end)); br = 1.02; }
    else if (t >= T.end) { z = 5.6 - 0.8 * ease(u(t, T.end, END)); }
    // mapa se kreslí po dlaždicích: za filmovými scénami už kamera stojí na příštích místech
    if (film) { const q = t < T.climb ? chat : t < T.meet ? chat2 : match; x = q.x; y = q.y - 16; z = 5; }
    if (t > END - 1.3) br *= 1 - 0.68 * clamp01((t - END + 1.3) / 0.25);
    night.style.opacity = film ? 0 : 1; cam.set(x, y, z / 2); // natáčí se na plátně 540×960
    if (game) game.style.filter = `sepia(0.08) hue-rotate(-10deg) brightness(${br.toFixed(2)}) contrast(1.1) saturate(0.9)`;
    sg.clearRect(0, 0, 135, 240);
    if (!film) for (const [x0, y0, sp, r] of flakes) { const s = r > 0.85 ? 2 : 1; sg.fillStyle = r > 0.6 ? '#e3e8ec' : '#aeb9c4'; sg.fillRect(Math.floor((x0 + Math.sin(t * 0.9 + r * 9) * 4 - t * 3 + 1350) % 135), Math.floor((y0 + t * sp) % 240), s, s); }
    $('#xm-snow').style.opacity = film ? 0 : 1;
    paint({ ...f, black: Math.max(f.black, t > END - 0.5 ? clamp01((t - END + 0.5) / 0.45) : 0) }, 0);
    $('#xm-1').style.opacity = Math.min(ease(u(t, tt.cta + 0.4, tt.cta + 0.8)), clamp01((T.nw + 0.1 - t) / 0.2));
    $('#xm-2').style.opacity = Math.min(ease(u(t, T.nw + 0.15, T.nw + 0.5)), clamp01((T.end - 0.1 - t) / 0.2));
    const logo = t >= END - 1.2, big = $('#rd-big'); big.style.opacity = logo ? Math.min(1, (t - END + 1.2) / 0.3) : 0;
    if (logo && !big.dataset.on) { big.dataset.on = 1; big.className = 'logo'; big.innerHTML = '<span>MUD <i>AND</i> IRON</span>'; }
    const s = sub(t), se = $('#rd-sub');
    if (s && !logo && t >= 0.3) { se.style.opacity = 1; const hi = t >= T.climb && t < T.meet; se.style.top = hi ? '17%' : 'auto'; se.style.bottom = hi ? 'auto' : '21%'; /* u žebříku nahoře, ať je vidět odložená puška */ if (se.dataset.text !== s) { se.dataset.text = s; se.innerHTML = `<span>${s}</span>`; } } else se.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt, T };
}
