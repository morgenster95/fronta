// Filmový reel „THE RIFLE REMEMBERS“ (22. 12. 2026, rodové pušky pro patrony; čistě filmový, bez panelů): výstřel v noci (mapa) → zářez do pažby → smrt na stejném místě (mapa)
// → družstvo si pušku nechá (kryt) → kříž ve sněhu, pes čeká, nástupce dostane pušku → spočítá zářezy a přidá svůj → svítání na stejném místě (mapa) + titulek.
// Kreslené scény cinema-rifle.js; na mapě hrají herci ze hry na místě skutečného vojáka (rodina je smyšlená, žádná jmenovka).
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, clamp01, ease } from './reel-kit.js';
import { makeFight } from './fight-fx.js';
import { makeRifleScenes } from './cinema-rifle.js';
import script from '../../marketing/reels/familyrifle.script.json';

const files = import.meta.glob('../../marketing/reels/familyrifle.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
#fr-art, #fr-snow { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; opacity: 0; }
#rd-sub span { display: inline-block; text-wrap: balance; }
#fr-title { position: absolute; left: 0; right: 0; top: 17%; text-align: center; font-family: 'Silkscreen', monospace; opacity: 0; background: linear-gradient(180deg, rgba(14,13,12,0), rgba(14,13,12,0.72) 22%, rgba(14,13,12,0.72) 78%, rgba(14,13,12,0)); padding: 34px 0; }
#fr-title .a { font-size: 58px; line-height: 1.1; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; } #fr-title .a i { font-style: normal; color: #d98f3f; }
#fr-night { position: fixed; z-index: 1; pointer-events: none; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; mix-blend-mode: multiply; }
#fr-title .b { font-size: 21px; color: #c9b99a; text-shadow: 3px 3px 0 #0e0d0c; margin-top: 16px; line-height: 1.35; }
`;

export async function startFamilyRifleReel({ cam, life, soldiers, tex, anims }) {
  let vo = files['../../marketing/reels/familyrifle.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 3.2;
  }
  const C = cues(vo), END = vo.seconds, tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sub = subtitles(vo);
  const FIRE = 1.0, CUT = 2.7, FALL = tt.fall - 0.35, SHOT = tt.fall + 1.7, KEEP = tt.keep - 0.35, HEIR = tt.heir - 0.35, COUNT = tt.count - 0.35, LAST = tt.end - 0.35;
  const HAND = Math.min(HEIR + 5.4, COUNT - 2.0); // předání: krátká tma, pak má pušku nástupce
  const fx = transitions([[CUT, 'black', 0.2], [FALL, 'black', 0.3], [SHOT, 'flash', 0.3], [KEEP, 'black', 0.7], [HEIR, 'black', 0.5], [HAND, 'black', 0.5], [COUNT, 'black', 0.4], [LAST, 'black', 0.5]]);
  const SFX = [[FIRE + 0.62, 'shoot', 0], [FALL + 0.1, 'bell', 0], [SHOT, 'shoot', 0], [LAST, 'bell', 0], [END - 1.3, 'end', 0]];

  // místo na mapě: přední linie Hegemonie, volné okolí (sousedé jen dál, ať je hrdina celý vidět)
  const hs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 0 && s.slot?.line === 'front' && s.y > 1000 && s.y < 1300);
  const hMax = Math.max(...hs0.map((s) => s.y)), hs = hs0.filter((s) => s.y > hMax - 30).sort((a, b) => a.x - b.x);
  const spot = +(new URLSearchParams(location.search).get('spot') || 0.38);
  const hero = hs[Math.floor(hs.length * spot)] || soldiers[0], X = hero.x, Y = hero.y;
  const fight = await makeFight({ anims, soldiers, tex });
  const S = await makeRifleScenes();
  const H = 'hegemony';
  fight.puppet({ x: X, y: Y, from: 0, to: CUT, keys: [{ t0: 0, key: H, anim: 'idle', dir: 'south', fps: 4, loop: true }, { t0: FIRE, key: H, anim: 'fire', dir: 'south', fps: 8 }] });
  fight.puppet({ x: X, y: Y, from: CUT, to: KEEP, keys: [{ t0: CUT, key: H, anim: 'idle', dir: 'south', fps: 4, loop: true }, { t0: SHOT + 0.04, key: H, anim: 'die', dir: 'east', fps: 9 }] });
  fight.puppet({ x: X, y: Y, from: KEEP, to: END + 1, keys: [{ t0: KEEP, key: H, anim: 'idle', dir: 'south', fps: 3, loop: true }] });
  fight.prop({ canvas: S.dog, from: 0, to: END + 1, pos: (t) => (t < KEEP || t >= LAST - 1 ? [X + 20, Y - 11 + (Math.floor(t * 1.4) % 3 === 0 ? 0.5 : 0)] : null), z: Y + 0.4 });

  life.debug.quiet?.(true);
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `<canvas id="fr-snow" width="135" height="240"></canvas><div id="fr-title"><div class="a">THE RIFLE<br><i>REMEMBERS</i></div><div class="b">FAMILY RIFLES<br>FOR PATRONS WITH A TRENCH DOG</div></div><div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  S.art.id = 'fr-art'; root.prepend(S.art);
  const paint = fxLayers(root), $ = (s) => root.querySelector(s), game = document.querySelector('canvas:not(#fr-art):not(#fr-snow):not(#fr-night)');
  const sg = $('#fr-snow').getContext('2d');
  // noc nad mapou: modrá tma v ditheringu, u vojáka slabé teplé světlo lucerny (násobí se s obrazem hry)
  const night = document.createElement('canvas'); night.id = 'fr-night'; night.width = 135; night.height = 240; document.body.insertBefore(night, root); // mimo #rd: prolnutí funguje jen ve stejné vrstvě jako hra
  const ng = night.getContext('2d'), NC = ['#1d2740', '#2c3a58', '#4a5872', '#7d8290', '#b8ab98', '#e6d3b0'], BY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  for (let y = 0; y < 240; y++) for (let x = 0; x < 135; x++) { const d = Math.hypot((x - 66) / 62, (y - 112) / 70), v = clamp01(1.08 - d) * 4.99, i = Math.floor(v); ng.fillStyle = NC[Math.min(5, i + (v - i > (BY[y & 3][x & 3] + 0.5) / 16 ? 1 : 0))]; ng.fillRect(x, y, 1, 1); }
  const rnd = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
  const flakes = [...Array(90).keys()].map((n) => [rnd(n) * 135, rnd(n + 99) * 240, 14 + rnd(n + 7) * 22, rnd(n + 55)]);

  let hidden = [];
  window.__reelPost = () => {
    for (const o of hidden) o.visible = true; hidden = [];
    const hide = (o) => { if (o && o.visible) { o.visible = false; hidden.push(o); } };
    for (const q of soldiers) { if (!q.sprite) continue; const dx = q.sprite.x - X, dy = q.sprite.y - Y; if (Math.abs(dx) < 46 && dy > -46 && dy < 36) { hide(q.sprite); hide(q.dogSprite); } }
    hide(hero.sprite); hide(hero.dogSprite); // na jeho místě hrají herci po celé video
    const fr = window.__front;
    for (const pb of fr?.orderFx?.pillboxes || []) if (Math.abs(pb.s.x - X) < 60 && Math.abs(pb.s.y - Y) < 60) { hide(pb.s); hide(pb.fl); }
    hide(fr?.orderFx?.flash);
    for (const pl of fr?.planeFx?.planes || []) { hide(pl.body); hide(pl.shadow); }
  };
  const u = (t, a, b) => clamp01((t - a) / (b - a));

  function frame(t) {
    fight.update(t);
    const f = fx(t);
    let film = true;
    if (t >= CUT && t < FALL) { const a = CUT + 0.5, b = FALL - 1.0; S.stock(t - CUT, { n: 2, k: t < a ? 0 : u(t, a, b) + (t > b ? (t - b) : 0) }); }
    else if (t >= KEEP && t < HEIR) S.dugout(t - KEEP);
    else if (t >= HEIR && t < COUNT) S.grave(t < HAND ? t - HEIR : t - HAND, t >= HAND);
    else if (t >= COUNT && t < LAST) {
      const a = COUNT + 2.5, b = LAST - 0.9;
      S.stock(t - COUNT, t < a ? { n: 3, day: true, count: (t - COUNT - 0.5) / 0.55 } : { n: 3, day: true, k: u(t, a + 0.2, b) + (t > b ? t - b : 0) });
    } else film = false;
    S.art.style.opacity = film ? 1 : 0;
    // nájezd kamery na kreslenou scénu (celé plátno se zvětší najednou, všechny pixely zůstanou stejně velké): [měřítko, střed x, střed y]
    const Z = t < KEEP ? [1.75 + 0.2 * ease(u(t, CUT, FALL)), 65, 116] : t < HEIR ? [1.4 + 0.12 * u(t, KEEP, HEIR), 67, 128] : t < COUNT ? [1.0 + 0.16 * ease(u(t, HEIR, COUNT)), 67, 128] : [1.8 + 0.2 * ease(u(t, COUNT, LAST)), 65, 116];
    const lim = (Z[0] - 1) * 50, cl = (v) => Math.max(-lim, Math.min(lim, v)); // plátno vždy kryje celý obraz
    if (film) S.art.style.transform = `translate(${cl((67.5 - Z[1]) / 135 * 100 * Z[0]).toFixed(2)}%, ${cl((108 - Z[2]) / 240 * 100 * Z[0]).toFixed(2)}%) scale(${Z[0].toFixed(3)})`;
    // mapa: noc, stejné místo; po smrti pomalý odjezd nahoru; na konci svítání
    let z = 6.6, y = Y - 2, br = 1.05, sep = 0.1, hue = -14, sat = 0.75;
    if (t < CUT) z = 6.6 + 0.6 * ease(u(t, 0, CUT));
    else if (t < KEEP) { z = 7.2 - 1.2 * ease(u(t, SHOT + 0.3, KEEP)); }
    else { z = 5.6 - 0.8 * ease(u(t, LAST, END)); y = Y - 14; const d = u(t, LAST, LAST + 3); br = 0.72 + 0.2 * d; sep = 0.12 + 0.2 * d; hue = -10 + 8 * d; sat = 0.85; }
    if (t > END - 1.3) br *= 1 - 0.68 * clamp01((t - END + 1.3) / 0.25); // logo na tmavém
    night.style.opacity = !film && t < KEEP ? 1 : 0;
    cam.set(X + 7, y, z);
    if (game) game.style.filter = `sepia(${sep.toFixed(2)}) hue-rotate(${hue.toFixed(0)}deg) brightness(${br.toFixed(2)}) contrast(1.12) saturate(${sat})`;
    // sníh přes mapu (pevné pixely, žádná průhlednost)
    sg.clearRect(0, 0, 135, 240);
    if (!film) for (const [x0, y0, sp, r] of flakes) { const s = r > 0.85 ? 2 : 1; sg.fillStyle = r > 0.6 ? '#e3e8ec' : '#aeb9c4'; sg.fillRect(Math.floor((x0 + Math.sin(t * 0.9 + r * 9) * 4 - t * 5 + 1350) % 135), Math.floor((y0 + t * sp) % 240), s, s); }
    $('#fr-snow').style.opacity = film ? 0 : 1;
    paint({ ...f, black: Math.max(f.black, t > END - 0.5 ? clamp01((t - END + 0.5) / 0.45) : 0) }, 0);
    const logo = t >= END - 1.2;
    $('#fr-title').style.opacity = Math.min(ease(clamp01((t - tt.end - 0.5) / 0.5)), clamp01((END - 1.25 - t) / 0.2));
    const big = $('#rd-big'); big.style.opacity = logo ? Math.min(1, (t - END + 1.2) / 0.3) : 0;
    if (logo && !big.dataset.on) { big.dataset.on = 1; big.className = 'logo'; big.innerHTML = '<span>MUD <i>AND</i> IRON</span>'; }
    const s = sub(t), se = $('#rd-sub');
    if (s && !logo && t >= 0.3) { se.style.opacity = 1; se.style.top = 'auto'; se.style.bottom = '21%'; if (se.dataset.text !== s) { se.dataset.text = s; se.innerHTML = `<span>${s}</span>`; } } else se.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
