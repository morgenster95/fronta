// „DAY 50“: filmové video na šířku (YouTube 16:9, 29. 12. 2026): shrnutí Den 1, 45–49 → Aldermere, náměstí, atentát, přístav → ohlas v Dornsteinu a na frontě → čísla dne.
// Kreslené scény cinema-d50.js, záběry fronty přímo z mapy hry (raid s počty z novin Den 49). Natáčí se 960×540 × deviceScaleFactor 2 = 1920×1080.
import { FX_CSS, cues, subtitles, transitions, fxLayers, dayTitle, clamp01, ease, easeOut } from './reel-kit.js';
import { makeFilm50 } from './cinema-d50.js';
import script from '../../marketing/reels/film50.script.json';
import data from '../../marketing/reels/film50.data.json';
import vane from '../../art/leaders/final/vane.png';

const files = import.meta.glob('../../marketing/reels/film50.vo.json', { eager: true, import: 'default' });
const CSS = `${FX_CSS}
#f5 { position: fixed; inset: 0; pointer-events: none; z-index: 40; font-family: 'Silkscreen', monospace; color: #e3d9c3; } #f5 > * { position: absolute; }
#f5-art { inset: 0; width: 100%; height: 100%; image-rendering: pixelated; }
#f5-snow { inset: 0; width: 100%; height: 100%; image-rendering: pixelated; }
#f5-night { position: fixed; z-index: 1; pointer-events: none; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; mix-blend-mode: multiply; }
#f5-sub { left: 8%; right: 8%; bottom: 9.5%; text-align: center; opacity: 0; } #f5-sub span { display: inline-block; font-size: 21px; line-height: 1.3; background: rgba(14,13,12,0.78); padding: 4px 14px 6px; white-space: nowrap; } #f5-sub.q span { color: #f6cf86; }
#f5-chip { left: 4%; top: 11%; font-size: 24px; background: rgba(14,13,12,0.82); border-left: 5px solid #d98f3f; padding: 4px 14px 6px; opacity: 0; } #f5-chip b { font-weight: 400; color: #d98f3f; }
.f5-n { left: 0; right: 0; top: 27%; text-align: center; opacity: 0; padding: 22px 0; background: linear-gradient(180deg, rgba(14,13,12,0), rgba(14,13,12,0.8) 20%, rgba(14,13,12,0.8) 80%, rgba(14,13,12,0)); text-shadow: 3px 3px 0 #0e0d0c; }
.f5-n .a { font-size: 68px; line-height: 1.1; color: #d98f3f; } .f5-n .s { font-size: 21px; letter-spacing: 0.05em; } .f5-n .p { display: flex; justify-content: center; gap: 90px; font-size: 19px; margin-top: 10px; } .f5-n .p b { display: block; font-weight: 400; font-size: 34px; color: #d98f3f; }
#f5-place { left: 4%; top: 11%; opacity: 0; } #f5-place .n { font-size: 26px; background: #e3d9c3; color: #1c1a17; padding: 4px 14px 6px; display: inline-block; } #f5-place .s { font-size: 16px; background: rgba(14,13,12,0.86); padding: 4px 14px 6px; border-left: 4px solid #d98f3f; }
#f5-paper { left: 50%; top: 50%; width: 520px; margin: -224px 0 0 -260px; box-sizing: border-box; padding: 10px 18px 12px; background: #cfc29c; color: #1c1a17; box-shadow: 0 0 0 4px #0e0d0c, 14px 14px 0 rgba(14,13,12,0.6); text-align: center; opacity: 0; }
#f5-paper .x { background: #1c1a17; color: #cfc29c; font-size: 15px; letter-spacing: 0.3em; padding: 3px 0 5px; } #f5-paper .h { font-size: 33px; line-height: 1.12; margin: 5px 0 5px; white-space: nowrap; } #f5-paper .d { font-size: 13px; white-space: nowrap; border-top: 2px solid #1c1a17; border-bottom: 2px solid #1c1a17; padding: 3px 0 5px; } #f5-paper img { display: block; width: 100%; margin-top: 10px; box-shadow: 0 0 0 3px #1c1a17; filter: grayscale(1) sepia(0.35) contrast(1.05); image-rendering: pixelated; }
#f5-back { inset: 0; background: #1c1a17; opacity: 0; }
#f5-vane { left: 7%; bottom: 23%; display: flex; align-items: flex-end; opacity: 0; } #f5-vane img { height: 230px; image-rendering: pixelated; box-shadow: 0 0 0 5px #0e0d0c, 0 0 0 8px #524a3f; } #f5-vane div { background: rgba(14,13,12,0.86); border-left: 5px solid #d98f3f; padding: 10px 18px 12px; margin-left: 18px; max-width: 360px; font-size: 24px; line-height: 1.25; } #f5-vane i { display: block; font-style: normal; font-size: 15px; color: #d98f3f; margin-top: 8px; }
#f5-logo { inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; background: rgba(14,13,12,0.72); opacity: 0; text-shadow: 6px 6px 0 #0e0d0c; } #f5-logo .l { font-size: 76px; } #f5-logo .l i { font-style: normal; color: #d98f3f; } #f5-logo .u { font-size: 30px; color: #d98f3f; margin-top: 12px; } #f5-logo .c { font-size: 20px; margin-top: 14px; }
`;

