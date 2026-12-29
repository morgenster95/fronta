// Day reel Day 50 na výšku (29. 12. 2026): zkrácený film50 – Hale čte jména → výstřely → přístav → kabát → „Is he alive?“ → děla → výzva; bez čísel fronty (uživatel 29. 12.).
// Scény cinema-d50.js překomponované na 1080×1920 (tall), fronta z mapy hry. Natáčí se 540×960 × deviceScaleFactor 2.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, dayTitle, clamp01, ease, easeOut } from './reel-kit.js';
import { makeFilm50 } from './cinema-d50.js';
import script from '../../marketing/reels/front50.script.json';

const files = import.meta.glob('../../marketing/reels/front50.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
#d5-art, #d5-snow { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; }
#d5-night { position: fixed; z-index: 1; pointer-events: none; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; mix-blend-mode: multiply; }
#rd-sub span { display: inline-block; text-wrap: balance; } #rd-sub.q span { color: #f6cf86; }
.d8-t { position: absolute; left: 0; right: 0; top: 16%; text-align: center; font-family: 'Silkscreen', monospace; opacity: 0; background: linear-gradient(180deg, rgba(14,13,12,0), rgba(14,13,12,0.82) 18%, rgba(14,13,12,0.82) 82%, rgba(14,13,12,0)); padding: 24px 0; text-shadow: 3px 3px 0 #0e0d0c; }
.d8-t .s { font-size: 25px; color: #e3d9c3; line-height: 1.3; } .d8-t .a { font-size: 50px; line-height: 1.15; color: #d98f3f; } .d8-t .p { display: flex; justify-content: center; gap: 44px; font-size: 20px; color: #e3d9c3; margin-top: 8px; } .d8-t .p b { display: block; font-weight: 400; font-size: 32px; color: #d98f3f; }
#d5-place { position: absolute; left: 6%; top: 16%; opacity: 0; font-family: 'Silkscreen', monospace; } #d5-place .n { font-size: 30px; background: #e3d9c3; color: #1c1a17; padding: 4px 14px 6px; display: inline-block; } #d5-place .s { font-size: 18px; background: rgba(14,13,12,0.86); color: #e3d9c3; padding: 5px 14px 7px; border-left: 4px solid #d98f3f; }
#d5-back { position: absolute; inset: 0; background: #1c1a17; opacity: 0; }
#d5-paper { position: absolute; left: 50%; top: 41%; width: 470px; margin: -215px 0 0 -235px; box-sizing: border-box; padding: 11px 16px 13px; background: #cfc29c; color: #1c1a17; box-shadow: 0 0 0 4px #0e0d0c, 12px 12px 0 rgba(14,13,12,0.6); text-align: center; opacity: 0; font-family: 'Silkscreen', monospace; }
#d5-paper .x { background: #1c1a17; color: #cfc29c; font-size: 15px; letter-spacing: 0.3em; padding: 3px 0 5px; } #d5-paper .h { font-size: 45px; line-height: 1.02; margin: 8px 0; } #d5-paper .d { font-size: 15px; line-height: 1.25; border-top: 2px solid #1c1a17; border-bottom: 2px solid #1c1a17; padding: 5px 0 7px; } #d5-paper img { display: block; width: 100%; margin-top: 11px; box-shadow: 0 0 0 3px #1c1a17; filter: grayscale(1) sepia(0.35) contrast(1.05); image-rendering: pixelated; }
`;

export async function startDay50Reel({ cam, life }) {
  let vo = files['../../marketing/reels/front50.vo.json'];
  if (!vo) { let c = 0; vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text[0] === '~' ? +text.slice(1) : text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) }; vo.seconds = c + 1.9; }
  const C = cues(vo), END = vo.seconds, tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])])), sub = subtitles({ ...vo, lines: vo.lines.filter((l) => l[2][0] !== '~') });
  const S = await makeFilm50({ tall: true }), HX = S.HX, u = (t, a, b) => clamp01((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
  const B = 0.18, aim = tt.shot + 1.3, shot = tt.shot + 1.95, paper = mix(tt.hit, tt.run, 0.44), fire = mix(tt.run, tt.coat, 0.62) - (tt.run - B), read = mix(tt.hale, tt.hollis, 0.52);
  const CUT = [[0, 'open'], [tt.hale - B, 'hale'], [read, 'face'], [tt.hollis - B, 'hollis'], [tt.man - B, 'man'], [tt.shot + 0.1, 'gun'], [aim, 'shot'], [tt.hit - B, 'after'], [paper, 'paper'], [tt.run - B, 'run'], [tt.coat - B, 'coat'], [tt.alive - B, 'alive'], [tt.answer - B, 'answer'], [tt.again - B, 'again'], [tt.who - B, 'who'], [tt.cta - B, 'cta'], [END + 1, 'end']];
  const fx = transitions([[tt.run - B, 'black', 0.4], [tt.alive - B, 'black', 0.6], [tt.again - B, 'black', 0.4], [tt.who - B, 'black', 0.4], [shot, 'flash'], [shot + 0.62, 'flash']]);
  const SFX = [[tt.day + 0.1, 'drum', 0], [shot, 'shot', 0], [shot + 0.62, 'shot', 0], [paper + 0.1, 'stamp', 0], [tt.run - B + fire, 'shot', 0], [tt.run - B + fire + 0.16, 'shot', 0], [tt.again + 0.1, 'boomv', 0.9], [tt.again + 1.0, 'boomv', 0.7], [tt.again + 1.9, 'boomv', 1], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];

  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `<canvas id="d5-snow" width="135" height="240"></canvas><div id="d5-back"></div>
<div id="d5-paper"><div class="x">EXTRA EDITION</div><div class="h">PRESIDENT HALE SHOT</div><div class="d">Councillor Hollis killed.<br>Gunman dead at the harbor.</div><img src="/assets/news/hale_ward.png"></div>
<div class="d8-t" id="d5-cta"><div class="s">GET YOUR OWN SOLDIER. COMMENT</div><div class="a">HEGEMONY</div><div class="s">OR</div><div class="a">CONCORD</div></div>
<div id="d5-place"><div class="n"></div><div class="s"></div></div><div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root); S.art.id = 'd5-art'; root.prepend(S.art);
  const day = dayTitle(root), paint = fxLayers(root), $ = (s) => root.querySelector(s), game = document.querySelector('canvas:not(#d5-art):not(#d5-snow)'), sg = $('#d5-snow').getContext('2d');
  const night = document.createElement('canvas'); night.id = 'd5-night'; night.width = 135; night.height = 240; document.body.insertBefore(night, root);
  const ng = night.getContext('2d'), BY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], DARK = ['#4d5c80', '#667692', '#8a94a8', '#a9b3c4', '#c3cad0', '#dde2e4'];
  for (let y = 0; y < 240; y++) for (let x = 0; x < 135; x++) { const d = Math.hypot((x - 67) / 92, (y - 120) / 130), v = clamp01(1.3 - d) * 4.99, i = Math.floor(v); ng.fillStyle = DARK[Math.min(5, i + (v - i > (BY[y & 3][x & 3] + 0.5) / 16 ? 1 : 0))]; ng.fillRect(x, y, 1, 1); }
  const rnd = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }, FLK = [...Array(70).keys()].map((n) => [rnd(n) * 135, rnd(n + 99) * 240, 10 + rnd(n + 7) * 15, rnd(n + 55)]);

  const F = window.__front, all = F.soldiers.filter((q) => q.sprite), line = (f) => all.filter((q) => q.slot?.line === 'front' && !q.onWire && q.faction === f && !q.vacant && q.status === 0 && Math.abs(q.sprite.y - q.y) < 12 && Math.abs(q.sprite.x - q.x) < 40);
  const top = (l, away) => l.map((a) => [l.filter((b) => Math.abs(a.x - b.x) < 150).length, a]).sort((a, b) => b[0] - a[0]).find(([, a]) => away == null || Math.abs(a.x - away) > 700)[1];
  const M1 = top(line(1)), M3 = top(line(1), M1.x);
  let hidden = [];
  window.__reelPost = () => { for (const o of hidden) o.visible = true; hidden = []; const hide = (o) => { if (o && o.visible) { o.visible = false; hidden.push(o); } }; hide(F?.orderFx?.flash); for (const pl of F?.planeFx?.planes || []) { hide(pl.body); hide(pl.shadow); } };
  life.debug.quiet?.(true);
  const boom = []; for (let t = tt.again, k = 0; t < tt.who - 0.4; t += 0.5 + rnd(k + 3) * 0.4, k++) boom.push([t, M1.x + (rnd(k * 3 + 1) - 0.5) * 220, M1.y - 60 - rnd(k * 7) * 60, rnd(k + 5) > 0.5]);
  let bi = 0; cam.set(M1.x, M1.y, 2);
  const PL = { hale: ['ELIAS HALE', 'PRESIDENT OF THE LEAGUE', tt.hale + 0.1, read - 0.05], hollis: ['MARTIN HOLLIS', 'COUNCILLOR OF OAKHAVEN', tt.hollis + 0.1, tt.man - 0.3], alive: ['LOCK NO. 7', 'THE FRONT', tt.alive + 0.1, tt.alive + 2.6] };
  const MAP = new Set(['again', 'cta']), sq = { out: -9, hide: -9, read: 0, man: tt.man + 0.7, aim, shot };

  function film(n, t, a, b) {
    const q = t - a, k = u(t, a, b), e = ease(k);
    if (n === 'open') S.square(t, sq, [HX, 112, mix(136, 126, e)]);
    else if (n === 'hale') S.square(t, sq, [HX, mix(140, 152, e), mix(140, 104, e)]);
    else if (n === 'face') S.still('hale', e, [0.5, 0.45, 1.02], [0.5, 0.42, 1.2], q, 0.6);
    else if (n === 'hollis') S.square(t, sq, [HX - 12 - 6 * e, 160, 84 - 8 * e]);
    else if (n === 'man') S.square(t, sq, [mix(HX + 14, HX + 40, e), 178, mix(134, 100, e)]);
    else if (n === 'gun') S.still('gun', e, [0.42, 0.5, 1.02], [0.36, 0.55, 1.25], q, 0);
    else if (n === 'shot') { const z = ease(u(t, shot + 1.2, b)); S.square(t, sq, [mix(HX + 8, HX + 4, z), mix(172, 160, z), mix(112, 138, z)]); }
    else if (n === 'after') S.square(t, sq, [HX - 2, 168, 104 - 10 * e]);
    else if (n === 'run') { const x1 = 420, x0 = x1 - 74 * fire, gx = Math.min(x1 + 8, x0 + 74 * q), z = ease(u(t, tt.run - B + fire + 1.0, b)); S.harbor(q, { x0, x1, fire, near: 70 }, [mix(gx - 34, x1 + 4, z), mix(142, 156, z), mix(126, 96, z)]); }
    else if (n === 'coat') S.still('coat', e, [0.4, 0.5, 1.05], [0.32, 0.51, 2.3], q);
    else if (n === 'who') S.still('coat', e, [0.4, 0.58, 1.2], [0.4, 0.66, 2], q);
    else if (n === 'alive') S.alive(t - tt.alive - (tt.wait - tt.alive) * 0.62 + 1.5, e);
    else if (n === 'answer') S.helmets(t - tt.answer - (tt.again - tt.answer) * 0.55 + 1.6, e, true);
    else if (n === 'paper') S.still('pages', 0, [0.5, 0.5, 1], [0.5, 0.5, 1], q);
  }
  function frame(t) {
    let i = 0; while (i < CUT.length - 2 && t >= CUT[i + 1][0]) i++; const [a, n] = CUT[i], b = CUT[i + 1][0], map = MAP.has(n), k = u(t, a, Math.min(b, END)), e = ease(k);
    window.__reel.film = !map; S.art.style.opacity = map ? 0 : 1; night.style.opacity = map ? 1 : 0;
    if (!map) film(n, t, a, b);
    else {
      const [x, y, z] = n === 'again' ? [M1.x - 50 + 90 * k, M1.y - 16, 2.2] : [M3.x, M3.y - 20 - 30 * e, 2.1 - 1.0 * e];
      cam.set(x, y, z); if (game) game.style.filter = `brightness(${(1.2 * (t > END - 1.3 ? 1 - 0.6 * u(t, END - 1.3, END - 1.05) : 1)).toFixed(2)}) contrast(1.06) saturate(0.98)`;
    }
    while (bi < boom.length && boom[bi][0] <= t) { const [, x, y, big] = boom[bi++]; if (map) life.debug.shell?.(x, y, big); }
    sg.clearRect(0, 0, 135, 240); if (map) for (const [x0, y0, sp, r] of FLK) { const s = r > 0.85 ? 2 : 1; sg.fillStyle = r > 0.6 ? '#e3e8ec' : '#aeb9c4'; sg.fillRect(Math.floor((x0 + Math.sin(t * 0.9 + r * 9) * 4 - t * 3 + 1350) % 135), Math.floor((y0 + t * sp) % 240), s, s); }
    const f = fx(t); paint({ ...f, black: Math.max(f.black, t > END - 0.4 ? u(t, END - 0.4, END - 0.05) : 0) }, 0);
    const show = (id, p, q) => { $(id).style.opacity = Math.min(ease(u(t, p, p + 0.4)), clamp01((q - t) / 0.3)); };
    show('#d5-cta', tt.cta, END - 1.3);
    const p = PL[n], pe = $('#d5-place'); pe.style.opacity = p ? Math.min(ease(u(t, p[2], p[2] + 0.3)), clamp01((p[3] - t) / 0.25)) : 0; if (p) { pe.children[0].textContent = p[0]; pe.children[1].textContent = p[1]; }
    const pp = $('#d5-paper'), pk = easeOut(u(t, paper, paper + 0.35)); pp.style.opacity = $('#d5-back').style.opacity = n === 'paper' ? 1 : 0; if (n === 'paper') pp.style.transform = `rotate(${(-5 * (1 - pk) - 1.2).toFixed(2)}deg) scale(${(1.4 - 0.4 * pk + 0.03 * k).toFixed(3)})`;
    day(t, { n: 50, sub: 'The President is shot', from: 0.05, to: tt.hale - 0.25 });
    const logo = t >= END - 1.2, big = $('#rd-big'); big.style.opacity = logo ? Math.min(1, (t - END + 1.2) / 0.3) : 0;
    if (logo && !big.dataset.on) { big.dataset.on = 1; big.className = 'logo'; big.innerHTML = '<span>MUD <i>AND</i> IRON</span>'; }
    const s = sub(t), se = $('#rd-sub'); se.classList.toggle('q', /Is he alive/.test(s || ''));
    if (s && !logo && t >= 0.3) { se.style.opacity = 1; const up = n === 'man' || n === 'run' || n === 'answer'; se.style.top = up ? '19%' : 'auto'; se.style.bottom = up ? 'auto' : '21%'; if (se.dataset.text !== s) { se.dataset.text = s; se.innerHTML = `<span>${s}</span>`; } } else se.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, film: true, tt, CUT, info: {} };
}
