// Reel „This was our Doomsday“ (19. 12. 2026; /?reel=doom&vacant=700, jen pro uživatele): 12–13 s verze plynového videa z Day 33.
// Pravda z novin Day 33: plyn šel jen nad Hegemonii (Concord 0), 317 v oblaku, 146 padlých, 127 s maskou přežilo (marketing/reels/doom.script.json).
// Záběry jako v reel-gas.js (mapa hry, oblak, sprity ze hry); všechno se hraje na straně Hegemonie (hledí na jih), Concord jen v závěrečné otázce.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, camPath, clamp01, easeOut } from './reel-kit.js';
import { makeFight } from './fight-fx.js';
import maskSrc from '../../art/cine/gas_mask_portrait.png';
import script from '../../marketing/reels/doom.script.json';

const files = import.meta.glob('../../marketing/reels/doom.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
#d-maskbg { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 52%, #4a5416 0%, #2a3010 55%, #0e0d0c 100%); opacity: 0; }
#d-maskcv { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; opacity: 0; }
#d-t7, #rd-big { z-index: 20; }
#d-cloud { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; opacity: 0; }
.d-t { position: absolute; left: 0; right: 0; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; }
.d-t .pl { display: inline-block; background: rgba(14,13,12,0.9); padding: 8px 18px; font-size: 44px; letter-spacing: 0.04em; line-height: 1.15; }
.d-t .big { display: block; font-size: 112px; line-height: 1; margin-bottom: 8px; }
.d-t em { font-style: normal; color: #c9c26a; } .d-t .red { color: #d0452f; }
.d-lab { position: absolute; transform: translate(-50%, 0); font-family: 'Silkscreen', monospace; font-size: 26px; padding: 5px 10px; background: rgba(14,13,12,0.94); border: 3px solid #c9c26a; color: #e3d9c3; white-space: nowrap; opacity: 0; }
`;
const H32 = (x, y, k) => { let n = (x * 374761393 + y * 668265263 + k * 1013) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

function smallMask() { // maska na obličeji vojáka na mapě (7×6 px, stejná jako v reel-gas.js)
  const c = document.createElement('canvas'); c.width = 7; c.height = 6; const g = c.getContext('2d');
  g.fillStyle = '#0e0d0c'; g.fillRect(0, 0, 7, 6); g.fillStyle = '#6f7148'; g.fillRect(1, 0, 5, 5);
  g.fillStyle = '#c4b8a0'; g.fillRect(1, 1, 2, 2); g.fillRect(4, 1, 2, 2); g.fillStyle = '#141a2c'; g.fillRect(2, 2, 1, 1); g.fillRect(5, 2, 1, 1);
  g.fillStyle = '#8a9295'; g.fillRect(2, 4, 3, 2);
  return c;
}
function gapMark() { // volné místo v zákopu: čárkovaný obrys (pixelově, žádný kruh)
  const c = document.createElement('canvas'); c.width = 21; c.height = 32; const g = c.getContext('2d');
  g.fillStyle = '#d98f3f';
  for (let x = 0; x < 21; x += 4) { g.fillRect(x, 0, 2, 1); g.fillRect(x, 31, 2, 1); }
  for (let y = 0; y < 32; y += 4) { g.fillRect(0, y, 1, 2); g.fillRect(20, y, 1, 2); }
  g.fillRect(9, 12, 3, 8); g.fillRect(6, 15, 9, 2);   // plus uprostřed
  return c;
}

export async function startDoomReel({ cam, life, soldiers, anims, tex }) {
  let vo = files['../../marketing/reels/doom.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.2; return [s, d, text, id]; }) };
    vo.seconds = c + 1.6;
  }
  const C = cues(vo), END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sub = subtitles(vo);
  life.debug.quiet?.(true);

  const live = soldiers.filter((s) => !s.vacant && s.sprite && s.status === 0 && !s.wounded && s.slot?.line === 'front');
  const front = (f) => live.filter((s) => s.faction === f).sort((a, b) => a.x - b.x);
  const fH = front(0), fC = front(1);
  const at = (l, u) => l[Math.floor(l.length * u)] || l[0];
  const pos = (q) => ({ x: q.sprite.x, y: q.sprite.y });
  // pět sousedů ze skutečné řady zákopu (stejné y), ať herci stojí přesně na místech skutečných vojáků
  const rowsOf = (l) => { const m = {}; l.forEach((q) => { (m[Math.round(q.sprite.y)] ||= []).push(q); }); return Object.values(m).sort((a, b) => b.length - a.length)[0].sort((a, b) => a.x - b.x); };
  const rH = rowsOf(fH), rC = rowsOf(fC);
  const five = (r, u) => { // pět sousedů nejblíž podílu u, nejtěsněji u sebe (ať jsou všichni v záběru)
    const i0 = Math.max(0, Math.min(r.length - 5, Math.floor(r.length * u)));
    let best = i0, bs = 1e9;
    for (let i = Math.max(0, i0 - 12); i <= Math.min(r.length - 5, i0 + 12); i++) { const sp = r[i + 4].x - r[i].x + Math.abs(i - i0) * 0.5; if (sp < bs) { bs = sp; best = i; } }
    return r.slice(best, best + 5).map(pos);
  };
  const cen = (a) => ({ x: a[2].x, y: a[2].y });
  const gB = five(rH, 0.15), gC = five(rH, 0.5);
  const hA = cen(five(rH, 0.35)), hB = cen(gB), hC = cen(gC);
  const fight = await makeFight({ anims, soldiers, tex });
  const sm = smallMask(), gap = gapMark();
  const idle = (key, dir) => ({ t0: -3, key, anim: 'idle', dir, fps: 4, loop: true });

  // smrt: pět vojáků v oblaku, každý se schoulí, padne a zůstane ležet (ležící střídavě na obě strany)
  gB.forEach((p, i) => {
    const h = tt.died + 0.35 + i * 0.28;
    fight.puppet({ x: p.x, y: p.y, from: tt.died - 0.05, to: tt.lived, keys: [idle('hegemony', 'south'), { t0: h - 0.35, key: 'hegemony', anim: 'duck', dir: 'south', fps: 4 }, { t0: h, key: 'hegemony', anim: 'fall', dir: 'south', fps: 7 }, { t0: h + 0.95, key: 'hegemony', anim: 'lying-wounded', dir: i % 2 ? 'west' : 'east', fps: 1 }] });
  });
  // přežili: pět vojáků, každému se po jednom objeví maska; potom (join) jeden odejde a zbude volné místo
  gC.forEach((p, i) => {
    const mAt = tt.lived + 0.4 + i * 0.5;
    const gone = i === 2;   // prostřední místo je v „join“ prázdné
    fight.puppet({ x: p.x, y: p.y, from: tt.lived, to: gone ? tt.join : (END + 1), keys: [idle('hegemony', 'south')] });
    fight.prop({ canvas: sm, from: mAt, to: gone ? tt.join : (END + 1), pos: () => [p.x, p.y - 21] });
  });
  fight.prop({ canvas: gap, from: tt.join, to: (END + 1), pos: () => [gC[2].x, gC[2].y - 12] });
  const K = [
    [0, hA.x - 20, hA.y - 18, 5.2], [tt.pick - 0.01, hA.x + 10, hA.y - 18, 5.6],
    [tt.pick, hA.x, hA.y - 18, 5.6, 'cut'], [tt.roll - 0.01, hA.x, hA.y - 18, 5.6],
    [tt.roll, hA.x - 70, hA.y - 18, 5.2, 'cut'], [tt.died - 0.01, hA.x + 40, hA.y - 18, 5.6],
    [tt.died, hB.x, hB.y - 16, 6.4, 'cut'], [tt.lived - 0.01, hB.x, hB.y - 16, 6.7],
    [tt.lived, hC.x, hC.y - 16, 6.4, 'cut'], [tt.join - 0.01, hC.x, hC.y - 16, 6.7],
    [tt.join, hC.x, hC.y - 16, 6.7], [END, hC.x, hC.y - 16, 7],
  ];
  const camAt = camPath(K.sort((a, b) => a[0] - b[0]));
  const fx = transitions([[tt.pick, 'flash'], [tt.roll, 'black', 0.25], [tt.died, 'black', 0.25], [tt.lived, 'black', 0.25], [tt.join, 'flash']].sort((a, b) => a[0] - b[0]));
  const SFX = [[tt.this, 'drum', 0], [tt.pick, 'bell', 0], [tt.died, 'stamp', 0], [tt.lived, 'reveal', 0], [tt.join, 'stamp', 0], [END - 1.3, 'end', 0]];

  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
    <canvas id="d-cloud" width="270" height="480"></canvas>
    <div id="d-maskbg"></div><canvas id="d-maskcv" width="270" height="480"></canvas>
    <div id="d-t1" class="d-t" style="top:15%"><span class="pl">THIS WAS<br><em>OUR DOOMSDAY</em></span></div>
    <div id="d-t2" class="d-t" style="top:15%"><span class="pl">GAS ROLLED OVER<br><em>THE HEGEMONY<br>TRENCHES</em></span></div>
    <div id="d-t3" class="d-t" style="top:15%"><span class="pl"><span class="big red">146</span>DIED</span></div>
    <div id="d-t4" class="d-t" style="top:15%"><span class="pl"><span class="big" style="color:#c9c26a">127</span>LIVED<br><em style="font-size:36px">ONE WORD: MASK</em></span></div>
    <div id="d-t5" class="d-t" style="top:15%"><span class="pl">JOIN BEFORE<br><em>IT COMES AGAIN</em></span></div>
    <div id="d-t6" class="d-t" style="top:15%"><span class="pl" style="font-size:38px">HEGEMONY MASK<br><em>OR CONCORD MASK?</em></span></div>
    <div id="d-t7" class="d-t" style="top:15%"><span class="pl" style="font-size:38px">HEGEMONY MASK<br><em>OR CONCORD MASK?</em></span></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  const paint = fxLayers(root);
  const $ = (s) => root.querySelector(s);
  const slam = (el, t, a, b, from = 1.25) => { const k = clamp01((t - a) / 0.22); el.style.opacity = t >= a && t < b ? 1 : 0; el.style.transform = `scale(${(1 + (from - 1) * (1 - easeOut(k))).toFixed(3)})`; };

  // oblak (jako v reel-gas.js): zelenožluté skvrny přes záběr; nejhustší na začátku a při smrti, při přežití řidší
  const cc = $('#d-cloud'), cg = cc.getContext('2d');
  function drawCloud(t, dens) {
    cg.clearRect(0, 0, 270, 480);
    for (let i = 0; i < 38; i++) {
      const sp = 6 + (i % 5) * 3, x = ((H32(i, 1, 4) * 420 - t * sp) % 420 + 420) % 420 - 75, y = H32(i, 2, 4) * 480 + Math.sin(t * 0.8 + i) * 14, r = 55 + H32(i, 3, 4) * 70;
      const gr = cg.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(196,204,70,${(0.42 * dens).toFixed(3)})`); gr.addColorStop(0.6, `rgba(150,170,50,${(0.22 * dens).toFixed(3)})`); gr.addColorStop(1, 'rgba(150,170,50,0)');
      cg.fillStyle = gr; cg.fillRect(x - r, y - r, r * 2, r * 2);
    }
    cg.fillStyle = `rgba(154,167,42,${(0.12 * dens).toFixed(3)})`; cg.fillRect(0, 0, 270, 480);
  }

  // portrét masky z PixelLabu (stejný jako v původním plynovém reelu, art/cine/gas_mask_portrait.png) na zeleném plynu
  const mc = $('#d-maskcv'), mg = mc.getContext('2d'); mg.imageSmoothingEnabled = false;
  const maskArt = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = maskSrc; });
  function drawMask(t) {
    mg.clearRect(0, 0, 270, 480);
    if (!maskArt) return;
    const k = easeOut(clamp01(t / 0.5)), z = 3.5 + 0.12 * Math.sin(t * 2);
    const w = maskArt.width * z, h = maskArt.height * z;
    mg.drawImage(maskArt, Math.round(135 - w / 2), Math.round(270 - h / 2 - (1 - k) * 40), Math.round(w), Math.round(h));
    const gr = mg.createRadialGradient(135, 260, 20, 135, 260, 160); gr.addColorStop(0, `rgba(190,200,70,${(0.18 + 0.08 * Math.sin(t * 5)).toFixed(3)})`); gr.addColorStop(1, 'rgba(190,200,70,0)'); mg.fillStyle = gr; mg.fillRect(0, 0, 270, 480);
  }
  // skutečné vojáky v záběrech nahradí herci (žádní dva na jednom místě); letadla pryč
  const regions = [[hB, tt.died - 0.05, tt.lived], [hC, tt.lived, END + 1]];
  let hidden = [];
  window.__reelPost = (t) => {
    for (const o of hidden) o.visible = true;
    hidden = [];
    const hide = (o) => { if (o && o.visible) { o.visible = false; hidden.push(o); } };
    for (const p of window.__front?.planeFx?.planes || []) { hide(p.body); hide(p.shadow); }
    for (const [P, a, b] of regions) if (t >= a && t < b) for (const q of live) { const Q = pos(q); if (Math.abs(Q.x - P.x) < 50 && Math.abs(Q.y - P.y) < 26) { hide(q.sprite); hide(q.dogSprite); } }
  };

  function frame(t) {
    const f = fx(t);
    const [x, y, z] = camAt(t);
    cam.set(x, y, z * (1 + 0.04 * f.punch));
    for (const q of soldiers) if (q.sprite && q.vacant && q.sprite.alpha < 1) q.sprite.alpha = 1; // žádní duchové
    fight.update(t);
    paint({ ...f, black: Math.max(f.black, t > END - 1.15 ? clamp01((t - END + 1.15) / 0.2) : 0) }, 0);
    const maskScene = t >= tt.pick && t < tt.roll;
    const dens = maskScene ? 0.5 : t < tt.died ? clamp01(0.4 + t / 4) : t < tt.lived ? 0.55 : 0.18;
    drawCloud(t, Math.min(1, dens));
    cc.style.opacity = 1;
    if (maskScene) drawMask(t - tt.pick);
    $('#d-maskbg').style.opacity = maskScene ? 1 : 0; mc.style.opacity = maskScene ? 1 : 0;
    slam($('#d-t1'), t, 0.25, tt.pick - 0.05);
    slam($('#d-t6'), t, tt.pick + 0.05, tt.roll - 0.05, 1.15);
    slam($('#d-t2'), t, tt.roll + 0.05, tt.died - 0.05, 1.2);
    slam($('#d-t3'), t, tt.died + 0.05, tt.lived - 0.05, 1.35);
    slam($('#d-t4'), t, tt.lived + 0.05, tt.join - 0.05, 1.35);
    slam($('#d-t5'), t, tt.join + 0.05, END - 1.2, 1.2);
    slam($('#d-t7'), t, END - 1.1, END + 1, 1.1);
    const logo = t >= END - 1.1, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.1) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>AND</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
