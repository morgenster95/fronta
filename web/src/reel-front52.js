// Day reel Day 52 na výšku (31. 12. 2026): jak se zavřel kanál (pohřeb → kanál → mýto → děla → prázdný stůl → hlasování → vrata → most → dnešní padlí → otázka → výzva); čísla z novin Den 52.
// Scény cinema-d52.js, dnešní padlí a výzva z mapy hry. Natáčí se 540×960 × deviceScaleFactor 2.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, dayTitle, clamp01, ease, easeOut } from './reel-kit.js';
import { makeD52 } from './cinema-d52.js';
import script from '../../marketing/reels/front52.script.json';

const files = import.meta.glob('../../marketing/reels/front52.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
#d5-art, #d5-snow { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; }
#d5-night { position: fixed; z-index: 1; pointer-events: none; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; mix-blend-mode: multiply; }
#rd-sub span { display: inline-block; text-wrap: balance; } #rd-sub.q span { color: #f6cf86; }
.d8-t { position: absolute; left: 0; right: 0; top: 16%; text-align: center; font-family: 'Silkscreen', monospace; opacity: 0; background: linear-gradient(180deg, rgba(14,13,12,0), rgba(14,13,12,0.82) 18%, rgba(14,13,12,0.82) 82%, rgba(14,13,12,0)); padding: 24px 0; text-shadow: 3px 3px 0 #0e0d0c; }
.d8-t .s { font-size: 25px; color: #e3d9c3; line-height: 1.3; } .d8-t .a { font-size: 50px; line-height: 1.15; color: #d98f3f; } .d8-t .p { display: flex; justify-content: center; gap: 44px; font-size: 20px; color: #e3d9c3; margin-top: 8px; } .d8-t .p b { display: block; font-weight: 400; font-size: 32px; color: #d98f3f; }
#d5-place { position: absolute; left: 6%; top: 16%; opacity: 0; font-family: 'Silkscreen', monospace; } #d5-place .n { font-size: 30px; background: #e3d9c3; color: #1c1a17; padding: 4px 14px 6px; display: inline-block; } #d5-place .s { font-size: 18px; background: rgba(14,13,12,0.86); color: #e3d9c3; padding: 5px 14px 7px; border-left: 4px solid #d98f3f; }
`;

export async function startDay52Reel({ cam, life }) {
  let vo = files['../../marketing/reels/front52.vo.json'];
  if (!vo) { let c = 0; vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text[0] === '~' ? +text.slice(1) : text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) }; vo.seconds = c + 1.9; }
  const C = cues(vo), END = vo.seconds, tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])])), sub = subtitles({ ...vo, lines: vo.lines.filter((l) => l[2][0] !== '~') });
  const S = await makeD52(), u = (t, a, b) => clamp01((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
  const B = 0.18, close = [tt.gates + 0.1, tt.bridge - B - 0.45], boom = tt.bridge + (tt.today - tt.bridge) * 0.5;
  const CUT = [[0, 'funeral'], [tt.canal - B, 'canal'], [tt.toll - B, 'toll'], [tt.guns - B, 'guns'], [tt.table - B, 'table'], [tt.vote - B, 'vote'], [tt.gates - B, 'gates'], [tt.bridge - B, 'bridge'], [tt.today - B, 'today'], [tt.who - B, 'who'], [tt.cta - B, 'cta'], [END, 'end']];
  const fx = transitions([[tt.canal - B, 'black', 0.6], [tt.toll - B, 'black', 0.3], [tt.guns - B, 'black', 0.4], [tt.table - B, 'black', 0.4], [tt.vote - B, 'black', 0.3], [tt.gates - B, 'black', 0.4], [tt.bridge - B, 'black', 0.4], [tt.today - B, 'black', 0.6], [tt.who - B, 'black', 0.4], [tt.cta - B, 'black', 0.4]]);
  const vA = tt.vote + 0.2, vB = tt.gates - 1.1, cA = tt.toll + 0.3, cB = tt.guns - 0.7;
  const SFX = [[tt.day + 0.1, 'drum', 0], ...[...Array(14).keys()].map((k) => [cA + k * (cB - cA) / 14 + 0.22, 'type', 0]), ...[...Array(7).keys()].map((k) => [vA + k * (vB - vA) / 7 + 0.2, 'stamp', 0]), [close[1], 'stamp', 0], [close[1] + 0.02, 'drum', 0], [boom, 'shell', 0], [boom + 0.05, 'drum', 0], [tt.today + 1.2, 'stamp', 0], [tt.cta, 'stamp', 0]];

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
  const PL = { funeral: ['OAKHAVEN', 'TODAY', tt.funeral + 0.1, tt.funeral + 2.8], canal: ['BLACKWATER CANAL', 'BEFORE THE WAR', tt.canal + 0.1, tt.canal + 3], table: ['PORT EMBER', 'NEUTRAL GROUND', tt.table + 0.1, tt.table + 2.6], bridge: ['DAY 1', 'BLACKWATER BASIN', tt.bridge + 0.1, tt.bridge + 2.2] };
  const MAP = new Set(['today', 'cta']);

  function film(n, t, a, b) {
    const k = u(t, a, b), e = ease(k), G = S.GX;
    if (n === 'funeral') S.funeral(t, k, [mix(G - 8, G, e), mix(188, 218, e), mix(150, 122, e)]);
    else if (n === 'canal') S.canal(t, k, [mix(146, 176, e), 214, mix(150, 166, e)]);
    else if (n === 'toll') S.coins(t, cA, cB, e);
    else if (n === 'guns') S.ridge(t, k, [126, mix(222, 170, ease(u(t, a + 0.4, a + 2.6))), mix(128, 146, e)]);
    else if (n === 'table') S.table(t, k * 0.8, {}, [95, mix(166, 180, e), mix(168, 128, e)]);
    else if (n === 'vote') S.votes(t, vA, vB, e);
    else if (n === 'gates') S.lockGate(t, easeOut(u(t, ...close)) * 0.15 + 0.85 * u(t, ...close), [110, mix(172, 178, e), mix(180, 166, e)]);
    else if (n === 'bridge') S.bridge(t, boom, a, [mix(120, 156, ease(u(t, a, boom))), 186, mix(150, 180, ease(u(t, boom - 0.6, boom + 0.5)))]);
    else if (n === 'who') S.table(t, 0.8 + k * 0.1, { out: tt.who + 1.0 }, [95, mix(196, 200, e), mix(104, 86, e)]);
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
    show('#d5-n', tt.today + 1.1, tt.who - B - 0.15); { const c = easeOut(u(t, tt.today + 1.1, tt.today + 2.6)), el = $('#d5-n'), bs = el.querySelectorAll('.p b'); el.querySelector('.a').textContent = Math.round(181 * c); bs[0].textContent = Math.round(106 * c); bs[1].textContent = Math.round(75 * c); }
    show('#d5-cta', tt.cta, END - 1.3);
    const p = PL[n], pe = $('#d5-place'); pe.style.opacity = p ? Math.min(ease(u(t, p[2], p[2] + 0.3)), clamp01((p[3] - t) / 0.25)) : 0; if (p) { pe.children[0].textContent = p[0]; pe.children[1].textContent = p[1]; }
    day(t, { n: 52, sub: 'How the locks closed', from: 0.05, to: tt.funeral - 0.25 });
    const logo = t >= END - 1.2, big = $('#rd-big'); big.style.opacity = logo ? Math.min(1, (t - END + 1.2) / 0.3) : 0;
    if (logo && !big.dataset.on) { big.dataset.on = 1; big.className = 'logo'; big.innerHTML = '<span>MUD <i>AND</i> IRON</span>'; }
    const s = sub(t), se = $('#rd-sub'); se.classList.toggle('q', /built the trap/.test(s || ''));
    if (s && !logo && t >= 0.3) { se.style.opacity = 1; const up = false; se.style.top = up ? '19%' : 'auto'; se.style.bottom = up ? 'auto' : '21%'; if (se.dataset.text !== s) { se.dataset.text = s; se.innerHTML = `<span>${s}</span>`; } } else se.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, film: true, tt, CUT, info: {} };
}
