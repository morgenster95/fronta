// Reel „plynový poplach“ (30. 11. 2026; /?reel=gas&vacant=700, jen vývojový server), na výšku, ~25 s, krátký a úderný.
// Hook = oblak se plíží přes obě fronty, velké „GAS.“; historická věta (chlór, fosgen, yperit); plynová maska nakreslená v kódu;
// komentář MASK a dva vojáci vedle sebe (s maskou stojí, bez masky padá); „tell your friends“ (řada vojáků dostává masky); výzva MASK před 13:00 UTC.
// Poplach: gong z nábojnice a hluboký roh (marketing/reel_audio.py `gas_gong`, `gas_horn`), hlas marketing/reels/gas.script.json.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, camPath, subtitles, transitions, fxLayers, slam, clamp01, win, easeOut, typed } from './reel-kit.js';
import { makeFight } from './fight-fx.js';
import maskSrc from '../../art/cine/gas_mask_portrait.png';
import script from '../../marketing/reels/gas.script.json';

const files = import.meta.glob('../../marketing/reels/gas.vo.json', { eager: true, import: 'default' });

const CSS = `${BASE}${FX_CSS}
#g-cloud, #g-maskcv { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; opacity: 0; }
#g-maskbg { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 46%, #4a5416 0%, #2a3010 55%, #0e0d0c 100%); opacity: 0; }
.g-stamp { position: absolute; left: 0; right: 0; text-align: center; font-family: 'Silkscreen', monospace; color: #c9c26a; text-shadow: 6px 6px 0 #0e0d0c; opacity: 0; }
#g-gas { top: 24%; font-size: 150px; letter-spacing: 0.04em; }
#g-sub { top: 24%; font-size: 40px; color: #e3d9c3; line-height: 1.2; padding: 0 6%; }
#g-sub span, #g-list span { background: rgba(14,13,12,0.9); padding: 4px 12px; box-decoration-break: clone; -webkit-box-decoration-break: clone; }
#g-list { top: 8%; font-size: 40px; line-height: 1.35; color: #e3d9c3; } #g-list b { color: #c9c26a; font-weight: 400; }
#g-cmt { position: absolute; left: 5%; right: 5%; top: 9%; background: rgba(250,250,250,0.97); border-radius: 18px; padding: 14px 18px; font-family: -apple-system, 'Segoe UI', Roboto, Arial, sans-serif; color: #111; opacity: 0; box-shadow: 0 8px 0 rgba(0,0,0,0.35); }
#g-cmt .row { display: flex; gap: 12px; align-items: center; } #g-cmt .av { width: 46px; height: 46px; border-radius: 50%; background: linear-gradient(135deg, #c9c26a, #4a5416); flex: none; }
#g-cmt .u { font-weight: 700; font-size: 22px; } #g-cmt .t { font-size: 38px; font-weight: 700; letter-spacing: 0.04em; min-height: 44px; }
.g-lab { position: absolute; transform: translate(-50%, 0); font-family: 'Silkscreen', monospace; font-size: 26px; padding: 6px 12px; background: rgba(14,13,12,0.94); border: 3px solid #c9c26a; color: #e3d9c3; text-align: center; opacity: 0; white-space: nowrap; }
.g-lab.bad { border-color: #a33b2b; color: #e8a090; }
#g-cost { position: absolute; left: 7%; right: 7%; top: 10%; background: rgba(14,13,12,0.94); border: 4px solid #a33b2b; padding: 14px 16px; opacity: 0; text-align: center; }
#g-cost .k { font-family: 'Silkscreen', monospace; font-size: 24px; color: #a33b2b; letter-spacing: 0.08em; } #g-cost .row { display: flex; justify-content: space-between; font-family: 'Silkscreen', monospace; font-size: 26px; color: #e3d9c3; margin-top: 8px; } #g-cost .row b { color: #c8553d; font-weight: 400; } #g-cost .row i { color: #c9c26a; font-style: normal; }
#g-friends { top: 16%; font-size: 64px; line-height: 1.1; } #g-friends small { display: block; font-family: 'VT323', monospace; font-size: 40px; color: #e3d9c3; margin-top: 8px; letter-spacing: 0.02em; }
#g-cta { position: absolute; left: 6%; right: 6%; top: 12%; text-align: center; background: rgba(14,13,12,0.95); border: 4px solid #c9c26a; padding: 16px; opacity: 0; }
#g-cta .big { font-family: 'Silkscreen', monospace; font-size: 54px; color: #c9c26a; line-height: 1.1; } #g-cta .sm { font-family: 'VT323', monospace; font-size: 34px; color: #e3d9c3; margin-top: 8px; }
#g-cta .url { font-family: 'Silkscreen', monospace; font-size: 24px; color: #e3d9c3; margin-top: 10px; border-top: 2px solid #524a3f; padding-top: 10px; }
`;

