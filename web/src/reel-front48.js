// Day reel Day 48 (27. 12. 2026) + výzva RAID obou stran: granáty na včerejším hřišti → plechovka stojí → padlí (mapa) → maršál a Hale → seznam jmen → tabák → noční raid a světlice.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, dayTitle, clamp01, ease } from './reel-kit.js';
import { makeD48Scenes } from './cinema-d48.js';
import script from '../../marketing/reels/front48.script.json';
import data from '../../marketing/reels/front48.data.json';

const files = import.meta.glob('../../marketing/reels/front48.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
#d8-art, #d8-snow { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; }
#rd-sub span { display: inline-block; text-wrap: balance; } #rd-sub.q span { color: #f6cf86; }
.d8-t { position: absolute; left: 0; right: 0; top: 16%; text-align: center; font-family: 'Silkscreen', monospace; opacity: 0; background: linear-gradient(180deg, rgba(14,13,12,0), rgba(14,13,12,0.82) 18%, rgba(14,13,12,0.82) 82%, rgba(14,13,12,0)); padding: 24px 0; text-shadow: 3px 3px 0 #0e0d0c; }
.d8-t .s { font-size: 25px; color: #e3d9c3; line-height: 1.3; } .d8-t .a { font-size: 50px; line-height: 1.15; color: #d98f3f; } .d8-t .p { display: flex; justify-content: center; gap: 44px; font-size: 20px; color: #e3d9c3; margin-top: 8px; } .d8-t .p b { display: block; font-weight: 400; font-size: 32px; color: #d98f3f; }
.d8-o { position: absolute; width: 43%; box-sizing: border-box; padding: 15px 16px 13px; background: #d8cba8; border: 5px solid #0e0d0c; box-shadow: inset 0 0 0 4px #b9a87e, 8px 8px 0 rgba(14,13,12,0.55); color: #1c1a17; font-family: 'Silkscreen', monospace; text-align: center; opacity: 0; }
.d8-o .k { font-size: 25px !important; margin-top: 4px; color: #7a2f22 !important; } .d8-o .h { font-size: 21px; line-height: 1.12; margin: 6px 0; } .d8-o .f { font-size: 16px; color: #4a4030; }
#d8-night { position: fixed; z-index: 1; pointer-events: none; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; mix-blend-mode: multiply; }
`;

export async function startDay48Reel({ cam, life }) {
  let vo = files['../../marketing/reels/front48.vo.json'];
  if (!vo) { let c = 0; vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text[0] === '~' ? +text.slice(1) : text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) }; vo.seconds = c + 3.2; }
  const C = cues(vo), END = vo.seconds, tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])])), sub = subtitles({ ...vo, lines: vo.lines.filter((l) => l[2][0] !== '~') });
  const T = { fallen: tt.fallen - 0.3, marshal: tt.marshal - 0.3, league: tt.league - 0.2, names: tt.names - 0.3, tobacco: tt.tobacco - 0.3, raid: tt.army - 0.5 };
  const fx = transitions([[T.fallen, 'black', 0.3], [T.marshal, 'black', 0.4], [T.league, 'black', 0.2], [T.names, 'black', 0.3], [T.tobacco, 'black', 0.3], [T.raid, 'black', 0.7]]);
  const HITS = [[tt.day + 1.9, 104, 104, 0.55, 0], [tt.shell - 0.1, 22, 118, 0.75, 0], [tt.shell + 1.1, 114, 134, 0.9, 0], [tt.shell + 2.0, 68, 146, 1.05, 1]], FLARE = tt.end + 1.9;
  const SFX = [...HITS.map((h) => [h[0], 'boomv', 0.3 + h[3] * 0.4]), [tt.names, 'drum', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];
  const S = await makeD48Scenes();

  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  const N = (n) => n.toLocaleString('en-US');
  root.innerHTML = `<canvas id="d8-snow" width="135" height="240"></canvas>
<div class="d8-t" id="d8-fell"><div class="a">${N(data.fallen[0] + data.fallen[1])}</div><div class="s">FELL TODAY</div><div class="p"><div>HEGEMONY<b>${N(data.fallen[0])}</b></div><div>CONCORD<b>${N(data.fallen[1])}</b></div></div></div>
<div class="d8-t" id="d8-cta"><div class="s">COMMENT</div><div class="a" style="font-size:92px;line-height:1.05">RAID</div><div class="s">BOTH SIDES. TONIGHT.</div></div>
<div class="d8-t" id="d8-army"><div class="a">${N(data.army[0] + data.army[1])}</div><div class="s">AT THE FRONT</div><div class="p"><div>HEGEMONY<b>${N(data.army[0])}</b></div><div>CONCORD<b>${N(data.army[1])}</b></div></div></div>
<div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  S.art.id = 'd8-art'; root.prepend(S.art);
  const day = dayTitle(root), paint = fxLayers(root), $ = (s) => root.querySelector(s), game = document.querySelector('canvas:not(#d8-art):not(#d8-snow):not(#d8-night)'), sg = $('#d8-snow').getContext('2d');
  // světlo nad mapou: ráno studené a jasné, na konci večerní; po stupních s ditheringem
  const night = document.createElement('canvas'); night.id = 'd8-night'; night.width = 135; night.height = 240; document.body.insertBefore(night, root);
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
  // mapa: přejezd po první linii, kde je na obou stranách nejvíc vojáků
  const sold = window.__front.soldiers.filter((q) => q.sprite && q.slot?.line === 'front' && /rifleman|machinegunner|sniper/.test(q.archetype?.id || q.archetype)).map((q) => ({ x: q.sprite.x, y: q.sprite.y, f: q.faction })), near = (q) => sold.filter((o) => Math.abs(o.x - q.x) < 150 && Math.abs(o.y - q.y) < 26).length, hot = sold.filter((q) => q.f === 0 && !sold.some((o) => o.f === 0 && Math.abs(o.x - q.x) < 120 && o.y > q.y + 30)).map((q) => [near(q), q]).sort((a, b) => b[0] - a[0])[0], cx = hot[1].x, cy = hot[1].y;
  cam.set(cx, cy, 2);
  const u = (t, a, b) => clamp01((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
  function frame(t) {
    now = t;
    let Z = null; // kreslené scény: přiblížení a střed
    if (t < T.fallen) { const sh = S.strip(t, HITS); Z = [1.06 + 0.24 * ease(u(t, tt.shell, T.fallen)), 67 + sh, 132]; }
    else if (t >= T.marshal && t < T.league) { S.room(t - T.marshal, 0); Z = [1.3 + 0.12 * ease(u(t, T.marshal, T.league)), 67, 143]; }
    else if (t >= T.league && t < T.names) { S.room(t - T.league, 1); Z = [1.3 + 0.12 * ease(u(t, T.league, T.names)), 67, 143]; }
    else if (t >= T.names && t < T.tobacco) { S.trench(t - T.names, 0); Z = [1.1 + 0.08 * ease(u(t, T.names, T.tobacco)), 67, 134]; }
    else if (t >= T.tobacco && t < T.raid) { S.trench(t - T.tobacco, 1); Z = [1.2 + 0.3 * ease(u(t, T.tobacco, T.raid)), 66, 138]; }
    else if (t >= T.raid) { S.raid(t - T.raid, FLARE - T.raid); Z = [1.1 + 0.1 * ease(u(t, T.raid, END - 1)), 67, 111]; }
    const film = !!Z; S.art.style.opacity = film ? 1 : 0;
    if (film) { const lim = (Z[0] - 1) * 50, cl = (v) => Math.max(-lim, Math.min(lim, v)); S.art.style.filter = t > END - 1.3 ? `brightness(${(1 - 0.6 * clamp01((t - END + 1.3) / 0.25)).toFixed(2)})` : ''; S.art.style.transform = `translate(${cl((67.5 - Z[1]) / 135 * 100 * Z[0]).toFixed(3)}%, ${cl((120 - Z[2]) / 240 * 100 * Z[0]).toFixed(3)}%) scale(${Z[0].toFixed(4)})`; }
    setLight(MORN); night.style.opacity = film ? 0 : 1;
    let x, y, z, br = 1.04;
    { const k = u(t, T.fallen, T.marshal); x = cx - 90 + 180 * k; y = cy - 12; z = 4.6; }
    cam.set(x, y, z / 2); // natáčí se na plátně 540×960
    if (game) game.style.filter = `brightness(${(br * (t > END - 1.3 ? 1 - 0.6 * clamp01((t - END + 1.3) / 0.25) : 1)).toFixed(2)}) contrast(1.06) saturate(0.98)`;
    sg.clearRect(0, 0, 135, 240);
    if (!film) for (const [x0, y0, sp, r] of flakes) { const s = r > 0.85 ? 2 : 1; sg.fillStyle = r > 0.6 ? '#e3e8ec' : '#aeb9c4'; sg.fillRect(Math.floor((x0 + Math.sin(t * 0.9 + r * 9) * 4 - t * 3 + 1350) % 135), Math.floor((y0 + t * sp) % 240), s, s); }
    const f = fx(t); paint({ ...f, black: Math.max(f.black, t > END - 0.4 ? clamp01((t - END + 0.4) / 0.35) : 0) }, 0);
    day(t, { n: data.label, sub: 'the guns speak again', from: 0.05, to: tt.shell - 0.15 });
    const show = (id, a, b) => { $(id).style.opacity = Math.min(ease(u(t, a, a + 0.5)), clamp01((b - t) / 0.3)); };
    show('#d8-fell', tt.fallen + 0.1, T.marshal - 0.1); show('#d8-army', tt.army + 0.2, tt.cta - 0.15); show('#d8-cta', tt.cta + 0.1, tt.end - 0.1);
    const logo = t >= END - 1.2, big = $('#rd-big'); big.style.opacity = logo ? Math.min(1, (t - END + 1.2) / 0.3) : 0;
    if (logo && !big.dataset.on) { big.dataset.on = 1; big.className = 'logo'; big.innerHTML = '<span>MUD <i>AND</i> IRON</span>'; }
    const s = sub(t), se = $('#rd-sub'); se.classList.toggle('q', t >= tt.tobacco - 0.05 && t < T.raid);
    if (s && !logo && t >= 0.3) { se.style.opacity = 1; se.style.top = 'auto'; se.style.bottom = '21%'; if (se.dataset.text !== s) { se.dataset.text = s; se.innerHTML = `<span>${s.replace(/\w+-\w+/g, '<i style="font-style:normal;white-space:nowrap">$&</i>')}</span>`; } } else se.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt, T, info: { T, tt, END, cx, cy, n: hot[0] } };
}
