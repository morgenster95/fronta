// Day reel Day 49 (28. 12. 2026) + výzva RAID / TANK: raid na mapě (obě strany) → tabák u ohně → padlí (mapa) → rodokmen skutečného rodu → tank mezi raidery a výzva → počty.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, dayTitle, clamp01, ease } from './reel-kit.js';
import { makeD49Scene } from './cinema-d49.js';
import script from '../../marketing/reels/front49.script.json';
import { drawFamilyTree } from './family-tree.js';
import data from '../../marketing/reels/front49.data.json';

const files = import.meta.glob('../../marketing/reels/front49.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
#d8-art, #d8-snow { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; }
#rd-sub span { display: inline-block; text-wrap: balance; } #rd-sub.q span { color: #f6cf86; }
.d8-t { position: absolute; left: 0; right: 0; top: 16%; text-align: center; font-family: 'Silkscreen', monospace; opacity: 0; background: linear-gradient(180deg, rgba(14,13,12,0), rgba(14,13,12,0.82) 18%, rgba(14,13,12,0.82) 82%, rgba(14,13,12,0)); padding: 24px 0; text-shadow: 3px 3px 0 #0e0d0c; }
.d8-t .s { font-size: 25px; color: #e3d9c3; line-height: 1.3; } .d8-t .a { font-size: 50px; line-height: 1.15; color: #d98f3f; } .d8-t .p { display: flex; justify-content: center; gap: 44px; font-size: 20px; color: #e3d9c3; margin-top: 8px; } .d8-t .p b { display: block; font-weight: 400; font-size: 32px; color: #d98f3f; }
.d8-o { position: absolute; width: 43%; box-sizing: border-box; padding: 15px 16px 13px; background: #d8cba8; border: 5px solid #0e0d0c; box-shadow: inset 0 0 0 4px #b9a87e, 8px 8px 0 rgba(14,13,12,0.55); color: #1c1a17; font-family: 'Silkscreen', monospace; text-align: center; opacity: 0; }
.d8-o .k { font-size: 25px !important; margin-top: 4px; color: #7a2f22 !important; } .d8-o .h { font-size: 21px; line-height: 1.12; margin: 6px 0; } .d8-o .f { font-size: 16px; color: #4a4030; }
#d9-tree { position: absolute; left: 7%; width: 86%; top: 0; opacity: 0; transform-origin: 50% 0; box-shadow: 0 0 0 5px #0e0d0c; } #d9-back { position: absolute; inset: 0; background: #1c1a17; opacity: 0; }
#d8-night { position: fixed; z-index: 1; pointer-events: none; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; mix-blend-mode: multiply; }
`;

export async function startDay49Reel({ cam }) {
  let vo = files['../../marketing/reels/front49.vo.json'];
  if (!vo) { let c = 0; vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) }; vo.seconds = c + 1.9; }
  const C = cues(vo), END = vo.seconds, tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])])), sub = subtitles(vo);
  const T = { raid: tt.raid - 0.3, tobacco: tt.tobacco - 0.3, fallen: tt.fallen - 0.3, tree: tt.tree - 0.2, tank: tt.tank - 0.4 };
  const fx = transitions([[T.raid, 'black', 0.25], [T.tobacco, 'black', 0.4], [T.fallen, 'black', 0.3], [T.tree, 'black', 0.3], [T.tank, 'black', 0.4]]);
  const SFX = [[tt.day + 0.2, 'drum', 0], [tt.raid + 0.5, 'boomv', 0.5], [tt.fallen, 'drum', 0], [tt.tank + 0.5, 'boomv', 0.8], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];
  const S = await makeD49Scene(), H = data.house;
  const { canvas: tree } = await drawFamilyTree({ gens: H.gens, family: H.family, faction: H.faction, factionName: H.faction ? 'Concord' : 'Hegemony', site: 'mudandiron.app', sprite: (a) => `/assets/soldiers/${H.faction ? 'concord' : 'hegemony'}${a && a !== 'rifleman' ? `_${a}` : ''}_south.png` });

  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  const N = (n) => n.toLocaleString('en-US'), sum = (a) => a[0] + a[1], two = (a) => `<div class="p"><div>HEGEMONY<b>${N(a[0])}</b></div><div>CONCORD<b>${N(a[1])}</b></div></div>`;
  root.innerHTML = `<canvas id="d8-snow" width="135" height="240"></canvas><div id="d9-back"></div>
<div class="d8-t" id="d9-raid"><div class="s">KILLED IN THE RAID</div><div class="a">${N(sum(data.raidKills))}</div><div class="s" style="margin-top:8px">RAIDERS WHO DID NOT COME BACK</div><div class="a">${N(sum(data.raidFell))}</div></div>
<div class="d8-t" id="d8-fell"><div class="a">${N(sum(data.fallen))}</div><div class="s">FELL TODAY</div>${two(data.fallen)}</div>
<div class="d8-t" id="d8-cta"><div class="s">TANK COMMANDERS: COMMENT</div><div class="a" style="font-size:70px;line-height:1.05">TANK</div><div class="s" style="margin-top:8px">EVERYONE ELSE: COMMENT</div><div class="a" style="font-size:70px;line-height:1.05">RAID</div></div>
<div class="d8-t" id="d8-army"><div class="a">${N(sum(data.army))}</div><div class="s">AT THE FRONT</div>${two(data.army)}</div>
<div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  tree.id = 'd9-tree'; root.querySelector('#d9-back').after(tree);
  S.art.id = 'd8-art'; root.prepend(S.art);
  const day = dayTitle(root), paint = fxLayers(root), $ = (s) => root.querySelector(s), game = document.querySelector('canvas:not(#d8-art):not(#d8-snow):not(#d8-night):not(#d9-tree)'), sg = $('#d8-snow').getContext('2d');
  const night = document.createElement('canvas'); night.id = 'd8-night'; night.width = 135; night.height = 240; document.body.insertBefore(night, root);
  const ng = night.getContext('2d'), BY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], MORN = ['#8a94a8', '#a4acb4', '#c3cad0', '#dde2e4', '#eef0ee', '#ffffff'], DARK = ['#4d5c80', '#667692', '#8a94a8', '#a9b3c4', '#c3cad0', '#dde2e4'];
  let light = null; const setLight = (NC) => { if (light === NC) return; light = NC; for (let y = 0; y < 240; y++) for (let x = 0; x < 135; x++) { const d = Math.hypot((x - 67) / 92, (y - 120) / 104), v = clamp01(1.3 - d) * 4.99, i = Math.floor(v); ng.fillStyle = NC[Math.min(5, i + (v - i > (BY[y & 3][x & 3] + 0.5) / 16 ? 1 : 0))]; ng.fillRect(x, y, 1, 1); } };
  const rnd = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }, flakes = [...Array(70).keys()].map((n) => [rnd(n) * 135, rnd(n + 99) * 240, 10 + rnd(n + 7) * 15, rnd(n + 55)]);
  let hidden = [];
  window.__reelPost = () => {
    for (const o of hidden) o.visible = true; hidden = [];
    const hide = (o) => { if (o && o.visible) { o.visible = false; hidden.push(o); } }, fr = window.__front;
    hide(fr?.orderFx?.flash);
    for (const pl of fr?.planeFx?.planes || []) { hide(pl.body); hide(pl.shadow); }
  };
  const F = window.__front, all = F.soldiers.filter((q) => q.sprite), out = (f) => all.filter((q) => q.faction === f && q.onWire?.raid), TK = (F.tankRoutes()?.tanks || []).filter((k) => k.rec?.onRaid);
  // nejhustší místo raiderů dané strany, dál od tanku (včera tanky na raidu nebyly)
  const spot = (f) => { const l = out(f), q = l.filter((a) => !TK.some((k) => Math.abs(k.body.x - a.x) < 700)).map((a) => [l.filter((b) => Math.abs(a.x - b.x) < 130).length, a]).sort((a, b) => b[0] - a[0])[0]; return q ? { x: q[1].x, y: q[1].y, n: q[0] } : { x: 0, y: 0, n: 0 }; };
  const A = spot(0), B = spot(1), tankH = TK.find((k) => k.f === 0) || TK[0];
  const line = all.filter((q) => q.slot?.line === 'front' && !q.onWire && q.faction === 1 && q.status === 0 && Math.abs(q.sprite.y - q.y) < 12 && Math.abs(q.sprite.x - q.x) < 40), L = line.map((a) => [line.filter((b) => Math.abs(a.x - b.x) < 150).length, a]).sort((a, b) => b[0] - a[0])[0][1];
  cam.set(A.x, A.y, 2);
  const u = (t, a, b) => clamp01((t - a) / (b - a));
  function frame(t) {
    const film = t >= T.tobacco && t < T.fallen, onTree = t >= T.tree && t < T.tank;
    S.art.style.opacity = film ? 1 : 0;
    if (film) { S.yard(t - T.tobacco); const k = ease(u(t, T.tobacco, T.fallen)), z = 1.08 + 0.42 * k, lim = (z - 1) * 50, cl = (v) => Math.max(-lim, Math.min(lim, v)); S.art.style.transform = `translate(${cl((67.5 - (62 + 12 * k)) / 135 * 100 * z).toFixed(3)}%, ${cl((120 - 146) / 240 * 100 * z).toFixed(3)}%) scale(${z.toFixed(4)})`; }
    $('#d9-back').style.opacity = tree.style.opacity = onTree ? 1 : 0;
    if (onTree) { const h = 960 * (root.clientHeight / 960), th = tree.clientHeight, k = ease(u(t, T.tree + 1.5, T.tree + 3)); tree.style.transform = `translateY(${Math.round(h * 0.05 + (h * 0.735 - th * 0.915 - h * 0.05) * k)}px) scale(${(1.32 - 0.32 * k).toFixed(3)})`; }
    const dark = t < T.tobacco || t >= T.tank; setLight(dark ? DARK : MORN); night.style.opacity = film || onTree ? 0 : 1;
    let x = A.x - 40 + 80 * u(t, 0, T.raid), y = A.y + 16, z = 4.4;
    if (t >= T.raid) { x = B.x + 40 - 80 * u(t, T.raid, T.tobacco); y = B.y - 16; }
    if (t >= T.fallen) { x = L.x - 80 + 160 * u(t, T.fallen, T.tree); y = L.y - 14; z = 4.6; }
    if (t >= T.tank && tankH) { x = tankH.body.x; y = tankH.legs[0].a[1] - 14; z = 4.6 - 0.8 * ease(u(t, T.tank, tt.army)); }
    cam.set(x, y, z / 2);
    const br = dark ? 1.22 : 1.06; if (game) game.style.filter = `brightness(${(br * (t > END - 1.3 ? 1 - 0.6 * clamp01((t - END + 1.3) / 0.25) : 1)).toFixed(2)}) contrast(1.06) saturate(0.98)`;
    sg.clearRect(0, 0, 135, 240);
    if (!film && !onTree) for (const [x0, y0, sp, r] of flakes) { const s = r > 0.85 ? 2 : 1; sg.fillStyle = r > 0.6 ? '#e3e8ec' : '#aeb9c4'; sg.fillRect(Math.floor((x0 + Math.sin(t * 0.9 + r * 9) * 4 - t * 3 + 1350) % 135), Math.floor((y0 + t * sp) % 240), s, s); }
    const f = fx(t); paint({ ...f, black: Math.max(f.black, t > END - 0.4 ? clamp01((t - END + 0.4) / 0.35) : 0) }, 0);
    day(t, { n: data.label, sub: `${sum(data.raid)} went over the top`, from: 0.05, to: T.raid - 0.1 });
    const show = (id, a, b) => { $(id).style.opacity = Math.min(ease(u(t, a, a + 0.5)), clamp01((b - t) / 0.3)); };
    show('#d9-raid', tt.raid + 0.1, T.tobacco - 0.1); show('#d8-fell', tt.fallen + 0.1, T.tree - 0.1); show('#d8-cta', tt.cta - 0.1, tt.army - 0.1); show('#d8-army', tt.army + 0.1, END - 1.3);
    const logo = t >= END - 1.2, big = $('#rd-big'); big.style.opacity = logo ? Math.min(1, (t - END + 1.2) / 0.3) : 0;
    if (logo && !big.dataset.on) { big.dataset.on = 1; big.className = 'logo'; big.innerHTML = '<span>MUD <i>AND</i> IRON</span>'; }
    const s = sub(t), se = $('#rd-sub');
    if (s && !logo && t >= 0.3) { se.style.opacity = 1; se.style.top = 'auto'; se.style.bottom = '21%'; if (se.dataset.text !== s) { se.dataset.text = s; se.innerHTML = `<span>${s.replace(/\w+-\w+/g, '<i style="font-style:normal;white-space:nowrap">$&</i>')}</span>`; } } else se.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt, T, info: { A, B, tanks: TK.length } };
}
