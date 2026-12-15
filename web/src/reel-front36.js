// Day reel Day 36 (15. 12. 2026): rozkaz maršála von Brandta „Dig in“ (noviny, zpráva „Dig in“), tank přejede plazícího se vojáka přes drát (scéna na mapě hry
// jako wiremachines), ztráty a počty z novin Dne 36 (padlí H 76 / C 80, na linii 1333 / 1437), výzva WIRE a nábor.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, slam, clamp01, easeOut, ease, dayTitle } from './reel-kit.js';
import { Container, Graphics, Rectangle, Sprite, Texture } from 'pixi.js';
import { loadTexture } from './assets.js';
import { makeFight } from './fight-fx.js';
import corpseSrc from '../../art/cine/corpse_con_back.png';
import script from '../../marketing/reels/front36.script.json';
import D from '../../marketing/reels/front36.data.json';

const files = import.meta.glob('../../marketing/reels/front36.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
.f36 { position: absolute; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; }
.f36 .row { display: flex; justify-content: center; gap: 28px; }
.f36 .col { background: rgba(14,13,12,0.82); border-bottom: 6px solid currentColor; padding: 12px 18px 10px; min-width: 200px; }
.f36 .col b { display: block; font-size: 120px; line-height: 1; font-weight: 400; } .f36 .col small { display: block; font-size: 22px; letter-spacing: 0.08em; color: #c9b99a; margin-top: 4px; }
.f36 .cap { font-size: 34px; margin-bottom: 12px; background: rgba(14,13,12,0.82); display: inline-block; padding: 4px 14px; }
.f36 .big { font-size: 56px; line-height: 1.1; background: rgba(14,13,12,0.9); border: 4px solid #c9c26a; color: #c9c26a; padding: 18px; }
.f36 .sm { font-family: 'VT323', monospace; font-size: 36px; color: #e3d9c3; margin-top: 10px; background: rgba(14,13,12,0.82); display: inline-block; padding: 2px 12px; }
.f36.hold .row { gap: 14px; } .f36.hold .col { min-width: 200px; padding: 12px 10px 10px; } .f36.hold .col b { font-size: 70px; }
.f36 .np { font-size: 30px; letter-spacing: 0.06em; color: #a7b4bb; background: rgba(14,13,12,0.88); padding: 4px 12px; }
.f36 .card { background: rgba(14,13,12,0.9); border: 4px solid #a7b4bb; padding: 14px 20px; font-size: 52px; line-height: 1.15; } .f36 .card small { display: block; font-family: 'VT323', monospace; font-size: 32px; color: #c9b99a; margin-top: 6px; }

`;

const canvasOf = (src) => new Promise((res) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); res(c); }; im.src = src; });

export async function startDay36Reel({ cam, life, soldiers, anims, tex }) {
  let vo = files['../../marketing/reels/front36.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo), END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sub = subtitles(vo);
  const CRUSH = tt.iron + 3.3; // drát se rozbije na začátku věty „A tank does not stop for wire“, voják je přejet na konci („Or for a man in the mud“)
  const fx = transitions([[tt.brandt - 0.1, 'black', 0.35], [tt.o2 - 0.1, 'black', 0.35], [tt.o3 - 0.1, 'black', 0.35], [tt.hale - 0.1, 'black', 0.35], [tt.iron - 0.1, 'black', 0.35], [tt.fell - 0.1, 'black', 0.4]]);
  const SFX = [[tt.day, 'bell', 0], [Math.max(0.2, CRUSH - 11), 'tank', 11.6], [CRUSH - 0.1, 'boomv', 0.45], [tt.fell, 'bell', 0], [tt.hold, 'drum', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];

  const hs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 0 && s.slot?.line === 'front' && s.y > 1000 && s.y < 1300), cs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 1 && s.slot?.line === 'front' && s.y > 1300);
  const hMax = Math.max(...hs0.map((s) => s.y)), cMin = Math.min(...cs0.map((s) => s.y));
  const hs = hs0.filter((s) => s.y > hMax - 30).sort((a, b) => a.x - b.x), cs = cs0.filter((s) => s.y < cMin + 30).sort((a, b) => a.x - b.x);
  const hRef = hs[Math.floor(hs.length * 0.5)] || soldiers[0], cRef = cs[Math.floor(cs.length * 0.5)] || hRef;
  const XM = hRef.x, G = cMin - hMax;
  const yM = hMax + G * 0.55; // kde tank přejede vojáka

  life.debug.quiet?.(true);
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
    <div id="f36-order" class="f36" style="left:6%;right:6%;top:21%"><div class="card">DIG IN.<small>MARSHAL VON BRANDT · ORDER READ AT EVERY POST</small></div></div>
    <div id="f36-name" class="f36" style="left:0;right:0;top:54%"><span class="np">MARSHAL VON BRANDT</span></div>
    <div id="f36-hale" class="f36" style="left:6%;right:6%;top:21%"><div class="card" style="border-color:#c9c26a">"TOGETHER WE HOLD."<small>PRESIDENT HALE · TO THE LEAGUE</small></div></div>
    <div id="f36-fell" class="f36" style="left:6%;right:6%;top:19%"><div class="cap">FELL TODAY: <span id="f36-sum">0</span></div><div class="row"><div class="col" style="color:#8a9295"><b id="f36-h">0</b><small>HEGEMONY</small></div><div class="col" style="color:#8c8a5c"><b id="f36-c">0</b><small>CONCORD</small></div></div></div>
    <div id="f36-hold" class="f36 hold" style="left:6%;right:6%;top:19%"><div class="cap">ON THE LINE: <span id="f36-hsum">0</span></div><div class="row"><div class="col" style="color:#8a9295"><b id="f36-hh">0</b><small>HEGEMONY</small></div><div class="col" style="color:#8c8a5c"><b id="f36-hc">0</b><small>CONCORD</small></div></div></div>
    <div id="f36-cta" class="f36" style="top:21%;left:6%;right:6%"><div class="big">WIRE<br>TONIGHT</div><div class="sm">comment WIRE or press WIRE on your card</div></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  const paint = fxLayers(root);
  const day = dayTitle(root);
  const $ = (s) => root.querySelector(s);
  const game = document.querySelector('canvas');
  const num = (sel, v, t, a, d = 0.8) => { $(sel).textContent = Math.round(v * easeOut(clamp01((t - a) / d))); };
  const win = (t, a, b) => Math.min(ease(clamp01((t - a) / 0.25)), clamp01((b - t) / 0.2));
  const u = (t, a, b) => ease(clamp01((t - a) / (b - a)));

  const fight = await makeFight({ anims, soldiers, tex });
  // voják Concordu: plazí se hlavou na jih stejným směrem jako tank (sprite crawl_north je hlavou dolů) od 1. snímku, zmizí, až ho tank celý zakryje
  const VS = 4.5, VT = 28; // px/s
  const sx = XM + 2, tHide = CRUSH;
  const sy0 = yM - VS * (tHide + 1), sy1 = yM + VS;
  fight.puppet({ x: sx, y: sy0, from: -1, to: tHide, keys: [{ t0: -1, key: 'concord', anim: 'crawl', dir: 'north', fps: 7, loop: true, move: [sx, sy1, tHide + 1] }] });
  const corpse = await canvasOf(corpseSrc);
  fight.prop({ canvas: corpse, from: tHide, to: END + 1, pos: () => [sx, yM - 6], z: yM - 6 });
  // drát ze hry 14 px nad vojákem: celý, dokud ho tank nepřejede, pak rozdrcený
  const WY = sy0 - 14, WX = [-26, 0, 26], PASS = CRUSH + (WY - yM + 15) / VT;
  for (let i = 0; i < 3; i++) {
    const wi = await canvasOf(`/assets/props/wire_intact_${i}.png`), wb = await canvasOf(`/assets/props/wire_broken_${i}.png`);
    const x = XM + 2 + WX[i], y = WY + (i === 1 ? 2 : 0);
    fight.prop({ canvas: wi, from: -2, to: PASS + i * 0.12, pos: () => [x, y], z: y });
    fight.prop({ canvas: wb, from: PASS + i * 0.12, to: END + 1, pos: () => [x, y + 3], z: y });
  }

  // záběry na mapě: Brandt v zákopě Hegemonie (skutečný voják ustoupí hercům), zákop se opravuje (animace „work“ ze hry), opravy u Concordu
  const posOf = (q) => (q?.sprite ? { x: q.sprite.x, y: q.sprite.y } : { x: q.x, y: q.y });
  const mid = Math.floor(hs.length / 2), cmid = Math.floor(cs.length / 2);
  const F = hs[mid], FP = posOf(F);
  const sA = tt.brandt, eA = tt.o2, sB = tt.o2, eB = tt.o3, sA2 = tt.o3, eA2 = tt.hale, sC = tt.hale, eC = tt.iron, eAll = tt.fell;
  const stand = (q, key, anim, dir, from, to, off = 0) => { const P = posOf(q); fight.puppet({ x: P.x, y: P.y, from, to, hide: q, keys: [anim ? { t0: from + off, key, anim, dir, fps: 7, loop: true } : { t0: from, key, dir }] }); };
  // Brandt (stojí, čte rozkaz) mezi dvěma vojáky, kteří salutují, a důstojníkem; stejné herce používají oba střihy na Brandta
  for (const [from, to] of [[sA, eA], [sA2, eA2]]) {
    fight.puppet({ x: FP.x, y: FP.y, from, to, hide: F, keys: [{ t0: from, key: 'leader_vane', dir: 'south' }] });
    stand(hs[mid - 1], 'hegemony', 'salute', 'south', from, to);
    stand(hs[mid + 1], 'hegemony', 'salute', 'south', from, to, 0.3);
    stand(hs[mid + 2], 'hegemony_officer', null, 'south', from, to);
  }
  // opravy zákopu (kladivo z animace „work“): 9 nejbližších sousedů kolem vybraného vojáka, různé fáze, ať nikdo nepracuje v tahu
  const nearest = (list, pv, n, skip = []) => { const P = posOf(pv); return list.filter((q) => !skip.includes(q)).map((q) => [q, Math.hypot(posOf(q).x - P.x, (posOf(q).y - P.y) * 2)]).sort((a, b) => a[1] - b[1]).slice(0, n).map((e) => e[0]); };
  const grp = (list) => { const ps = list.map(posOf), xs = ps.map((q) => q.x), ys = ps.map((q) => q.y); const span = Math.max(Math.max(...xs) - Math.min(...xs), (Math.max(...ys) - Math.min(...ys)) * 0.56); return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2, z: Math.max(3.3, Math.min(4.4, 960 / (span + 70))) }; };
  const brandtGroup = [F, hs[mid - 1], hs[mid + 1], hs[mid + 2]];
  const workH = nearest(hs, hs[Math.min(hs.length - 1, mid + 12)], 6, brandtGroup), workC = nearest(cs, cs[cmid], 6);
  workH.forEach((q, i) => stand(q, 'hegemony', 'work', 'south', sB, eB, (i * 0.37) % 1.1));
  workC.forEach((q, i) => stand(q, 'concord', 'work', 'north', sC, eC, (i * 0.41) % 1.1));
  const gB = grp(workH), gC = grp(workC);
  console.log('front36 groups', JSON.stringify([gB, gC]));

  const tank = new Sprite(Texture.EMPTY); tank.anchor.set(0.5, 0.5); tank.visible = false;
  const shadow = new Graphics(), dust = new Graphics();
  let strip = null;
  loadTexture('/assets/props/tank_heg_front_drive.png').then((t) => { strip = Array.from({ length: 9 }, (_, i) => new Texture({ source: t.source, frame: new Rectangle(i * 64, 0, 64, t.height) })); });
  const puffs = [];
  let lastPuff = 0, burst = false, wburst = false;
  const tankY = (t) => yM + VT * (t - CRUSH) - 15;
  const attach = () => { const L = fight.layer(); if (L && !tank.parent) { L.addChild(shadow, tank, dust); tank.zIndex = 99999; shadow.zIndex = yM - 100; dust.zIndex = 100000; } };

  function frame(t) {
    attach();
    fight.update(t);
    const f = fx(t);
    const filmOn = t < tt.fell - 0.05;
    // kamera: pod titulkem dne je voják níž než střed obrazu (titulek stojí uprostřed), pak se kamera srovná na přejetí; po přejetí řada Hegemonie → Concord → mezi liniemi
    let x = XM, y = yM - 22 - 108 * (1 - u(t, tt.brandt - 0.3, tt.brandt + 1.0)), z = 4;
    const inA = (t >= sA && t < eA) || (t >= sA2 && t < eA2), inB = t >= sB && t < eB, inC = t >= sC && t < eC;
    const tankShot = filmOn && !inA && !inB && !inC;
    if (inA) { x = FP.x; y = FP.y - 10; z = 5; }
    else if (inB) { x = gB.x; y = gB.y - 8; z = gB.z; }
    else if (inC) { x = gC.x; y = gC.y - 4; z = gC.z; }
    else if (!filmOn) {
      if (t < tt.hold) { x = hRef.x - 60 + 40 * u(t, tt.fell, tt.hold); y = hRef.y - 14; z = 3; }
      else if (t < tt.cta) { const k = u(t, tt.hold + 0.4, tt.cta - 0.3); x = hRef.x - 20 + (cRef.x - hRef.x) * k; y = hRef.y - 14 + (cRef.y - hRef.y) * k; z = 3; }
      else { x = (hRef.x + cRef.x) / 2; y = (hMax + cMin) / 2; z = 2.6; }
    }
    cam.set(x, y, z);
    const dim = t > END - 1.1 ? 0.5 * clamp01((t - END + 1.1) / 0.3) : 0;
    if (game) game.style.filter = filmOn ? 'sepia(0.25) brightness(0.82) contrast(1.1) saturate(0.8)' : `sepia(0.2) brightness(${(0.9 - dim).toFixed(2)}) contrast(1.08) saturate(0.85)`;
    // tank
    const ty = tankY(t);
    if (strip) { tank.texture = strip[1 + (Math.floor(t * 9) % 8)]; tank.visible = tankShot; }
    tank.position.set(XM + 2, Math.round(ty) + (Math.floor(t * 11) % 2 ? 0.6 : -0.6));
    shadow.clear(); if (tankShot) shadow.ellipse(XM + 4, ty + 7, 28, 30).fill({ color: 0x000000, alpha: 0.28 });
    if (t - lastPuff > 0.09 && t < tt.fell && ty > yM - 400) { lastPuff = t; for (const s of [-1, 1]) puffs.push({ x: XM + 2 + s * 17, y: ty - 26, vx: s * 3, vy: -6, r: 2.5, a: 0.5, born: t }); }
    if (!wburst && t >= PASS) { wburst = true; for (let i = 0; i < 12; i++) puffs.push({ x: XM + 2 + (Math.random() - 0.5) * 70, y: WY + (Math.random() - 0.5) * 10, vx: (Math.random() - 0.5) * 24, vy: -3 - Math.random() * 8, r: 2 + Math.random() * 2.5, a: 0.6, born: t }); }
    if (!burst && t >= CRUSH) { burst = true; for (let i = 0; i < 14; i++) puffs.push({ x: sx + (Math.random() - 0.5) * 26, y: yM - 4 + (Math.random() - 0.5) * 14, vx: (Math.random() - 0.5) * 30, vy: -4 - Math.random() * 12, r: 3 + Math.random() * 3, a: 0.7, born: t }); }
    dust.clear();
    if (tankShot) for (const p of puffs) { const age = t - p.born; if (age < 0 || age > 1.4) continue; dust.circle(p.x + p.vx * age, p.y + p.vy * age, p.r + age * 4).fill({ color: 0x6b6152, alpha: Math.max(0, p.a * (1 - age / 1.4)) }); }
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    day(t, { n: D.label, sub: 'IRON AT THE RAILHEAD', from: 0.2, to: tt.brandt - 0.1, subAt: 1.0 });
    { const np = $('#f36-name'); np.style.top = `${((960 + (FP.y - (FP.y - 10)) * 5 + 16) / 19.2).toFixed(1)}%`; np.style.opacity = inA ? 1 : 0; }
    $('#f36-order').style.opacity = win(t, tt.o1 - 0.1, tt.hale - 0.1);
    $('#f36-hale').style.opacity = win(t, tt.hale + 0.1, tt.iron - 0.3);
    slam($('#f36-fell'), t, tt.fell + 0.2, tt.hold - 0.15, 1.2, 0);
    num('#f36-h', D.fell[0], t, tt.fell + 0.5); num('#f36-c', D.fell[1], t, tt.fell + 0.5); num('#f36-sum', D.fell[0] + D.fell[1], t, tt.fell + 0.5);
    slam($('#f36-hold'), t, tt.hold + 0.2, tt.cta - 0.15, 1.2, 0);
    num('#f36-hh', D.strength[0], t, tt.hold + 0.5); num('#f36-hc', D.strength[1], t, tt.hold + 0.5); num('#f36-hsum', D.strength[0] + D.strength[1], t, tt.hold + 0.5);
    slam($('#f36-cta'), t, tt.cta + 0.1, END - 1.1, 1.2, 0);
    const logo = t >= END - 1.1, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.1) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>AND</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
