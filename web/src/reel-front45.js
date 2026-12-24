// Vánoční Day reel Day 45 (24. 12. 2026): poslední výstřel → lucerny → kopaná → zpěv → přejezd → medici Edmund a Walter (skuteční hráči) → společný pohřeb
// → pole křížů → všichni na frontě → smrk, poděkování a přání. Mapa hry (truce-fx.js) střídá nové kreslené scény (cinema-d45.js).
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, dayTitle, clamp01, ease } from './reel-kit.js';
import { makeFight } from './fight-fx.js';
import { makeD45Scenes } from './cinema-d45.js';
import script from '../../marketing/reels/front45.script.json';
import data from '../../marketing/reels/front45.data.json';

const files = import.meta.glob('../../marketing/reels/front45.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
#d5-art, #d5-snow { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; }
#rd-sub span { display: inline-block; text-wrap: balance; }
.d5-n { position: absolute; left: 0; right: 0; display: flex; justify-content: space-between; padding: 14px 30px; background: linear-gradient(180deg, rgba(14,13,12,0), rgba(14,13,12,0.66) 20%, rgba(14,13,12,0.66) 80%, rgba(14,13,12,0)); opacity: 0; font-family: 'Silkscreen', monospace; text-align: center; text-shadow: 3px 3px 0 #0e0d0c; } .d5-n div { width: 47%; } .d5-n b { display: block; font-weight: 400; font-size: 25px; color: #e3d9c3; } .d5-n span { font-size: 17px; color: #d98f3f; }
.d5-t { position: absolute; left: 0; right: 0; top: 16%; text-align: center; font-family: 'Silkscreen', monospace; opacity: 0; background: linear-gradient(180deg, rgba(14,13,12,0), rgba(14,13,12,0.82) 18%, rgba(14,13,12,0.82) 82%, rgba(14,13,12,0)); padding: 24px 0; text-shadow: 3px 3px 0 #0e0d0c; }
.d5-t .s { font-size: 25px; color: #e3d9c3; line-height: 1.3; } .d5-t .a { font-size: 50px; line-height: 1.15; color: #d98f3f; } .d5-t .m { font-size: 36px; line-height: 1.25; color: #e3d9c3; } .d5-t .m i { font-style: normal; color: #d98f3f; }
#d5-night { position: fixed; z-index: 1; pointer-events: none; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; mix-blend-mode: multiply; }
`;

export async function startDay45Reel({ cam, life, soldiers, tex, anims }) {
  let vo = files['../../marketing/reels/front45.vo.json'];
  if (!vo) { let c = 0; vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) }; vo.seconds = c + 3.2; }
  const C = cues(vo), END = vo.seconds, tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])])), sub = subtitles(vo);
  const T = { lights: tt.quiet - 0.2, ball: tt.ball - 0.2, song: tt.song - 0.2, out: tt.out - 0.2, medics: tt.medics - 0.3, rites: tt.rites - 0.3, field: tt.minute - 0.2, here: tt.here - 0.2, tree: tt.thanks - 0.4 };
  T.kick = T.ball + (T.song - T.ball) * 0.5;
  const LAST = 1.7; // poslední výstřel
  const fx = transitions([[LAST, 'flash', 0.15], [T.lights, 'black', 0.6], [T.ball, 'black', 0.4], [T.kick, 'black', 0.2], [T.song, 'black', 0.3], [T.out, 'black', 0.3], [T.medics, 'black', 0.6], [T.rites, 'black', 0.6], [T.field, 'black', 0.4], [T.here, 'black', 0.5], [T.tree, 'black', 0.7]]);
  const SFX = [[LAST, 'shoot', 0], [tt.rites, 'bell', 0], [tt.names, 'bell', 0], [END - 1.3, 'end', 0]];
  const G = window.__front.truceFx.groups;

  // hrdina úvodu: kus zákopu s nejvíc skutečnými vojáky vedle sebe a daleko od skupinek venku
  const pickHero = (f) => {
    const hs = soldiers.filter((s) => !s.vacant && s.handle && s.faction === f && s.slot?.line === 'front' && s.slot.d === (f ? 4 : 0) && !s.wounded && !s.onWire);
    const score = (a) => hs.filter((q) => q.y === a.y && Math.abs(q.x - a.x) < 110).length - 3 * G.filter((q) => Math.hypot(q.x - a.x, q.y - a.y) < 190).length;
    return hs.reduce((b, s) => { const n = score(s); return n > b[1] ? [s, n] : b; }, [hs[0], -99])[0];
  };
  const h = pickHero(1), fight = await makeFight({ anims, soldiers, tex }), S = await makeD45Scenes();
  fight.puppet({ x: h.x, y: h.y, from: 0, to: T.lights + 0.2, keys: [{ t0: 0, key: 'concord', anim: 'idle', dir: 'north', fps: 4, loop: true }, { t0: LAST - 0.3, key: 'concord', anim: 'fire', dir: 'north', fps: 9 }, { t0: LAST + 0.9, key: 'concord', anim: 'idle', dir: 'north', fps: 4, loop: true }] });

  life.debug.quiet?.(true);
  cam.set(h.x, h.y + 46, 2.5); // první záběr se načte hned, aby video nezačalo prázdnou mapou
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `<canvas id="d5-snow" width="135" height="240"></canvas>
<div class="d5-n" id="d5-pair" style="top:17%"><div><b>EDMUND<br>DOMINICKG</b><span style="font-size:20px">HEGEMONY<br>5TH OF THE FAMILY</span></div><div><b>WALTER<br>BENIIIOZ</b><span style="font-size:20px">CONCORD<br>5TH OF THE FAMILY</span></div></div>
<div class="d5-t" id="d5-fall"><div class="a">${data.fallenTotal.toLocaleString('en-US')}</div><div class="s">SOLDIERS FALLEN</div></div>
<div class="d5-n" id="d5-army" style="top:17%"><div><b>HEGEMONY</b><span style="font-size:44px">${data.army[0].toLocaleString('en-US')}</span></div><div><b>CONCORD</b><span style="font-size:44px">${data.army[1].toLocaleString('en-US')}</span></div></div>
<div class="d5-t" id="d5-ty"><div class="a">THANK YOU</div></div><div class="d5-t" id="d5-hh"><div class="a">HAPPY<br>HOLIDAYS</div><div class="s">FROM BOTH SIDES OF THE WIRE</div></div><div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  S.art.id = 'd5-art'; root.prepend(S.art);
  const day = dayTitle(root), paint = fxLayers(root), $ = (s) => root.querySelector(s), game = document.querySelector('canvas:not(#d5-art):not(#d5-snow):not(#d5-night)'), sg = $('#d5-snow').getContext('2d');
  // večerní světlo: po stupních s ditheringem, uprostřed teplé (světlejší než u prvního reelu, ať je vidět, co dělají)
  const night = document.createElement('canvas'); night.id = 'd5-night'; night.width = 135; night.height = 240; document.body.insertBefore(night, root);
  const ng = night.getContext('2d'), NC = ['#4d5c80', '#667692', '#8a94a8', '#b4b2ae', '#dccbab', '#f6e8cb'], BY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  for (let y = 0; y < 240; y++) for (let x = 0; x < 135; x++) { const d = Math.hypot((x - 67) / 92, (y - 120) / 104), v = clamp01(1.25 - d) * 4.99, i = Math.floor(v); ng.fillStyle = NC[Math.min(5, i + (v - i > (BY[y & 3][x & 3] + 0.5) / 16 ? 1 : 0))]; ng.fillRect(x, y, 1, 1); }
  const rnd = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }, flakes = [...Array(80).keys()].map((n) => [rnd(n) * 135, rnd(n + 99) * 240, 12 + rnd(n + 7) * 18, rnd(n + 55)]);
  let hidden = [], now = 0;
  window.__reelPost = () => {
    for (const o of hidden) o.visible = true; hidden = [];
    const hide = (o) => { if (o && o.visible) { o.visible = false; hidden.push(o); } }, fr = window.__front;
    if (now < T.lights + 0.2) { hide(h.sprite); hide(h.dogSprite); for (const q of soldiers) if (q !== h && q.sprite && Math.abs(q.sprite.x - h.x) < 15 && Math.abs(q.sprite.y - h.y) < 30) { hide(q.sprite); hide(q.dogSprite); } }
    hide(fr?.orderFx?.flash);
    for (const pl of fr?.planeFx?.planes || []) { hide(pl.body); hide(pl.shadow); }
  };
  // skupinky do záběru: zápas s nejvíc skutečnými hráči, pohřeb a harmonika co nejblíž
  const real = (g) => window.__front.truceFx.actors.filter((a) => a.g === g && a.s).length, kind = (k) => G.filter((q) => q.kind === k).sort((a, b) => real(b) - real(a));
  const match = kind('match')[0], music = kind('music')[0], rites = kind('rites')[0];
  // přejezd: nejhustší kus země nikoho (co nejvíc lidí venku najednou)
  const acts = window.__front.truceFx.actors, near = (g) => acts.filter((a) => Math.abs(a.hx - g.x) < 230 && Math.abs(a.hy - g.y) < 75), wide = G.filter((g) => g !== match && Math.abs(g.x - match.x) > 200).reduce((b, g) => (near(g).length > near(b).length ? g : b)), wy = near(wide).reduce((q, a) => q + a.hy, 0) / near(wide).length;
  const u = (t, a, b) => clamp01((t - a) / (b - a));
  function frame(t) {
    now = t; fight.update(t);
    // kreslené scény: [začátek, konec, kresli, přiblížení od–do, střed]
    let Z = null;
    if (t >= T.lights && t < T.ball) { S.lights(t - T.lights); Z = [1.0 + 0.22 * ease(u(t, T.lights, T.ball)), 70, 136]; }
    else if (t >= T.kick && t < T.song) { S.ball(t - T.kick); Z = [1.14 + 0.06 * u(t, T.kick, T.song), 67, 122]; }
    else if (t >= T.medics && t < T.rites) { S.mug(t - T.medics); Z = [1.05 + 0.3 * ease(u(t, T.medics, T.rites)), 67, 136]; }
    else if (t >= T.field && t < T.here) { S.graves(t - T.field); Z = [1.5 - 0.5 * ease(u(t, T.field + 1.2, T.here - 1)), 67, 144]; }
    else if (t >= T.tree) { S.tree(t - T.tree, tt.end - T.tree); Z = [1.32 - 0.3 * ease(u(t, T.tree, END - 1.5)), 67, 138]; }
    const film = !!Z; S.art.style.opacity = film ? 1 : 0;
    if (film) { const lim = (Z[0] - 1) * 50, cl = (v) => Math.max(-lim, Math.min(lim, v)); S.art.style.transform = `translate(${cl((67.5 - Z[1]) / 135 * 100 * Z[0]).toFixed(3)}%, ${cl((120 - Z[2]) / 240 * 100 * Z[0]).toFixed(3)}%) scale(${Z[0].toFixed(4)})`; S.art.style.filter = t > END - 1.3 ? `brightness(${(1 - 0.68 * clamp01((t - END + 1.3) / 0.25)).toFixed(2)})` : ''; }
    night.style.opacity = film ? 0 : 1;
    let x = match.x, y = match.y - 20, z = 5, br = 1.08;
    if (t < T.lights) { x = h.x; y = h.y + 46; z = 5 + 1.2 * ease(u(t, 0, T.lights)); br = 0.86; }
    else if (t < T.kick) { x = match.x + clamp01(0.5 + ((match.ball?.x ?? match.x) - match.x) / 100) * 16 - 8; y = match.y - 14; z = 5.4 + 1.2 * ease(u(t, T.ball, T.kick)); }
    else if (t < T.out) { x = music.x; y = music.y - 14; z = 6.6 + 1.0 * ease(u(t, T.song, T.out)); }
    else if (t < T.medics) { x = wide.x - 130 + 260 * ease(u(t, T.out, T.medics)); y = wy - 14; z = 4.4; }
    else if (t < T.field) { x = rites.x; y = rites.y - 6; z = 6.6 + 1.1 * ease(u(t, T.rites, T.field)); }
    else { const q = ease(u(t, T.here, T.tree)); x = wide.x + 60; y = wy; z = 3.4 * Math.pow(0.9 / 3.4, q); br = 1.15; }
    cam.set(x, y, z / 2); // natáčí se na plátně 540×960
    if (game) game.style.filter = `sepia(0.06) brightness(${br.toFixed(2)}) contrast(1.08) saturate(0.98)`;
    sg.clearRect(0, 0, 135, 240);
    if (!film) for (const [x0, y0, sp, r] of flakes) { const s = r > 0.85 ? 2 : 1; sg.fillStyle = r > 0.6 ? '#e3e8ec' : '#aeb9c4'; sg.fillRect(Math.floor((x0 + Math.sin(t * 0.9 + r * 9) * 4 - t * 3 + 1350) % 135), Math.floor((y0 + t * sp) % 240), s, s); }
    const f = fx(t); paint({ ...f, black: Math.max(f.black, t > END - 0.4 ? clamp01((t - END + 0.4) / 0.35) : 0) }, 0);
    day(t, { n: 45, sub: 'the guns went quiet', from: 0.05, to: T.lights - 0.05 });
    const show = (id, a, b) => { $(id).style.opacity = Math.min(ease(u(t, a, a + 0.5)), clamp01((b - t) / 0.3)); };
    show('#d5-pair', tt.medics + 0.3, T.rites - 0.3); show('#d5-fall', tt.names + 0.3, T.here - 0.3); show('#d5-army', tt.here + 0.3, T.tree - 0.3); show('#d5-ty', tt.thanks + 0.1, tt.end - 0.2); show('#d5-hh', tt.end + 0.1, END - 1.25);
    const logo = t >= END - 1.2, big = $('#rd-big'); big.style.opacity = logo ? Math.min(1, (t - END + 1.2) / 0.3) : 0;
    if (logo && !big.dataset.on) { big.dataset.on = 1; big.className = 'logo'; big.innerHTML = '<span>MUD <i>AND</i> IRON</span>'; }
    const s = sub(t), se = $('#rd-sub');
    if (s && !logo && t >= 0.3) { se.style.opacity = 1; se.style.top = 'auto'; se.style.bottom = '21%'; if (se.dataset.text !== s) { se.dataset.text = s; se.innerHTML = `<span>${s}</span>`; } } else se.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt, T, info: { match: real(match), music: real(music), rites: real(rites), wide: near(wide).length, hero: h.handle, T, tt, END } };
}
