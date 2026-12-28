// Akviziční filmový reel „DRY SOCKS“ (27. 12. 2026): skutečný příběh dvou hráčů z deníků Day 45–48 (příměří → výstřel). Kreslené scény cinema-socks.js, výzva nad skutečnou mapou.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, clamp01, ease } from './reel-kit.js';
import { makeSocksScenes } from './cinema-socks.js';
import script from '../../marketing/reels/drysocks.script.json';

const files = import.meta.glob('../../marketing/reels/drysocks.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
#ds-art, #ds-snow { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; }
#rd-sub span { display: inline-block; text-wrap: balance; }
.ds-t { position: absolute; left: 0; right: 0; top: 14.5%; text-align: center; font-family: 'Silkscreen', monospace; opacity: 0; text-shadow: 3px 3px 0 #0e0d0c; background: linear-gradient(180deg, rgba(14,13,12,0), rgba(14,13,12,0.8) 18%, rgba(14,13,12,0.8) 82%, rgba(14,13,12,0)); padding: 24px 0; }
.ds-t .a { font-size: 50px; line-height: 1.12; color: #d98f3f; } .ds-t .s { font-size: 24px; line-height: 1.35; color: #e3d9c3; }
#ds-cta { position: absolute; left: 0; right: 0; top: 15%; text-align: center; font-family: 'Silkscreen', monospace; opacity: 0; text-shadow: 3px 3px 0 #0e0d0c; }
#ds-cta .q { font-size: 46px; line-height: 1.14; color: #e3d9c3; } #ds-cta .c { font-size: 27px; margin-top: 16px; color: #f0b45a; } #ds-duo { display: block; width: 540px; height: 240px; image-rendering: pixelated; margin-top: 8px; }
#ds-cta .n { display: flex; justify-content: center; gap: 18px; margin-top: 10px; } #ds-cta b { font-weight: 400; font-size: 32px; width: 236px; padding: 10px 0 13px; background: #454d53; border: 4px solid #0e0d0c; box-shadow: inset 0 0 0 3px #8a9295; color: #fff6dc; } #ds-cta b.con { background: #5d5a2c; box-shadow: inset 0 0 0 3px #c9c26a; }
#ds-cta .j { font-size: 22px; margin-top: 20px; color: #e3d9c3; } #ds-cta .l { font-size: 40px; margin-top: 26px; color: #f0b45a; opacity: 0; }
#ds-who { display: flex; background: none; top: 15%; padding: 0; } #ds-who div { flex: 1; font-size: 28px; line-height: 1.3; color: #e3d9c3; } #ds-who i { display: block; font-style: normal; font-size: 21px; color: #d98f3f; }
`;
export async function startDrySocksReel({ cam, life }) {
  let vo = files['../../marketing/reels/drysocks.vo.json'];
  if (!vo) { let c = 0; vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text[0] === '~' ? +text.slice(1) : text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) }; vo.seconds = c + 2.6; }
  const C = cues(vo), END = vo.seconds, tt = Object.fromEntries(script.lines.filter((l) => l[2]).map((l) => [l[2], C.at(l[2])])), sub = subtitles({ ...vo, lines: vo.lines.filter((l) => l[2][0] !== '~') });
  const T = Object.fromEntries(['sees', 'back', 'mug', 'cards', 'gift', 'grave', 'wave', 'helmet', 'fire', 'name', 'heir', 'real', 'cta'].map((k) => [k, tt[k] - 0.25]));
  const SHOT = tt.fire + C.len('fire') + 0.25, POST = SHOT + 0.75, IN = tt.gift + C.len('gift') * 0.42;
  const fx = transitions([[T.sees, 'black', 0.12], [T.back, 'black', 0.7], [T.mug, 'black', 0.3], [T.cards, 'black', 0.4], [T.gift, 'black', 0.4], [T.grave, 'black', 0.4], [T.wave, 'black', 0.4], [T.helmet - 0.2, 'black', 0.8], [T.fire, 'black', 0.1], [T.real, 'black', 0.4], [T.cta, 'black', 0.4]]);
  const SFX = [[T.back, 'bell', 0], [SHOT, 'shoot', 0], [END - 2.2, 'end', 0]];
  const S = await makeSocksScenes();
  life?.debug?.quiet?.(true); document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `<canvas id="ds-snow" width="135" height="240"></canvas><div class="ds-t" id="ds-who"><div>TEODOR<i>HEGEMONY</i></div><div>KAREL<i>CONCORD</i></div></div>
<div class="ds-t" id="ds-real"><div class="s">A TRUE STORY FROM</div><div class="a" style="font-size:42px">TWO PLAYERS'<br>DIARIES</div></div>
<div id="ds-cta"><div class="q">WHICH SIDE<br>ARE YOU ON?</div><div class="c">COMMENT ONE WORD</div><canvas id="ds-duo" width="90" height="40"></canvas><div class="n"><b>HEGEMONY</b><b class="con">CONCORD</b></div><div class="j" id="ds-join">YOUR SOLDIER JOINS THE FRONT</div><div class="l" id="ds-logo">MUD AND IRON</div></div><div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root); S.art.id = 'ds-art'; root.prepend(S.art);
  const paint = fxLayers(root), $ = (s) => root.querySelector(s), game = document.querySelector('canvas:not(#ds-art):not(#ds-snow)'), sg = $('#ds-snow').getContext('2d');
  const rnd = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }, flakes = [...Array(70).keys()].map((n) => [rnd(n) * 135, rnd(n + 99) * 240, 10 + rnd(n + 7) * 15, rnd(n + 55)]);
  let hidden = [];
  window.__reelPost = () => { for (const o of hidden) o.visible = true; hidden = []; const hide = (o) => { if (o && o.visible) { o.visible = false; hidden.push(o); } }, fr = window.__front; hide(fr?.orderFx?.flash); for (const pl of fr?.planeFx?.planes || []) { hide(pl.body); hide(pl.shadow); } };
  // výzva: přejezd od první linie Hegemonie k první linii Concordu v nejplnějším místě
  const sold = window.__front.soldiers.filter((q) => q.sprite && q.slot?.line === 'front').map((q) => ({ x: q.sprite.x, y: q.sprite.y, f: q.faction })), n = (q) => sold.filter((o) => o.f === q.f && Math.abs(o.x - q.x) < 130 && Math.abs(o.y - q.y) < 40).length, best = (f, x0) => sold.filter((q) => q.f === f && (x0 == null || Math.abs(q.x - x0) < 160)).map((q) => [n(q), q]).sort((a, b) => b[0] - a[0])[0]?.[1];
  const hA = best(0) || { x: 0, y: 0 }, cA = best(1, hA.x) || hA; const yOf = (f, pick) => pick(...sold.filter((q) => q.f === f && Math.abs(q.x - hA.x) < 110).map((q) => q.y)), y0 = yOf(0, Math.max) + 10, y1 = yOf(1, Math.min) + 20; cam.set(hA.x, y0, 2);
  const u = (t, a, b) => clamp01((t - a) / (b - a)), e = (t, a, b) => ease(u(t, a, b));
  function frame(t) {
    let Z = null, film = true;
    if (t < T.sees) { S.aim(t + 0.6, 0, -1); Z = [1.85 + 0.4 * e(t, 0, T.sees), 66, 178]; }
    else if (t < T.back) { S.scope(t, 0.42 * e(t, T.sees + 0.2, T.sees + 1.2)); Z = [2.1 + 0.15 * u(t, T.sees, T.back), 67, 116]; }
    else if (t < T.mug) { S.walk(t < tt.walk ? 0.1 + (t - T.back) * 0.001 : t - tt.walk + 0.1); Z = [1.12 + 0.28 * e(t, T.back, T.mug), 68, 150 - 6 * u(t, T.back, T.mug)]; }
    else if (t < T.cards) { S.mug(t - T.mug, (T.cards - T.mug) * 0.52); Z = [1.5 + 0.25 * e(t, T.mug, T.cards), 69, 143]; }
    else if (t < T.gift) { S.cards(t - T.cards); Z = [1.45 + 0.35 * e(t, T.cards, T.gift), 67, 150]; }
    else if (t < T.grave) { S.gift(t); const k = e(t, IN, IN + 1.1); Z = [1.75, 48 + 32 * k, 114 + 38 * k]; }
    else if (t < T.wave) { S.grave(t - T.grave); Z = [1.35 + 0.15 * u(t, T.grave, T.wave), 65, 158]; }
    else if (t < T.helmet - 0.2) { S.wave(t - T.wave, Math.max(1, tt.wave - T.wave + C.len('wave') * 0.36)); Z = [1.3 - 0.1 * u(t, T.wave, T.helmet), 67, 148]; }
    else if (t < T.fire) { S.scope(t, 0.42 * e(t, tt.helmet + 0.6, tt.helmet + 1.8) + 0.58 * e(t, T.fire - 1.0, T.fire - 0.1)); Z = [2.1 + 0.4 * u(t, T.helmet, T.fire), 67, 116]; }
    else if (t < POST) { S.aim(3, 1, t - SHOT); Z = [2.2, 66, 178]; }
    else if (t < T.real) { S.post(t - POST, tt.heir - POST - 1.7); Z = [1.55 + 0.25 * u(t, POST, T.real), 72, 156]; }
    else if (t < T.cta) { S.dugout(t); Z = [1.5 + 0.2 * u(t, T.real, T.cta), 72, 149]; }
    else film = false;
    S.art.style.opacity = film ? 1 : 0;
    const kick = t >= SHOT && t < SHOT + 0.25 ? Math.sin((t - SHOT) * 50) * 1.4 : 0;
    if (film) { const lim = (Z[0] - 1) * 50, cl = (v) => Math.max(-lim, Math.min(lim, v)); S.art.style.transform = `translate(${cl((67.5 - Z[1] + kick) / 135 * 100 * Z[0]).toFixed(3)}%, ${cl((120 - Z[2]) / 240 * 100 * Z[0]).toFixed(3)}%) scale(${Z[0].toFixed(4)})`; }
    const k = e(t, T.cta, END - 1.2), dim = 0.34;
    cam.set(hA.x + (cA.x - hA.x) * k, y0 + (y1 - y0) * k, 2.0); if (game) game.style.filter = `brightness(${(1.0 * dim).toFixed(2)}) contrast(1.06)`;
    sg.clearRect(0, 0, 135, 240); if (!film) for (const [x0, y0, sp, r] of flakes) { const s = r > 0.85 ? 2 : 1; sg.fillStyle = r > 0.6 ? '#e3e8ec' : '#aeb9c4'; sg.fillRect(Math.floor((x0 + Math.sin(t * 0.9 + r * 9) * 4 - t * 3 + 1350) % 135), Math.floor((y0 + t * sp) % 240), s, s); }
    const f = fx(t); paint({ ...f, black: Math.max(f.black, t > SHOT + 0.16 && t < POST + 0.5 ? Math.min(1, (t - SHOT - 0.16) / 0.05) * (t < POST ? 1 : clamp01((POST + 0.5 - t) / 0.5)) : 0, t > END - 0.4 ? clamp01((t - END + 0.4) / 0.35) : 0) }, 0);
    const show = (id, a, b) => { $(id).style.opacity = Math.min(ease(u(t, a, a + 0.4)), clamp01((b - t) / 0.25)); };
    show('#ds-who', T.mug + 0.3, T.cards - 0.1); show('#ds-real', T.real + 0.3, T.cta - 0.1); $('#ds-cta').style.opacity = t >= T.cta ? 1 : 0; if (t >= T.cta) S.duo($('#ds-duo').getContext('2d'), t); $('#ds-logo').style.opacity = ease(u(t, END - 2.2, END - 1.9));
    const s = sub(t), se = $('#rd-sub');
    if (s && t >= 0.3 && t < T.cta) { se.style.opacity = 1; se.style.top = 'auto'; se.style.bottom = '21%'; if (se.dataset.text !== s) { se.dataset.text = s; se.innerHTML = `<span>${s}</span>`; } } else se.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt, T, info: { T, tt, END, SHOT, POST } };
}
