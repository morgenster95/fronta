// Day reel Day 42 (21. 12. 2026): dva zničené tanky (Eisenwurm 2 a Alder 5, svazek granátů pod pásy; na mapě hry), čísla tanků, ztráty (92 / 102),
// vánoční výzdoba zákopů (stromky se svíčkami na sněhu za zákopem, web/src/xmas-fx.js), balíčky (4 / 10 beden), počty na frontě (1370 / 1476).
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, slam, clamp01, easeOut, ease, dayTitle } from './reel-kit.js';
import { Graphics, Rectangle, Sprite, Texture } from 'pixi.js';
import { loadTexture } from './assets.js';
import { makeFight } from './fight-fx.js';
import script from '../../marketing/reels/front42.script.json';
import D from '../../marketing/reels/front42.data.json';

const files = import.meta.glob('../../marketing/reels/front42.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
.f42 { position: absolute; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; }
.f42 .row { display: flex; justify-content: center; gap: 22px; }
.f42 .col { background: rgba(14,13,12,0.82); border-bottom: 6px solid currentColor; padding: 12px 14px 10px; min-width: 190px; }
.f42 .col b { display: block; font-size: 92px; line-height: 1; font-weight: 400; } #f42-army .col b { font-size: 64px; } #f42-army .col { min-width: 150px; } #f42-army .row { gap: 16px; } #f42-stats .col { min-width: 160px; } #f42-stats .col b { font-size: 78px; }
.f42 .col small { display: block; font-size: 22px; letter-spacing: 0.08em; color: #c9b99a; margin-top: 4px; }
.f42 .cap { font-size: 34px; margin-bottom: 12px; background: rgba(14,13,12,0.82); display: inline-block; padding: 4px 14px; }
.f42 .card { background: rgba(14,13,12,0.9); border: 4px solid #c9b99a; padding: 14px 20px; font-size: 40px; line-height: 1.15; } .f42 .card small { display: block; font-family: 'VT323', monospace; font-size: 34px; color: #c9b99a; margin-top: 6px; }
.f42 .np { white-space: nowrap; font-size: 26px; letter-spacing: 0.06em; background: rgba(14,13,12,0.88); padding: 4px 12px; }
.t1st { position: absolute; left: 0; right: 0; top: 30%; height: 330px; opacity: 0; }
.t1st canvas { position: absolute; width: 256px; height: 256px; image-rendering: pixelated; top: 20px; }
.t1st .ped { position: absolute; width: 190px; height: 26px; top: 252px; background: radial-gradient(ellipse at 50% 50%, rgba(14,13,12,0.85), rgba(14,13,12,0)); }
.t1st .fl { position: absolute; top: 300px; font-family: 'Silkscreen', monospace; font-size: 30px; letter-spacing: 0.08em; background: rgba(14,13,12,0.88); padding: 4px 10px; }
`;

export async function startDay42Reel({ cam, life, soldiers, tex, anims }) {
  let vo = files['../../marketing/reels/front42.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo), END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sub = subtitles(vo);
  const TA = tt.heg + 2.6, TB = tt.con + 2.0; // okamžiky zásahu: Eisenwurm 2 (Hegemonie), Alder 5 (Concord)
  const fx = transitions([[tt.out - 0.1, 'black', 0.3], [tt.con - 0.1, 'black', 0.3], [TA, 'flash', 0.25], [TB, 'flash', 0.25], [tt.stats - 0.1, 'black', 0.3], [tt.fell - 0.1, 'black', 0.3], [tt.xmas - 0.1, 'black', 0.4], [tt.wagons - 0.1, 'black', 0.3], [tt.army - 0.1, 'black', 0.3], [tt.cta - 0.1, 'black', 0.3]]);
  const SFX = [[tt.day, 'bell', 0], [tt.out, 'tank', 6], [TA, 'boomv', 0.5], [tt.con, 'tank', 6], [TB, 'boomv', 0.5], [tt.fell, 'drum', 0], [tt.xmas, 'bell', 0], [tt.wagons, 'drum', 0], [tt.army, 'drum', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];

  const hs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 0 && s.slot?.line === 'front' && s.y > 1000 && s.y < 1300), cs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 1 && s.slot?.line === 'front' && s.y > 1300);
  const hMax = Math.max(...hs0.map((s) => s.y));
  const modeY = (arr) => { const m = {}; arr.forEach((s) => { m[s.y] = (m[s.y] || 0) + 1; }); return +Object.entries(m).sort((a, b) => b[1] - a[1])[0][0]; };
  const cMin = modeY(cs0);
  const hs = hs0.filter((s) => s.y > hMax - 30).sort((a, b) => a.x - b.x), cs = cs0.filter((s) => Math.abs(s.y - cMin) < 3).sort((a, b) => a.x - b.x);
  const hRef = hs[Math.floor(hs.length * 0.5)] || soldiers[0], cRef = cs[Math.floor(cs.length * 0.5)] || hRef;
  const yH = hMax, yC = cMin, GAP = yC - yH, HIT = yH + GAP * 0.5;
  const XA = hRef.x - 40, XB = hRef.x + 130; // dvě různá místa v zemi nikoho

  life.debug.quiet?.(true);
  if (cam.bounds) cam.bounds = { ...cam.bounds, h: cam.bounds.h + 160 };
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
    <div id="f42-out" class="f42" style="left:6%;right:6%;top:15%"><div class="card">8 TANKS OUT<small>2 DID NOT COME BACK</small></div></div>
    <div id="f42-nh" class="f42" style="left:0;right:0;top:68%"><span class="np" style="color:#a7b4bb">EISENWURM 2 · KNOCKED OUT</span></div>
    <div id="f42-nc" class="f42" style="left:0;right:0;top:68%"><span class="np" style="color:#c9c26a">ALDER 5 · KNOCKED OUT</span></div>
    <div id="f42-stats" class="f42" style="left:4%;right:4%;top:16%"><div class="cap">TANKS TODAY</div><div class="row"><div class="col" style="color:#d98f3f"><b id="f42-b">0</b><small>BUNDLES</small></div><div class="col" style="color:#d98f3f"><b id="f42-hit">0</b><small>HITS</small></div><div class="col" style="color:#b5402c"><b id="f42-tk">0</b><small>KILLED</small></div></div></div>
    <div id="f42-fell" class="f42" style="left:6%;right:6%;top:15%"><div class="cap">FELL TODAY: <span id="f42-sum">0</span></div><div class="row"><div class="col" style="color:#8a9295"><b id="f42-h">0</b><small>HEGEMONY</small></div><div class="col" style="color:#8c8a5c"><b id="f42-c">0</b><small>CONCORD</small></div></div></div>
    <div id="f42-xmas" class="f42" style="left:6%;right:6%;top:15%"><div class="card" style="border-color:#d98f3f;font-size:34px">CHRISTMAS TREES<small>REAL CANDLES BY THE TRENCHES</small></div></div>
    <div id="f42-wag" class="f42" style="left:6%;right:6%;top:15%"><div class="cap">PARCEL WAGONS CLOSE ON CHRISTMAS EVE</div><div class="row"><div class="col" style="color:#8a9295"><b id="f42-wh">0</b><small>HEGEMONY CRATES</small></div><div class="col" style="color:#8c8a5c"><b id="f42-wc">0</b><small>CONCORD CRATES</small></div></div></div>
    <div id="f42-army" class="f42" style="left:6%;right:6%;top:15%"><div class="cap">ON THE LINE NOW</div><div class="row"><div class="col" style="color:#8a9295"><b id="f42-ah">0</b><small>HEGEMONY</small></div><div class="col" style="color:#8c8a5c"><b id="f42-ac">0</b><small>CONCORD</small></div></div></div>
    <div id="f42-cta" class="f42" style="left:6%;right:6%;top:17%"><div class="cap" style="font-size:38px">PICK A SIDE</div></div>
    <div id="f42-st" class="t1st"><canvas id="f42-ch" width="32" height="32" style="left:4%"></canvas><canvas id="f42-cc" width="32" height="32" style="right:4%"></canvas>
      <div class="ped" style="left:calc(4% + 33px)"></div><div class="ped" style="right:calc(4% + 33px)"></div>
      <div class="fl" style="left:calc(4% + 38px);color:#a7b4bb">HEGEMONY</div><div class="fl" style="right:calc(4% + 46px);color:#c9c26a">CONCORD</div></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  const paint = fxLayers(root);
  const day = dayTitle(root);
  const $ = (s) => root.querySelector(s);
  const game = document.querySelector('canvas');
  const num = (sel, v, t, a, d = 0.8) => { $(sel).textContent = Math.round(v * easeOut(clamp01((t - a) / d))); };
  const win = (t, a, b) => Math.min(ease(clamp01((t - a) / 0.25)), clamp01((b - t) / 0.2));
  const u = (t, a, b) => ease(clamp01((t - a) / (b - a)));
  const lin = (t, a, b) => clamp01((t - a) / (b - a));
  const DIRS = ['south', 'south-west', 'west', 'north-west', 'north', 'north-east', 'east', 'south-east'];
  const ctxH = $('#f42-ch').getContext('2d'), ctxC = $('#f42-cc').getContext('2d');
  const drawSprite = (g, key, dir) => {
    const tx = tex[key]?.[dir] || tex[key]?.south; g.clearRect(0, 0, 32, 32);
    if (!tx?.source?.resource) return;
    const f = tx.frame; g.imageSmoothingEnabled = false;
    g.drawImage(tx.source.resource, f.x, f.y, f.width, f.height, (32 - f.width) / 2, 32 - f.height, f.width, f.height);
  };

  const fight = await makeFight({ anims, soldiers, tex });
  const canvasOf = (src) => new Promise((res) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); res(c); }; im.src = src; });
  const crater = await canvasOf('/assets/props/crater_m.png');

  // ---- tanky: pás 9 snímků po 64 px (jako ve front38), po zásahu vrak (ztmavený, stojí, kouří)
  const mkTank = (url, stillUrl) => {
    const sp = new Sprite(Texture.EMPTY); sp.anchor.set(0.5, 0.5); sp.visible = false;
    const o = { sp, shadow: new Graphics(), dust: new Graphics(), strip: null, still: null, puffs: [], last: 0, hit: false };
    loadTexture(url).then((t) => { o.strip = Array.from({ length: 9 }, (_, i) => new Texture({ source: t.source, frame: new Rectangle(i * 64, 0, 64, t.height) })); });
    loadTexture(stillUrl).then((t) => { o.still = t; });
    return o;
  };
  const tankA = mkTank('/assets/props/tank_heg_front_drive.png', '/assets/props/tank_heg_front.png');
  const tankB = mkTank('/assets/props/tank_con_light_drive_a.png', '/assets/props/tank_con_back.png');
  let world = null;
  const attach = () => { const L = fight.layer(); if (L && !world && L.parent?.parent) world = L.parent.parent; if (L && world && L !== world.children.at(-1)) world.addChild(L); if (L && !tankA.sp.parent) for (const k of [tankA, tankB]) { L.addChild(k.shadow, k.sp, k.dust); k.sp.zIndex = 99999; k.shadow.zIndex = 99990; k.dust.zIndex = 100000; } };
  const showTank = (k, t, x, y, moving, speed, on, wreck) => {
    if (wreck && k.still) { k.sp.texture = k.still; k.sp.tint = 0x8a8072; } else if (k.strip) { k.sp.texture = k.strip[1 + (Math.floor(t * 9 * Math.max(0.3, speed)) % 8)]; k.sp.tint = 0xffffff; }
    k.sp.visible = on; k.sp.position.set(x, Math.round(y) + (moving && Math.floor(t * 11) % 2 ? 0.6 : -0.6));
    k.shadow.clear(); if (on) k.shadow.ellipse(x + 2, y + 7, 28, 30).fill({ color: 0x000000, alpha: 0.28 });
    if (on && moving && t - k.last > 0.09 / Math.max(0.4, speed)) { k.last = t; for (const s of [-1, 1]) k.puffs.push({ x: x + s * 17, y: y - 26, vx: s * 3, vy: -6, r: 2.5, a: 0.5, born: t }); }
    if (on && wreck && t - k.last > 0.22) { k.last = t; k.puffs.push({ x: x + (Math.random() - 0.5) * 20, y: y - 20, vx: (Math.random() - 0.5) * 6, vy: -14, r: 3 + Math.random() * 2, a: 0.7, born: t, c: Math.random() < 0.25 ? 0xd98f3f : 0x2b2722, life: 2.2 }); }
    k.dust.clear();
    if (on) for (const p of k.puffs) { const age = t - p.born, L = p.life || 1.4; if (age < 0 || age > L) continue; k.dust.circle(p.x + p.vx * age, p.y + p.vy * age, p.r + age * 4).fill({ color: p.c || 0x6b6152, alpha: Math.max(0, p.a * (1 - age / L)) }); }
  };
  const burst = (k, t, x, y) => { for (let i = 0; i < 26; i++) k.puffs.push({ x: x + (Math.random() - 0.5) * 30, y: y - 6 + (Math.random() - 0.5) * 14, vx: (Math.random() - 0.5) * 50, vy: -6 - Math.random() * 22, r: 2 + Math.random() * 4, a: 0.85, born: t, c: i % 3 === 0 ? 0xe8b14a : i % 3 === 1 ? 0xd98f3f : 0x2b2722, life: 1.6 }); };
  let bA = false, bB = false;

  // ---- scéna A: Eisenwurm 2 jede na jih, Concord v kráteru hodí svazek granátů zboku (jako Den 38), tank vyhoří
  const yA0 = yH + 110, SA = (HIT - yA0) / (TA - tt.out);
  const tankAy = (t) => yA0 + SA * (Math.min(t, TA) - tt.out);
  fight.puppet({ x: XA + 52, y: HIT + 6, from: tt.out, to: tt.con, keys: [{ t0: tt.out, key: 'concord', anim: 'kneel', dir: 'west', fps: 4, loop: false }, { t0: TA - 1.35, key: 'concord', anim: 'grenade', dir: 'west', fps: 7 }, { t0: TA + 0.3, key: 'concord', anim: 'kneel', dir: 'west', fps: 4 }] });
  fight.prop({ canvas: crater, from: tt.out, to: tt.con, pos: () => [XA + 52, HIT + 8], z: HIT });
  // ---- scéna B: Alder 5 jede na sever, Hegemonie hodí svazek zboku
  const yB0 = HIT + 95, SB = (HIT - yB0) / (TB - tt.con);
  const tankBy = (t) => yB0 + SB * (Math.min(t, TB) - tt.con);
  fight.puppet({ x: XB - 52, y: HIT + 6, from: tt.con, to: tt.stats, keys: [{ t0: tt.con, key: 'hegemony', anim: 'kneel', dir: 'east', fps: 4, loop: false }, { t0: TB - 1.35, key: 'hegemony', anim: 'grenade', dir: 'east', fps: 7 }, { t0: TB + 0.3, key: 'hegemony', anim: 'kneel', dir: 'east', fps: 4 }] });
  fight.prop({ canvas: crater, from: tt.con, to: tt.stats, pos: () => [XB - 52, HIT + 8], z: HIT });

  // ---- vánoční scéna na mapě: stromky u zákopu (spoty z xmas-fx.js), nejdřív Hegemonie, pak Concord
  const spots = (window.__xmasSpots || []).filter((s) => s.name.startsWith('tree'));
  const nearest = (f, ref) => spots.filter((s) => s.f === f).sort((a, b) => Math.hypot(a.x - ref.x, a.y - ref.y) - Math.hypot(b.x - ref.x, b.y - ref.y))[0];
  const treeH = nearest(0, hRef), treeC = nearest(1, cRef);

  function frame(t) {
    attach();
    fight.update(t);
    const f = fx(t);
    let x, y, z = 3, night = false;
    if (t < tt.out) { x = hRef.x; y = hRef.y - 14; }
    else if (t < tt.con) { x = XA + 14; y = HIT - 8; z = 4; }
    else if (t < tt.stats) { x = XB - 14; y = HIT - 8; z = 4; }
    else if (t < tt.fell) { x = hRef.x + 20 * u(t, tt.stats, tt.fell); y = hRef.y - 14; z = 3; }
    else if (t < tt.xmas) { x = hRef.x - 40 + 30 * u(t, tt.fell, tt.xmas); y = hRef.y - 14; }
    else if (t < tt.wagons) { const tr = t < tt.xmas + (tt.wagons - tt.xmas) * 0.5 ? treeH : treeC; [x, y] = tr ? [tr.x, tr.y - 12] : [hRef.x, hRef.y]; z = 6; night = true; }
    else if (t < tt.army) { x = hRef.x - 60 + 30 * u(t, tt.wagons, tt.army); y = hRef.y - 14; }
    else if (t < tt.cta) { x = cRef.x - 40 + 20 * u(t, tt.army, tt.cta); y = cRef.y + 10; }
    else { x = (hRef.x + cRef.x) / 2; y = (yH + yC) / 2; z = 2.6; }
    cam.set(x, y, z);
    // tanky
    const aOn = t >= tt.out && t < tt.con, bOn = t >= tt.con && t < tt.stats;
    showTank(tankA, t, XA + 2, tankAy(t), aOn && t < TA, 1, aOn, t >= TA);
    showTank(tankB, t, XB + 2, tankBy(t), bOn && t < TB, 1, bOn, t >= TB);
    if (!bA && t >= TA) { bA = true; burst(tankA, t, XA + 2, tankAy(TA)); }
    if (!bB && t >= TB) { bB = true; burst(tankB, t, XB + 2, tankBy(TB)); }
    const dim = t > END - 1.1 ? 0.5 * clamp01((t - END + 1.1) / 0.3) : 0;
    if (game) game.style.filter = night ? `sepia(0.15) hue-rotate(-12deg) brightness(${(0.55 - dim).toFixed(2)}) contrast(1.15) saturate(0.8)` : `sepia(0.2) brightness(${(0.9 - dim).toFixed(2)}) contrast(1.08) saturate(0.85)`;
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    day(t, { n: D.label, sub: 'TWO TANKS DOWN', from: 0.2, to: tt.out - 0.1, subAt: 1.0 });
    $('#f42-out').style.opacity = win(t, tt.out + 0.2, tt.heg - 0.1);
    $('#f42-nh').style.opacity = win(t, TA + 0.3, tt.con - 0.1);
    $('#f42-nc').style.opacity = win(t, TB + 0.3, tt.stats - 0.1);
    slam($('#f42-stats'), t, tt.stats + 0.1, tt.fell - 0.15, 1.2, 0);
    num('#f42-b', D.bundles[0] + D.bundles[1], t, tt.stats + 0.4); num('#f42-hit', D.hits[0] + D.hits[1], t, tt.stats + 0.6); num('#f42-tk', D.tankKilled[0] + D.tankKilled[1], t, tt.stats + 0.8);
    slam($('#f42-fell'), t, tt.fell + 0.2, tt.xmas - 0.15, 1.2, 0);
    num('#f42-h', D.fell[0], t, tt.fell + 0.5); num('#f42-c', D.fell[1], t, tt.fell + 0.5); num('#f42-sum', D.fell[0] + D.fell[1], t, tt.fell + 0.5);
    $('#f42-xmas').style.opacity = win(t, tt.xmas + 0.2, tt.wagons - 0.1);
    slam($('#f42-wag'), t, tt.wagons + 0.1, tt.army - 0.15, 1.2, 0);
    num('#f42-wh', D.crates[0], t, tt.wagons + 0.5); num('#f42-wc', D.crates[1], t, tt.wagons + 0.5);
    slam($('#f42-army'), t, tt.army + 0.1, tt.cta - 0.15, 1.2, 0);
    num('#f42-ah', D.army[0], t, tt.army + 0.4, 1.2); num('#f42-ac', D.army[1], t, tt.army + 0.4, 1.2);
    const stOn = t >= tt.cta + 0.1 && t < END - 1.1;
    $('#f42-st').style.opacity = stOn ? 1 : 0;
    if (stOn) { const k = Math.floor(t / 0.11); drawSprite(ctxH, 'hegemony', DIRS[k % 8]); drawSprite(ctxC, 'concord', DIRS[(k + 4) % 8]); }
    slam($('#f42-cta'), t, tt.cta + 0.1, END - 1.1, 1.2, 0);
    const logo = t >= END - 1.1, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.1) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>AND</i> IRON</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
