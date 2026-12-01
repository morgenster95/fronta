// Day reel Day 22 (1. 12. 2026, noviny 1. 12. 13:00 UTC; /?reel=front22&vacant=700, jen vývojový server), na výšku, ~70 s.
// Příběh dne: plynový poplach. Obě strany dostaly stejné varování (telegrafní kancelář, kreslená scéna), generálové (portréty ze hry) rozhodli,
// letadla obou stran shodila bedny s maskami nad vlastními zákopy (na mapě: letadlo, bedna na padáku), první s maskou na každé straně (skuteční vojáci),
// počet masek, ztráty / nemocnice / závod s kamerou na frontě a výzva MASK.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, camPath, subtitles, transitions, fxLayers, slam, clamp01, win, easeOut, dayTitle } from './reel-kit.js';
import { makeFight } from './fight-fx.js';
import { makeFront22Scenes } from './cinema-front22.js';
import script from '../../marketing/reels/front22.script.json';
import D from '../../marketing/reels/front22.data.json';

const files = import.meta.glob('../../marketing/reels/front22.vo.json', { eager: true, import: 'default' });

const CSS = `${BASE}${FX_CSS}
#f22-art, #f22-cloud { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; object-fit: cover; opacity: 0; }
.f22-panel { position: absolute; left: 7%; right: 7%; top: 19%; background: rgba(14,13,12,0.93); border: 3px solid #524a3f; padding: 14px 16px; opacity: 0; }
.f22-panel .t { font-family: 'Silkscreen', monospace; font-size: 20px; color: #d98f3f; text-align: center; letter-spacing: 0.08em; margin-bottom: 8px; }
.f22-panel .row { display: flex; justify-content: space-between; align-items: baseline; font-family: 'Silkscreen', monospace; font-size: 22px; margin: 4px 0; color: #e3d9c3; }
.f22-panel .row b { font-size: 36px; font-weight: 400; } .f22-panel .row b.r { color: #c8553d; } .f22-panel .row b.g { color: #c9c26a; }
.f22-panel .note { font-family: 'VT323', monospace; font-size: 28px; color: #c9b99a; text-align: center; margin-top: 8px; }
#f22-fell { border-color: #a33b2b; } #f22-hosp { border-color: #c9c26a; } #f22-race { border-color: #8a9295; }
.f22-bar { height: 22px; background: #1c1a17; border: 2px solid #524a3f; position: relative; margin: 2px 0 8px; } .f22-bar i { position: absolute; left: 0; top: 0; bottom: 0; }
.f22-lead { position: absolute; left: 5%; right: 5%; top: 6%; display: flex; gap: 16px; align-items: center; background: rgba(14,13,12,0.94); border: 4px solid #d98f3f; padding: 12px 14px; opacity: 0; }
.f22-lead img { width: 132px; height: 186px; image-rendering: pixelated; border: 3px solid #524a3f; flex: none; }
.f22-lead .k { font-family: 'Silkscreen', monospace; font-size: 18px; color: #d98f3f; } .f22-lead .nm { font-family: 'Silkscreen', monospace; font-size: 30px; color: #e3d9c3; line-height: 1.05; margin: 6px 0; } .f22-lead .q { font-family: 'VT323', monospace; font-size: 30px; color: #c9b99a; line-height: 1.05; }
.f22-tag { position: absolute; transform: translate(-50%, 0); font-family: 'Silkscreen', monospace; font-size: 22px; padding: 6px 12px; background: rgba(14,13,12,0.94); border: 3px solid #c9c26a; color: #e3d9c3; text-align: center; opacity: 0; white-space: nowrap; }
.f22-tag small { display: block; font-family: 'VT323', monospace; font-size: 26px; color: #c9b99a; }
.f22-stamp { position: absolute; left: 0; right: 0; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 6px 6px 0 #0e0d0c; opacity: 0; }
#f22-drop { top: 19%; font-size: 44px; line-height: 1.15; } #f22-drop b, #f22-count b { color: #c9c26a; font-weight: 400; }
#f22-count { top: 19%; font-size: 36px; } #f22-count b { display: block; font-size: 150px; line-height: 1; margin: 6px 0; } #f22-count small { display: block; font-family: 'VT323', monospace; font-size: 34px; color: #c9b99a; margin-top: 8px; }
#f22-warn { position: absolute; left: 3%; right: 3%; top: 11%; text-align: center; font-family: 'Silkscreen', monospace; font-size: 19px; letter-spacing: 0.06em; color: #e3d9c3; background: rgba(40,46,12,0.94); border: 3px solid #c9c26a; padding: 6px 8px; opacity: 0; animation: f22blink 1.2s steps(2, jump-none) infinite; }
#f22-warn b { color: #c9c26a; font-weight: 400; } #f22-warn em { font-style: normal; background: #7e3b2a; padding: 0 6px; color: #fff; }
@keyframes f22blink { 0% { border-color: #c9c26a; } 100% { border-color: #a33b2b; } }
.f22-say { position: absolute; left: 5%; right: 5%; bottom: 19%; background: rgba(14,13,12,0.94); border: 4px solid #d98f3f; padding: 12px 16px; opacity: 0; }
.f22-say .k { font-family: 'Silkscreen', monospace; font-size: 18px; color: #d98f3f; letter-spacing: 0.06em; } .f22-say .q { font-family: 'VT323', monospace; font-size: 40px; color: #e3d9c3; line-height: 1.05; margin-top: 6px; }
#f22-cta { position: absolute; left: 6%; right: 6%; top: 19%; text-align: center; background: rgba(14,13,12,0.95); border: 4px solid #c9c26a; padding: 16px; opacity: 0; }
#f22-cta .big { font-family: 'Silkscreen', monospace; font-size: 50px; color: #c9c26a; line-height: 1.1; } #f22-cta .sm { font-family: 'VT323', monospace; font-size: 32px; color: #e3d9c3; margin-top: 8px; }
#f22-cta .url { font-family: 'Silkscreen', monospace; font-size: 24px; color: #e3d9c3; margin-top: 10px; border-top: 2px solid #524a3f; padding-top: 10px; }
`;
const H32 = (x, y, k) => { let n = (x * 374761393 + y * 668265263 + k * 1013) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

export async function startDay22Reel({ cam, soldiers, tex, anims }) {
  let vo = files['../../marketing/reels/front22.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo);
  const END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const live = soldiers.filter((s) => !s.vacant && s.sprite && s.status === 0 && !s.wounded);
  const front = (f) => live.filter((s) => s.faction === f && s.slot?.line === 'front').sort((a, b) => a.x - b.x);
  const fH = front(0), fC = front(1);
  const at = (l, u) => l[Math.floor(l.length * u)] || l[0] || soldiers[0];
  const posOf = (q) => (q?.sprite ? { x: q.sprite.x, y: q.sprite.y } : q);
  // první s maskou na každé straně: první z pořadí, kdo je dnes ve zdravé linii (raněný leží v lazaretu, ten by kamera nenašla)
  const pickFirst = (list, side, fb) => { for (const h of list) { const q = live.find((s) => s.handle === h && s.faction === side); if (q) return q; } return fb; };
  const heroH = pickFirst(D.firstList[0], 0, at(fH, 0.4));
  const heroC = pickFirst(D.firstList[1], 1, at(fC, 0.4));
  const PH = posOf(heroH), PC = posOf(heroC);
  const cM = posOf(at(fC, 0.55)), hM = posOf(at(fH, 0.55)), cE = posOf(at(fC, 0.8));
  const site = window.__front?.hospitals?.sites?.filter((q) => q.faction === 1).sort((a, b) => b.beds.length - a.beds.length)[0];

  const mk = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); return c; };
  const rect = (g, col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const loadImg = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  const [imgC, imgH] = await Promise.all([loadImg('/assets/props/plane_con_0_pilot.png'), loadImg('/assets/props/plane_heg_0_pilot.png')]);
  const planeC = (img, flip) => mk(96, 96, (g) => { if (!img) return; if (flip) { g.translate(96, 0); g.scale(-1, 1); } g.drawImage(img, 0, 0); });
  const crate = mk(14, 10, (g) => { rect(g, '#0e0d0c', 0, 0, 14, 10); rect(g, '#857a68', 1, 1, 12, 8); rect(g, '#524a3f', 1, 5, 12, 1); rect(g, '#e3d9c3', 3, 2, 8, 6); rect(g, '#0e0d0c', 4, 3, 2, 2); rect(g, '#0e0d0c', 8, 3, 2, 2); rect(g, '#0e0d0c', 6, 5, 2, 2); }); // bedna se symbolem masky (ne plyn)
  const canopy = mk(24, 12, (g) => { rect(g, '#0e0d0c', 3, 0, 18, 1); rect(g, '#0e0d0c', 1, 1, 22, 5); rect(g, '#8a9295', 2, 1, 20, 4); rect(g, '#c4b8a0', 3, 1, 5, 2); rect(g, '#0e0d0c', 3, 6, 1, 6); rect(g, '#0e0d0c', 20, 6, 1, 6); rect(g, '#0e0d0c', 11, 6, 1, 6); });
  const sm = mk(7, 6, (g) => { rect(g, '#0e0d0c', 0, 0, 7, 6); rect(g, '#6f7148', 1, 0, 5, 5); rect(g, '#c4b8a0', 1, 1, 2, 2); rect(g, '#c4b8a0', 4, 1, 2, 2); rect(g, '#141a2c', 2, 2, 1, 1); rect(g, '#141a2c', 5, 2, 1, 1); rect(g, '#8a9295', 2, 4, 3, 2); });

  const fight = await makeFight({ anims, soldiers, tex });
  const sc = await makeFront22Scenes(tex, anims);
  // shoz: letadlo nad vlastním zákopem a bedna na padáku (nejdřív Concord, pak Hegemonie), hráči u zákopu už maskami nemávají, jen je vidět dopad
  const dropT = [tt.drop + 0.2, tt.drop + (tt.first - tt.drop) * 0.5 + 0.2];
  [[cM, dropT[0], imgC, false, 'c'], [hM, dropT[1], imgH, true, 'h']].forEach(([P, t0, img, flip]) => {
    const dur = 3.4, x0 = P.x - 130, x1 = P.x + 130, py = P.y - 50;
    fight.prop({ canvas: planeC(img, flip), from: t0, to: t0 + dur, pos: (t) => { const u = clamp01((t - t0) / dur); return [flip ? x1 - (x1 - x0) * u : x0 + (x1 - x0) * u, py]; } });
    for (let i = 0; i < 3; i++) {
      const tr = t0 + 0.7 + i * 0.3, cx = P.x - 30 + i * 30, land = P.y + 6, fallT = 1.7;
      fight.prop({ canvas: crate, from: tr, to: t0 + dur + 1.2, pos: (t) => { const u = clamp01((t - tr) / fallT); return [cx, py + (land - py) * easeOut(u) - (u < 1 ? 0 : 0)]; } });
      fight.prop({ canvas: canopy, from: tr, to: tr + fallT, pos: (t) => { const u = clamp01((t - tr) / fallT); return [cx, py + (land - py) * easeOut(u) - 11]; } });
    }
  });

  // oblak pro závěr (jako v reelu gas)
  let cg = null; // plátno oblaku se bere z DOM až po vytvoření (níže)
  function drawCloud(t, dens) {
    cg.clearRect(0, 0, 270, 480);
    for (let i = 0; i < 34; i++) {
      const sp = 6 + (i % 5) * 3, x = ((H32(i, 1, 4) * 420 - t * sp) % 420 + 420) % 420 - 75, y = H32(i, 2, 4) * 480 + Math.sin(t * 0.8 + i) * 14, r = 55 + H32(i, 3, 4) * 70;
      const gr = cg.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(196,204,70,${(0.38 * dens).toFixed(3)})`); gr.addColorStop(0.6, `rgba(150,170,50,${(0.2 * dens).toFixed(3)})`); gr.addColorStop(1, 'rgba(150,170,50,0)');
      cg.fillStyle = gr; cg.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }

  const tL2 = tt.load + (tt.drop - tt.load) * 0.5, tF2 = tt.first + (tt.cloud - tt.first) * 0.5;
  // zaplnění zákopu plynem (na mapě, předpověď na zítřek): pět vojáků Concordu v řadě, tři si nasadí masku, dva ne
  const G0 = { x: cM.x, y: cM.y + 4 }, gx = [-32, -16, 0, 16, 32].map((d) => G0.x + d), tGas = tt.cloud + 3.2;
  gx.forEach((x, i) => {
    const masked = i < 3;
    fight.puppet({ x, y: G0.y, from: tt.cloud, to: tt.count, keys: masked
      ? [{ t0: tt.cloud, key: 'concord', dir: 'south' }, { t0: tGas + 0.4, key: 'concord', anim: 'duck', dir: 'south', fps: 3 }, { t0: tGas + 1.6, key: 'concord', dir: 'south' }]
      : [{ t0: tt.cloud, key: 'concord', dir: 'south' }, { t0: tGas + 0.3, key: 'concord', anim: 'duck', dir: 'south', fps: 4 }, { t0: tGas + 1.1, key: 'concord', anim: 'fall', dir: 'south', fps: 7 }, { t0: tGas + 2.2, key: 'concord', anim: 'lying-wounded', dir: 'south', fps: 1 }] });
    if (masked) fight.prop({ canvas: sm, from: tt.cloud + 0.6 + i * 0.5, to: tt.count, pos: () => [x + 1, G0.y - 21] });
  });
  const K = [
    [0, PC.x, PC.y - 8, 3.2, 'cut'], [tt.tele - 0.01, PC.x + 20, PC.y - 8, 3.5],
    [tt.drop, cM.x, cM.y - 26, 3.3, 'cut'], [dropT[1] - 0.01, cM.x, cM.y - 26, 3.4],
    [dropT[1], hM.x, hM.y - 26, 3.3, 'cut'], [tt.first - 0.01, hM.x, hM.y - 26, 3.4],
    [tt.first, PH.x, PH.y - 2, 3.6, 'cut'], [tF2 - 0.01, PH.x, PH.y - 2, 3.8],
    [tF2, PC.x, PC.y - 2, 3.6, 'cut'], [tt.cloud - 0.01, PC.x, PC.y - 2, 3.8],
    [tt.cloud, G0.x, G0.y - 14, 3.8, 'cut'], [tt.count - 0.01, G0.x, G0.y - 14, 4.0],
  ];
  const lo = Math.min(...live.map((q) => q.x)), hi = Math.max(...live.map((q) => q.x)), midY = (cM.y + hM.y) / 2;
  K.push([tt.count, (lo + hi) / 2 - 100, midY, 1.4, 'cut'], [tt.fell - 0.01, (lo + hi) / 2 + 100, midY, 1.4]);
  const pan = (l) => [at(l, 0.2), at(l, 0.8)];
  if (fC.length) { const [a, b] = pan(fC); K.push([tt.fell, a.x, a.y - 20, 2.4, 'cut'], [tt.hosp - 0.01, b.x, b.y - 20, 2.4]); }
  if (site) K.push([tt.hosp, site.x, site.y - 10, 2.0, 'cut'], [tt.race - 0.01, site.x + 20, site.y - 10, 3.0]);
  if (fH.length) { const [a, b] = pan(fH); K.push([tt.race, b.x, b.y - 30, 2.0, 'cut'], [tt.cta - 0.01, a.x, a.y - 30, 2.0]); }
  K.push([tt.cta, cE.x, cE.y - 8, 3.0, 'cut'], [END, cE.x + 50, cE.y - 8, 3.2]);
  const camAt = camPath(K.sort((p, q) => p[0] - q[0]));
  const sub = subtitles(vo);
  const fx = transitions([[tt.tele, 'black', 0.4], [tt.hale, 'black', 0.4], [tt.vane, 'whip'], [tt.load, 'black', 0.4], [tL2, 'whip'], [tt.drop, 'flash'], [dropT[1], 'whip'], [tt.first, 'black', 0.4], [tF2, 'whip'], [tt.cloud, 'flash'], [tGas, 'flash'], [tt.count, 'black', 0.3], [tt.fell, 'black', 0.4], [tt.hosp, 'whip'], [tt.race, 'whip'], [tt.cta, 'flash']].sort((a, b) => a[0] - b[0]));
  const SFX = [[tt.day, 'drum', 0], [tt.tele, 'bell', 0], [tt.hale, 'drum', 0], [tt.vane, 'drum', 0], [tt.drop, 'drum', 0], [tt.cloud, 'bell', 0], [tGas, 'boomv', 0.4], [tt.count, 'bell', 0], [tt.fell, 'drum', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];

  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
    <canvas id="f22-cloud" width="270" height="480"></canvas>
    <div id="f22-hero0" class="f22-tag">${String(heroH.name || D.first[0].name).toUpperCase()}<small>Hegemony ${(heroH.archetype?.name || 'soldier').toLowerCase()} · first to mask up</small></div>
    <div id="f22-hero1" class="f22-tag">${String(heroC.name || D.first[1].name).toUpperCase()}<small>Concord ${(heroC.archetype?.name || 'soldier').toLowerCase()} · first to mask up</small></div>
    <div id="f22-warn">☣ <b>GAS WARNING</b> · TOMORROW 1 PM UTC · COMMENT <em>MASK</em></div>
    <div id="f22-leadH" class="f22-lead" style="top:24%"><img src="/assets/leaders/hale.png" alt=""><div><div class="k">PRESIDENT OF THE CONCORD</div><div class="nm">ELIAS HALE</div><div class="q">He asks every citizen to look after the man in the next dugout.</div></div></div>
    <div id="f22-leadV" class="f22-lead" style="top:24%;border-color:#8a9295"><img src="/assets/leaders/vane.png" alt=""><div><div class="k" style="color:#c4b8a0">MARSHAL OF THE HEGEMONY</div><div class="nm">LUDWIG VON BRANDT</div><div class="q">He asks for fewer words and more straps.</div></div></div>
    <div id="f22-hale" class="f22-say"><div class="k">PRESIDENT ELIAS HALE · CONCORD</div><div class="q">“Every man gets a mask, and every man wears it.”</div></div>
    <div id="f22-vane" class="f22-say" style="border-color:#8a9295"><div class="k" style="color:#c4b8a0">MARSHAL LUDWIG VON BRANDT · HEGEMONY</div><div class="q">“A man without a mask is a man I will have to bury.”</div></div>
    <div id="f22-drop" class="f22-stamp">CRATES OF <b>MASKS</b><br>FROM BOTH SKIES</div>
    <div id="f22-count" class="f22-stamp">MASKS ON<b>0</b><small>Hegemony ${D.masks.sides[0]} · Concord ${D.masks.sides[1]} · the cloud comes tomorrow, 1 PM UTC</small></div>
    <div id="f22-fell" class="f22-panel"><div class="t">DAY ${D.label} · CASUALTIES</div><div class="row"><span>HEGEMONY</span><b class="r">${D.fell[0]} FELL</b></div><div class="row"><span>CONCORD</span><b class="r">${D.fell[1]} FELL</b></div><div class="note">${D.hit[0] + D.hit[1]} hit by rifles and machine guns</div></div>
    <div id="f22-hosp" class="f22-panel"><div class="t">BOTH HOSPITALS FULL</div><div class="row"><span>BEDS EACH</span><b class="g">${D.beds}</b></div><div class="row"><span>ON STRETCHERS</span><b class="r">${D.stretchers[0] + D.stretchers[1]}</b></div><div class="note">and tomorrow the gas</div></div>
    <div id="f22-race" class="f22-panel"><div class="t">THE RACE FOR THE BONE QUARRY</div>
      <div class="row"><span>HEGEMONY</span><b>${D.race[0]}</b></div><div class="f22-bar"><i style="width:${D.race[0] / 3}%;background:#8a9295"></i></div>
      <div class="row"><span>CONCORD</span><b>${D.race[1]}</b></div><div class="f22-bar"><i style="width:${D.race[1] / 3}%;background:#c9c26a"></i></div>
      <div class="note">${300 - D.race[0]} more and the heights are Hegemony's</div></div>
    <div id="f22-cta"><div class="big">NO MASK,<br>NO TOMORROW</div><div class="sm">comment MASK under the gas post<br>tell your friends</div><div class="url">mudandiron.app</div></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  sc.canvas.id = 'f22-art'; root.prepend(sc.canvas);
  cg = root.querySelector('#f22-cloud').getContext('2d');
  const paint = fxLayers(root);
  const day = dayTitle(root);
  const $ = (s) => root.querySelector(s);
  const show = (sel, o) => { const el = typeof sel === 'string' ? $(sel) : sel; if (el) el.style.opacity = o; };
  const proj = (P, dy) => { const w = cam.w || 540, h = cam.h || 960, zz = cam.zoom; return { x: w / 2 + (P.x - cam.x) * zz, y: h / 2 + (P.y + dy - cam.y) * zz }; };
  // hrdinové s maskou se dívají do kamery (south): maska je vidět jen zepředu, Concord na mapě stojí zády, proto je zastoupí herec ze hry (skutečný sprite se schová)
  const keyOf = (q) => { const base = q.faction === 0 ? 'hegemony' : 'concord', a = q.archetype?.id; return a && a !== 'rifleman' && tex[`${base}_${a}`]?.south ? `${base}_${a}` : base; };
  fight.puppet({ x: PH.x, y: PH.y, from: tt.first, to: tF2, hide: heroH, keys: [{ t0: tt.first, key: keyOf(heroH), dir: 'south' }] });
  fight.puppet({ x: PC.x, y: PC.y, from: tF2, to: tt.cloud, hide: heroC, keys: [{ t0: tF2, key: keyOf(heroC), dir: 'south' }] });
  // maska na obličeji obou hrdinů
  fight.prop({ canvas: sm, from: tt.first + 0.6, to: tt.cta, pos: () => { const P = posOf(heroH); return [P.x + 1, P.y - 21]; } });
  fight.prop({ canvas: sm, from: tF2 + 0.6, to: tt.cloud, pos: () => { const P = posOf(heroC); return [P.x + 1, P.y - 21]; } });
  fight.prop({ canvas: sm, from: 0, to: tt.tele, pos: () => [PC.x + 1, PC.y - 21] });

  let hidden = [];
  const spots = [[0, tt.tele, PC], [tt.first, tF2, PH], [tF2, tt.cloud, PC], [tt.cloud, tt.count, G0]];
  window.__reelPost = (t) => {
    for (const o of hidden) o.visible = true;
    hidden = [];
    const hide = (o) => { if (o && o.visible) { o.visible = false; hidden.push(o); } };
    for (const p of window.__front?.planeFx?.planes || []) { hide(p.body); hide(p.shadow); }
    const S = spots.find(([a, b]) => t >= a && t < b);
    if (S) for (const q of live) { if (q === heroH || q === heroC || !q.sprite) continue; const P = S[2]; if (Math.abs(q.sprite.x - P.x) < (S[2] === G0 ? 60 : 26) && Math.abs(q.sprite.y - P.y) < 30) { hide(q.sprite); hide(q.dogSprite); } }
  };

  const CAPS = [];
  function frame(t) {
    const f = fx(t);
    const [x, y, z] = camAt(t);
    cam.set(x, y, z * (1 + 0.05 * f.punch));
    for (const q of soldiers) if (q.sprite && q.vacant && q.sprite.alpha < 1) q.sprite.alpha = 1; // žádní duchové
    fight.update(t);
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    day(t, { n: D.label, sub: 'BOTH GENERALS KNEW', from: 0.2, to: tt.tele - 0.1, subAt: 1.0 });
    const tHalf = tt.tele + (tt.hale - tt.tele) * 0.5;
    const drawn = t >= tt.tele && t < tt.hale ? ['interrog', t < tHalf ? t - tt.tele : t - tHalf, t < tHalf ? 1 : 0] : t >= tt.hale && t < tt.vane ? ['conWar', t - tt.hale] : t >= tt.vane && t < tt.load ? ['hegBunker', t - tt.vane] : t >= tt.load && t < tt.drop ? ['apron', t - tt.load, t < tL2 ? 1 : 0] : null;
    if (drawn) sc.draw(drawn[0], drawn[1], drawn[2]);
    show('#f22-art', drawn ? 1 : 0);
    show('#f22-warn', t >= tt.tele ? 1 : 0);
    slam($('#f22-leadH'), t, tt.hale + 0.1, tt.vane - 0.1, 1.2, -1);
    slam($('#f22-leadV'), t, tt.vane + 0.1, tt.load - 0.1, 1.2, 1);
    slam($('#f22-hale'), t, tt.hale + 0.3, tt.vane - 0.1, 1.2, -1);
    slam($('#f22-vane'), t, tt.vane + 0.3, tt.load - 0.1, 1.2, 1);
    slam($('#f22-drop'), t, tt.drop + 0.3, tt.first - 0.2, 1.3, -2);
    for (const [id, a, b, P] of [['#f22-hero0', tt.first + 0.8, tF2 - 0.1, PH], ['#f22-hero1', tF2 + 0.8, tt.cloud - 0.1, PC]]) { const el = $(id); if (t >= a && t < b) { const p = proj(P, 30); el.style.left = `${p.x}px`; el.style.top = `${p.y}px`; el.style.opacity = 0.97; } else el.style.opacity = 0; }
    // oblak od počtu masek do konce
    const cloudOn = t >= tGas - 0.4;
    if (cloudOn) {
      const front = t < tt.count ? 300 - 360 * clamp01((t - (tGas - 0.4)) / 3.0) : -80;
      drawCloud(t, t < tt.count ? 1.15 : clamp01(0.9 - (t - tt.count) * 0.0));
      cg.globalCompositeOperation = 'destination-in';
      const mg = cg.createLinearGradient(front, 0, front + 90, 0); mg.addColorStop(0, 'rgba(0,0,0,0)'); mg.addColorStop(1, 'rgba(0,0,0,1)');
      cg.fillStyle = mg; cg.fillRect(0, 0, 270, 480); cg.globalCompositeOperation = 'source-over';
    }
    show('#f22-cloud', cloudOn ? 1 : 0);
    slam($('#f22-count'), t, tt.count + 0.1, tt.fell - 0.2, 1.3, -1);
    $('#f22-count b').textContent = Math.round(D.masks.total * easeOut(clamp01((t - tt.count) / 1.4))).toLocaleString('en-US');
    slam($('#f22-fell'), t, tt.fell + 0.3, tt.hosp - 0.05, 1.3, -2);
    slam($('#f22-hosp'), t, tt.hosp + 0.3, tt.race - 0.05, 1.3, -2);
    slam($('#f22-race'), t, tt.race + 0.3, tt.cta - 0.05, 1.3, -2);
    slam($('#f22-cta'), t, tt.cta + 0.2, END - 1.3, 1.25, -2);
    const logo = t >= END - 1.3, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.3) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>&amp;</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3 && !(t >= tt.hale && t < tt.load)) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
