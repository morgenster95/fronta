// Krátký reel (15. 12. 2026) „Machines are coming“: výzva WIRE. Hegemonský tank jede zemí nikoho a přejede plazícího se vojáka Concordu:
// voják zmizí pod spritem tanku a když tank přejede dál, leží tam sprite mrtvoly ze hry (art/cine/corpse_con_back.png).
// Vše na mapě hry 1:1 (tank ze hry `tank_heg_front_drive`, herec `makeFight().puppet` s plazením ze hry), žádné nové malby.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, slam, clamp01, ease } from './reel-kit.js';
import { Container, Graphics, Rectangle, Sprite, Texture } from 'pixi.js';
import { loadTexture } from './assets.js';
import { makeFight } from './fight-fx.js';
import corpseSrc from '../../art/cine/corpse_con_back.png';
import script from '../../marketing/reels/wiremachines.script.json';

const files = import.meta.glob('../../marketing/reels/wiremachines.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
.wm { position: absolute; left: 6%; right: 6%; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; }
.wm .big { font-size: 56px; line-height: 1.1; background: rgba(14,13,12,0.9); border: 4px solid #c9c26a; color: #c9c26a; padding: 18px; }
.wm .sm { font-family: 'VT323', monospace; font-size: 36px; color: #e3d9c3; margin-top: 10px; background: rgba(14,13,12,0.82); display: inline-block; padding: 2px 12px; }
`;

const canvasOf = (src) => new Promise((res) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); res(c); }; im.src = src; });

export async function startWireMachinesReel({ cam, life, soldiers, anims, tex }) {
  let vo = files['../../marketing/reels/wiremachines.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = Math.max(12, c + 2.0);
  }
  const C = cues(vo), END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sub = subtitles(vo);
  const CRUSH = 6.0; // tank vjede na vojáka
  const fx = transitions([]);
  const SFX = [[0.2, 'tank', 8.6], [CRUSH - 0.1, 'boomv', 0.45], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];

  const hs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 0 && s.slot?.line === 'front' && s.y > 1000 && s.y < 1300), cs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 1 && s.slot?.line === 'front' && s.y > 1300);
  const hMax = Math.max(...hs0.map((s) => s.y)), cMin = Math.min(...cs0.map((s) => s.y));
  const hRef = hs0[Math.floor(hs0.length * 0.5)] || soldiers[0];
  const XM = hRef.x, G = cMin - hMax;
  const yM = hMax + G * 0.55; // kde tank přejede vojáka
  const yc = yM - 22;         // střed kamery (pohled 135×240 při zoomu 4)
  console.log('wiremachines gap', hMax, cMin, G, 'x', XM);

  life.debug.quiet?.(true);
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `<div id="wm-cta" class="wm" style="top:21%"><div class="big">WIRE<br>TONIGHT</div><div class="sm">comment WIRE or press WIRE on your card</div></div><div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  const paint = fxLayers(root);
  const $ = (s) => root.querySelector(s);
  const game = document.querySelector('canvas');

  const fight = await makeFight({ anims, soldiers, tex });
  // voják Concordu: plazí se hlavou na jih stejným směrem jako tank (pokyn uživatele 15. 12.; sprite crawl_north je hlavou dolů) od 1. snímku, zmizí, až ho tank celý zakryje
  const VS = 6, VT = 28; // px/s
  const sx = XM + 2, tHide = CRUSH;
  const sy0 = yM - VS * (tHide + 1), sy1 = yM + VS; // plíží se na jih, tank ho dojíždí zezadu
  fight.puppet({ x: sx, y: sy0, from: -1, to: tHide, keys: [{ t0: -1, key: 'concord', anim: 'crawl', dir: 'north', fps: 7, loop: true, move: [sx, sy1, tHide + 1] }] });
  // mrtvola ze hry: leží pod tankem (z nízko), od okamžiku, kdy je voják zakrytý
  const corpse = await canvasOf(corpseSrc);
  fight.prop({ canvas: corpse, from: tHide, to: END + 1, pos: () => [sx, yM - 6], z: yM - 6 });

  // drát ze hry (props/wire_intact_*, wire_broken_*) přes cestu tanku: celý, dokud ho tank nepřejede, pak rozdrcený
  const WY = yM - 72, WX = [-26, 0, 26], PASS = CRUSH + (WY - yM + 15) / VT;
  for (let i = 0; i < 3; i++) {
    const wi = await canvasOf(`/assets/props/wire_intact_${i}.png`), wb = await canvasOf(`/assets/props/wire_broken_${i}.png`);
    const x = XM + 2 + WX[i], y = WY + (i === 1 ? 2 : 0);
    fight.prop({ canvas: wi, from: -2, to: PASS + i * 0.12, pos: () => [x, y], z: y });
    fight.prop({ canvas: wb, from: PASS + i * 0.12, to: END + 1, pos: () => [x, y + 3], z: y });
  }
  // tank Hegemonie ze hry (zepředu, jede na jih = k Concordu), pás jízdy 9 snímků na plátně 64×80
  const tank = new Sprite(Texture.EMPTY); tank.anchor.set(0.5, 0.5); tank.visible = false;
  const shadow = new Graphics(), dust = new Graphics();
  let strip = null;
  loadTexture('/assets/props/tank_heg_front_drive.png').then((t) => { strip = Array.from({ length: 9 }, (_, i) => new Texture({ source: t.source, frame: new Rectangle(i * 64, 0, 64, t.height) })); });
  const puffs = [];
  let lastPuff = 0, burst = false, wburst = false;
  const tankY = (t) => yM + VT * (t - CRUSH) - 15; // střed tanku; v CRUSH je 15 px nad vojákem = voják úplně zakrytý
  const attach = () => { const L = fight.layer(); if (L && !tank.parent) { L.addChild(shadow, tank, dust); tank.zIndex = 99999; shadow.zIndex = yM - 100; dust.zIndex = 100000; } };

  function frame(t) {
    attach();
    fight.update(t);
    const f = fx(t);
    cam.set(XM, yc, 4);
    if (game) game.style.filter = 'sepia(0.25) brightness(0.82) contrast(1.1) saturate(0.8)';
    // tank
    const ty = tankY(t);
    if (strip) { tank.texture = strip[1 + (Math.floor(t * 9) % 8)]; tank.visible = true; }
    tank.position.set(XM + 2, Math.round(ty) + (Math.floor(t * 11) % 2 ? 0.6 : -0.6));
    shadow.clear().ellipse(XM + 4, ty + 7, 28, 30).fill({ color: 0x000000, alpha: 0.28 });
    // prach z pásů a výbuch prachu při přejetí
    if (t - lastPuff > 0.09 && t < END) { lastPuff = t; for (const s of [-1, 1]) puffs.push({ x: XM + 2 + s * 17, y: ty - 26, vx: s * 3, vy: -6, r: 2.5, a: 0.5, born: t }); }
    if (!wburst && t >= PASS) { wburst = true; for (let i = 0; i < 12; i++) puffs.push({ x: XM + 2 + (Math.random() - 0.5) * 70, y: WY + (Math.random() - 0.5) * 10, vx: (Math.random() - 0.5) * 24, vy: -3 - Math.random() * 8, r: 2 + Math.random() * 2.5, a: 0.6, born: t }); }
    if (!burst && t >= CRUSH) { burst = true; for (let i = 0; i < 14; i++) puffs.push({ x: sx + (Math.random() - 0.5) * 26, y: yM - 4 + (Math.random() - 0.5) * 14, vx: (Math.random() - 0.5) * 30, vy: -4 - Math.random() * 12, r: 3 + Math.random() * 3, a: 0.7, born: t }); }
    dust.clear();
    for (const p of puffs) { const age = t - p.born; if (age < 0 || age > 1.4) continue; dust.circle(p.x + p.vx * age, p.y + p.vy * age, p.r + age * 4).fill({ color: 0x6b6152, alpha: Math.max(0, p.a * (1 - age / 1.4)) }); }
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    slam($('#wm-cta'), t, tt.cta + 0.2, END - 1.3, 1.2, 0);
    const logo = t >= END - 1.3, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.3) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>AND</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
