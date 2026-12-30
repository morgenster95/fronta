// Day reel Day 51 na výšku (30. 12. 2026): vyšetřování v Aldermere podle novin Den 51 (kabát → boty → uzel → jméno → veslice → zátaras → šedá loď → otázka → výzva); bez čísel fronty.
// Scény cinema-d51.js, výzva z mapy hry. Natáčí se 540×960 × deviceScaleFactor 2.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, dayTitle, clamp01, ease, easeOut } from './reel-kit.js';
import { makeD51 } from './cinema-d51.js';
import script from '../../marketing/reels/front51.script.json';

const files = import.meta.glob('../../marketing/reels/front51.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
#d5-art, #d5-snow { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; }
#d5-night { position: fixed; z-index: 1; pointer-events: none; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; mix-blend-mode: multiply; }
#rd-sub span { display: inline-block; text-wrap: balance; } #rd-sub.q span { color: #f6cf86; }
.d8-t { position: absolute; left: 0; right: 0; top: 16%; text-align: center; font-family: 'Silkscreen', monospace; opacity: 0; background: linear-gradient(180deg, rgba(14,13,12,0), rgba(14,13,12,0.82) 18%, rgba(14,13,12,0.82) 82%, rgba(14,13,12,0)); padding: 24px 0; text-shadow: 3px 3px 0 #0e0d0c; }
.d8-t .s { font-size: 25px; color: #e3d9c3; line-height: 1.3; } .d8-t .a { font-size: 50px; line-height: 1.15; color: #d98f3f; } .d8-t .p { display: flex; justify-content: center; gap: 44px; font-size: 20px; color: #e3d9c3; margin-top: 8px; } .d8-t .p b { display: block; font-weight: 400; font-size: 32px; color: #d98f3f; }
#d5-place { position: absolute; left: 6%; top: 16%; opacity: 0; font-family: 'Silkscreen', monospace; } #d5-place .n { font-size: 30px; background: #e3d9c3; color: #1c1a17; padding: 4px 14px 6px; display: inline-block; } #d5-place .s { font-size: 18px; background: rgba(14,13,12,0.86); color: #e3d9c3; padding: 5px 14px 7px; border-left: 4px solid #d98f3f; }
`;

export async function startDay51Reel({ cam, life }) {
  let vo = files['../../marketing/reels/front51.vo.json'];
  if (!vo) { let c = 0; vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text[0] === '~' ? +text.slice(1) : text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) }; vo.seconds = c + 1.9; }
  const C = cues(vo), END = vo.seconds, tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])])), sub = subtitles({ ...vo, lines: vo.lines.filter((l) => l[2][0] !== '~') });
  const S = await makeD51(), u = (t, a, b) => clamp01((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
  const B = 0.18, typ = tt.name + 0.35, clang = tt.booms + (tt.ship - tt.booms) * 0.72, hem = mix(tt.button, tt.boots, 0.24);
  const CUT = [[0, 'open'], [tt.coat - B, 'coat'], [tt.button - B, 'button'], [tt.boots - B, 'boots'], [tt.knot - B, 'knot'], [tt.door - B, 'door'], [tt.name - B, 'name'], [tt.boat - B, 'boat'], [tt.booms - B, 'booms'], [tt.ship - B, 'ship'], [tt.who - B, 'who'], [tt.cta - B, 'cta'], [END + 1, 'end']];
  const fx = transitions([[tt.coat - B, 'black', 0.3], [tt.door - B, 'black', 0.4], [tt.boat - B, 'black', 0.6], [tt.booms - B, 'black', 0.4], [tt.ship - B, 'black', 0.6], [tt.who - B, 'black', 0.6]]);
  const SFX = [[tt.day + 0.1, 'drum', 0], [tt.door + 0.2, 'stamp', 0], ...[...Array(11).keys()].map((k) => [typ + k / 14, 'type', 0]), ...[...Array(20).keys()].map((k) => [typ + 1 + k / 24, 'type', 0]), [clang, 'stamp', 0], [clang + 0.02, 'drum', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];

  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `<canvas id="d5-snow" width="135" height="240"></canvas><div class="d8-t" id="d5-cta"><div class="s">GET YOUR OWN SOLDIER. COMMENT</div><div class="a">HEGEMONY</div><div class="s">OR</div><div class="a">CONCORD</div></div>
<div id="d5-place"><div class="n"></div><div class="s"></div></div><div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root); S.art.id = 'd5-art'; root.prepend(S.art);
  const day = dayTitle(root), paint = fxLayers(root), $ = (s) => root.querySelector(s), game = document.querySelector('canvas:not(#d5-art):not(#d5-snow)'), sg = $('#d5-snow').getContext('2d');
  const night = document.createElement('canvas'); night.id = 'd5-night'; night.width = 135; night.height = 240; document.body.insertBefore(night, root);
  const ng = night.getContext('2d'), BY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], DARK = ['#4d5c80', '#667692', '#8a94a8', '#a9b3c4', '#c3cad0', '#dde2e4'];
  for (let y = 0; y < 240; y++) for (let x = 0; x < 135; x++) { const d = Math.hypot((x - 67) / 92, (y - 120) / 130), v = clamp01(1.3 - d) * 4.99, i = Math.floor(v); ng.fillStyle = DARK[Math.min(5, i + (v - i > (BY[y & 3][x & 3] + 0.5) / 16 ? 1 : 0))]; ng.fillRect(x, y, 1, 1); }
  const rnd = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }, FLK = [...Array(70).keys()].map((n) => [rnd(n) * 135, rnd(n + 99) * 240, 10 + rnd(n + 7) * 15, rnd(n + 55)]);

  const F = window.__front, all = F.soldiers.filter((q) => q.sprite), line = (f) => all.filter((q) => q.slot?.line === 'front' && !q.onWire && q.faction === f && !q.vacant && q.status === 0 && Math.abs(q.sprite.y - q.y) < 12 && Math.abs(q.sprite.x - q.x) < 40);
  const top = (l, away) => l.map((a) => [l.filter((b) => Math.abs(a.x - b.x) < 150).length, a]).sort((a, b) => b[0] - a[0]).find(([, a]) => away == null || Math.abs(a.x - away) > 700)[1];
  const M = top(line(0));
  let hidden = [];
  window.__reelPost = () => { for (const o of hidden) o.visible = true; hidden = []; const hide = (o) => { if (o && o.visible) { o.visible = false; hidden.push(o); } }; hide(F?.orderFx?.flash); for (const pl of F?.planeFx?.planes || []) { hide(pl.body); hide(pl.shadow); } };
  life.debug.quiet?.(true);
  cam.set(M.x, M.y, 2);
  const PL = { boat: ['ALDERMERE', 'THE OUTER PIER', tt.boat + 0.1, tt.boat + 2.6], booms: ['ALDERMERE', 'THE HARBOR BOOM', tt.booms + 0.1, tt.booms + 2.4], ship: ['PORT EMBER', 'BEFORE DAWN', tt.ship + 0.1, tt.ship + 2.8] };
  const MAP = new Set(['cta']);

  function film(n, t, a, b) {
    const q = t - a, k = u(t, a, b), e = ease(k), X = S.TX;
    if (n === 'open') S.morgue(t, {}, [mix(X - 14, X - 6, e), mix(115, 118, e), mix(128, 108, e)]);
    else if (n === 'coat') S.coat(mix(150, 128, e), mix(178, 118, e), t, mix(90, 66, e));
    else if (n === 'button') { const f = ease(u(t, hem - 0.9, hem)); S.coat(mix(mix(500, 492, k), 336, f), mix(150, 128 - 14 * u(t, hem, b), f), t, mix(90, 128, f)); }
    else if (n === 'boots') S.boots(t, e);
    else if (n === 'knot') S.knot(t, e);
    else if (n === 'door') S.morgue(t, { door: tt.door + 0.2 }, [mix(X + 48, X + 28, e), 156, mix(94, 104, e)]);
    else if (n === 'name') S.tag(t, typ, e);
    else if (n === 'boat') S.boat(t, k, [mix(150, 149, e), mix(166, 163, e), mix(112, 100, e)]);
    else if (n === 'booms') S.booms(t, clang, [mix(126, 222, e), 173, 128]);
    else if (n === 'ship') S.ship(t, k, [mix(196, 236, e), 140, 166]);
    else if (n === 'who') S.morgue(t, { empty: true, sway: 1 }, [X, mix(150, 161, e), mix(80, 60, e)]);
  }
  function frame(t) {
    let i = 0; while (i < CUT.length - 2 && t >= CUT[i + 1][0]) i++; const [a, n] = CUT[i], b = CUT[i + 1][0], map = MAP.has(n), k = u(t, a, Math.min(b, END)), e = ease(k);
    window.__reel.film = !map; S.art.style.opacity = map ? 0 : 1; night.style.opacity = map ? 1 : 0;
    if (!map) film(n, t, a, b);
    else {
      const [x, y, z] = [M.x - 60 + 120 * e, M.y + 24, 2.2 - 0.7 * e];
      cam.set(x, y, z); if (game) game.style.filter = `brightness(${(1.2 * (t > END - 1.3 ? 1 - 0.6 * u(t, END - 1.3, END - 1.05) : 1)).toFixed(2)}) contrast(1.06) saturate(0.98)`;
    }
    sg.clearRect(0, 0, 135, 240); if (map) for (const [x0, y0, sp, r] of FLK) { const s = r > 0.85 ? 2 : 1; sg.fillStyle = r > 0.6 ? '#e3e8ec' : '#aeb9c4'; sg.fillRect(Math.floor((x0 + Math.sin(t * 0.9 + r * 9) * 4 - t * 3 + 1350) % 135), Math.floor((y0 + t * sp) % 240), s, s); }
    const f = fx(t); paint({ ...f, black: Math.max(f.black, t > END - 0.4 ? u(t, END - 0.4, END - 0.05) : 0) }, 0);
    const show = (id, p, q) => { $(id).style.opacity = Math.min(ease(u(t, p, p + 0.4)), clamp01((q - t) / 0.3)); };
    show('#d5-cta', tt.cta, END - 1.3);
    const p = PL[n], pe = $('#d5-place'); pe.style.opacity = p ? Math.min(ease(u(t, p[2], p[2] + 0.3)), clamp01((p[3] - t) / 0.25)) : 0; if (p) { pe.children[0].textContent = p[0]; pe.children[1].textContent = p[1]; }
    day(t, { n: 51, sub: 'The coat and the boots', from: 0.05, to: tt.coat - 0.25 });
    const logo = t >= END - 1.2, big = $('#rd-big'); big.style.opacity = logo ? Math.min(1, (t - END + 1.2) / 0.3) : 0;
    if (logo && !big.dataset.on) { big.dataset.on = 1; big.className = 'logo'; big.innerHTML = '<span>MUD <i>AND</i> IRON</span>'; }
    const s = sub(t), se = $('#rd-sub'); se.classList.toggle('q', /who gave him/.test(s || ''));
    if (s && !logo && t >= 0.3) { se.style.opacity = 1; const up = false; se.style.top = up ? '19%' : 'auto'; se.style.bottom = up ? 'auto' : '21%'; if (se.dataset.text !== s) { se.dataset.text = s; se.innerHTML = `<span>${s}</span>`; } } else se.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, film: true, tt, CUT, info: {} };
}