export async function startFilm50Reel({ cam, life }) {
  let vo = files['../../marketing/reels/film50.vo.json'];
  if (!vo) { let c = 0; vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text[0] === '~' ? +text.slice(1) : text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) }; vo.seconds = c + 4.5; }
  const C = cues(vo), END = vo.seconds + (files['../../marketing/reels/film50.vo.json'] ? 1.5 : 0), tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])])), sub = subtitles({ ...vo, lines: vo.lines.filter((l) => l[2][0] !== '~') });
  const S = await makeFilm50(), HX = S.HX, u = (t, a, b) => clamp01((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
  // střih: [začátek, scéna]
  const B = 0.18, shot = tt.shot + 2.05, aim = tt.shot + 1.35, walk2 = mix(tt.walk, tt.p3, 0.55), read2 = tt.read + (tt.p4 - tt.read) * 0.62, paper = tt.hit + (tt.run - tt.hit) * 0.42, fire = tt.pier + 0.35 - (tt.run - B), rumor2 = mix(tt.rumor, tt.p5, 0.56);
  const CUT = [[0, 'open'], [tt.sing - B, 'sing'], [tt.cooks - B, 'cooks'], [tt.ball - B, 'ball'], [tt.list - B, 'list'], [tt.guns - B, 'guns'], [tt.raid - B, 'raid'], [tt.title - 0.05, 'city'], [tt.street - B, 'street'], [tt.walk - B, 'walk'], [walk2, 'arrive'], [tt.hale - B - 0.3, 'hale'], [tt.hollis - B, 'hollis'], [tt.read - B, 'hale2'], [read2, 'silent'], [tt.man - B, 'man'], [tt.shot + 0.15, 'gun'], [aim, 'shot'], [tt.hit - B, 'after'], [paper, 'paper'], [tt.run - B, 'run'], [tt.coat - B, 'coat'], [tt.rumor - B, 'rumor'], [rumor2, 'coat2'], [tt.pages - B - 0.3, 'pages'], [tt.clerk - B, 'clerk'], [tt.marshal - B - 0.1, 'dorn'], [tt.phone - B - 0.2, 'phone'], [tt.helmets - B, 'helmets'], [tt.alive - B, 'alive'], [tt.answer - B - 0.3, 'answer'], [tt.again - B - 0.2, 'again'], [tt.fallen - B, 'fallen'], [tt.who - B - 0.2, 'who'], [tt.cta - B, 'cta'], [END + 1, 'end']];
  const soft = new Set(['sing', 'guns', 'city', 'street', 'hale', 'run', 'coat', 'pages', 'dorn', 'phone', 'again', 'who', 'cta']);
  const fx = transitions([...CUT.filter(([, n]) => soft.has(n)).map(([a, n]) => [a, 'black', n === 'city' || n === 'phone' ? 0.9 : 0.6]), [shot, 'flash'], [shot + 0.62, 'flash']]);
  const SFX = [[0.1, 'drum', 0], [tt.toll, 'drum', 0], [tt.guns + 0.1, 'boomv', 0.9], [tt.guns + 0.9, 'boomv', 0.6], [tt.guns + 1.5, 'boomv', 0.8], [tt.raid + 0.4, 'whistle', 0], [tt.title + 0.2, 'drum', 0], [tt.hale - 0.3, 'bell', 0], [shot, 'shot', 0], [shot + 0.62, 'shot', 0], [paper + 0.1, 'stamp', 0], [tt.run - B + fire, 'shot', 0], [tt.run - B + fire + 0.16, 'shot', 0], [tt.phone, 'bell', 0], [tt.again + 0.2, 'boomv', 0.9], [tt.again + 1.1, 'boomv', 0.7], [tt.again + 1.8, 'boomv', 1], [tt.fallen, 'drum', 0], [tt.cta, 'drum', 0], [END - 3, 'end', 0]];

  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'f5'; const N = (n) => n.toLocaleString('en-US'), sum = (a) => a[0] + a[1];
  root.innerHTML = `<canvas id="f5-snow" width="320" height="180"></canvas><div id="f5-back"></div>
<div id="f5-paper"><div class="x">EXTRA EDITION</div><div class="h">PRESIDENT HALE SHOT</div><div class="d">Councillor Hollis killed. Gunman dead at the harbor.</div><img src="/assets/news/hale_ward.png"></div>
<div id="f5-vane"><img src="${vane}"><div>"Let the League look for its answer at home."<i>MARSHAL LUDWIG VON BRANDT</i></div></div>
<div class="f5-n" id="f5-toll"><div class="a"></div><div class="s">FALLEN SINCE DAY 1</div></div>
<div class="f5-n" id="f5-raid"><div class="p" style="gap:120px"><div>WENT OVER<b>${sum(data.raid)}</b></div><div>DID NOT COME BACK<b>${sum(data.raidLost)}</b></div></div></div>
<div class="f5-n" id="f5-fell"><div class="a">${sum(data.fallen)}</div><div class="s">FELL ON DAY ${data.label}</div><div class="p"><div>HEGEMONY<b>${data.fallen[0]}</b></div><div>CONCORD<b>${data.fallen[1]}</b></div></div></div>
<div id="f5-chip"></div><div id="f5-place"><div class="n"></div><div class="s"></div></div><div id="f5-sub"></div>`;
  document.body.appendChild(root); S.art.id = 'f5-art'; root.prepend(S.art);
  const day = dayTitle(root), paint = fxLayers(root), $ = (s) => root.querySelector(s);
  const logo = document.createElement('div'); logo.id = 'f5-logo'; logo.innerHTML = '<div class="l">MUD <i>AND</i> IRON</div><div class="u">mudandiron.app</div><div class="c">HEGEMONY OR CONCORD. PICK YOUR SIDE.</div>'; root.appendChild(logo);
  const game = document.querySelector('canvas:not(#f5-art):not(#f5-snow)'), sg = $('#f5-snow').getContext('2d');
  const night = document.createElement('canvas'); night.id = 'f5-night'; night.width = 320; night.height = 180; document.body.insertBefore(night, root);
  const ng = night.getContext('2d'), BY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], MORN = ['#8a94a8', '#a4acb4', '#c3cad0', '#dde2e4', '#eef0ee', '#ffffff'], DARK = ['#3d4a6c', '#566488', '#7a86a0', '#9aa6ba', '#b9c2cc', '#d4dade'];
  let light = null; const setLight = (K) => { if (light === K) return; light = K; for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) { const d = Math.hypot((x - 160) / 200, (y - 90) / 120), v = clamp01(1.3 - d) * 4.99, i = Math.floor(v); ng.fillStyle = K[Math.min(5, i + (v - i > (BY[y & 3][x & 3] + 0.5) / 16 ? 1 : 0))]; ng.fillRect(x, y, 1, 1); } };
  const rnd = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }, FLK = [...Array(150).keys()].map((n) => [rnd(n) * 320, rnd(n + 99) * 180, 10 + rnd(n + 7) * 15, rnd(n + 55)]);

  // mapa: nejhustší místa linie a raiderů
  const F = window.__front, all = F.soldiers.filter((q) => q.sprite), dens = (l, r) => l.map((a) => [l.filter((b) => Math.abs(a.x - b.x) < r).length, a]).sort((a, b) => b[0] - a[0]);
  const TK = (F.tankRoutes()?.tanks || []).filter((k) => k.rec?.onRaid), line = (f) => all.filter((q) => q.slot?.line === 'front' && !q.onWire && q.faction === f && !q.vacant && Math.abs(q.sprite.y - q.y) < 12), out = (f) => all.filter((q) => q.faction === f && q.onWire?.raid);
  const far = (l, xs, d) => l.find(([, a]) => xs.every((x) => Math.abs(a.x - x) > d))?.[1] || l[0][1];
  const D0 = dens(line(0), 200), D1 = dens(line(1), 200), M1 = D0[0][1], M2 = far(D1, [M1.x], 700), M3 = far(D1, [M1.x, M2.x], 700), M4 = far(D0, [M1.x, M2.x, M3.x], 600), Rr = far(dens(out(0), 180), TK.map((k) => k.body.x), 500), RT = far(dens(out(1), 180), TK.map((k) => k.body.x), 500);
  const MAP = new Set(['open', 'guns', 'raid', 'again', 'fallen', 'cta']);
  let hidden = [], scene = 'open';
  window.__reelPost = () => {
    for (const o of hidden) o.visible = true; hidden = [];
    const hide = (o) => { if (o && o.visible) { o.visible = false; hidden.push(o); } }; hide(F?.orderFx?.flash);
    if (scene !== 'raid') { for (const q of all) if (q.onWire?.raid) { hide(q.sprite); hide(q.dogSprite); } for (const k of TK) { hide(k.body); for (const p of ['shadow', 'turret', 'flag']) hide(k[p]); } }
  };
  life.debug.quiet?.(true);
  const boom = []; for (const [a, b, m] of [[0.4, tt.sing, M1], [tt.guns, tt.raid, M2], [tt.again, tt.who, M3]]) for (let t = a, k = 0; t < b - 0.5; t += 0.55 + rnd(k + a) * 0.5, k++) boom.push([t, m.x + (rnd(k * 3 + a) - 0.5) * 460, m.y + (m.faction ? -1 : 1) * (60 + rnd(k * 7 + a) * 60), rnd(k + 5) > 0.5]);
  boom.sort((a, b) => a[0] - b[0]); let bi = 0;
  cam.set(M1.x, M1.y, 1.4);
  const PL = { city: ['ALDERMERE', 'CAPITAL OF THE CONCORD', tt.city + 0.1, tt.street - 0.4], dorn: ['DORNSTEIN', 'SEAT OF THE HIGH COMMAND', tt.marshal, tt.marshal + 2.6], phone: ['LOCK NO. 7', 'THE FRONT', tt.phone, tt.helmets - 0.3], hollis: ['MARTIN HOLLIS', 'COUNCILLOR OF OAKHAVEN', tt.hollis + 0.2, tt.read - 0.4], hale: ['ELIAS HALE', 'PRESIDENT OF THE LEAGUE', tt.hale + 0.2, tt.hollis - 0.3] };
  const CHIP = { sing: 45, cooks: 46, ball: 47, list: 47, guns: 48, raid: 48 };

  function film(n, t, a, b) {
    const q = t - a, k = u(t, a, b), e = ease(k), sq = { out: tt.hale - 0.2, hide: tt.hale - B - 0.3, read: tt.read - 0.3, man: tt.man + 1.0, aim, shot };
    if (n === 'sing') S.sing(q, e); else if (n === 'cooks') S.cooks(q, e); else if (n === 'ball') S.ball(q + 0.2, e); else if (n === 'list') S.list(q);
    else if (n === 'city') S.still('city', e, [0.5, 0.52, 1.02], [0.56, 0.42, 1.32], q, 0.5);
    else if (n === 'street') { const c1 = a + (b - a) * 0.3, c2 = a + (b - a) * 0.62; if (t < c1) S.street(q, { cx: 66 + 16 * u(t, a, c1), cy: 128, vw: 190 }); else if (t < c2) S.harbor(q + 6, { x0: -900, x1: -800, fire: 1e6 }, [300 + 40 * u(t, c1, c2), 112, 300]); else S.street(q + 9, { cx: 330 + 60 * u(t, c2, b), cy: 132, vw: 250, boy: 432 }); }
    else if (n === 'walk') S.street(q + 20, { cx: 180 + 90 * k, cy: 120, vw: 330, all: true });
    else if (n === 'arrive') S.square(t, sq, [HX, 130, 420 - 40 * e]);
    else if (n === 'hale') S.square(t, sq, [HX, 150 - 4 * e, 250 - 70 * e]);
    else if (n === 'hollis') S.square(t, sq, [HX - 14 - 6 * e, 153, 128 - 14 * e]);
    else if (n === 'hale2') S.still('hale', e, [0.5, 0.45, 1.08], [0.5, 0.38, 1.34], q, 0.6);
    else if (n === 'silent') S.square(t, sq, [HX, 178, 300 - 20 * e]);
    else if (n === 'man') S.square(t, sq, [mix(HX + 40, 318, e), mix(182, 184, e), mix(230, 142, e)]);
    else if (n === 'gun') S.still('gun', e, [0.6, 0.45, 1.05], [0.42, 0.55, 1.42], q, 0);
    else if (n === 'shot') S.square(t, sq, t < shot + 0.55 ? [288, 172, 176] : [mix(HX - 6, HX + 14, ease(u(t, shot + 1.2, b))), mix(166, 172, u(t, shot + 1.2, b)), mix(170, 380, ease(u(t, shot + 1.2, b)))]);
    else if (n === 'after') S.square(t, sq, [HX - 12, 162, 170 - 30 * e]);
    else if (n === 'run') { const x1 = 420, x0 = x1 - 74 * fire, gx = Math.min(x1 + 8, x0 + 74 * q), z = ease(u(t, tt.pier + 1.3, tt.noname + 0.4)); S.harbor(q, { x0, x1, fire }, [mix(gx - 40, x1 + 6, z), mix(158, 176, z), mix(280, 150, z)]); }
    else if (n === 'coat') S.still('coat', e, [0.5, 0.5, 1.02], [0.34, 0.5, 1.75], q); else if (n === 'coat2') S.street(q + 60, { cx: 128, cy: 118, vw: mix(170, 118, e), still: true }); else if (n === 'who') S.still('coat', e, [0.3, 0.52, 1.7], [0.42, 0.5, 1.25], q);
    else if (n === 'rumor') S.street(q + 40, { cx: 396 + 20 * e, cy: 140, vw: 190, boy: 402, still: true });
    else if (n === 'pages') S.still('pages', e, [0.5, 0.5, 1.03], [0.42, 0.52, 1.4], q, 0.7);
    else if (n === 'clerk') S.clerk(q, 2.4, [HX + 4, 168, mix(170, 260, e)]);
    else if (n === 'dorn') S.still('dorn', e, [0.5, 0.52, 1.02], [0.6, 0.5, 1.25], q, 0.7);
    else if (n === 'phone') S.still('phone', e, [0.5, 0.5, 1.04], [0.4, 0.42, 1.4], q, 0.5);
    else if (n === 'helmets') S.helmets(q, e); else if (n === 'alive') S.alive(t - tt.alive + 1.2 - 2.0, e); else if (n === 'answer') S.helmets(t - tt.answer - 0.6, 0.55 + 0.45 * e, true);
    else if (n === 'paper') S.still('pages', 0, [0.5, 0.5, 1.03], [0.5, 0.5, 1.03], q);
  }
  // titulek: dlouhá věta na dva podobně dlouhé řádky, slova se spojovníkem se nelámou
  const two = (s) => { s = s.replace('mudandiron dot app', 'mudandiron.app'); if (s.length > 52) { const m = s.length / 2; let b = -1; for (let i = 0; i < s.length; i++) if (s[i] === ' ' && Math.abs(i - m) < Math.abs(b - m)) b = i; s = `${s.slice(0, b)}<br>${s.slice(b + 1)}`; } return s; };
  function frame(t) {
    let i = 0; while (i < CUT.length - 2 && t >= CUT[i + 1][0]) i++; const [a, n] = CUT[i], b = CUT[i + 1][0]; scene = n; const map = MAP.has(n), q = t - a, k = u(t, a, b), e = ease(k);
    window.__reel.film = !map; S.art.style.opacity = map ? 0 : 1; night.style.opacity = map ? 1 : 0;
    if (!map) film(n, t, a, b);
    else {
      const dark = n === 'raid' || n === 'again' || n === 'cta'; setLight(dark ? DARK : MORN);
      const [x, y, z] = n === 'open' ? [M1.x - 110 + 220 * k, M1.y + 34, 1.5 + 0.5 * e] : n === 'guns' ? [M2.x - 40 + 60 * k, M2.y - 26, 2.1] : n === 'raid' ? (k < 0.55 ? [Rr.x - 60 + 90 * k, Rr.y - 4, 2.2] : [RT.x + 60 - 90 * k, RT.y + 4, 2.2]) : n === 'again' ? [M3.x - 30 + 60 * k, M3.y - 26, 2.2] : n === 'fallen' ? [M3.x + 30 + 130 * k, M3.y - 26, 1.9] : [M4.x + 60 * k, M4.y + 40, 1.7 * Math.pow(0.42 / 1.7, e)];
      cam.set(x, y, z);
      if (game) game.style.filter = `brightness(${dark ? 1.18 : 1.05}) contrast(1.06) saturate(0.98)`;
    }
    while (bi < boom.length && boom[bi][0] <= t) { const [, x, y, big] = boom[bi++]; if (map) life.debug.shell?.(x, y, big); }
    sg.clearRect(0, 0, 320, 180); if (map) for (const [x0, y0, sp, r] of FLK) { const s = r > 0.88 ? 2 : 1; sg.fillStyle = r > 0.6 ? '#e3e8ec' : '#aeb9c4'; sg.fillRect(Math.floor((x0 + Math.sin(t * 0.9 + r * 9) * 4 - t * 3 + 3200) % 320), Math.floor((y0 + t * sp) % 180), s, s); }
    const f = fx(t); paint({ ...f, black: Math.max(f.black, t < 0.5 ? 1 - t / 0.5 : 0, t > END - 0.5 ? u(t, END - 0.5, END - 0.05) : 0) }, 1);
    const show = (id, from, to) => { $(id).style.opacity = Math.min(ease(u(t, from, from + 0.4)), clamp01((to - t) / 0.3)); };
    show('#f5-toll', tt.toll, tt.sing - 0.4); $('#f5-toll .a').textContent = N(Math.round(data.fallenAll * easeOut(u(t, tt.toll, tt.toll + 1.8))));
    show('#f5-raid', tt.raid + 1.2, tt.title - 0.2); show('#f5-fell', tt.fallen + 0.1, tt.p10 + 0.4);
    const ch = CHIP[n]; $('#f5-chip').style.opacity = ch ? Math.min(ease(u(q, 0.1, 0.4)), clamp01((b - t) / 0.2)) : 0; if (ch) $('#f5-chip').innerHTML = `DAY <b>${ch}</b>`;
    const p = PL[n], pe = $('#f5-place'); pe.style.opacity = p ? Math.min(ease(u(t, p[2], p[2] + 0.4)), clamp01((p[3] - t) / 0.3)) : 0; if (p) { pe.children[0].textContent = p[0]; pe.children[1].textContent = p[1]; }
    const pp = $('#f5-paper'), pk = easeOut(u(t, paper, paper + 0.35)); pp.style.opacity = $('#f5-back').style.opacity = n === 'paper' ? 1 : 0; if (n === 'paper') pp.style.transform = `rotate(${(-5 * (1 - pk) - 1.2).toFixed(2)}deg) scale(${(1.5 - 0.5 * pk + 0.04 * k).toFixed(3)})`;
    const vf = tt.marshal + (tt.p7 - tt.marshal) * 0.46; $('#f5-vane').style.opacity = n === 'dorn' ? ease(u(t, vf, vf + 0.4)) : 0;
    day(t, { n: data.label, sub: '', from: tt.title + 0.25, to: tt.city - 0.05 });
    logo.style.opacity = ease(u(t, END - 3.2, END - 2.6));
    const s = sub(t), se = $('#f5-sub'); se.classList.toggle('q', /Is he alive/.test(s || '')); if (s && t < END - 3.2 && !(n === 'dorn' && t > vf)) { se.style.opacity = 1; if (se.dataset.text !== s) { se.dataset.text = s; se.innerHTML = `<span>${two(s)}</span>`; } } else se.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, film: false, tt, CUT, info: { tanks: TK.length, raiders: [out(0).length, out(1).length] } };
}
