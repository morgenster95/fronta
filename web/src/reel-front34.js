// Day reel Day 34 (13. 12. 2026): první stroje Hegemonie na frontě (tank vyjede z parku v týlu a přijede k zákopu), maršál, děla Concordu v týlu, noční raid, sestřelené letadlo, ztráty.
// Fakta jen z novin Dne 34 (chronicle: raid 209 / 53 / 25, padlí H 106 / C 107, zpráva ze světa „Machines and guns reach the front“). Vše na mapě hry (týl je na živé hře zapnutý).
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, camPath, transitions, fxLayers, clamp01, easeOut, ease, slam, dayTitle } from './reel-kit.js';
import { Sprite, Graphics, Texture, Rectangle } from 'pixi.js';
import { loadTexture } from './assets.js';
import { makeFight } from './fight-fx.js';
import script from '../../marketing/reels/front34.script.json';
import D from '../../marketing/reels/front34.data.json';
import vane from '../../web/public/assets/leaders/vane.png';
import hale from '../../web/public/assets/leaders/hale.png';

const files = import.meta.glob('../../marketing/reels/front34.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
.f34 { position: absolute; left: 6%; right: 6%; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; }
.f34 .row { display: flex; justify-content: center; gap: 10px; }
.f34 .col { background: rgba(14,13,12,0.82); border-bottom: 6px solid currentColor; padding: 10px 10px 8px; min-width: 150px; }
.f34 .col b { display: block; font-size: 80px; line-height: 1; font-weight: 400; } .f34 .col small { display: block; font-size: 20px; letter-spacing: 0.08em; color: #c9b99a; margin-top: 4px; }
.f34 .cap { font-size: 34px; margin-bottom: 12px; background: rgba(14,13,12,0.82); display: inline-block; padding: 4px 14px; }
.f34 .big { font-size: 48px; line-height: 1.12; background: rgba(14,13,12,0.9); border: 4px solid #c9c26a; color: #c9c26a; padding: 16px; } .f34 .sm { font-family: 'VT323', monospace; font-size: 34px; color: #e3d9c3; margin-top: 10px; background: rgba(14,13,12,0.8); display: inline-block; padding: 2px 12px; }
.f34 .bub { display: inline-block; background: #e3d9c3; color: #0e0d0c; border: 6px solid #0e0d0c; padding: 10px 20px; font-size: 32px; line-height: 1.15; text-shadow: none; } .f34 .bub small { display: block; font-family: 'VT323', monospace; font-size: 30px; color: #524a3f; text-align: left; margin-top: 6px; }
.f34 .ld { position: absolute; width: 22%; border: 8px solid #d98f3f; image-rendering: pixelated; top: 0; }
.f34 .url { font-size: 24px; margin-top: 10px; }
`;

const stripOf = (t, w) => Array.from({ length: 9 }, (_, i) => new Texture({ source: t.source, frame: new Rectangle(i * w, 0, w, t.height) }));

export async function startDay34Reel({ cam, life, map, soldiers, tex, anims }) {
  let vo = files['../../marketing/reels/front34.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo), END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sub = subtitles(vo);
  const fx = transitions([[tt.tank - 0.1, 'whip'], [tt.guns - 0.1, 'black', 0.4], [tt.raid - 0.1, 'black', 0.4], [tt.plane - 0.1, 'whip'], [tt.fell - 0.1, 'black', 0.4], [tt.cta - 0.1, 'black', 0.4]]);
  const SFX = [[tt.tank, 'drum', 0], [tt.marshal, 'drum', 0], [tt.guns, 'drum', 0], [tt.raid, 'drum', 0], [tt.fell, 'bell', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];
  const pos = (q) => (q?.sprite ? { x: q.sprite.x, y: q.sprite.y } : q);
  const T = map.tile;
  const fr = soldiers.filter((s) => !s.vacant && s.handle && s.slot?.line === 'front');
  const hs0 = fr.filter((s) => s.faction === 0 && s.y > 1000 && s.y < 1300), cs0 = fr.filter((s) => s.faction === 1 && s.y > 1300);
  const hMax = Math.max(...hs0.map((s) => s.y)), cMin = Math.min(...cs0.map((s) => s.y));
  const hs = hs0.filter((s) => s.y > hMax - 30).sort((a, b) => a.x - b.x), cs = cs0.filter((s) => s.y < cMin + 30).sort((a, b) => a.x - b.x);
  const hRef = pos(hs[Math.floor(hs.length * 0.5)] || soldiers[0]), cRef = pos(cs[Math.floor(cs.length * 0.5)] || hRef);
  life.debug.quiet?.(true);
  document.body.classList.add('reel');
  const fight = await makeFight({ anims, soldiers, tex });
  // noční raid: pět raiderů Hegemonie se plazí zemí nikoho k Concordu (dolů = k nepříteli)
  for (let i = 0; i < 5; i++) { const dx = (i - 2) * 26; fight.puppet({ x: hRef.x + dx, y: hMax + 16, from: tt.raid, to: tt.plane, keys: [{ t0: tt.raid, key: 'hegemony', dir: 'south', anim: 'crawl', fps: 7, loop: true, move: [hRef.x + dx + (i % 2 ? 6 : -6), hMax + 16 + 170, tt.plane - tt.raid - 0.6] }] }); }
  fight.update(0);

  // tank Hegemonie zepředu (jede k nepříteli, na jih): animace z PixelLabu, pás 9 snímků 64×80, kotva jako v tank-fx.js
  const [tdr, tfi, tsd] = await Promise.all(['tank_heg_front_drive', 'tank_heg_front_fire', 'tank_heg_side_drive_v2'].map((n) => loadTexture(`/assets/props/${n}.png`)));
  const drive = stripOf(tdr, 64), fire = stripOf(tfi, 64), sideDrive = stripOf(tsd, 120);
  const side = new Sprite(sideDrive[0]); side.anchor.set(0.5, 0.62); // úvod: tank jede po cestě v týlu z boku (bokorys), nikdy přes zákopy
  const tank = new Sprite(fire[0]); tank.anchor.set((9 + 22.5) / 64, (4 + 33.5) / 80);
  const shadow = new Graphics();
  const dust = new Graphics();
  const puffs = [];
  const rear = window.__front?.rearFx;
  const park = rear?.info?.tank; // { x, y, roadY }: park tanků v týlu Hegemonie
  const guns = (rear?.guns || []).filter((g) => g.f === 1);

  // trasa tanku: A) z parku v týlu kousek k cestě (úvod), B) u zákopu: příjezd z dálky, zastaví a pálí
  const tx = hRef.x, yA = hMax + 48, yB = yA + 58;
  const A = park ? { x0: park.x + 190, y0: park.y + 6, y1: park.y + 140 } : null;
  const SHOTS = [0.4, 2.3, 4.1, 5.9, 7.7, 9.5].map((s) => tt.tank + 4.2 + s);
  const shellDone = new Set();

  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
    <div id="f34-vane" class="f34" style="top:13%"><img class="ld" src="${vane}" style="left:0"></div>
    <div id="f34-iron" class="f34" style="top:28%"><div class="bub">THE CONCORD WILL NOW FEEL THE STRENGTH OF IRON.<small>Marshal von Brandt</small></div></div>
    <div id="f34-hale" class="f34" style="top:13%"><img class="ld" src="${hale}" style="right:0"></div>
    <div id="f34-word" class="f34" style="top:28%"><div class="bub">OUR ALLIES KEPT THEIR WORD.<small>President Hale</small></div></div>
    <div id="f34-raid" class="f34" style="top:15%"><div class="cap">NIGHT RAID</div><div class="row"><div class="col" style="color:#8a9295"><b id="f34-r" style="font-size:62px">0</b><small>RAIDERS</small></div><div class="col" style="color:#8c8a5c"><b id="f34-d" style="font-size:62px">0</b><small>CONCORD DEAD</small></div><div class="col" style="color:#a85a36"><b id="f34-l" style="font-size:62px">0</b><small>RAIDERS LOST</small></div></div></div>
    <div id="f34-plane" class="f34" style="top:19%"><div class="big">PLANE DOWN</div><div class="sm">Hegemony pilot lost</div></div>
    <div id="f34-fell" class="f34" style="top:19%"><div class="cap">FELL TODAY: <span id="f34-sum">0</span></div><div class="row"><div class="col" style="color:#8a9295"><b id="f34-h">0</b><small>HEGEMONY</small></div><div class="col" style="color:#8c8a5c"><b id="f34-c">0</b><small>CONCORD</small></div></div></div>
    <div id="f34-cta" class="f34" style="top:21%"><div class="big">PICK<br>A SIDE</div><div class="sm">comment HEGEMONY or CONCORD</div><div class="url">mudandiron.app</div></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  const paint = fxLayers(root);
  const day = dayTitle(root);
  const $ = (s) => root.querySelector(s);
  const game = document.querySelector('canvas');
  const num = (sel, v, t, a, d = 1.2) => { $(sel).textContent = Math.round(v * easeOut(clamp01((t - a) / d))); };
  const show = (sel, t, a, b) => { const el = $(sel), u = ease(clamp01((t - a) / 0.35)); el.style.opacity = t < a || t > b ? 0 : Math.min(u, clamp01((b - t) / 0.25)); el.style.transform = `translateY(${(1 - u) * 20}px) scale(${0.95 + 0.05 * u})`; };

  // kamera: park tanků v týlu → tank u zákopu → děla Concordu v týlu → raid na linii → letadlo → ztráty → výzva
  const g0 = guns[Math.floor(guns.length / 2)];
  const K = camPath([
    ...(A ? [[0, park.x - 110, park.roadY + 90, 3.2], [tt.tank - 0.05, park.x + 130, park.roadY + 90, 3.2]] : [[0, tx, yA - 100, 3.2]]),
    [tt.tank, tx, yA - 6, 2.7, 'cut'], [tt.tank + 4.0, tx, yB - 38, 2.7], [tt.guns - 0.05, tx, yB - 38, 2.7],
    ...(g0 ? [[tt.guns, g0.x + 40, g0.y - 55, 3.2, 'cut'], [tt.raid - 0.05, g0.x + 80, g0.y - 55, 3.3]] : [[tt.guns, cRef.x, cRef.y - 14, 3.2, 'cut'], [tt.raid - 0.05, cRef.x + 40, cRef.y - 14, 3.2]]),
    [tt.raid, hRef.x, hMax + 70, 3, 'cut'], [tt.plane - 0.05, hRef.x, hMax + 190, 3],
    [tt.plane, hRef.x + 160, hMax - 30, 3, 'cut'], [tt.fell - 0.05, hRef.x + 200, hMax - 30, 3.1],
    [tt.fell, cRef.x - 60, cRef.y - 14, 3, 'cut'], [END, cRef.x + 20, cRef.y - 14, 3],
  ]);

  let shellT = 0, gunT = -1, puffAt = 0;
  function frame(t) {
    const f = fx(t);
    const [x, y, z] = K(t);
    cam.set(x, y, z);
    for (const q of soldiers) if (q.sprite && q.vacant && q.sprite.alpha < 1) q.sprite.alpha = 1;
    fight.update(t);
    const lay = fight.layer();
    if (lay && !tank.parent) { lay.addChild(shadow, tank, dust, side); }
    // tank: A) odjíždí z parku k cestě; B) přijíždí k zákopu (zastaví, pak pálí v dávkách)
    let tvis = false, ty = 0, tX = 0, mode = 'rest';
    if (t >= tt.tank && t < tt.guns) {
      // u zákopu: tank stojí na stanici A těsně před zákopem (jako ve hře), pak vyjede do země nikoho, kde pálí; nikdy nejede přes zákop ani vojáky
      tvis = true; tX = tx; const u = ease(clamp01((t - tt.tank - 0.8) / 3.0)); ty = yA + (yB - yA) * u; mode = t < tt.tank + 0.8 ? 'rest' : u < 1 ? 'drive' : 'fire';
    }
    // úvod: bokorys po cestě v týlu zleva doprava (pás se točí podle ujeté dráhy)
    const sideOn = !!A && t < tt.tank;
    side.visible = sideOn;
    if (sideOn) {
      const u = clamp01((t - 0.2) / (tt.tank - 0.3)), sx = park.x - 140 + 300 * u;
      side.x = Math.round(sx); side.y = Math.round(park.roadY + 4 + (Math.floor(t * 11) % 2 ? 0.5 : -0.5)); side.zIndex = side.y;
      side.texture = sideDrive[Math.floor(sx / 5) % 8 + 1];
    }
    tank.visible = shadow.visible = dust.visible = tvis;
    if (tvis) {
      const rum = mode === 'drive' ? (Math.floor(t * 11) % 2 ? 0.7 : -0.7) : 0;
      tank.x = Math.round(tX); tank.y = Math.round(ty + rum); tank.zIndex = ty + 40;
      shadow.clear().ellipse(tX + 2, ty + 6, 24, 33).fill({ color: 0x000000, alpha: 0.28 }); shadow.zIndex = ty;
      const shot = SHOTS.filter((s) => t >= s).at(-1);
      const fi = shot != null ? Math.floor((t - shot) / 0.085) : -1;
      tank.texture = fi >= 0 && fi < 9 && mode === 'fire' ? fire[fi] : mode === 'drive' ? drive[Math.floor(t * 9) % 8 + 1] : fire[0];
      // prach zpoza pásů a výfuk
      if (mode === 'drive' && t - puffAt > 0.11) { puffAt = t; for (const sx of [-1, 1]) puffs.push({ x: tX + sx * 16, y: ty - 26, vx: sx * 0.05, vy: -0.25, r: 2.5, a: 0.5, c: 0x6b6152 }); }
      for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; p.x += p.vx; p.y += p.vy; p.r += 0.05; p.a -= 0.012; if (p.a <= 0) puffs.splice(i, 1); }
      dust.clear(); dust.zIndex = ty + 41;
      for (const p of puffs) dust.circle(p.x, p.y, p.r).fill({ color: p.c, alpha: p.a });
    }
    // dopady granátů v zákopu Concordu za každým výstřelem tanku
    for (const s of SHOTS) if (t >= s + 0.7 && !shellDone.has(s)) { shellDone.add(s); life.debug.shell?.(tx + ((s * 37) % 160) - 80, map.front[1] * T + 16 + ((s * 13) % 30), true); }
    // děla Concordu v týlu: salvy po jednom
    if (g0 && t >= tt.guns && t < tt.raid) { const k = Math.floor((t - tt.guns) / 0.9); if (k !== gunT) { gunT = k; const g = guns[k % guns.length]; if (g) g.next = 0; } }
    const night = t >= tt.raid && t < tt.plane;
    if (game) game.style.filter = night ? 'brightness(0.75) saturate(0.8) hue-rotate(15deg) contrast(1.15)' : 'sepia(0.15) brightness(0.92) contrast(1.08) saturate(0.85)';
    if (night) { const k = Math.floor(t * 2.2); if (k !== shellT) { shellT = k; life.debug.shell?.(hRef.x + ((k * 61) % 160) - 40, hMax + 90 + ((k * 37) % 120), false); } }
    if (t >= tt.plane && t < tt.fell) { const k = Math.floor((t - tt.plane) * 1.6); if (k !== shellT) { shellT = k; life.debug.shell?.(hRef.x + 200 + ((k * 53) % 60), hMax - 40 + ((k * 17) % 30), false); } }
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    day(t, { n: D.label, sub: 'IRON AT THE FRONT', from: 0.2, to: tt.tank - 0.1, subAt: 1.0 });
    show('#f34-vane', t, tt.marshal + 0.2, tt.guns - 0.15); show('#f34-iron', t, tt.marshal + 0.5, tt.guns - 0.15);
    show('#f34-hale', t, tt.guns + 0.2, tt.raid - 0.15); show('#f34-word', t, tt.guns + 0.9, tt.raid - 0.15);
    slam($('#f34-raid'), t, tt.raid + 0.1, tt.plane - 0.15, 1.25, 0);
    num('#f34-r', D.raiders, t, tt.raid + 0.3, 0.9); num('#f34-d', D.concordDead, t, tt.raid + 1.4, 0.9); num('#f34-l', D.raidersLost, t, tt.raid + 3.0, 0.9);
    slam($('#f34-plane'), t, tt.plane + 0.1, tt.fell - 0.15, 1.25, 0);
    slam($('#f34-fell'), t, tt.fell + 0.1, tt.cta - 0.15, 1.25, 0);
    num('#f34-h', D.fell[0], t, tt.fell + 0.3, 0.8); num('#f34-c', D.fell[1], t, tt.fell + 0.3, 0.8); num('#f34-sum', D.fell[0] + D.fell[1], t, tt.fell + 0.3, 0.8);
    slam($('#f34-cta'), t, tt.cta + 0.2, END - 1.3, 1.25, -2);
    const logo = t >= END - 1.3, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.3) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>AND</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
