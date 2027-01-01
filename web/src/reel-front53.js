// Day reel Day 53 na výšku (1. 1. 2027): vyslanec z Dhar Kesh (Port Ember → kolonie → odjezd posádky → Sand Corps → prázdné stojany → zápisník → studna → vyslanec → Lock No. 7 → dnešní padlí → otázka → výzva); čísla z novin Den 53.
// Scény cinema-d53.js, dnešní padlí a výzva z mapy hry. Natáčí se 540×960 × deviceScaleFactor 2.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, dayTitle, clamp01, ease, easeOut } from './reel-kit.js';
import { makeD53 } from './cinema-d53.js';
import script from '../../marketing/reels/front53.script.json';

const files = import.meta.glob('../../marketing/reels/front53.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
#d5-art, #d5-snow { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; }
#d5-night { position: fixed; z-index: 1; pointer-events: none; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; mix-blend-mode: multiply; }
#rd-sub span { display: inline-block; text-wrap: balance; } #rd-sub.q span { color: #f6cf86; }
.d8-t { position: absolute; left: 0; right: 0; top: 16%; text-align: center; font-family: 'Silkscreen', monospace; opacity: 0; background: linear-gradient(180deg, rgba(14,13,12,0), rgba(14,13,12,0.82) 18%, rgba(14,13,12,0.82) 82%, rgba(14,13,12,0)); padding: 24px 0; text-shadow: 3px 3px 0 #0e0d0c; }
.d8-t .s { font-size: 25px; color: #e3d9c3; line-height: 1.3; } .d8-t .a { font-size: 50px; line-height: 1.15; color: #d98f3f; } .d8-t .p { display: flex; justify-content: center; gap: 44px; font-size: 20px; color: #e3d9c3; margin-top: 8px; } .d8-t .p b { display: block; font-weight: 400; font-size: 32px; color: #d98f3f; }
#d5-place { position: absolute; left: 6%; top: 16%; opacity: 0; font-family: 'Silkscreen', monospace; } #d5-place .n { font-size: 30px; background: #e3d9c3; color: #1c1a17; padding: 4px 14px 6px; display: inline-block; } #d5-place .s { font-size: 18px; background: rgba(14,13,12,0.86); color: #e3d9c3; padding: 5px 14px 7px; border-left: 4px solid #d98f3f; }
`;

export async function startDay53Reel({ cam, life }) {
  let vo = files['../../marketing/reels/front53.vo.json'];
  if (!vo) { let c = 0; vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text[0] === '~' ? +text.slice(1) : text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) }; vo.seconds = c + 1.9; }
  const C = cues(vo), END = vo.seconds, tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])])), sub = subtitles({ ...vo, lines: vo.lines.filter((l) => l[2][0] !== '~') });
  const S = await makeD53(), u = (t, a, b) => clamp01((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
  const B = 0.18, tin = tt.lock + (tt.today - tt.lock) * 0.5;
  const IDS = ['envoy', 'colony', 'revolt', 'march', 'rifles', 'note', 'well', 'cold', 'lock', 'today', 'who', 'cta'], CUT = [[0, 'open'], ...IDS.map((k) => [tt[k] - B, k]), [END, 'end']];
  const fx = transitions(CUT.slice(1, -1).map(([a, k]) => [a, 'black', k === 'today' || k === 'colony' ? 0.6 : 0.35]));
  const SFX = [[tt.day + 0.1, 'drum', 0], ...[...Array(8).keys()].map((k) => [tt.note + 0.1 + k * 0.17, 'type', 0]), [tt.note + 1.5, 'stamp', 0], [tt.revolt, 'drum', 0], [tin, 'drum', 0], [tt.today + 1.0, 'stamp', 0], [tt.cta, 'stamp', 0]];

  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `<canvas id="d5-snow" width="135" height="240"></canvas><div class="d8-t" id="d5-n"><div class="s">FALLEN TODAY</div><div class="a">0</div><div class="p"><span>HEGEMONY <b>0</b></span><span>CONCORD <b>0</b></span></div></div><div class="d8-t" id="d5-cta"><div class="s">GET YOUR OWN SOLDIER. COMMENT</div><div class="a">HEGEMONY</div><div class="s">OR</div><div class="a">CONCORD</div></div>
<div id="d5-place"><div class="n"></div><div class="s"></div></div><div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root); S.art.id = 'd5-art'; root.prepend(S.art);
  const day = dayTitle(root), paint = fxLayers(root), $ = (s) => root.querySelector(s), game = document.querySelector('canvas:not(#d5-art):not(#d5-snow)'), sg = $('#d5-snow').getContext('2d');
  const night = document.createElement('canvas'); night.id = 'd5-night'; night.width = 135; night.height = 240; document.body.insertBefore(night, root);
  const ng = night.getContext('2d'), BY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], DARK = ['#4d5c80', '#667692', '#8a94a8', '#a9b3c4', '#c3cad0', '#dde2e4'];
  for (let y = 0; y < 240; y++) for (let x = 0; x < 135; x++) { const d = Math.hypot((x - 67) / 92, (y - 120) / 130), v = clamp01(1.3 - d) * 4.99, i = Math.floor(v); ng.fillStyle = DARK[Math.min(5, i + (v - i > (BY[y & 3][x & 3] + 0.5) / 16 ? 1 : 0))]; ng.fillRect(x, y, 1, 1); }
  const rnd = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }, FLK = [...Array(70).keys()].map((n) => [rnd(n) * 135, rnd(n + 99) * 240, 10 + rnd(n + 7) * 15, rnd(n + 55)]);

  const F = window.__front, all = F.soldiers.filter((q) => q.sprite), line = (f) => all.filter((q) => q.slot?.line === 'front' && !q.onWire && q.faction === f && !q.vacant && q.status === 0 && Math.abs(q.sprite.y - q.y) < 12 && Math.abs(q.sprite.x - q.x) < 40);
  const top = (l, away) => l.map((a) => [l.filter((b) => Math.abs(a.x - b.x) < 150).length, a]).sort((a, b) => b[0] - a[0]).find(([, a]) => away == null || Math.abs(a.x - away) > 700)[1];
  const M = top(line(0)), M2 = top(line(1), M.x);
  let hidden = [];
  window.__reelPost = () => { for (const o of hidden) o.visible = true; hidden = []; const hide = (o) => { if (o && o.visible) { o.visible = false; hidden.push(o); } }; hide(F?.orderFx?.flash); for (const pl of F?.planeFx?.planes || []) { hide(pl.body); hide(pl.shadow); } };
  life.debug.quiet?.(true);
  cam.set(M.x, M.y, 2);
  const PL = { envoy: ['PORT EMBER', 'NEUTRAL GROUND', tt.envoy + 0.1, tt.envoy + 2.6], colony: ['DHAR KESH', 'TWO YEARS AGO', tt.colony + 0.1, tt.colony + 3], march: ['THE SAND CORPS', 'ARMY OF KHARSUN', tt.march + 0.1, tt.march + 2.8], lock: ['LOCK NO. 7', 'BLACKWATER CANAL', tt.lock + 0.1, tin - 0.1] };
  const MAP = new Set(['today', 'cta']);

  function film(n, t, a, b) {
    const k = u(t, a, b), e = ease(k);
    if (n === 'open') S.office(t, k, { face: true }, [100, mix(128, 132, e), mix(144, 134, e)]);
    else if (n === 'envoy') S.office(t, k, {}, [100, mix(160, 166, e), mix(140, 124, e)]);
    else if (n === 'colony') S.port(t - a, k, {}, [mix(130, 172, e), 200, mix(154, 144, e)]);
    else if (n === 'revolt') S.port(t, k, { leave: true }, [mix(140, 172, e), 200, mix(146, 160, e)]);
    else if (n === 'march') S.march(t, a, [mix(112, 158, e), 206, mix(170, 150, e)]);
    else if (n === 'rifles') S.armory(t, k, [105, mix(176, 184, e), mix(170, 150, e)]);
    else if (n === 'note') S.note(t, tt.note + 0.1, e);
    else if (n === 'well') S.oasis(t, k, [mix(152, 146, e), 206, mix(150, 138, e)]);
    else if (n === 'cold') S.office(t, k, { face: true }, [100, mix(182, 180, e), mix(108, 92, e)]);
    else if (n === 'lock') { if (t < tin) S.lock7(t, u(t, a, tin), [mix(104, 116, e), mix(174, 184, e), mix(176, 160, e)]); else S.lockTin(t, u(t, tin, b)); }
    else if (n === 'who') S.office(t, k, { face: true }, [100, 177, mix(84, 72, e)]);
  }
  function frame(t) {
    let i = 0; while (i < CUT.length - 2 && t >= CUT[i + 1][0]) i++; const [a, n] = CUT[i], b = CUT[i + 1][0], map = MAP.has(n), k = u(t, a, Math.min(b, END)), e = ease(k);
    window.__reel.film = !map; S.art.style.opacity = map ? 0 : 1; night.style.opacity = map ? 1 : 0;
    if (!map) film(n, t, a, b);
    else {
      const [x, y, z] = n === 'today' ? [M2.x + 70 - 140 * e, M2.y - 20, 2.1] : [M.x - 60 + 120 * e, M.y + 24, 2.2 - 0.7 * e];
      cam.set(x, y, z); if (game) game.style.filter = `brightness(${(1.2 * (t > END - 1.3 ? 1 - 0.6 * u(t, END - 1.3, END - 1.05) : 1)).toFixed(2)}) contrast(1.06) saturate(0.98)`;
    }
    sg.clearRect(0, 0, 135, 240); if (map) for (const [x0, y0, sp, r] of FLK) { const s = r > 0.85 ? 2 : 1; sg.fillStyle = r > 0.6 ? '#e3e8ec' : '#aeb9c4'; sg.fillRect(Math.floor((x0 + Math.sin(t * 0.9 + r * 9) * 4 - t * 3 + 1350) % 135), Math.floor((y0 + t * sp) % 240), s, s); }
    const f = fx(t); paint({ ...f, black: Math.max(f.black, t > END - 0.4 ? u(t, END - 0.4, END - 0.05) : 0) }, 0);
    const show = (id, p, q) => { $(id).style.opacity = Math.min(ease(u(t, p, p + 0.4)), clamp01((q - t) / 0.3)); };
    show('#d5-n', tt.today + 0.15, tt.who - B - 0.15); { const c = easeOut(u(t, tt.today + 0.2, tt.today + 1.05)), el = $('#d5-n'), bs = el.querySelectorAll('.p b'); el.querySelector('.a').textContent = Math.round(189 * c); bs[0].textContent = Math.round(93 * c); bs[1].textContent = Math.round(96 * c); }
    show('#d5-cta', tt.cta, END - 1.3);
    const p = PL[n], pe = $('#d5-place'); pe.style.opacity = p ? Math.min(ease(u(t, p[2], p[2] + 0.3)), clamp01((p[3] - t) / 0.25)) : 0; if (p) { pe.children[0].textContent = p[0]; pe.children[1].textContent = p[1]; }
    day(t, { n: 53, sub: 'The envoy from Dhar Kesh', from: 0.05, to: tt.envoy - 0.25 });
    const logo = t >= END - 1.2, big = $('#rd-big'); big.style.opacity = logo ? Math.min(1, (t - END + 1.2) / 0.3) : 0;
    if (logo && !big.dataset.on) { big.dataset.on = 1; big.className = 'logo'; big.innerHTML = '<span>MUD <i>AND</i> IRON</span>'; }
    const s = sub(t), se = $('#rd-sub'); se.classList.toggle('q', /believe the envoy/.test(s || ''));
    if (s && !logo && t >= 0.3) { se.style.opacity = 1; const up = false; se.style.top = up ? '19%' : 'auto'; se.style.bottom = up ? 'auto' : '21%'; if (se.dataset.text !== s) { se.dataset.text = s; se.innerHTML = `<span>${s}</span>`; } } else se.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, film: true, tt, CUT, info: {} };
}
