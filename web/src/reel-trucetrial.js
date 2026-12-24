// Trial reel k příměří (24. 12. 2026): dva výstřely → ticho → zápas, harmonika, společný pohřeb, přejezd přes setkání → výzva k narukování.
// Všechno je skutečná mapa hry (truce-fx.js) se skutečnými vojáky, žádné kreslené scény.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, clamp01, ease } from './reel-kit.js';
import { makeFight } from './fight-fx.js';
import script from '../../marketing/reels/trucetrial.script.json';

const files = import.meta.glob('../../marketing/reels/trucetrial.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
#tt-snow { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; }
#rd-sub span { display: inline-block; text-wrap: balance; }
.tt-t { position: absolute; left: 0; right: 0; top: 16%; text-align: center; font-family: 'Silkscreen', monospace; opacity: 0; background: linear-gradient(180deg, rgba(14,13,12,0), rgba(14,13,12,0.82) 18%, rgba(14,13,12,0.82) 82%, rgba(14,13,12,0)); padding: 24px 0; text-shadow: 3px 3px 0 #0e0d0c; }
.tt-t .s { font-size: 25px; color: #e3d9c3; line-height: 1.3; } .tt-t .a { font-size: 50px; line-height: 1.15; color: #d98f3f; } .tt-t .m { font-size: 36px; line-height: 1.25; color: #e3d9c3; } .tt-t .m i { font-style: normal; color: #d98f3f; }
#tt-night { position: fixed; z-index: 1; pointer-events: none; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; mix-blend-mode: multiply; }
`;

export async function startTruceTrialReel({ cam, life, soldiers, tex, anims }) {
  let vo = files['../../marketing/reels/trucetrial.vo.json'];
  if (!vo) { let c = 0; vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) }; vo.seconds = c + 1.6; }
  const C = cues(vo), END = vo.seconds, tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])])), sub = subtitles(vo);
  const T = { con: 1.35, stop: tt.stop - 0.15, ball: tt.ball - 0.1, song: tt.song - 0.2, rites: tt.rites - 0.2, many: tt.many - 0.2, cta: tt.cta - 0.2, end: tt.end - 0.2 };
  const fx = transitions([[0.35, 'flash', 0.15], [T.con + 0.35, 'flash', 0.15], [T.stop, 'black', 0.5], [T.song, 'black', 0.3], [T.rites, 'black', 0.3], [T.many, 'black', 0.3], [T.cta, 'black', 0.3], [T.end, 'black', 0.3]]);
  const SFX = [[0.35, 'shoot', 0], [T.con + 0.35, 'shoot', 0], [tt.cta, 'bell', 0], [END - 1.3, 'end', 0]];
  const G = window.__front.truceFx.groups;

  // hrdina úvodu: kus zákopu s nejvíc skutečnými vojáky vedle sebe a daleko od skupinek venku
  const pickHero = (f) => {
    const hs = soldiers.filter((s) => !s.vacant && s.handle && s.faction === f && s.slot?.line === 'front' && s.slot.d === (f ? 4 : 0) && !s.wounded && !s.onWire);
    const score = (a) => hs.filter((q) => q.y === a.y && Math.abs(q.x - a.x) < 110).length - 3 * G.filter((q) => Math.hypot(q.x - a.x, q.y - a.y) < 190).length;
    return hs.reduce((b, s) => { const n = score(s); return n > b[1] ? [s, n] : b; }, [hs[0], -99])[0];
  };
  const H = [pickHero(0), pickHero(1)], fight = await makeFight({ anims, soldiers, tex });
  H.forEach((h, f) => { const at = f ? T.con : 0, key = f ? 'concord' : 'hegemony', dir = f ? 'north' : 'south'; fight.puppet({ x: h.x, y: h.y, from: 0, to: T.stop + 0.2, keys: [{ t0: 0, key, anim: 'idle', dir, fps: 4, loop: true }, { t0: at + 0.05, key, anim: 'fire', dir, fps: 9 }, { t0: at + 1.25, key, anim: 'idle', dir, fps: 4, loop: true }] }); });

  life.debug.quiet?.(true);
  cam.set(H[0].x, H[0].y + 14, 3); // první záběr se načte hned, aby video nezačalo prázdnou mapou
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `<canvas id="tt-snow" width="135" height="240"></canvas><div class="tt-t" id="tt-0"><div class="s">A WAR PLAYED IN THE COMMENTS</div><div class="a">JUST STOPPED</div></div><div class="tt-t" id="tt-2"><div class="s">JOIN THEM. COMMENT</div><div class="m">HEGEMONY <i>CHRISTMAS</i></div><div class="s">OR</div><div class="m">CONCORD <i>CHRISTMAS</i></div></div><div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  const paint = fxLayers(root), $ = (s) => root.querySelector(s), game = document.querySelector('canvas:not(#tt-snow)'), sg = $('#tt-snow').getContext('2d');
  // večerní světlo: po stupních s ditheringem, uprostřed teplé (světlejší než u prvního reelu, ať je vidět, co dělají)
  const night = document.createElement('canvas'); night.id = 'tt-night'; night.width = 135; night.height = 240; document.body.insertBefore(night, root);
  const ng = night.getContext('2d'), NC = ['#4d5c80', '#667692', '#8a94a8', '#b4b2ae', '#dccbab', '#f6e8cb'], BY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  for (let y = 0; y < 240; y++) for (let x = 0; x < 135; x++) { const d = Math.hypot((x - 67) / 92, (y - 120) / 104), v = clamp01(1.25 - d) * 4.99, i = Math.floor(v); ng.fillStyle = NC[Math.min(5, i + (v - i > (BY[y & 3][x & 3] + 0.5) / 16 ? 1 : 0))]; ng.fillRect(x, y, 1, 1); }
  const rnd = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }, flakes = [...Array(80).keys()].map((n) => [rnd(n) * 135, rnd(n + 99) * 240, 12 + rnd(n + 7) * 18, rnd(n + 55)]);
  let hidden = [], now = 0;
  window.__reelPost = () => {
    for (const o of hidden) o.visible = true; hidden = [];
    const hide = (o) => { if (o && o.visible) { o.visible = false; hidden.push(o); } }, fr = window.__front;
    if (now < T.stop + 0.2) for (const h of H) { hide(h.sprite); hide(h.dogSprite); for (const q of soldiers) if (q !== h && q.sprite && Math.abs(q.sprite.x - h.x) < 15 && Math.abs(q.sprite.y - h.y) < 30) { hide(q.sprite); hide(q.dogSprite); } }
    hide(fr?.orderFx?.flash);
    for (const pl of fr?.planeFx?.planes || []) { hide(pl.body); hide(pl.shadow); }
  };
  // skupinky do záběru: zápas s nejvíc skutečnými hráči, pohřeb a harmonika co nejblíž
  const real = (g) => window.__front.truceFx.actors.filter((a) => a.g === g && a.s).length, kind = (k) => G.filter((q) => q.kind === k).sort((a, b) => real(b) - real(a));
  const match = kind('match')[0], music = kind('music')[0], rites = kind('rites')[0], chat = kind('chat')[0] || music;
  // přejezd: nejhustší kus země nikoho (co nejvíc lidí venku najednou)
  const acts = window.__front.truceFx.actors, near = (g) => acts.filter((a) => Math.abs(a.hx - g.x) < 230 && Math.abs(a.hy - g.y) < 75), wide = G.filter((g) => g !== match && Math.abs(g.x - match.x) > 200).reduce((b, g) => (near(g).length > near(b).length ? g : b)), wy = near(wide).reduce((q, a) => q + a.hy, 0) / near(wide).length;
  const u = (t, a, b) => clamp01((t - a) / (b - a));
  function frame(t) {
    now = t; fight.update(t);
    let x, y, z, br = 1.08;
    if (t < T.con) { x = H[0].x; y = H[0].y + 14; z = 6 + 0.3 * u(t, 0, T.con); br = 1.15; }
    else if (t < T.stop) { x = H[1].x; y = H[1].y - 14; z = 6 + 0.3 * u(t, T.con, T.stop); br = 1.25; }
    else if (t < T.song) { x = match.x + clamp01(0.5 + ((match.ball?.x ?? match.x) - match.x) / 100) * 16 - 8; y = match.y - 20; z = 6 + 1.3 * ease(u(t, T.stop, T.song)); }
    else if (t < T.rites) { x = music.x; y = music.y - 16; z = 7 + 0.8 * ease(u(t, T.song, T.rites)); }
    else if (t < T.many) { x = rites.x; y = rites.y - 10; z = 7.4 + 0.5 * ease(u(t, T.rites, T.many)); }
    else if (t < T.cta) { const p = ease(u(t, T.many, T.cta)); x = wide.x - 120 + 240 * p; y = wy - 14; z = 4.4; }
    else if (t < T.end) { x = chat.x; y = chat.y - 34; z = 6.4 - 0.5 * ease(u(t, T.cta, T.end)); }
    else { x = match.x; y = match.y - 20; z = 5.6 - 0.6 * ease(u(t, T.end, END)); }
    if (t > END - 1.3) br *= 1 - 0.68 * clamp01((t - END + 1.3) / 0.25);
    cam.set(x, y, z / 2); // natáčí se na plátně 540×960
    if (game) game.style.filter = `sepia(0.06) brightness(${br.toFixed(2)}) contrast(1.08) saturate(0.98)`;
    sg.clearRect(0, 0, 135, 240);
    for (const [x0, y0, sp, r] of flakes) { const s = r > 0.85 ? 2 : 1; sg.fillStyle = r > 0.6 ? '#e3e8ec' : '#aeb9c4'; sg.fillRect(Math.floor((x0 + Math.sin(t * 0.9 + r * 9) * 4 - t * 3 + 1350) % 135), Math.floor((y0 + t * sp) % 240), s, s); }
    const f = fx(t); paint({ ...f, black: Math.max(f.black, t > END - 0.4 ? clamp01((t - END + 0.4) / 0.35) : 0) }, 0);
    $('#tt-0').style.opacity = t < T.song - 0.3 ? 1 : clamp01((T.song - t) / 0.3); // háček je vidět od prvního snímku
    $('#tt-2').style.opacity = Math.min(ease(u(t, tt.cta + 0.2, tt.cta + 0.6)), clamp01((T.end - 0.05 - t) / 0.2));
    const logo = t >= END - 1.2, big = $('#rd-big'); big.style.opacity = logo ? Math.min(1, (t - END + 1.2) / 0.3) : 0;
    if (logo && !big.dataset.on) { big.dataset.on = 1; big.className = 'logo'; big.innerHTML = '<span>MUD <i>AND</i> IRON</span>'; }
    const s = sub(t), se = $('#rd-sub');
    if (s && !logo && t >= 0.3) { se.style.opacity = 1; se.style.top = 'auto'; se.style.bottom = '22%'; if (se.dataset.text !== s) { se.dataset.text = s; se.innerHTML = `<span>${s}</span>`; } } else se.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt, T, info: { match: real(match), music: real(music), rites: real(rites), chat: real(chat), wide: near(wide).length, heroes: H.map((h) => h.handle) } };
}
