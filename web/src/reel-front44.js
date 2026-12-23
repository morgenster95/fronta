// Day reel Day 44 (23. 12. 2026), celý filmový: příběh jednoho vojáka patrona, po řadě všechny výhody (War Bonds, Field Post, Officers' Mess, rodová puška).
// Mapa (noc, titulek DAY 44) → sklad a stužka → noviny → zákop se psem → deník a obálka → jídelna → mapa: hvězda a odjezd → výstřel → svítání, nástupce → titulek.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, dayTitle, clamp01, ease } from './reel-kit.js';
import { makeFight } from './fight-fx.js';
import { makeD44Scenes } from './cinema-d44.js';
import script from '../../marketing/reels/front44.script.json';

const files = import.meta.glob('../../marketing/reels/front44.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
#d4-art, #d4-snow { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; opacity: 0; }
#rd-sub span { display: inline-block; text-wrap: balance; }
#d4-tier { position: absolute; left: 0; right: 0; top: 14.5%; display: flex; justify-content: center; align-items: center; gap: 26px; opacity: 0; font-family: 'Silkscreen', monospace; padding: 22px 0; background: linear-gradient(90deg, rgba(14,13,12,0), rgba(14,13,12,0.8) 25%, rgba(14,13,12,0.8) 75%, rgba(14,13,12,0)); }
#d4-tier canvas { width: 75px; height: 115px; image-rendering: pixelated; } #d4-tier b { font-weight: 400; font-size: 46px; color: #e3d9c3; text-shadow: 4px 4px 0 #0e0d0c; }
#d4-title { position: absolute; left: 0; right: 0; top: 16%; text-align: center; font-family: 'Silkscreen', monospace; opacity: 0; background: linear-gradient(180deg, rgba(14,13,12,0), rgba(14,13,12,0.78) 18%, rgba(14,13,12,0.78) 82%, rgba(14,13,12,0)); padding: 44px 0; }
#d4-title .a { font-size: 54px; line-height: 1.15; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; } #d4-title .a i { font-style: normal; color: #d98f3f; }
#d4-title .b { font-size: 34px; color: #c9b99a; text-shadow: 3px 3px 0 #0e0d0c; margin-top: 20px; line-height: 1.4; }
#d4-night { position: fixed; z-index: 1; pointer-events: none; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; mix-blend-mode: multiply; }
`;

export async function startDay44Reel({ cam, life, soldiers, tex, anims }) {
  let vo = files['../../marketing/reels/front44.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.6;
  }
  const C = cues(vo), END = vo.seconds, tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])])), sub = subtitles(vo);
  const T = { store: tt.ribbon - 0.4, coat: tt.ribbon + 1.9, paper: tt.paper - 0.3, trench: tt.dog - 0.35, diary: tt.diary - 0.35, mess: tt.mess - 0.35, star: tt.star - 0.35, heir: tt.heir - 0.4 };
  T.store = Math.min(T.store, T.coat - 2.6);
  const SHOT = tt.bullet + 1.35, UP = tt.star + 1.9, BACK = tt.bullet - 0.5, WALK = T.heir + 0.5, GOT = WALK + 4.4;
  const fx = transitions([[T.store, 'black', 0.4], [T.coat, 'black', 0.2], [T.paper, 'black', 0.3], [T.trench, 'black', 0.5], [T.diary, 'black', 0.4], [T.mess, 'black', 0.4], [T.star, 'black', 0.5], [BACK, 'black', 0.4], [SHOT, 'flash', 0.25], [T.heir, 'black', 0.7]]);
  const SFX = [[tt.day, 'bell', 0], [T.paper + 0.2, 'key', 0], [tt.shell + 0.3, 'boom', 0], [tt.shell + 1.4, 'boom', 0], [tt.shell + 2.5, 'boom', 0], [SHOT, 'shoot', 0], [T.heir, 'bell', 0], [END - 1.3, 'end', 0]];

  // místo na mapě: přední linie Concordu (stojí pod valem, hledí na sever)
  const hs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 1 && s.slot?.line === 'front');
  const PX = 35534, PY = 1723; // pevné místo (rovný zákop vpravo, roh vlevo, kde sedí pes), ať se do renderu neposune se soupiskou
  const hero = hs0.reduce((a, b) => (Math.hypot(b.x - PX, b.y - PY) < Math.hypot(a.x - PX, a.y - PY) ? b : a)), X = PX, Y = PY;
  const fight = await makeFight({ anims, soldiers, tex }), S = await makeD44Scenes(), K = 'concord';
  const EAT = T.heir;
  fight.puppet({ x: X, y: Y, from: 0, to: EAT, keys: [{ t0: 0, key: K, anim: 'idle', dir: 'north', fps: 4, loop: true }, { t0: SHOT + 0.04, key: K, anim: 'die', dir: 'north', fps: 9 }] });
  fight.puppet({ x: X + 112, y: Y + 3, from: EAT, to: END + 1, keys: [{ t0: EAT, key: K, anim: 'walk', dir: 'west', fps: 8, loop: true, move: [X, Y + 0.5, GOT - EAT] }, { t0: GOT, key: K, anim: 'idle', dir: 'north', fps: 4, loop: true }] });
  fight.prop({ canvas: S.dogSit, from: T.star, to: END + 1, pos: () => [X - 17, Y - 12], z: Y + 0.4 });
  // puška opřená o val, dokud si ji nástupce nevezme
  const gun = document.createElement('canvas'); gun.width = 10; gun.height = 25; { const c = gun.getContext('2d'); for (let k = 0; k < 23; k++) { const x = 2 + Math.round(k * 0.22), y = 23 - k; c.fillStyle = '#0e0d0c'; c.fillRect(x - 1, y, 4, 1); c.fillStyle = k < 14 ? (k < 5 ? '#a85a36' : '#7e3b2a') : '#666d70'; c.fillRect(x, y, k < 14 ? 2 : 1, 1); } }
  fight.prop({ canvas: gun, from: EAT, to: GOT, pos: () => [X + 9, Y - 12], z: Y + 0.3 });

  life.debug.quiet?.(true);
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `<canvas id="d4-snow" width="135" height="240"></canvas><div id="d4-tier"><canvas width="15" height="23"></canvas><b></b></div><div id="d4-title"><div class="a">THE FRONT<br><i>REMEMBERS</i></div><div class="b">PATREON · LINK IN BIO<br>THE GAME STAYS FREE</div></div><div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  S.art.id = 'd4-art'; root.prepend(S.art);
  const day = dayTitle(root), paint = fxLayers(root), $ = (s) => root.querySelector(s), game = document.querySelector('canvas:not(#d4-art):not(#d4-snow):not(#d4-night):not(#d4-tier canvas)');
  const sg = $('#d4-snow').getContext('2d');
  const night = document.createElement('canvas'); night.id = 'd4-night'; night.width = 135; night.height = 240; document.body.insertBefore(night, root);
  const ng = night.getContext('2d'), NC = ['#26314c', '#364666', '#56657f', '#8a8f9b', '#c0b39c', '#ecdab6'], BY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  for (let y = 0; y < 240; y++) for (let x = 0; x < 135; x++) { const d = Math.hypot((x - 67) / 66, (y - 118) / 76), v = clamp01(1.1 - d) * 4.99, i = Math.floor(v); ng.fillStyle = NC[Math.min(5, i + (v - i > (BY[y & 3][x & 3] + 0.5) / 16 ? 1 : 0))]; ng.fillRect(x, y, 1, 1); }
  const rnd = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
  const flakes = [...Array(90).keys()].map((n) => [rnd(n) * 135, rnd(n + 99) * 240, 14 + rnd(n + 7) * 22, rnd(n + 55)]);
  // hvězda Officers' Mess ve stejném tvaru jako ve hře (zlatá s tmavým stínem), na obrazovce pořád stejně velká
  const starAt = (sx, sy, r, on) => { sg.save(); for (const [o, c] of [[1, '#0e0d0c'], [0, '#e8b84a']]) { for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) { const a = Math.atan2(x, -y), m = Math.hypot(x, y), f = Math.abs(((a / (Math.PI * 2) * 5) % 1 + 1) % 1 - 0.5) * 2, R = r * (0.42 + 0.58 * f ** 1.4); if (m <= R * on) { sg.fillStyle = c; sg.fillRect(Math.round(sx + x) + o, Math.round(sy + y) + o, 1, 1); } } } sg.restore(); };

  let hidden = [];
  window.__reelPost = () => {
    for (const o of hidden) o.visible = true; hidden = [];
    const hide = (o) => { if (o && o.visible) { o.visible = false; hidden.push(o); } };
    for (const q of soldiers) { if (!q.sprite) continue; const dx = q.sprite.x - X, dy = q.sprite.y - Y; if (Math.abs(dx) < 48 && dy > -40 && dy < 44) { hide(q.sprite); hide(q.dogSprite); } }
    hide(hero.sprite); hide(hero.dogSprite);
    const fr = window.__front;
    for (const pb of fr?.orderFx?.pillboxes || []) if (Math.abs(pb.s.x - X) < 70 && Math.abs(pb.s.y - Y) < 60) { hide(pb.s); hide(pb.fl); }
    hide(fr?.orderFx?.flash);
    for (const pl of fr?.planeFx?.planes || []) { hide(pl.body); hide(pl.shadow); }
  };
  const u = (t, a, b) => clamp01((t - a) / (b - a));
  const TIERS = [[T.store, T.trench, 'WAR BONDS', S.medals.bonds], [T.trench, T.mess, 'FIELD POST', S.medals.post], [T.mess, BACK, "OFFICERS' MESS", S.medals.star]];

  function frame(t) {
    fight.update(t);
    const f = fx(t);
    let Z = null;
    if (t >= T.store && t < T.coat) { S.store(t - T.store); Z = [1.35 + 0.25 * ease(u(t, T.store, T.coat)), 64, 138]; }
    else if (t >= T.coat && t < T.paper) { S.coat(t - T.coat); Z = [1.7 + 0.3 * u(t, T.coat, T.paper), 82, 112]; }
    else if (t >= T.paper && t < T.trench) { S.paper(t - T.paper); Z = [1.0 + 0.1 * ease(u(t, T.paper, T.trench)), 66, 112]; }
    else if (t >= T.trench && t < T.diary) { S.trench(t - T.trench, t - tt.shell); Z = [1.12 + 0.3 * ease(u(t, T.trench, T.diary)), 66, 136]; }
    else if (t >= T.diary && t < T.mess) { S.diary(t - T.diary, (vo.lines.find((l) => /letters/.test(l[2]) && !/^It got/.test(l[2]))?.[0] ?? tt.diary + 2.6) - T.diary - 0.1); Z = [1.0 + 0.06 * u(t, T.diary, T.mess), 68, 130]; }
    else if (t >= T.mess && t < T.star) { S.mess(t - T.mess); Z = [1.2 + 0.1 * ease(u(t, T.mess, T.star)), 66, 131]; }
    const film = !!Z;
    S.art.style.opacity = film ? 1 : 0;
    if (film) { const lim = (Z[0] - 1) * 50, cl = (v) => Math.max(-lim, Math.min(lim, v)), sh = t > tt.shell && t < T.diary ? Math.max(0, 1 - (((t - tt.shell) * 0.9) % 1) * 4) * 0.9 : 0; S.art.style.transform = `translate(${(cl((67.5 - Z[1]) / 135 * 100 * Z[0]) + (sh ? Math.sin(t * 60) * sh * 0.3 : 0)).toFixed(2)}%, ${cl((112 - Z[2]) / 240 * 100 * Z[0]).toFixed(2)}%) scale(${(Z[0] + sh * 0.01).toFixed(3)})`; }
    // mapa
    let z = 5.6, x = X, y = Y - 12, br = 1.12, sep = 0.08, hue = -12, sat = 0.8, dawn = 0;
    if (t < T.store) z = 4.0 + 1.8 * ease(u(t, 0, T.store));
    else if (t < BACK) { const q = ease(u(t, UP, BACK - 0.2)); z = 6.2 * Math.pow(0.42 / 6.2, q); y = Y - 12; }
    else if (t < T.heir) z = 6.0 + 0.4 * u(t, BACK, SHOT) - 0.6 * ease(u(t, SHOT, T.heir));
    else { dawn = u(t, T.heir, T.heir + 4); z = 5.4 + 0.5 * ease(u(t, T.heir, GOT)) - 1.1 * ease(u(t, tt.end, END)); br = 0.6 + 0.16 * dawn; sep = 0.55 - 0.12 * dawn; hue = -16; sat = 1.25; }
    if (t > END - 1.3) br *= 1 - 0.68 * clamp01((t - END + 1.3) / 0.25);
    night.style.opacity = !film && t < T.heir ? 1 - 0.3 * (t >= T.star && t < BACK ? ease(u(t, UP, UP + 1.5)) : 0) : 0;
    cam.set(x, y, z);
    if (game) game.style.filter = `sepia(${sep.toFixed(2)}) hue-rotate(${hue}deg) brightness(${br.toFixed(2)}) contrast(1.1) saturate(${sat})`;
    // sníh a hvězda nad mapou
    sg.clearRect(0, 0, 135, 240);
    if (!film) for (const [x0, y0, sp, r] of flakes) { const s = r > 0.85 ? 2 : 1; sg.fillStyle = r > 0.6 ? '#e3e8ec' : '#aeb9c4'; sg.fillRect(Math.floor((x0 + Math.sin(t * 0.9 + r * 9) * 4 - t * 5 + 1350) % 135), Math.floor((y0 + t * sp) % 240), s, s); }
    const son = t >= tt.star + 0.4 && t < T.heir ? u(t, tt.star + 0.4, tt.star + 0.8) : t >= GOT + 0.3 ? u(t, GOT + 0.3, GOT + 0.7) : 0;
    if (!film && son > 0 && t < END - 1.25) starAt(67, 120 + (12 - 38) * z / 8 * (1) - 3 + Math.round(Math.sin(t * 2.4)), 5, son);
    $('#d4-snow').style.opacity = film ? 0 : 1;
    paint({ ...f, black: Math.max(f.black, t > END - 0.5 ? clamp01((t - END + 0.5) / 0.45) : 0) }, 0);
    day(t, { n: 44, sub: '220 soldiers fell', from: 0.05, to: tt.hold - 0.1 });
    // úroveň: medaile z karty a název
    const tr = TIERS.find((q) => t >= q[0] && t < q[1]), te = $('#d4-tier');
    if (tr) { if (te.dataset.on !== tr[2]) { te.dataset.on = tr[2]; te.querySelector('b').textContent = tr[2]; const c = te.querySelector('canvas').getContext('2d'); c.clearRect(0, 0, 15, 23); c.drawImage(tr[3], 0, 0); } te.style.opacity = Math.min(u(t, tr[0] + 0.3, tr[0] + 0.7), clamp01((tr[1] - 0.1 - t) / 0.3)); } else te.style.opacity = 0;
    const logo = t >= END - 1.2;
    $('#d4-title').style.opacity = Math.min(ease(u(t, tt.end + 0.3, tt.end + 0.8)), clamp01((END - 1.25 - t) / 0.2));
    const big = $('#rd-big'); big.style.opacity = logo ? Math.min(1, (t - END + 1.2) / 0.3) : 0;
    if (logo && !big.dataset.on) { big.dataset.on = 1; big.className = 'logo'; big.innerHTML = '<span>MUD <i>AND</i> IRON</span>'; }
    const s = sub(t), se = $('#rd-sub');
    if (s && !logo && t >= 0.3) { se.style.opacity = 1; se.style.top = 'auto'; se.style.bottom = '21%'; if (se.dataset.text !== s) { se.dataset.text = s; se.innerHTML = `<span>${s}</span>`; } } else se.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt, T };
}