const H32 = (x, y, k) => { let n = (x * 374761393 + y * 668265263 + k * 1013) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

// plynová maska (pixel art, 40×46): kapuce, dvě kulaté čočky s odleskem, filtr s mřížkou, hadice a popruhy; kreslí se v kódu (bez PixelLabu)
function maskCanvas() {
  const c = document.createElement('canvas'); c.width = 40; c.height = 46; const g = c.getContext('2d');
  const px = (col, x, y, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  for (let y = 1; y <= 40; y++) {
    const hw = Math.round(16 * Math.sqrt(Math.max(0, 1 - ((y - 21) / 20) ** 2)));
    px('#0e0d0c', 20 - hw - 1, y, 2 * hw + 2, 1);
  }
  for (let y = 2; y <= 39; y++) {
    const hw = Math.round(15 * Math.sqrt(Math.max(0, 1 - ((y - 21) / 19) ** 2)));
    for (let x = 20 - hw; x < 20 + hw; x++) px(x < 20 - hw / 3 ? '#52543a' : x > 20 + hw / 2 ? '#6f7148' : '#8c8a5c', x, y);
  }
  px('#0e0d0c', 3, 9, 34, 2); px('#0e0d0c', 3, 27, 34, 2); px('#3d3730', 2, 10, 2, 18); px('#3d3730', 36, 10, 2, 18); // popruhy
  for (const cx of [12, 28]) {                                                                                    // čočky
    for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { const d = Math.hypot(x, y); if (d <= 6) px('#0e0d0c', cx + x, 17 + y); }
    for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const d = Math.hypot(x, y); if (d <= 5) px('#8a9295', cx + x, 17 + y); }
    for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.hypot(x, y); if (d <= 4) px(d < 2.4 ? '#141a2c' : '#2a3138', cx + x, 17 + y); }
    px('#e3d9c3', cx - 2, 15, 2, 2); px('#c4b8a0', cx + 1, 20, 1, 1);
  }
  px('#0e0d0c', 18, 14, 4, 8);                                                                                     // kořen nosu
  for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { const d = Math.hypot(x, y); if (d <= 6) px('#0e0d0c', 20 + x, 32 + y); if (d <= 5) px('#666d70', 20 + x, 32 + y); }
  for (const [x, y] of [[18, 30], [21, 30], [16, 33], [19, 33], [22, 33], [18, 36], [21, 36]]) px('#1c1a17', x, y, 2, 1);   // mřížka filtru
  px('#a39782', 17, 28, 2, 1);
  px('#0e0d0c', 17, 38, 6, 6); px('#3d3730', 18, 39, 4, 5);                                                          // hadice dolů
  return c;
}
function smallMask() { // maska na obličeji vojáka na mapě (7×6 px)
  const c = document.createElement('canvas'); c.width = 7; c.height = 6; const g = c.getContext('2d');
  g.fillStyle = '#0e0d0c'; g.fillRect(0, 0, 7, 6); g.fillStyle = '#6f7148'; g.fillRect(1, 0, 5, 5);
  g.fillStyle = '#c4b8a0'; g.fillRect(1, 1, 2, 2); g.fillRect(4, 1, 2, 2); g.fillStyle = '#141a2c'; g.fillRect(2, 2, 1, 1); g.fillRect(5, 2, 1, 1);
  g.fillStyle = '#8a9295'; g.fillRect(2, 4, 3, 2);
  return c;
}

