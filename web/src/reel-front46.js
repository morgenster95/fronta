// Day reel Day 46 (25. 12. 2026) podle Wrayova článku „Two cooks, one fire“: tiché ráno → rozkazy štábů → všichni venku → kuchaři u Lock No. 7 → důstojník „nikoho nevidí“
// → čísla dne → večerní rozhovor s mladým vojínem u ohně → všichni na frontě. Mapa hry (truce-fx.js) střídá nové kreslené scény (cinema-d46.js).
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, dayTitle, clamp01, ease } from './reel-kit.js';
import { makeFight } from './fight-fx.js';
import { makeD46Scenes } from './cinema-d46.js';
import script from '../../marketing/reels/front46.script.json';
import data from '../../marketing/reels/front46.data.json';

const files = import.meta.glob('../../marketing/reels/front46.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
#d6-art, #d6-snow { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; }
#rd-sub span { display: inline-block; text-wrap: balance; } #rd-sub.q span { color: #f6cf86; }
.d6-t { position: absolute; left: 0; right: 0; top: 16%; text-align: center; font-family: 'Silkscreen', monospace; opacity: 0; background: linear-gradient(180deg, rgba(14,13,12,0), rgba(14,13,12,0.82) 18%, rgba(14,13,12,0.82) 82%, rgba(14,13,12,0)); padding: 24px 0; text-shadow: 3px 3px 0 #0e0d0c; }
.d6-t .s { font-size: 25px; color: #e3d9c3; line-height: 1.3; } .d6-t .a { font-size: 50px; line-height: 1.15; color: #d98f3f; } .d6-t .p { display: flex; justify-content: center; gap: 44px; font-size: 20px; color: #e3d9c3; margin-top: 8px; } .d6-t .p b { display: block; font-weight: 400; font-size: 32px; color: #d98f3f; }
.d6-o { position: absolute; width: 58%; box-sizing: border-box; padding: 15px 16px 13px; background: #d8cba8; border: 5px solid #0e0d0c; box-shadow: inset 0 0 0 4px #b9a87e, 8px 8px 0 rgba(14,13,12,0.55); color: #1c1a17; font-family: 'Silkscreen', monospace; text-align: center; opacity: 0; }
.d6-o .k { font-size: 17px; color: #7a2f22 !important; } .d6-o .h { font-size: 29px; line-height: 1.12; margin: 6px 0; } .d6-o .f { font-size: 16px; color: #4a4030; }
#d6-night { position: fixed; z-index: 1; pointer-events: none; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; mix-blend-mode: multiply; }
`;

export async function startDay46Reel({ cam, life, soldiers, tex, anims }) {
  let vo = files['../../marketing/reels/front46.vo.json'];
  if (!vo) { let c = 0; vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text[0] === '~' ? +text.slice(1) : text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) }; vo.seconds = c + 3.2; }
  const C = cues(vo), END = vo.seconds, tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])])), sub = subtitles({ ...vo, lines: vo.lines.filter((l) => l[2][0] !== '~') });
  const T = { up: tt.up - 0.2, cooks: tt.cooks - 0.3, officer: tt.officer - 0.3, out: tt.out - 0.2, talk: tt.ask - 0.9, army: tt.army - 0.3 };
  const fx = transitions([[T.up, 'black', 0.3], [T.cooks, 'black', 0.5], [T.officer, 'black', 0.4], [T.out, 'black', 0.3], [T.talk, 'black', 0.8], [T.army, 'black', 0.7]]);
  const SFX = [[END - 1.3, 'end', 0]];
  const G = window.__front.truceFx.groups;

  // hrdina úvodu: kus zákopu Hegemonie s nejvíc skutečnými vojáky vedle sebe
  const hs = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 0 && s.slot?.line === 'front' && s.slot.d === 0 && !s.wounded && !s.onWire);
  const score = (a) => hs.filter((q) => q.y === a.y && Math.abs(q.x - a.x) < 110).length - 3 * G.filter((q) => Math.hypot(q.x - a.x, q.y - a.y) < 150).length;
  const h = hs.reduce((b, s) => { const n = score(s); return n > b[1] ? [s, n] : b; }, [hs[0], -99])[0];
  const fight = await makeFight({ anims, soldiers, tex }), S = await makeD46Scenes();
  fight.puppet({ x: h.x, y: h.y, from: 0, to: T.up + 0.2, keys: [{ t0: 0, key: 'hegemony', anim: 'idle', dir: 'south', fps: 3, loop: true }, { t0: tt.orders - 0.3, key: 'hegemony', anim: 'eat', dir: 'south', fps: 5, loop: true }] });

  life.debug.quiet?.(true);
  cam.set(h.x, h.y + 44, 2.5);
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  const N = (n) => n.toLocaleString('en-US');
  root.innerHTML = `<canvas id="d6-snow" width="135" height="240"></canvas>
<div class="d6-o" id="d6-o1" style="left:6%;top:39.5%"><div class="k">DORNSTEIN</div><div class="h">STAY IN THE TRENCH</div><div class="f">MARSHAL VON BRANDT</div></div>
<div class="d6-o" id="d6-o2" style="right:6%;top:56.5%"><div class="k">ALDERMERE</div><div class="h">NO TALKING TO THE ENEMY</div><div class="f">PRESIDENT HALE</div></div>
<div class="d6-t" id="d6-out"><div class="a">${N(data.out[0] + data.out[1])}</div><div class="s">OUT PAST THE WIRE</div><div class="p"><div>HEGEMONY<b>${N(data.out[0])}</b></div><div>CONCORD<b>${N(data.out[1])}</b></div></div></div>
<div class="d6-t" id="d6-shot"><div class="a">${data.combatHit}</div><div class="s">SHOT TODAY</div><div class="s" style="font-size:20px;margin-top:8px;color:#b9ad92">${data.diedInHospital} DIED IN HOSPITAL</div></div>
<div class="d6-t" id="d6-army"><div class="a">${N(data.army[0] + data.army[1])}</div><div class="s">AT THE FRONT</div><div class="p"><div>HEGEMONY<b>${N(data.army[0])}</b></div><div>CONCORD<b>${N(data.army[1])}</b></div></div></div>
<div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  S.art.id = 'd6-art'; root.prepend(S.art);
  const day = dayTitle(root), paint = fxLayers(root), $ = (s) => root.querySelector(s), game = document.querySelector('canvas:not(#d6-art):not(#d6-snow):not(#d6-night)'), sg = $('#d6-snow').getContext('2d');
  // světlo nad mapou: ráno studené a jasné, na konci večerní; po stupních s ditheringem
  const night = document.createElement('canvas'); night.id = 'd6-night'; night.width = 135; night.height = 240; document.body.insertBefore(night, root);
  const ng = night.getContext('2d'), BY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], MORN = ['#8a94a8', '#a4acb4', '#c3cad0', '#dde2e4', '#eef0ee', '#ffffff'], EVE = ['#4d5c80', '#667692', '#8a94a8', '#b4b2ae', '#dccbab', '#f6e8cb'];
  let light = null; const setLight = (NC) => { if (light === NC) return; light = NC; for (let y = 0; y < 240; y++) for (let x = 0; x < 135; x++) { const d = Math.hypot((x - 67) / 92, (y - 120) / 104), v = clamp01(1.3 - d) * 4.99, i = Math.floor(v); ng.fillStyle = NC[Math.min(5, i + (v - i > (BY[y & 3][x & 3] + 0.5) / 16 ? 1 : 0))]; ng.fillRect(x, y, 1, 1); } };
  const rnd = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }, flakes = [...Array(70).keys()].map((n) => [rnd(n) * 135, rnd(n + 99) * 240, 10 + rnd(n + 7) * 15, rnd(n + 55)]);
  let hidden = [], now = 0;
  window.__reelPost = () => {
    for (const o of hidden) o.visible = true; hidden = [];
    const hide = (o) => { if (o && o.visible) { o.visible = false; hidden.push(o); } }, fr = window.__front;
    if (now < T.up + 0.2) { hide(h.sprite); hide(h.dogSprite); for (const q of soldiers) if (q !== h && q.sprite && Math.abs(q.sprite.x - h.x) < 15 && Math.abs(q.sprite.y - h.y) < 30) { hide(q.sprite); hide(q.dogSprite); } }
    hide(fr?.orderFx?.flash);
    for (const pl of fr?.planeFx?.planes || []) { hide(pl.body); hide(pl.shadow); }
  };
  // záběry venku: nejhustší místa země nikoho; první blízko (kdo vyšel), druhý přejezd na jiném místě
  const acts = window.__front.truceFx.actors, near = (g) => acts.filter((a) => Math.abs(a.hx - g.x) < 200 && Math.abs(a.hy - g.y) < 75), best = [...G].sort((a, b) => near(b).length - near(a).length), one = best[0], two = best.find((g) => Math.abs(g.x - one.x) > 480) || best[1], my = (g) => near(g).reduce((q, a) => q + a.hy, 0) / Math.max(1, near(g).length), y1 = my(one), y2 = my(two);
  const u = (t, a, b) => clamp01((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
  function frame(t) {
    now = t; fight.update(t);
    let Z = null; // kreslené scény: přiblížení a střed
    if (t >= T.cooks && t < T.officer) { S.cooks(t - T.cooks); const b = ease(u(t, tt.bread - 0.6, tt.bread + 0.5)) * (1 - ease(u(t, tt.soup - 0.5, tt.soup + 0.9))); Z = [mix(1.14 + 0.12 * ease(u(t, T.cooks, tt.bread)), 1.75, b), 67, mix(144, 160, b)]; }
    else if (t >= T.officer && t < T.out) { S.officer(t - T.officer, T.out - T.officer); Z = [1.36 - 0.14 * ease(u(t, T.officer, T.out - 0.8)), 67, 150]; }
    else if (t >= T.talk && t < T.army) {
      const q = t - T.talk, L0 = tt.look - 0.1, L1 = tt.good - 0.5, k = u(t, L0, L1), pan = k <= 0 || k >= 1 ? 0 : k < 0.36 ? -72 * ease(k / 0.36) : k < 0.8 ? mix(-72, 72, ease((k - 0.36) / 0.44)) : 72 * (1 - ease((k - 0.8) / 0.2));
      S.talk(q, pan, { ask: tt.ask - T.talk, told: tt.told - T.talk, look: tt.look - T.talk, good: tt.good - T.talk });
      const inn = ease(u(t, T.talk, tt.told)), wide = ease(u(t, L0, L0 + 0.9)) * (1 - ease(u(t, L1 - 0.8, L1 + 0.3))), end = ease(u(t, tt.good, T.army));
      Z = [mix(1.25 + 0.33 * inn + 0.17 * end, 1.3, wide), 67, 130];
    }
    const film = !!Z; S.art.style.opacity = film ? 1 : 0;
    if (film) { const lim = (Z[0] - 1) * 50, cl = (v) => Math.max(-lim, Math.min(lim, v)); S.art.style.transform = `translate(${cl((67.5 - Z[1]) / 135 * 100 * Z[0]).toFixed(3)}%, ${cl((120 - Z[2]) / 240 * 100 * Z[0]).toFixed(3)}%) scale(${Z[0].toFixed(4)})`; }
    setLight(t < T.talk ? MORN : EVE); night.style.opacity = film ? 0 : 1;
    let x, y, z, br = 1.04;
    if (t < T.up) { x = h.x; y = h.y + 44; z = 5 + 1.3 * ease(u(t, 0, T.up)); }
    else if (t < T.cooks) { x = one.x - 26 + 52 * ease(u(t, T.up, T.cooks)); y = y1 - 10; z = 5.4; }
    else if (t < T.talk) { x = two.x - 120 + 240 * ease(u(t, T.out, T.talk)); y = y2 - 12; z = 4.4; }
    else { const q = ease(u(t, T.army, END - 1)); x = one.x; y = y1; z = 3.6 * Math.pow(0.95 / 3.6, q); br = 1.12; }
    cam.set(x, y, z / 2); // natáčí se na plátně 540×960
    if (game) game.style.filter = `brightness(${(br * (t > END - 1.3 ? 1 - 0.6 * clamp01((t - END + 1.3) / 0.25) : 1)).toFixed(2)}) contrast(1.06) saturate(0.98)`;
    sg.clearRect(0, 0, 135, 240);
    if (!film) for (const [x0, y0, sp, r] of flakes) { const s = r > 0.85 ? 2 : 1; sg.fillStyle = r > 0.6 ? '#e3e8ec' : '#aeb9c4'; sg.fillRect(Math.floor((x0 + Math.sin(t * 0.9 + r * 9) * 4 - t * 3 + 1350) % 135), Math.floor((y0 + t * sp) % 240), s, s); }
    const f = fx(t); paint({ ...f, black: Math.max(f.black, t > END - 0.4 ? clamp01((t - END + 0.4) / 0.35) : 0) }, 0);
    day(t, { n: data.label, sub: 'two cooks, one fire', from: 0.05, to: tt.orders - 0.1 });
    const show = (id, a, b) => { $(id).style.opacity = Math.min(ease(u(t, a, a + 0.5)), clamp01((b - t) / 0.3)); };
    const notice = (id, a, b, r) => { const k = ease(u(t, a, a + 0.28)), o = t < a ? 0 : clamp01((b - t) / 0.25), e = $(id); e.style.opacity = o * Math.min(1, k * 2); e.style.transform = `rotate(${r}deg) scale(${(1.25 - 0.25 * k).toFixed(3)})`; };
    const oe = T.up - 0.1, oa = tt.orders + (T.up - tt.orders) * 0.34, ob = tt.orders + (T.up - tt.orders) * 0.6; notice('#d6-o1', oa, oe, -3); notice('#d6-o2', ob, oe, 2.5);
    const mid = tt.out + (T.talk - tt.out) * 0.4; show('#d6-out', tt.out + 0.2, mid); show('#d6-shot', mid + 0.1, T.talk - 0.3); show('#d6-army', tt.army + 0.3, tt.end - 0.1);
    const logo = t >= END - 1.2, big = $('#rd-big'); big.style.opacity = logo ? Math.min(1, (t - END + 1.2) / 0.3) : 0;
    if (logo && !big.dataset.on) { big.dataset.on = 1; big.className = 'logo'; big.innerHTML = '<span>MUD <i>AND</i> IRON</span>'; }
    const s = sub(t), se = $('#rd-sub'); se.classList.toggle('q', t >= tt.good - 0.05 && t < T.army);
    if (s && !logo && t >= 0.3) { se.style.opacity = 1; se.style.top = 'auto'; se.style.bottom = '21%'; if (se.dataset.text !== s) { se.dataset.text = s; se.innerHTML = `<span>${s.replace(/\w+-\w+/g, '<i style="font-style:normal;white-space:nowrap">$&</i>')}</span>`; } } else se.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt, T, info: { hero: h.handle, near: [near(one).length, near(two).length], T, tt, END } };
}
