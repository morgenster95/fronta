// Day reel Day 38 (17. 12. 2026): filmový příběh dne = Dorian Lancegribko, řidič Eisenwurmu 2 (deník dne 39): seznam, výcvik, jízda kolem kráteru,
// přejezd přes zákop Concordu (Florian Boi pod pásy), svazek granátů pod pásy Eisenwurmu 1, noc u pásů; vše na mapě hry se sprity ze hry.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, slam, clamp01, easeOut, ease, dayTitle } from './reel-kit.js';
import { Graphics, Rectangle, Sprite, Texture } from 'pixi.js';
import { loadTexture } from './assets.js';
import { makeFight } from './fight-fx.js';
import corpseSrc from '../../art/cine/corpse_con_back.png';
import script from '../../marketing/reels/front38.script.json';
import D from '../../marketing/reels/front38.data.json';

const files = import.meta.glob('../../marketing/reels/front38.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
.f38 { position: absolute; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; }
.f38 .row { display: flex; justify-content: center; gap: 28px; }
.f38 .col { background: rgba(14,13,12,0.82); border-bottom: 6px solid currentColor; padding: 12px 18px 10px; min-width: 200px; }
.f38 .col b { display: block; font-size: 120px; line-height: 1; font-weight: 400; } .f38 .col small { display: block; font-size: 22px; letter-spacing: 0.08em; color: #c9b99a; margin-top: 4px; }
.f38 .cap { font-size: 34px; margin-bottom: 12px; background: rgba(14,13,12,0.82); display: inline-block; padding: 4px 14px; }
.f38 .big { font-size: 56px; line-height: 1.1; background: rgba(14,13,12,0.9); border: 4px solid #d98f3f; color: #d98f3f; padding: 18px; }
.f38 .sm { font-family: 'VT323', monospace; font-size: 36px; color: #e3d9c3; margin-top: 10px; background: rgba(14,13,12,0.82); display: inline-block; padding: 2px 12px; }
.f38.hold .row { gap: 14px; } .f38.hold .col { min-width: 200px; padding: 12px 10px 10px; } .f38.hold .col b { font-size: 70px; }
.f38 .np { font-size: 30px; letter-spacing: 0.06em; color: #a7b4bb; background: rgba(14,13,12,0.88); padding: 4px 12px; }
.f38 .card { background: rgba(14,13,12,0.9); border: 4px solid #a7b4bb; padding: 14px 20px; font-size: 44px; line-height: 1.15; } .f38 .card small { display: block; font-family: 'VT323', monospace; font-size: 32px; color: #c9b99a; margin-top: 6px; }
`;

const canvasOf = (src) => new Promise((res) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); res(c); }; im.src = src; });

export async function startDay38Reel({ cam, life, soldiers, anims, tex }) {
  let vo = files['../../marketing/reels/front38.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo), END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sub = subtitles(vo);
  const fx = transitions([[tt.list - 0.1, 'black', 0.3], [tt.learn - 0.1, 'black', 0.3], [tt.grenade - 0.1, 'black', 0.35], [tt.night - 0.1, 'black', 0.4], [tt.fell - 0.1, 'black', 0.4]]);

  const hs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 0 && s.slot?.line === 'front' && s.y > 1000 && s.y < 1300), cs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 1 && s.slot?.line === 'front' && s.y > 1300);
  const hMax = Math.max(...hs0.map((s) => s.y));
  const modeY = (arr) => { const m = {}; arr.forEach((s) => { m[s.y] = (m[s.y] || 0) + 1; }); return +Object.entries(m).sort((a, b) => b[1] - a[1])[0][0]; };
  const cMin = modeY(cs0); // hlavní zákop Concordu (nejlidnatější řada; předsunuté řady 1619–1647 jsou stráže před ním)
  const hs = hs0.filter((s) => s.y > hMax - 30).sort((a, b) => a.x - b.x), cs = cs0.filter((s) => Math.abs(s.y - cMin) < 3).sort((a, b) => a.x - b.x);
  const hRef = hs[Math.floor(hs.length * 0.5)] || soldiers[0], cRef = cs[Math.floor(cs.length * 0.5)] || hRef;
  // hrdina dne: Dorian Lancegribko (skutečný voják na R-F22); jeho zákop určuje místo přejezdu
  const hero = soldiers.find((s) => s.handle === 'lancegribko') || hRef;
  const posOf = (q) => (q?.sprite ? { x: q.sprite.x, y: q.sprite.y } : { x: q.x, y: q.y });
  const HP = posOf(hero);
  const XM = HP.x + 2, hy = HP.y;
  const yC = cMin; // zákop Concordu

  life.debug.quiet?.(true);
  if (cam.bounds) cam.bounds = { ...cam.bounds, h: cam.bounds.h + 160 }; // kamera smí níž než kraj mapy, ať zákop Concordu není pod rozhraním IG
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
    <div id="f38-name" class="f38" style="left:0;right:0;top:56%"><span class="np" id="f38-nt">DORIAN LANCEGRIBKO</span></div>
    <div id="f38-fl" class="f38" style="left:0;right:0;top:30%"><span class="np">FLORIAN BOI · CONCORD SIGNALLER</span></div>
    <div id="f38-fell" class="f38" style="left:6%;right:6%;top:19%"><div class="cap">FELL TODAY: <span id="f38-sum">0</span></div><div class="row"><div class="col" style="color:#8a9295"><b id="f38-h">0</b><small>HEGEMONY</small></div><div class="col" style="color:#8c8a5c"><b id="f38-c">0</b><small>CONCORD</small></div></div></div>
    <div id="f38-hold" class="f38 hold" style="left:6%;right:6%;top:19%"><div class="cap">ON THE LINE: <span id="f38-hsum">0</span></div><div class="row"><div class="col" style="color:#8a9295"><b id="f38-hh">0</b><small>HEGEMONY</small></div><div class="col" style="color:#8c8a5c"><b id="f38-hc">0</b><small>CONCORD</small></div></div></div>
    <div id="f38-cta" class="f38" style="top:21%;left:6%;right:6%"><div class="big">WANT A<br>TANK SEAT?</div><div class="sm">open your soldier card and ask</div></div>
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

  const fight = await makeFight({ anims, soldiers, tex });

  // ---- tank Eisenwurm 2 (tři střihy, kamera stojí a tank projíždí záběrem): stojí před svým zákopem (learn), objíždí kráter v zemi nikoho (drive),
  // láme drát a přejíždí zákop Concordu (cross); vojáci u přejezdu se nahradí herci (Hegemonie nejsou v záběru, Concord pod tankem padne)
  const GAP = yC - hy, XL = XM - 70, YL = hy + 78;
  const CY = hy + GAP * 0.5; // střed kráteru; tank ho objede vlevo
  const SD = 22, SX = 27; // px/s v drive a cross
  const WY = yC - 38, tWire = tt.cross + 1.3, tCross = tWire + (WY - yC) / -SX; // tCross = tank u zákopu Concordu
  const stand = (t) => t < tt.drive;
  const tankPos = (t) => {
    if (t < tt.drive) return [XL, YL];
    if (t < tt.cross - 0.2) { const y = CY - 80 + SD * (t - tt.drive), b = Math.sin(Math.PI * clamp01((y - (CY - 58)) / 116)); return [XM - 46 * b, y]; }
    return [XM, WY + SX * (t - tWire)];
  };
  const corpse = await canvasOf(corpseSrc);
  const near = (arr) => arr.filter((s) => Math.abs(s.x - XM) < 46 && s !== hero);
  const fl = near(cs).sort((a, b) => Math.abs(a.x - XM) - Math.abs(b.x - XM));
  fl.forEach((s, i) => {
    const P = posOf(s), keys = [{ t0: tt.cross - 0.4, key: i === 0 ? 'concord_signaller' : 'concord', dir: 'north' }];
    if (i < 2) keys.push({ t0: tCross - 0.35 + i * 0.25, key: 'concord', anim: 'die', dir: 'north', fps: 8 });
    else keys.push({ t0: tCross - 0.6, key: 'concord', anim: 'duck', dir: 'north', fps: 8 }, { t0: tCross + 2.2, key: 'concord', dir: 'north' });
    fight.puppet({ x: i === 0 ? XM : P.x, y: P.y, from: tt.cross - 0.4, to: i < 2 ? tCross + 1.1 : tt.grenade - 0.2, hide: s, keys });
    if (i < 2) fight.prop({ canvas: corpse, from: tCross + 1.1, to: tt.grenade - 0.2, pos: () => [i === 0 ? XM : P.x, P.y + 12], z: P.y + 12 });
  });

  // ---- scény 1 a 2: Dorian (skutečný voják se na dobu scény schová, herec hraje na jeho místě), drát v noci, pak seznam s důstojníkem
  fight.puppet({ x: HP.x, y: HP.y, from: -1, to: tt.learn - 0.2, hide: hero, keys: [{ t0: -1, key: 'hegemony', anim: 'work', dir: 'south', fps: 6, loop: true }, { t0: tt.list, key: 'hegemony', dir: 'south' }, { t0: tt.list + 2.0, key: 'hegemony', anim: 'salute', dir: 'south', fps: 7 }] });
  fight.puppet({ x: HP.x + 17, y: HP.y, from: tt.list - 0.2, to: tt.learn - 0.2, keys: [{ t0: tt.list - 0.2, key: 'hegemony_officer', dir: 'south' }] });
  fight.puppet({ x: HP.x - 17, y: HP.y, from: tt.list - 0.2, to: tt.learn - 0.2, keys: [{ t0: tt.list - 0.2, key: 'hegemony', anim: 'idle', dir: 'south', fps: 4, loop: true }] });
  // learn: Dorian jde k tanku, velitel tanku ho čeká, mechanik stojí u pásů; tank stojí a motor kouří
  fight.puppet({ x: XL - 60, y: YL + 4, from: tt.learn - 0.2, to: tt.drive - 0.1, keys: [{ t0: tt.learn - 0.2, key: 'hegemony', anim: 'walk', dir: 'east', fps: 7, loop: true, move: [XL - 38, YL + 4, 3.0] }, { t0: tt.learn + 2.8, key: 'hegemony', anim: 'salute', dir: 'east', fps: 6 }] });
  fight.puppet({ x: XL + 38, y: YL + 6, from: tt.learn - 0.2, to: tt.drive - 0.1, keys: [{ t0: tt.learn - 0.2, key: 'hegemony_tanker', dir: 'west' }] });
  fight.puppet({ x: XL + 36, y: YL - 22, from: tt.learn - 0.2, to: tt.drive - 0.1, keys: [{ t0: tt.learn - 0.2, key: 'hegemony', anim: 'work', dir: 'west', fps: 6, loop: true }] });

  // ---- scéna 4: Concord střelec hází svazek granátů pod pásy Eisenwurmu 1 (druhý tank, o 95 px vedle)
  const X2 = XM + 95, G0 = tt.grenade + 0.3, y2a = yC - 250, y2b = yC - 150, tHit = G0 + 3.8;
  const TX = X2 + 52, TY = yC - 118; // střelec leží v kráteru před zákopem a hází z boku na pásy
  const y2 = (t) => { if (t < tHit) return y2a + (y2b - y2a) * lin(t, G0, tHit); if (t < tHit + 1.1) return y2b; return y2b + 70 * lin(t, tHit + 1.1, tHit + 3.6); };
  fight.puppet({ x: TX, y: TY, from: tt.grenade - 0.2, to: tt.night - 0.2, keys: [{ t0: tt.grenade - 0.2, key: 'concord', anim: 'kneel', dir: 'west', fps: 4, loop: false }, { t0: tHit - 1.35, key: 'concord', anim: 'grenade', dir: 'west', fps: 7 }, { t0: tHit + 0.3, key: 'concord', anim: 'kneel', dir: 'west', fps: 4 }] });
  const cs2 = await canvasOf('/assets/props/crater_m.png');
  fight.prop({ canvas: cs2, from: tt.grenade - 0.3, to: tt.night - 0.2, pos: () => [TX, TY + 2], z: TY - 4 });

  // ---- scéna 5: noc, posádka myje pásy, Dorian kouří stranou
  const XN = XL, YN = YL;
  [[-40, 8], [-40, -8], [40, 6]].forEach(([dx, dy], i) => fight.puppet({ x: XN + dx, y: YN + dy, from: tt.night - 0.2, to: tt.fell - 0.1, keys: [{ t0: tt.night - 0.2, key: 'hegemony', anim: 'work', dir: i === 2 ? 'west' : 'east', fps: 5 + i, loop: true }] }));
  fight.puppet({ x: XN + 70, y: YN + 16, from: tt.night - 0.2, to: tt.fell - 0.1, keys: [{ t0: tt.night - 0.2, key: 'hegemony', anim: 'smoke', dir: 'south', fps: 4, loop: true }] });

  // ---- krátery (kolem nichž tank jede), drát před zákopem Concordu
  const crater = await canvasOf('/assets/props/crater_huge.png');
  fight.prop({ canvas: crater, from: tt.drive - 0.5, to: tt.cross - 0.2, pos: () => [XM, CY], z: CY - 30 });
  const WX = [-26, 0, 26];
  for (let i = 0; i < 3; i++) {
    const wi = await canvasOf(`/assets/props/wire_intact_${i}.png`), wb = await canvasOf(`/assets/props/wire_broken_${i}.png`);
    const x = XM + WX[i], y = WY + (i === 1 ? 2 : 0), tp = tWire + i * 0.1;
    fight.prop({ canvas: wi, from: -2, to: tp, pos: () => [x, y], z: y });
    fight.prop({ canvas: wb, from: tp, to: END + 1, pos: () => [x, y + 3], z: y });
  }

  // ---- tanky (vlastní sprite jako ve front36: pás 9 snímků 64 px, stín a prach ve vrstvě herců)
  const mkTank = (url) => {
    const sp = new Sprite(Texture.EMPTY); sp.anchor.set(0.5, 0.5); sp.visible = false;
    const shadow = new Graphics(), dust = new Graphics();
    const o = { sp, shadow, dust, strip: null, still: null, puffs: [], last: 0 };
    loadTexture(url).then((t) => { o.strip = Array.from({ length: 9 }, (_, i) => new Texture({ source: t.source, frame: new Rectangle(i * 64, 0, 64, t.height) })); });
    loadTexture('/assets/props/tank_heg_front.png').then((t) => { o.still = t; });
    return o;
  };
  const tankA = mkTank('/assets/props/tank_heg_front_drive.png'), tankB = mkTank('/assets/props/tank_heg_front_drive.png');
  const attach = () => { const L = fight.layer(); if (L && !tankA.sp.parent) for (const k of [tankA, tankB]) { L.addChild(k.shadow, k.sp, k.dust); k.sp.zIndex = 99999; k.shadow.zIndex = hy - 100; k.dust.zIndex = 100000; } };
  const showTank = (k, t, x, y, moving, speed, on, still = false) => {
    if (still && k.still) k.sp.texture = k.still; else if (k.strip) k.sp.texture = k.strip[1 + (Math.floor(t * 9 * Math.max(0.3, speed)) % 8)];
    k.sp.visible = on; k.sp.position.set(x, Math.round(y) + (moving && Math.floor(t * 11) % 2 ? 0.6 : -0.6));
    k.shadow.clear(); if (on) k.shadow.ellipse(x + 2, y + 7, 28, 30).fill({ color: 0x000000, alpha: 0.28 });
    if (on && moving && t - k.last > 0.09 / Math.max(0.4, speed)) { k.last = t; for (const s of [-1, 1]) k.puffs.push({ x: x + s * 17, y: y - 26, vx: s * 3, vy: -6, r: 2.5, a: 0.5, born: t }); }
    k.dust.clear();
    if (on) for (const p of k.puffs) { const age = t - p.born; if (age < 0 || age > 1.4) continue; k.dust.circle(p.x + p.vx * age, p.y + p.vy * age, p.r + age * 4).fill({ color: p.c || 0x6b6152, alpha: Math.max(0, p.a * (1 - age / 1.4)) }); }
  };
  const burst = (k, t, x, y, n, c) => { for (let i = 0; i < n; i++) k.puffs.push({ x: x + (Math.random() - 0.5) * 18, y: y + (Math.random() - 0.5) * 8, vx: (Math.random() - 0.5) * 34, vy: -4 - Math.random() * 14, r: 2 + Math.random() * 3, a: 0.75, born: t, c }); };
  let bw = false, bc = false, bg = false;

  const NP = (el, wy, off = 18) => { el.style.top = `${((480 + (wy - cam.y) * cam.zoom + off / 2) / 9.6).toFixed(1)}%`; };
  const SFX = [[tt.day, 'bell', 0], [tt.drive - 0.2, 'tank', tt.cross - tt.drive], [tt.cross, 'tank', 5], [tWire, 'boomv', 0.4], [tCross, 'boomv', 0.5], [tHit, 'boomv', 0.5], [tt.grenade + 0.2, 'tank', 6], [tt.fell, 'bell', 0], [tt.hold, 'drum', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];

  function frame(t) {
    attach();
    fight.update(t);
    const f = fx(t);
    // ---- kamera
    let x = HP.x, y = HP.y - 30, z = 5, night = false;
    if (t < tt.list) { y = HP.y - 30; }
    else if (t < tt.learn) { x = HP.x + 2; y = HP.y - 12; z = 5.5; }
    else if (t < tt.drive) { x = XL; y = YL - 8; z = 4.5; }
    else if (t < tt.cross) { x = XM - 12; y = CY + 4; z = 4; }
    else if (t < tt.grenade) { x = XM; y = yC - 30; z = 4; }
    else if (t < tt.night) { x = X2 + 14; y = yC - 130; z = 4; }
    else if (t < tt.fell) { x = XN + 10; y = YN - 6; z = 5; night = true; }
    else if (t < tt.hold) { x = hRef.x - 60 + 40 * u(t, tt.fell, tt.hold); y = hRef.y - 14; z = 3; }
    else if (t < tt.cta) { const k = u(t, tt.hold + 0.4, tt.cta - 0.3); x = hRef.x - 20 + (cRef.x - hRef.x) * k; y = hRef.y - 14 + (cRef.y - hRef.y) * k; z = 3; }
    else { x = (hRef.x + cRef.x) / 2; y = (hMax + cMin) / 2; z = 2.6; }
    cam.set(x, y, z);
    // ---- tank 1 (Eisenwurm 2) a tank 2 (Eisenwurm 1)
    const nightT = t >= tt.night - 0.1 && t < tt.fell - 0.1;
    const a1 = (t >= tt.learn - 0.1 && t < tt.grenade - 0.1 && !(t >= tt.cross - 0.2 && t < tt.cross - 0.1)) || nightT;
    const [tx, ty] = nightT ? [XN, YN] : tankPos(t);
    showTank(tankA, t, tx + 2, ty, !(stand(t) || nightT), 1, a1, stand(t) || nightT);
    if (a1 && stand(t) && t - tankA.last > 0.5) { tankA.last = t; tankA.puffs.push({ x: tx - 14, y: ty - 34, vx: -3, vy: -9, r: 2.5, a: 0.5, born: t }, { x: tx + 14, y: ty - 34, vx: 3, vy: -9, r: 2.5, a: 0.5, born: t }); }
    const a2 = t >= tt.grenade - 0.1 && t < tt.night - 0.1, moving2 = a2 && (t < tHit || t > tHit + 1.1), sp2 = t < tHit ? 1 : 0.5;
    showTank(tankB, t, X2 + 2, y2(Math.max(t, G0)), moving2, sp2, a2);
    if (!bw && t >= tWire) { bw = true; burst(tankA, t, XM, WY, 12, 0x6b6152); }
    if (!bc && t >= tCross) { bc = true; burst(tankA, t, XM, yC, 14, 0x6b6152); }
    if (!bg && t >= tHit) { bg = true; burst(tankB, t, X2 + 14, y2(tHit) + 6, 16, 0xd98f3f); burst(tankB, t, X2 + 14, y2(tHit) + 4, 10, 0x4a443b); }
    if (game) game.style.filter = night ? 'sepia(0.15) hue-rotate(-12deg) brightness(0.5) contrast(1.15) saturate(0.7)' : `sepia(0.22) brightness(${(0.9 - (t > END - 1.1 ? 0.5 * clamp01((t - END + 1.1) / 0.3) : 0)).toFixed(2)}) contrast(1.08) saturate(0.85)`;
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    day(t, { n: D.label, sub: 'THE TANK DRIVER', from: 0.2, to: tt.day + 3.2, subAt: 1.0 });
    const nameOn = (t >= tt.day + 3.4 && t < tt.learn - 0.2) || (t >= tt.night && t < tt.fell - 0.2) || (t >= tt.drive && t < tt.cross - 0.4);
    $('#f38-name').style.opacity = nameOn ? 1 : 0;
    if (nameOn) { const dr = t >= tt.drive && t < tt.cross; if (dr) $('#f38-name').style.top = '27%'; else NP($('#f38-name'), t >= tt.night ? YN + 22 : HP.y); $('#f38-nt').textContent = t >= tt.night ? 'DORIAN LANCEGRIBKO · DRIVER' : dr ? 'EISENWURM 2 · DRIVER DORIAN LANCEGRIBKO' : 'DORIAN LANCEGRIBKO'; }
    $('#f38-fl').style.opacity = win(t, tCross - 1.6, tCross + 2.4);
    slam($('#f38-fell'), t, tt.fell + 0.2, tt.hold - 0.15, 1.2, 0);
    num('#f38-h', D.fell[0], t, tt.fell + 0.5); num('#f38-c', D.fell[1], t, tt.fell + 0.5); num('#f38-sum', D.fell[0] + D.fell[1], t, tt.fell + 0.5);
    slam($('#f38-hold'), t, tt.hold + 0.2, tt.cta - 0.15, 1.2, 0);
    num('#f38-hh', D.strength[0], t, tt.hold + 0.5); num('#f38-hc', D.strength[1], t, tt.hold + 0.5); num('#f38-hsum', D.strength[0] + D.strength[1], t, tt.hold + 0.5);
    slam($('#f38-cta'), t, tt.cta + 0.1, END - 1.1, 1.2, 0);
    const logo = t >= END - 1.1, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.1) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>AND</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3) { subEl.style.opacity = 1; const hi = t >= tt.cross && t < tt.night; subEl.style.top = hi ? '17%' : 'auto'; subEl.style.bottom = hi ? 'auto' : '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