export async function startGasReel({ cam, theme, soldiers, tex, anims }) {
  let vo = files['../../marketing/reels/gas.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.2; return [s, d, text, id]; }) };
    vo.seconds = c + 2.2;
  }
  const C = cues(vo);
  const END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const live = soldiers.filter((s) => !s.vacant && s.sprite && s.status === 0 && !s.wounded);       // jen zdraví v zákopu (ranění leží v lazaretu)
  const front = (f) => live.filter((s) => s.faction === f && s.slot?.line === 'front').sort((a, b) => a.x - b.x);
  const fH = front(0), fC = front(1);
  const at = (l, u) => l[Math.floor(l.length * u)] || l[0] || soldiers[0];
  const posOf = (q) => (q?.sprite ? { x: q.sprite.x, y: q.sprite.y } : q);
  const cM = posOf(at(fC, 0.5)), hM = posOf(at(fH, 0.5)), cE = posOf(at(fC, 0.8)), hE = posOf(at(fH, 0.25));
  const site = window.__front?.hospitals?.sites?.filter((q) => q.faction === 1).sort((a, b) => b.beds.length - a.beds.length)[0];

  const fight = await makeFight({ anims, soldiers, tex });
  const mk = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); return c; };
  const sm = smallMask();
  // dva vojáci vedle sebe (Concord): vlevo si nasadí masku a stojí, vpravo bez masky padne (animace ze hry)
  const S1 = { x: cM.x - 15, y: cM.y + 4 }, S2 = { x: cM.x + 15, y: cM.y + 4 };
  const tM = tt.mask, tC = tt.cost, tF = tt.friends;
  fight.puppet({ x: S1.x, y: S1.y, from: tM, to: tC + 4, keys: [{ t0: tM, key: 'concord', dir: 'east' }] });
  fight.prop({ canvas: sm, from: tM + 1.6, to: tF, pos: () => [S1.x + 1, S1.y - 21] });
  fight.puppet({ x: S2.x, y: S2.y, from: tM, to: tC + 4, keys: [{ t0: tM, key: 'concord', dir: 'west' }, { t0: tM + 2.4, key: 'concord', anim: 'duck', dir: 'west', fps: 4 }, { t0: tC, key: 'concord', anim: 'fall', dir: 'west', fps: 7 }, { t0: tC + 1.2, key: 'concord', anim: 'lying-wounded', dir: 'west', fps: 1 }] });
  // řada pěti vojáků „tell your friends“: maska se objeví jednomu po druhém
  const fr = [-48, -24, 0, 24, 48].map((dx) => ({ x: hE.x + dx, y: hE.y + 4 }));
  fr.forEach((p, i) => { fight.puppet({ x: p.x, y: p.y, from: tF, to: tt.cta, keys: [{ t0: tF, key: 'hegemony', dir: 'south' }] }); fight.prop({ canvas: sm, from: tF + 0.5 + i * 0.55, to: tt.cta, pos: () => [p.x, p.y - 21] }); });

  const K = [
    [0, cM.x, cM.y - 6, 3.4, 'cut'], [tt.roll - 0.01, cM.x - 30, cM.y - 6, 3.8],
    [tt.roll, hM.x, hM.y - 6, 3.0, 'cut'], [tt.hist - 0.01, hM.x + 50, hM.y - 6, 3.3],
    [tM, cM.x, cM.y - 12, 4.2, 'cut'], [tC - 0.01, cM.x, cM.y - 12, 4.4],
    [tC, cM.x, cM.y - 8, 4.4, 'cut'], [tF - 0.01, cM.x, cM.y - 8, 4.6],
    [tF, hE.x, hE.y - 10, 3.6, 'cut'], [tt.cta - 0.01, hE.x, hE.y - 10, 3.9],
    [tt.cta, cE.x, cE.y - 8, 3.2, 'cut'], [END, cE.x + 50, cE.y - 8, 3.4],
  ];
  
  const camAt = camPath(K.sort((a, b) => a[0] - b[0]));
  const sub = subtitles(vo);
  const fx = transitions([[tt.roll, 'flash'], [tt.hist, 'black', 0.3], [tM, 'black', 0.3], [tC, 'flash'], [tF, 'whip'], [tt.cta, 'flash']].sort((a, b) => a[0] - b[0]));
  const SFX = [[tt.hook, 'drum', 0], [tM, 'drum', 0], [tC, 'drum', 0], [tF, 'bell', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];

  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
    <canvas id="g-cloud" width="270" height="480"></canvas>
    <div id="g-maskbg"></div><canvas id="g-maskcv" width="270" height="480"></canvas>
    <div id="g-gas" class="g-stamp">GAS.</div>
    <div id="g-sub" class="g-stamp"><span>AT DAWN<br>BOTH LINES</span></div>
    <div id="g-list" class="g-stamp"><span><b>CHLORINE</b></span><br><span><b>PHOSGENE</b></span><br><span><b>MUSTARD</b></span></div>
    <div id="g-cmt"><div class="row"><div class="av"></div><div><div class="u">you</div><div class="t"></div></div></div></div>
    <div id="g-ok" class="g-lab">MASK ON</div><div id="g-no" class="g-lab bad">NO MASK</div>
    <div id="g-cost"><div class="k">IN THE CLOUD, NO MASK</div><div class="row"><span>DEAD</span><b>8 IN 10</b></div><div class="row"><span>THE REST</span><b>GASSED</b></div><div class="row"><span>WITH A MASK</span><i>SAFE</i></div></div>
    <div id="g-friends" class="g-stamp">TELL YOUR<br>FRIENDS<small>every soldier needs a mask</small></div>
    <div id="g-cta"><div class="big">COMMENT<br>MASK</div><div class="sm">under this post · before 1 PM UTC<br>the cloud rolls over both lines</div><div class="url">mudandiron.app</div></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  const paint = fxLayers(root);
  const $ = (s) => root.querySelector(s);
  const show = (sel, o) => { const el = typeof sel === 'string' ? $(sel) : sel; if (el) el.style.opacity = o; };

  // oblak: pohyblivé zelenožluté skvrny přes celý záběr (kreslí se po snímcích, hustota roste)
  const cc = $('#g-cloud'), cg = cc.getContext('2d');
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
  const mc = $('#g-maskcv'), mg = mc.getContext('2d'); mg.imageSmoothingEnabled = false;
  const maskArt = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(maskCanvas()); i.src = maskSrc; }); // portrét z PixelLabu (art/cine/gas_mask_portrait.png), záloha = maska kreslená v kódu
  function drawMask(t) {
    mg.clearRect(0, 0, 270, 480);
    const k = easeOut(clamp01(t / 0.5)), z = (maskArt.width > 50 ? 3.5 : 5) + 0.12 * Math.sin(t * 2);
    const w = maskArt.width * z, h = maskArt.height * z;
    mg.drawImage(maskArt, Math.round(135 - w / 2), Math.round(260 - h / 2 - (1 - k) * 40), Math.round(w), Math.round(h));
    // lehké pulzování zeleného světla za maskou (dýchání v masce)
    const gr = mg.createRadialGradient(135, 250, 20, 135, 250, 160); gr.addColorStop(0, `rgba(190,200,70,${(0.18 + 0.08 * Math.sin(t * 5)).toFixed(3)})`); gr.addColorStop(1, 'rgba(190,200,70,0)'); mg.fillStyle = gr; mg.fillRect(0, 0, 270, 480);
  }

  let hidden = [];
  window.__reelPost = (t) => {
    for (const o of hidden) o.visible = true;
    hidden = [];
    const hide = (o) => { if (o && o.visible) { o.visible = false; hidden.push(o); } };
    for (const p of window.__front?.planeFx?.planes || []) { hide(p.body); hide(p.shadow); }
    if (t >= tM && t < tt.friends) for (const q of live) { const P = posOf(q); if (Math.abs(P.x - cM.x) < 46 && Math.abs(P.y - cM.y) < 26 && q.sprite) { hide(q.sprite); hide(q.dogSprite); } }
    if (t >= tF && t < tt.cta) for (const q of live) { const P = posOf(q); if (Math.abs(P.x - hE.x) < 70 && Math.abs(P.y - hE.y) < 24 && q.sprite) { hide(q.sprite); hide(q.dogSprite); } }
  };

  function frame(t) {
    const f = fx(t);
    const [x, y, z] = camAt(t);
    cam.set(x, y, z * (1 + 0.05 * f.punch));
    for (const q of soldiers) if (q.sprite && q.vacant && q.sprite.alpha < 1) q.sprite.alpha = 1; // žádní duchové
    fight.update(t);
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    // oblak: roste od začátku, nad maskou se rozestoupí
    const maskScene = t >= tt.hist && t < tM;
    const dens = clamp01(0.25 + t / (tt.roll + 1.8)) * (maskScene ? 0.5 : t >= tM ? 0.28 : 1);
    drawCloud(t, Math.min(1, dens));
    show('#g-cloud', t >= tF && t < tt.cta - 0.01 ? 0.7 : 1);
    slam($('#g-gas'), t, 0.3, tt.roll - 0.2, 1.6, -3);
    slam($('#g-sub'), t, tt.roll + 0.05, tt.hist - 0.1, 1.3, 0);
    if (maskScene) drawMask(t - tt.hist);
    show('#g-maskbg', maskScene ? 1 : 0); show('#g-maskcv', maskScene ? 1 : 0);
    slam($('#g-list'), t, tt.hist + 0.4, tM - 0.1, 1.25, 0);
    const cm = $('#g-cmt');
    show(cm, win(t, tM + 0.1, tM + 3.2, 0.25));
    cm.querySelector('.t').textContent = typed('MASK', t, tM + 0.4, 6);
    const proj = (P, dy) => { const w = cam.w || 540, h = cam.h || 960, zz = cam.zoom; return { x: w / 2 + (P.x - cam.x) * zz, y: h / 2 + (P.y + dy - cam.y) * zz }; };
    for (const [sel, a, b, P, dy] of [['#g-ok', tM + 1.7, tC - 0.1, S1, 8], ['#g-no', tM + 2.5, tC + 2.8, S2, 12]]) {
      const el = $(sel);
      if (t >= a && t < b) { const p = proj(P, dy); el.style.left = `${p.x + (sel === '#g-ok' ? -52 : 52)}px`; el.style.top = `${p.y}px`; el.style.opacity = 0.97; } else el.style.opacity = 0;
    }
    slam($('#g-cost'), t, tC + 0.5, tF - 0.2, 1.25, -2);
    slam($('#g-friends'), t, tF + 0.1, tt.cta - 0.1, 1.3, -2);
    slam($('#g-cta'), t, tt.cta + 0.2, END - 1.3, 1.25, -2);
    const logo = t >= END - 1.3, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.3) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>&amp;</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.5) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '6%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
