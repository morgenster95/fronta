// Reel RAID × DEFEND (12. 12. 2026): maršál ví, že Concord plyn vypustil; Hegemonie jde v noci na raid, Concord je připraven. Vše na mapě hry (makeFight).
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, camPath, transitions, fxLayers, clamp01, ease, easeOut, tagAt, slam, dayTitle } from './reel-kit.js';
import { makeFight } from './fight-fx.js';
import script0 from '../../marketing/reels/raiddef.script.json';
import script33 from '../../marketing/reels/front33.script.json';
import D33 from '../../marketing/reels/front33.data.json';
import vane from '../../web/public/assets/leaders/vane.png';
import lanternSrc from '../../art/cine/prop_lantern_post.png';
import { loadImage } from './assets.js';
import hale from '../../web/public/assets/leaders/hale.png';

const files = import.meta.glob('../../marketing/reels/{raiddef,front33}.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
.rc { position: absolute; left: 6%; right: 6%; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; opacity: 0; text-shadow: 5px 5px 0 #0e0d0c; }
.rc .big { font-size: 56px; line-height: 1.15; background: rgba(14,13,12,0.86); border-top: 6px solid #d98f3f; border-bottom: 6px solid #d98f3f; padding: 20px 12px; } .rc .big i { font-style: normal; color: #d98f3f; }
.rc .sm { font-family: 'VT323', monospace; font-size: 38px; margin-top: 10px; background: rgba(14,13,12,0.88); display: inline-block; padding: 4px 16px; }
.rc .bub { display: inline-block; background: #e3d9c3; color: #0e0d0c; border: 6px solid #0e0d0c; padding: 14px 28px; font-size: 52px; text-shadow: none; }
.rc .bub small { display: block; font-family: 'VT323', monospace; font-size: 30px; color: #524a3f; text-align: left; }
.rc .ld { position: absolute; width: 22%; border: 8px solid #d98f3f; image-rendering: pixelated; top: 0; }
.rc .tg { display: inline-block; background: #0e0d0c; border: 4px solid #d98f3f; color: #d98f3f; font-size: 30px; padding: 8px 16px; white-space: nowrap; transform: translate(-50%, -100%); position: absolute; text-shadow: none; }
.rc .cd { width: 36%; image-rendering: pixelated; filter: drop-shadow(8px 8px 0 #0e0d0c); }
.rc .url { font-size: 40px; margin-top: 14px; background: rgba(14,13,12,0.9); display: inline-block; padding: 6px 18px; color: #d98f3f; }
`;

export async function startRaidDefReel({ cam, life, soldiers, tex, anims }, opt = {}) {
  const pre = !!opt.pre, script = pre ? script33 : script0;
  let vo = files[`../../marketing/reels/${pre ? 'front33' : 'raiddef'}.vo.json`];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo), END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const ids = ['hook', 'gas', 'go', 'ready', 'call', 'def'];
  const preIds = pre ? ['gasdead', 'fell'] : [];
  const T = tt;
  const fx = transitions([...preIds, ...ids.slice(pre ? 0 : 1)].map((k) => [tt[k] - 0.05, 'black', 0.35]));
  const SFX = [...ids.map((k) => [tt[k], 'drum', 0]), ...(pre ? [[tt.gasdead, 'bell', 0]] : []), [END - 1.3, 'end', 0]];
  const pos = (q) => (q?.sprite ? { x: q.sprite.x, y: q.sprite.y } : q);
  const fr = soldiers.filter((s) => !s.vacant && s.handle && s.slot?.line === 'front');
  const h0 = fr.filter((s) => s.faction === 0), c0 = fr.filter((s) => s.faction === 1);
  const hero = soldiers.find((s) => s.handle === 'rylan_45h' && !s.vacant) || h0[h0.length >> 1];
  const med0 = (a) => a.map((q) => pos(q).y).sort((p, q) => p - q)[a.length >> 1];
  const P = pos(hero), cx = P.x, cy = P.y;
  life.debug.quiet?.(true);
  document.body.classList.add('reel');
  const fight = await makeFight({ anims, soldiers, tex });
  const cHero = c0.slice().sort((p, q) => Math.abs(pos(p).x - cx) - Math.abs(pos(q).x - cx))[0], B = pos(cHero), bx = B.x, by = B.y;
  // obránce Concordu pro souboj: skutečný voják v linii, kousek od středu
  const duelD = c0.filter((s) => { const q = pos(s); return Math.abs(q.y - by) < 12 && Math.abs(q.x - bx) > 110 && Math.abs(q.x - bx) < 240; }).sort((p, q) => pos(p).x - pos(q).x)[0] || cHero;
  const D0 = pos(duelD);
  for (const s of soldiers) { const q = pos(s); if (s.sprite && ((Math.abs(q.x - cx) < 110 && Math.abs(q.y - cy) < 26) || (Math.abs(q.x - bx) < 110 && Math.abs(q.y - by) < 26))) fight.puppet({ x: -9999, y: -9999, from: 0, to: END, keys: [], hide: s }); }
  const mk = (key, dir) => ({ run: (t0, move, fps = 12) => ({ t0, key, dir, anim: 'run', fps, loop: true, move }), an: (anim, t0, extra = {}) => ({ t0, key, dir, anim, fps: extra.fps || 8, loop: !!extra.loop }), still: (t0) => ({ t0, key, dir }) });
  const Hg = mk('hegemony', 'south'), Cn = mk('concord', 'north');
  // 0) Day reel: Hegemonie v oblaku plynu: pět vojáků na jiném úseku linie padne a zůstane ležet (jejich úsek skutečných vojáků ustoupí)
  const gx = cx - 230, gN = h0.filter((q) => Math.abs(pos(q).x - gx) < 100), gy = gN.length ? med0(gN) : cy;
  if (pre) {
    for (const s of soldiers) { const q = pos(s); if (s.sprite && Math.abs(q.x - gx) < 90 && Math.abs(q.y - gy) < 26) fight.puppet({ x: -9999, y: -9999, from: 0, to: T.hook, keys: [], hide: s }); }
    [-2, -1, 0, 1, 2].forEach((k, i) => fight.puppet({ x: gx + k * 26, y: gy, from: 0, to: T.hook, keys: [Hg.still(0), Hg.an('idle', 0.2 + i * 0.1, { loop: true, fps: 4 }), Hg.an('fall', T.gasdead + 0.5 + i * 0.55, { fps: 7 })] }));
  }
  // 1) Hegemonie u maršála: stojí a dívá se na jih; hrdina uprostřed
  [-2, -1, 0, 1, 2].forEach((k, i) => fight.puppet({ x: cx + k * 26, y: cy, from: 0, to: T.gas, keys: [Hg.still(0), Hg.an('idle', 0.3 + i * 0.2, { loop: true, fps: 4 })] }));
  // 2) Concord u rozbité země: výstřely a dopady, zákop
  [-2, -1, 0, 1, 2].forEach((k, i) => fight.puppet({ x: bx + k * 26, y: by, from: T.gas, to: T.go, keys: [Cn.still(T.gas), Cn.an('idle', T.gas + 0.2 + i * 0.15, { loop: true, fps: 4 })] }));
  // 3) noc: hegemonští raideři vyráží (kráčí k drátu, pak se plazí k jihu)
  [-52, -26, 0, 26, 52].forEach((dx, i) => fight.puppet({ x: cx + dx, y: cy + 18, from: T.go, to: T.ready, keys: [{ t0: T.go, key: 'hegemony', dir: 'south', anim: 'crawl', fps: 7, loop: true, move: [cx + dx + (i % 2 ? 6 : -6), cy + 130, T.ready - T.go - 0.4] }] }));
  [-78, 78].forEach((dx) => fight.puppet({ x: cx + dx, y: cy, from: T.go, to: T.ready, keys: [Hg.still(T.go), Hg.an('idle', T.go + 0.2, { loop: true, fps: 4 })] }));
  // 4) Concord čeká: střelci a hlídka za valem
  [-2, -1, 0, 1, 2].forEach((k, i) => fight.puppet({ x: bx + k * 26, y: by, from: T.ready, to: END, keys: [Cn.still(T.ready), Cn.an('fire', T.ready + 0.4 + i * 0.3, { loop: true })] }));
  // 5) souboj lopatami: raider Hegemonie na skutečného obránce Concordu, obránce vyhraje
  // tři souboje za sebou u tří skutečných obránců Concordu (raider vždy z hegemonské strany, obránce vyhrává)
  const near = (dx) => c0.filter((q) => Math.abs(pos(q).y - by) < 12 && q !== duelD).sort((p, q) => Math.abs(pos(p).x - (D0.x + dx)) - Math.abs(pos(q).x - (D0.x + dx)))[0];
  const d2 = near(-40), d3 = near(40);
  for (const s of [d2, d3].filter(Boolean)) { const q = pos(s); fight.puppet({ x: -9999, y: -9999, from: 0, to: END, keys: [], hide: s }); }
  fight.scene({ at: T.call, defender: duelD, side: 0, win: 'defender', end: END });
  if (d2) fight.scene({ at: T.call + 1.7, defender: d2, side: 0, win: 'defender', end: END });
  if (d3) fight.scene({ at: T.call + 3.4, defender: d3, side: 0, win: 'defender', end: END });
  // plazící se raideři zůstávají v zemi nikoho PŘED valem (nad ním na obrazovce), dál než 60 px od linie se nepřibližují
  [-34, 0, 34].forEach((dx, i) => fight.puppet({ x: D0.x + dx - 10, y: D0.y - 96, from: T.call, to: T.call + 4.2, keys: [{ t0: T.call + 0.1 * i, key: 'hegemony', dir: 'south', anim: 'crawl', fps: 7, loop: true, move: [D0.x + dx - 4, D0.y - 66, 3.4] }, { t0: T.call + 3.6, key: 'hegemony', dir: 'south' }] }));

  // lucerna stojí v zemi nikoho před valem Concordu (neprosvětluje raidery, jen stojí u cesty); od T.go do konce
  const lc = document.createElement('canvas'), li = await loadImage(lanternSrc); lc.width = li.width; lc.height = li.height; lc.getContext('2d').drawImage(li, 0, 0);
  { // rozsvícená lucerna: teplé pixelové světlo (dithering) kolem stojanu, ať je v noci vidět
    const g = document.createElement('canvas'); g.width = 64; g.height = 64; const gx = g.getContext('2d');
    for (let yy = 0; yy < 64; yy++) for (let xx = 0; xx < 64; xx++) { const d = Math.hypot(xx - 32, yy - 22); if (d < 26 && ((xx + yy) % 2 === 0 || d < 13)) { gx.fillStyle = d < 13 ? 'rgba(255,190,90,0.55)' : 'rgba(255,170,70,0.3)'; gx.fillRect(xx, yy, 1, 1); } }
    gx.drawImage(lc, 14, 14); lc.width = 64; lc.height = 64; lc.getContext('2d').drawImage(g, 0, 0);
  }
  const lamp = (x, y, a, b) => fight.prop({ canvas: lc, from: a, to: b, pos: () => [x, y - lc.height / 2] });
  lamp(D0.x + 30, D0.y - 16, T.go, END); lamp(bx + 40, by - 16, T.go, T.call);
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
   <div id="rc-gasfog" class="rc" style="left:0;right:0;top:0;bottom:0;background:rgba(170,190,40,0.30)"></div>
   <div id="rc-vane" class="rc" style="top:13%"><img class="ld" src="${vane}" style="left:0"></div>
   <div id="rc-hook" class="rc" style="top:60%"><div class="big">HE <i>KNOWS.</i></div><div class="sm">Marshal von Brandt</div></div>
   <div id="rc-hale" class="rc" style="top:13%"><img class="ld" src="${hale}" style="right:0"></div>
   <div id="rc-gas" class="rc" style="top:60%"><div class="big" style="text-decoration:line-through;text-decoration-color:#a03a2a;text-decoration-thickness:6px">&ldquo;WE CLOSED<br>THE VALVES.&rdquo;</div><div class="sm">President Hale</div></div>
   <div id="rc-go" class="rc" style="top:15%"><div class="big">TONIGHT.<br><i>OVER THE WIRE.</i></div></div>
   <div id="rc-ready" class="rc" style="top:60%"><div class="big">CONCORD<br><i>IS READY.</i></div></div>
   <div id="rc-call" class="rc" style="top:62%"><div class="big">HEGEMONY:<br><i>comment RAID</i></div></div>
   <div id="rc-def" class="rc" style="top:62%"><div class="big">CONCORD:<br><i>comment DEFEND</i></div><br><div class="url">mudandiron.app</div></div>
   <div id="rc-flash" style="position:absolute;inset:0;background:#ffd58a;opacity:0;mix-blend-mode:screen;pointer-events:none"></div>
   <div id="pg-gas" class="rc" style="top:17%"><div class="big" style="font-size:46px">GAS: <i id="pg-n">0</i> DEAD</div><div class="sm"><span id="pg-m">0</span> SAVED BY MASKS</div></div>
   <div id="pg-fell" class="rc" style="top:17%"><div class="big" style="font-size:44px">FELL TODAY</div><div class="sm">HEGEMONY <b id="pg-h">0</b> · CONCORD <b id="pg-c">0</b></div></div>
   <div id="rd-big"></div>`;
  document.body.appendChild(root);
  const paint = fxLayers(root);
  const dayEl = pre ? dayTitle(root) : null;
  const num = (sel, v, t, a, d = 1.2) => { root.querySelector(sel).textContent = Math.round(v * easeOut(clamp01((t - a) / d))); };
  const $ = (s) => root.querySelector(s);
  const game = document.querySelector('canvas');
  const K = camPath([
    ...(pre ? [[0, gx, gy - 40, 4.2], [T.hook - 0.05, gx, gy - 40, 4.8], [T.hook, cx, cy + 4, 4.2, 'cut']] : [[0, cx, cy + 4, 4.2, 'cut']]),
    [pre ? T.hook : 0, cx, cy + 4, 4.2], [T.gas - 0.05, cx, cy + 4, 4.8],
    [T.gas, bx, by - 14, 4.6, 'cut'], [T.go - 0.05, bx, by - 14, 5],
    [T.go, cx, cy + 40, 3.6, 'cut'], [T.ready - 0.05, cx, cy + 100, 3.2],
    [T.ready, bx, by + 2, 5.2, 'cut'], [T.call - 0.05, bx, by + 2, 5.6],
    [T.call, D0.x + 4, D0.y + 6, 6, 'cut'], [END - 1.3, D0.x + 4, D0.y + 6, 6.6], [END, D0.x + 4, D0.y + 6, 6.6],
  ]);

  let shellT = 0;
  const show = (sel, t, a, b) => { const el = $(sel), u = ease(clamp01((t - a) / 0.35)); el.style.opacity = t < a || t > b ? 0 : Math.min(u, clamp01((b - t) / 0.25)); el.style.transform = `translateY(${(1 - u) * 20}px) scale(${0.95 + 0.05 * u})`; };
  function frame(t) {
    const f = fx(t);
    const [x, y, z] = K(t);
    cam.set(x, y, z);
    for (const q of soldiers) if (q.sprite && q.vacant && q.sprite.alpha < 1) q.sprite.alpha = 1;
    fight.update(t);
    const night = t >= T.go;
    if (game) game.style.filter = night ? 'brightness(0.75) saturate(0.8) hue-rotate(15deg) contrast(1.15)' : 'sepia(0.15) brightness(0.92) contrast(1.08) saturate(0.85)';
    if ((t >= T.gas && t < T.go - 0.3) || (night && t < T.call)) { const k = Math.floor(t * 2.2); if (k !== shellT) { shellT = k; life.debug.shell?.(bx + ((k * 61) % 160) - 60, by + ((k * 37) % 40) - 20, false); } }
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    if (pre) {
      dayEl(t, { n: D33.label, sub: 'THE GAS', from: 0.2, to: T.gasdead - 0.1, subAt: 1.0 });
      slam($('#pg-gas'), t, T.gasdead + 0.1, T.fell - 0.15, 1.25, 0); num('#pg-n', D33.gasDead, t, T.gasdead + 0.4, 1.4); num('#pg-m', D33.masked, t, T.gasdead + 1.0, 1.2);
      slam($('#pg-fell'), t, T.fell + 0.1, T.hook - 0.15, 1.25, 0); num('#pg-h', D33.fell[0], t, T.fell + 0.4, 0.8); num('#pg-c', D33.fell[1], t, T.fell + 0.4, 0.8);
    }
    const preGas = pre && t < T.hook;
    const fog = preGas && t >= T.gasdead - 0.5 ? 0.7 + 0.3 * Math.sin(t * 3) : (t >= T.gas + 0.2 && t < T.go - 0.1 ? 0.6 + 0.4 * Math.sin(t * 3) : 0); $('#rc-gasfog').style.opacity = fog * 0.8;
    const h0t = pre ? T.hook : 0; show('#rc-vane', t, h0t + 0.2, T.gas - 0.1); show('#rc-hook', t, h0t + 0.8, T.gas - 0.1);
    show('#rc-hale', t, T.gas + 0.1, T.go - 0.1); show('#rc-gas', t, T.gas + 0.3, T.go - 0.1);
    show('#rc-go', t, T.go + 0.1, T.ready - 0.1); show('#rc-ready', t, T.ready + 0.2, T.call - 0.1);
    show('#rc-call', t, T.call + 0.1, T.def - 0.1); show('#rc-def', t, T.def + 0.1, END - 1.3);
    // záblesk (světlice / výstřel): krátké zasvícení v noci, ne průhlednost vojáků
    const fl = [T.go + 2.2, T.go + 3.4, T.ready + 1.0, T.call + 0.9, T.call + 2.3].reduce((m, a) => Math.max(m, t >= a && t < a + 0.35 ? 0.3 * (1 - (t - a) / 0.35) : 0), 0);
    $('#rc-flash').style.opacity = fl;
    const logo = t >= END - 1.3, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.3) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>AND</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
