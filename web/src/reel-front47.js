// Day reel Day 47 (26. 12. 2026): poslední den klidu → zápas u rozbitého mostu → osádky tanků → čísla dne → Edmund a Walter si zapíšou adresy → píšťalky → Edmund se otočí → prázdné hřiště.
// Mapa hry (truce-fx.js, kdo byl venku = front47.data.json outHandles) střídá nové kreslené scény (cinema-d47.js).
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, dayTitle, clamp01, ease } from './reel-kit.js';
import { makeD47Scenes } from './cinema-d47.js';
import script from '../../marketing/reels/front47.script.json';
import data from '../../marketing/reels/front47.data.json';

const files = import.meta.glob('../../marketing/reels/front47.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
#d7-art, #d7-snow { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; }
#rd-sub span { display: inline-block; text-wrap: balance; } #rd-sub.q span { color: #f6cf86; }
.d7-t { position: absolute; left: 0; right: 0; top: 16%; text-align: center; font-family: 'Silkscreen', monospace; opacity: 0; background: linear-gradient(180deg, rgba(14,13,12,0), rgba(14,13,12,0.82) 18%, rgba(14,13,12,0.82) 82%, rgba(14,13,12,0)); padding: 24px 0; text-shadow: 3px 3px 0 #0e0d0c; }
.d7-t .s { font-size: 25px; color: #e3d9c3; line-height: 1.3; } .d7-t .a { font-size: 50px; line-height: 1.15; color: #d98f3f; } .d7-t .p { display: flex; justify-content: center; gap: 44px; font-size: 20px; color: #e3d9c3; margin-top: 8px; } .d7-t .p b { display: block; font-weight: 400; font-size: 32px; color: #d98f3f; }
.d7-o { position: absolute; width: 43%; box-sizing: border-box; padding: 15px 16px 13px; background: #d8cba8; border: 5px solid #0e0d0c; box-shadow: inset 0 0 0 4px #b9a87e, 8px 8px 0 rgba(14,13,12,0.55); color: #1c1a17; font-family: 'Silkscreen', monospace; text-align: center; opacity: 0; }
.d7-o .k { font-size: 25px !important; margin-top: 4px; color: #7a2f22 !important; } .d7-o .h { font-size: 21px; line-height: 1.12; margin: 6px 0; } .d7-o .f { font-size: 16px; color: #4a4030; }
#d7-night { position: fixed; z-index: 1; pointer-events: none; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; mix-blend-mode: multiply; }
`;

export async function startDay47Reel({ cam, life }) {
  let vo = files['../../marketing/reels/front47.vo.json'];
  if (!vo) { let c = 0; vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text[0] === '~' ? +text.slice(1) : text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) }; vo.seconds = c + 3.2; }
  const C = cues(vo), END = vo.seconds, tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])])), sub = subtitles({ ...vo, lines: vo.lines.filter((l) => l[2][0] !== '~') });
  const T = { match: tt.match - 0.25, tanks: tt.tanks - 0.25, out: tt.out - 0.2, pair: tt.pair - 0.4, whistle: tt.whistle - 0.4, back: tt.back - 0.4, army: tt.army - 0.5 };
  T.tank2 = T.tanks + (T.out - T.tanks) * 0.5;
  const fx = transitions([[T.match, 'black', 0.4], [T.tanks, 'black', 0.3], [T.tank2, 'black', 0.2], [T.out, 'black', 0.3], [T.pair, 'black', 0.6], [T.whistle, 'black', 0.4], [T.back, 'black', 0.5], [T.army, 'black', 0.7]]);
  const SFX = [[END - 1.3, 'end', 0]];
  const G = window.__front.truceFx.groups;
  const S = await makeD47Scenes();

  life.debug.quiet?.(true);
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  const N = (n) => n.toLocaleString('en-US');
  root.innerHTML = `<canvas id="d7-snow" width="135" height="240"></canvas>
<div class="d7-o" id="d7-o1" style="left:5%;top:14.5%"><div class="h">${data.pair[1].name.toUpperCase().replace(' ', '<br>')}</div><div class="k">${data.pair[1].address.toUpperCase()}</div></div>
<div class="d7-o" id="d7-o2" style="right:5%;top:14.5%"><div class="h">${data.pair[0].name.toUpperCase().replace(' ', '<br>')}</div><div class="k">${data.pair[0].address.toUpperCase()}</div></div>
<div class="d7-t" id="d7-out"><div class="a">${N(data.out[0] + data.out[1])}</div><div class="s">OUT PAST THE WIRE</div><div class="p"><div>HEGEMONY<b>${N(data.out[0])}</b></div><div>CONCORD<b>${N(data.out[1])}</b></div></div></div>
<div class="d7-t" id="d7-shot"><div class="p" style="margin:0;gap:70px;font-size:24px"><div><b style="font-size:50px">${data.hit}</b>HIT</div><div><b style="font-size:50px">${data.fallen}</b>FALLEN</div></div></div>
<div class="d7-t" id="d7-army"><div class="a">${N(data.army[0] + data.army[1])}</div><div class="s">AT THE FRONT</div><div class="p"><div>HEGEMONY<b>${N(data.army[0])}</b></div><div>CONCORD<b>${N(data.army[1])}</b></div></div></div>
<div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  S.art.id = 'd7-art'; root.prepend(S.art);
  const day = dayTitle(root), paint = fxLayers(root), $ = (s) => root.querySelector(s), game = document.querySelector('canvas:not(#d7-art):not(#d7-snow):not(#d7-night)'), sg = $('#d7-snow').getContext('2d');
  // světlo nad mapou: ráno studené a jasné, na konci večerní; po stupních s ditheringem
  const night = document.createElement('canvas'); night.id = 'd7-night'; night.width = 135; night.height = 240; document.body.insertBefore(night, root);
  const ng = night.getContext('2d'), BY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], MORN = ['#8a94a8', '#a4acb4', '#c3cad0', '#dde2e4', '#eef0ee', '#ffffff'], EVE = ['#4d5c80', '#667692', '#8a94a8', '#b4b2ae', '#dccbab', '#f6e8cb'];
  let light = null; const setLight = (NC) => { if (light === NC) return; light = NC; for (let y = 0; y < 240; y++) for (let x = 0; x < 135; x++) { const d = Math.hypot((x - 67) / 92, (y - 120) / 104), v = clamp01(1.3 - d) * 4.99, i = Math.floor(v); ng.fillStyle = NC[Math.min(5, i + (v - i > (BY[y & 3][x & 3] + 0.5) / 16 ? 1 : 0))]; ng.fillRect(x, y, 1, 1); } };
  const rnd = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }, flakes = [...Array(70).keys()].map((n) => [rnd(n) * 135, rnd(n + 99) * 240, 10 + rnd(n + 7) * 15, rnd(n + 55)]);
  let hidden = [], now = 0;
  window.__reelPost = () => {
    for (const o of hidden) o.visible = true; hidden = [];
    const hide = (o) => { if (o && o.visible) { o.visible = false; hidden.push(o); } }, fr = window.__front;
    hide(fr?.orderFx?.flash);
    for (const pl of fr?.planeFx?.planes || []) { hide(pl.body); hide(pl.shadow); }
  };
  // záběry venku: nejhustší místa země nikoho; první blízko (kdo vyšel), druhý přejezd na jiném místě
  const acts = window.__front.truceFx.actors, near = (g) => acts.filter((a) => Math.abs(a.hx - g.x) < 200 && Math.abs(a.hy - g.y) < 75), best = [...G].sort((a, b) => near(b).length - near(a).length), one = best[0], two = best.find((g) => Math.abs(g.x - one.x) > 480) || best[1], my = (g) => near(g).reduce((q, a) => q + a.hy, 0) / Math.max(1, near(g).length), y1 = my(one), y2 = my(two);
  const real = (g) => acts.filter((a) => a.g === g && a.s).length, game1 = G.filter((g) => g.kind === 'match').sort((a, b) => near(b).length - near(a).length)[0];
  cam.set(game1.x, game1.y + 44, 2);
  const u = (t, a, b) => clamp01((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
  function frame(t) {
    now = t;
    let Z = null; // kreslené scény: přiblížení a střed
    if (t >= T.match && t < T.tanks) { S.match(t - T.match - Math.max(0, T.tanks - T.match - 6.4)); Z = [1.0 + 0.16 * ease(u(t, T.match, T.tanks - 1)), 67, 134]; }
    else if (t >= T.tanks && t < T.out) { const two = t >= T.tank2, a = two ? T.tank2 : T.tanks, b = two ? T.out : T.tank2; S.tanks(t - a + (two ? 3 : 0), two ? 1 : 0); Z = [1.18 + 0.14 * ease(u(t, a, b)), 67, 142]; }
    else if (t >= T.pair && t < T.whistle) { S.pair(t - T.pair); Z = [1.2 + 0.4 * ease(u(t, T.pair, T.whistle)), 67, 142]; }
    else if (t >= T.whistle && t < T.back) { S.whistle(t - T.whistle, tt.back - T.whistle - 1.9); Z = [1.24 - 0.1 * ease(u(t, T.whistle, T.back)), 67, 142]; }
    else if (t >= T.back && t < T.army) { S.wave(t - T.back, tt.back - T.back + 1.5, tt.wave - T.back - 0.3); Z = [1.36 - 0.12 * ease(u(t, T.back, T.army)), 67, 146]; }
    else if (t >= T.army) { S.empty(t - T.army, tt.end - T.army - 1.6); Z = [1.06 + 0.42 * ease(u(t, T.army, END - 1)), 67, 128]; }
    const film = !!Z; S.art.style.opacity = film ? 1 : 0;
    if (film) { const lim = (Z[0] - 1) * 50, cl = (v) => Math.max(-lim, Math.min(lim, v)); S.art.style.filter = t > END - 1.3 ? `brightness(${(1 - 0.6 * clamp01((t - END + 1.3) / 0.25)).toFixed(2)})` : ''; S.art.style.transform = `translate(${cl((67.5 - Z[1]) / 135 * 100 * Z[0]).toFixed(3)}%, ${cl((120 - Z[2]) / 240 * 100 * Z[0]).toFixed(3)}%) scale(${Z[0].toFixed(4)})`; }
    setLight(MORN); night.style.opacity = film ? 0 : 1;
    let x, y, z, br = 1.04;
    if (t < T.match) { x = game1.x; y = game1.y + 44; z = 4 + 1.3 * ease(u(t, 0, T.match)); }
    else { x = two.x - 120 + 240 * ease(u(t, T.out, T.pair)); y = y2 - 12; z = 4.4; }
    cam.set(x, y, z / 2); // natáčí se na plátně 540×960
    if (game) game.style.filter = `brightness(${(br * (t > END - 1.3 ? 1 - 0.6 * clamp01((t - END + 1.3) / 0.25) : 1)).toFixed(2)}) contrast(1.06) saturate(0.98)`;
    sg.clearRect(0, 0, 135, 240);
    if (!film) for (const [x0, y0, sp, r] of flakes) { const s = r > 0.85 ? 2 : 1; sg.fillStyle = r > 0.6 ? '#e3e8ec' : '#aeb9c4'; sg.fillRect(Math.floor((x0 + Math.sin(t * 0.9 + r * 9) * 4 - t * 3 + 1350) % 135), Math.floor((y0 + t * sp) % 240), s, s); }
    const f = fx(t); paint({ ...f, black: Math.max(f.black, t > END - 0.4 ? clamp01((t - END + 0.4) / 0.35) : 0) }, 0);
    day(t, { n: data.label, sub: 'the last quiet day', from: 0.05, to: T.match - 0.1 });
    const show = (id, a, b) => { $(id).style.opacity = Math.min(ease(u(t, a, a + 0.5)), clamp01((b - t) / 0.3)); };
    const notice = (id, a, b, r) => { const k = ease(u(t, a, a + 0.28)), o = t < a ? 0 : clamp01((b - t) / 0.25), e = $(id); e.style.opacity = o * Math.min(1, k * 2); e.style.transform = `rotate(${r}deg) scale(${(1.25 - 0.25 * k).toFixed(3)})`; };
    const oe = T.whistle - 0.2; notice('#d7-o1', tt.address + 0.1, oe, -2.5); notice('#d7-o2', tt.address + 0.8, oe, 2);
    const mid = tt.out + (T.pair - tt.out) * 0.46; show('#d7-out', tt.out + 0.2, mid); show('#d7-shot', mid + 0.1, T.pair - 0.3); show('#d7-army', tt.army + 0.3, tt.end - 0.2);
    const logo = t >= END - 1.2, big = $('#rd-big'); big.style.opacity = logo ? Math.min(1, (t - END + 1.2) / 0.3) : 0;
    if (logo && !big.dataset.on) { big.dataset.on = 1; big.className = 'logo'; big.innerHTML = '<span>MUD <i>AND</i> IRON</span>'; }
    const s = sub(t), se = $('#rd-sub'); se.classList.toggle('q', t >= tt.corporal - 0.05 && t < T.back);
    if (s && !logo && t >= 0.3) { se.style.opacity = 1; se.style.top = 'auto'; se.style.bottom = '21%'; if (se.dataset.text !== s) { se.dataset.text = s; se.innerHTML = `<span>${s.replace(/\w+-\w+/g, '<i style="font-style:normal;white-space:nowrap">$&</i>')}</span>`; } } else se.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt, T, info: { kinds: G.map((g) => g.kind + near(g).length), real: G.map(real), T, tt, END } };
}
