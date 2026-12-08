// MUD & IRON: WHY THIS WAR STARTED (YouTube 16:9, vysvětlovací video, 8. 12. 2026; /?reel=newshist, jen vývojový server).
// Podle scénáře uživatele: mapa světa (kreslená kódem v 256×144, art/world/hist_map.png), tři široké pixelové obrázky z PixelLabu
// (art/cine/hist_locks|trench|plane.png), závěr = záběry ze hry + koncová karta. Žádné roky, žádná jména hráčů. Hlas: newshist.script.json.
import { cues, subtitles, transitions, fxLayers, FX_CSS, clamp01, ease, win } from './reel-kit.js';
import script from '../../marketing/reels/newshist.script.json';
import mapUrl from '../../art/world/hist_map.png';
import locksUrl from '../../art/cine/hist_locks.png';
import trenchUrl from '../../art/cine/hist_trench.png';
import planeUrl from '../../art/cine/hist_plane.png';
import PL from '../../art/world/hist_map.json';

const files = import.meta.glob('../../marketing/reels/newshist.vo.json', { eager: true, import: 'default' });
const W = 256, H = 144, PX = 960 / W;
const COL = { steel: '#8a9295', dsteel: '#666d70', gold: '#d98f3f', yellow: '#c9c26a', olive: '#8c8a5c', rust: '#a85a36', red: '#b5402c', ink: '#0e0d0c', white: '#e3d9c3', navy: '#141a2c', water: '#3f6280' };
const load = (u) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = u; });
const lerp = (a, b, u) => a + (b - a) * u;
function along(pts, u) {
  const L = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  let d = clamp01(u) * tot;
  for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const k = L[i] ? d / L[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } d -= L[i]; }
}

export async function startNewsHistReel({ cam, life, map, soldiers }) {
  const [mapImg, locks, trench, plane] = await Promise.all([load(mapUrl), load(locksUrl), load(trenchUrl), load(planeUrl)]);
  let vo = files['../../marketing/reels/newshist.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 14 + 0.2; c = s + d + 0.3; return [s, d, text, id]; }) };
    vo.seconds = c + 9;
  }
  const C = cues(vo), tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const END = vo.seconds, CARD = END - 7.5;
  const sub = subtitles(vo);
  const fx = transitions([[tt.locks - 0.1, 'black', 0.8], [tt.mud, 'black', 0.7], [tt.now, 'black', 0.7], [tt.world, 'black', 0.7], [tt.plane, 'black', 0.8], [tt.south, 'black', 0.8], [tt.cta, 'black', 0.8], [CARD, 'black', 1.0]]);
  const SFX = [[tt.canal, 'drum', 0], [tt.locks2 + 0.2, 'stamp', 0], [tt.mud + 1.2, 'stamp', 0], [tt.plane, 'drum', 0], [tt.cta + 1.0, 'shoot', 0], [tt.cta + 2.4, 'shoot', 0], [tt.cta + 4.0, 'shoot', 0], [END - 3.5, 'end', 0]];

  // kamera mapy
  const K = [[0, 144, 44, 3.6], [tt.trade + 1, 128, 72, 1], [tt.locks, 128, 72, 1, 'cut'],
    [tt.mud, 144, 48, 2.7, 'cut'], [tt.now - 0.01, 144, 52, 3.0],
    [tt.world, 144, 52, 2.0, 'cut'], [tt.east, 128, 72, 1], [tt.plane - 0.01, 128, 72, 1],
    [tt.south, 128, 74, 1, 'cut'], [tt.cta - 0.01, 128, 80, 1.22]];
  K.sort((a, b) => a[0] - b[0]);
  const camAt = (t) => {
    let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++;
    const [t0, x0, y0, z0] = K[i], [t1, x1, y1, z1, kind] = K[i + 1];
    if (kind === 'cut') return [x0, y0, z0];
    const u = ease(clamp01((t - t0) / Math.max(0.01, t1 - t0)));
    return [lerp(x0, x1, u), lerp(y0, y1, u), lerp(z0, z1, u)];
  };
  const mapOn = (t) => t < tt.locks - 0.1 || (t >= tt.mud && t < tt.now) || (t >= tt.world && t < tt.plane) || (t >= tt.south && t < tt.cta);
  const stillAt = (t) => (t >= tt.locks - 0.1 && t < tt.mud ? ['locks', tt.locks, tt.mud] : t >= tt.now && t < tt.world ? ['trench', tt.now, tt.world] : t >= tt.plane && t < tt.south ? ['plane', tt.plane, tt.south] : null);

  // ----- DOM
  document.body.classList.add('reel');
  const game = document.querySelector('canvas');
  const style = document.createElement('style');
  style.textContent = `${FX_CSS}
#rh { position: fixed; inset: 0; z-index: 40; pointer-events: none; font-family: 'VT323', monospace; color: #e3d9c3; overflow: hidden; }
#rh > * { position: absolute; }
#rh-c { inset: 0; width: 100%; height: 100%; image-rendering: pixelated; background: #141a2c; }
#rh-vig { inset: 0; background: radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(8,7,6,0.6) 100%); }
.rh-l { background: rgba(14,13,12,0.78); padding: 3px 8px; border: 2px solid #3d3730; font-family: 'Silkscreen', monospace; font-size: 16px; letter-spacing: 0.08em; text-shadow: 2px 2px 0 #0e0d0c, -1px 0 0 #0e0d0c, 0 -1px 0 #0e0d0c; transform: translate(-50%, -50%); white-space: nowrap; opacity: 0; }
.rh-l small { display: block; font-size: 11px; letter-spacing: 0.1em; color: #c9b99a; text-align: center; margin-top: 2px; }
#rh-sub { left: 10%; right: 10%; bottom: 30px; text-align: center; opacity: 0; }
#rh-sub span { font-size: 26px; line-height: 1.1; background: rgba(14,13,12,0.75); padding: 1px 8px; }
#rh-title { left: 40px; bottom: 90px; opacity: 0; }
#rh-title .a { font-family: 'Silkscreen', monospace; font-size: 40px; letter-spacing: 0.06em; text-shadow: 4px 4px 0 #0e0d0c; }
#rh-title .a b { color: #d98f3f; font-weight: 400; }
#rh-title .b { font-family: 'Silkscreen', monospace; font-size: 18px; letter-spacing: 0.28em; color: #c9b99a; margin-top: 6px; text-shadow: 2px 2px 0 #0e0d0c; }
#rh-card { right: 40px; bottom: 90px; opacity: 0; }
#rh-card .row { font-family: 'Silkscreen', monospace; font-size: 20px; margin: 4px 0; text-shadow: 3px 3px 0 #0e0d0c; background: rgba(14,13,12,0.7); padding: 3px 10px; border-left: 4px solid #d98f3f; }
#rh-day { right: 24px; top: 20px; font-family: 'Silkscreen', monospace; font-size: 34px; text-shadow: 3px 3px 0 #0e0d0c; opacity: 0; }
#rh-day b { color: #d98f3f; font-weight: 400; }
#rh-end { inset: 0; background: #0e0d0c; display: flex; flex-direction: column; align-items: center; justify-content: center; opacity: 0; }
#rh-end .logo { font-family: 'Silkscreen', monospace; font-size: 78px; letter-spacing: 0.08em; text-shadow: 5px 5px 0 #3d3730; }
#rh-end .logo b { color: #d98f3f; font-weight: 400; }
#rh-end .sides { display: flex; gap: 120px; margin: 30px 0 26px; }
#rh-end .side { text-align: center; font-family: 'Silkscreen', monospace; }
#rh-end .side .emb { width: 84px; height: 96px; margin: 0 auto 12px; border: 4px solid #0e0d0c; box-shadow: 0 0 0 4px #524a3f; display: flex; align-items: center; justify-content: center; font-size: 52px; }
#rh-end .heg .emb { background: #666d70; color: #a85a36; } #rh-end .con .emb { background: #52543a; color: #c9c26a; }
#rh-end .side .n { font-size: 22px; letter-spacing: 0.1em; } #rh-end .side .m { font-family: 'VT323', monospace; font-size: 26px; color: #c9b99a; margin-top: 4px; }
#rh-end .url { font-family: 'Silkscreen', monospace; font-size: 30px; color: #d98f3f; letter-spacing: 0.06em; }
#rh-end .how { font-size: 28px; color: #e3d9c3; margin-top: 8px; letter-spacing: 0.04em; }
`;
  document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rh';
  root.innerHTML = `<canvas id="rh-c" width="${W}" height="${H}"></canvas><div id="rh-vig"></div>
<div id="rh-day"></div>
<div id="rh-title"><div class="a">MUD <b>&amp;</b> IRON</div><div class="b">WHY THIS WAR STARTED</div></div>
<div id="rh-card"></div><div id="rh-sub"></div>
<div id="rh-end"><div class="logo">MUD <b>&amp;</b> IRON</div>
 <div class="sides"><div class="side heg"><div class="emb">&#9632;</div><div class="n">THE HEGEMONY</div><div class="m">Order holds the line.</div></div>
 <div class="side con"><div class="emb">&#9733;</div><div class="n">THE CONCORD</div><div class="m">Together we hold.</div></div></div>
 <div class="url">mudandiron.app</div><div class="how">Follow &amp; comment HEGEMONY or CONCORD to enlist</div></div>`;
  document.body.appendChild(root);
  const cv = root.querySelector('#rh-c'), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const paint = fxLayers(root);
  const $ = (s) => root.querySelector(s);
  // popisky na mapě: [x, y, text, podtext, od, do, barva]
  const LB = [
    [140, 7, 'THE HEGEMONY', 'coal · iron · steel', tt.trade + 0.4, tt.locks - 0.6, COL.steel], [140, 100, 'THE CONCORD', 'grain · ports · ships', tt.trade + 1.6, tt.locks - 0.6, COL.olive],
    [166, 56, 'BLACKWATER CANAL', '', tt.canal + 1, tt.trade + 6, COL.white],
    [166, 66, 'BLACKWATER BASIN', '', tt.mud + 3.4, tt.now - 0.2, COL.white],
    [231, 30, 'KORSK', 'grain by rail', tt.east + 0.3, tt.west, COL.pale || '#c4b8a0'], [30, 44, 'VALEN', 'rifles by sea', tt.west + 0.3, tt.ember, '#c4b8a0'],
    [48, 95, 'NORDHAVEN SOUND', 'submarines', tt.west + 1.2, tt.ember, COL.water], [57, 41, 'PORT EMBER', 'neutral', tt.ember + 0.4, tt.plane - 0.4, COL.gold],
    [80, 133, 'KHARSUN', 'Sand Corps', tt.south + 0.5, tt.cta - 0.5, COL.gold], [190, 134, 'ZAHRAN', 'the Emirate', tt.south + 3.0, tt.cta - 0.5, COL.yellow],
    [112, 36, 'HEGEMONY ARMY', '+ Kharsun', tt.bigger + 0.2, tt.cta - 0.5, COL.steel], [112, 80, 'CONCORD ARMY', '+ Zahran', tt.bigger + 1.4, tt.cta - 0.5, COL.olive],
  ];
  const lbEls = LB.map(([, , a, b, , , c]) => { const d = document.createElement('div'); d.className = 'rh-l'; d.style.color = c; d.innerHTML = a + (b ? `<small>${b}</small>` : ''); root.insertBefore(d, $('#rh-day')); return d; });

  const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const ring = (x, y, t, c, per = 1.6) => { const u = (t % per) / per, r = 3 + u * 10; g.strokeStyle = c; g.globalAlpha = 1 - u; g.strokeRect(Math.round(x - r), Math.round(y - r), Math.round(r * 2), Math.round(r * 2)); g.globalAlpha = 1; };
  const dash = (pts, p, c, step = 3) => { const n = 60; for (let i = 0; i < n * p; i += 1) { if (Math.floor(i / 1) % 2) continue; const [x, y] = along(pts, i / n); rect(x, y, 1, 1, c); } };
  const arrow = (a, b, p, c) => { const x = lerp(a[0], b[0], p), y = lerp(a[1], b[1], p); const n = Math.hypot(b[0] - a[0], b[1] - a[1]) * p; for (let i = 0; i < n; i++) { const k = i / n * p; rect(lerp(a[0], b[0], k), lerp(a[1], b[1], k), 2, 2, c); } rect(x - 2, y - 2, 5, 5, COL.ink); rect(x - 1, y - 1, 3, 3, c); };
  const burst = (x, y, u, c) => { const r = 2 + u * 9; g.strokeStyle = c; g.globalAlpha = 1 - u; g.strokeRect(Math.round(x - r), Math.round(y - r), Math.round(r * 2), Math.round(r * 2)); rect(x - 1, y - 1, 3, 3, COL.yellow); g.globalAlpha = 1; };
  const ship = (x, y, c = '#c4b8a0') => { rect(x - 3, y, 6, 2, COL.ink); rect(x - 2, y, 4, 1, c); rect(x, y - 2, 1, 2, c); };
  const sub2 = (x, y) => { rect(x - 3, y, 7, 2, COL.ink); rect(x - 2, y, 5, 1, '#5c5f62'); rect(x + 1, y - 1, 1, 1, COL.ink); rect(x + 2, y, 1, 1, COL.rust); };
  const hegC = PL.places.brenhold, conC = PL.places.aldermere, CANAL = PL.canal, kh = PL.places.dharkesh, zh = PL.places.zahran, em = PL.places.portember, ko = PL.places.korsk, va = PL.places.valen;
  const RAIL = [[ko[0] - 4, ko[1]], [196, 22], [160, 15], [126, 13], [hegC[0] + 2, hegC[1]]];
  const SEA = [[va[0] + 3, va[1] + 6], [30, 72], [48, 86], [66, 94], [86, 100], [conC[0] - 4, conC[1] + 2]];
  const LINK_H = [[kh[0] - 2, kh[1] - 2], [46, 108], [38, 80], [46, 52], [62, 34], [88, 18], [hegC[0] - 4, hegC[1]]];
  const LINK_C = [[zh[0], zh[1] - 3], [188, 112], [conC[0] + 70, 104]];

  function drawStill(img, t, a, b, fx0, fy0) {
    const u = ease(clamp01((t - a) / (b - a))), z = 1 + 0.16 * u;
    g.drawImage(img, -(W * z - W) * (fx0 + (0.5 - fx0) * 0), -(H * z - H) * fy0, W * z, H * z);
  }
  function rain(t, a = 0.45) {
    g.fillStyle = `rgba(170,180,195,${a})`;
    for (let k = 0; k < 90; k++) { const p = (k * 0.618) % 1, q = (k * 0.754) % 1, yy = ((q * 170 + t * 140) % 156) - 8; g.fillRect(Math.round((p * W - yy * 0.25 + W) % W), Math.round(yy), 1, 3); }
  }
  const papers = Array.from({ length: 16 }, (_, k) => [(k * 37) % W, 30 + ((k * 53) % 100), 0.5 + (k % 5) * 0.25, k]);

  const hs = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 0 && s.slot?.line === 'front' && s.y > 1000 && s.y < 1300).sort((a, b) => a.x - b.x);
  const hRef = hs[Math.floor(hs.length * 0.5)] || soldiers[0];
  
  life.debug.quiet?.(true);
  let shellI = 0;
  const FY = hRef.y - 14;

  function frame(t) {
    const f = fx(t);
    const isMap = mapOn(t), still = stillAt(t), gameOn = t >= tt.cta && t < CARD;
    cv.style.opacity = gameOn ? 0 : 1;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#141a2c'; g.fillRect(0, 0, W, H);
    const [cx, cy, z] = camAt(t);
    if (isMap) {
      g.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z);
      g.drawImage(mapImg, 0, 0);
      // 1) kanál: obchod (uhlí dolů, obilí nahoru)
      if (t >= tt.canal && t < tt.locks) {
        const p = Math.max(0, t - tt.trade);
        if (t >= tt.trade - 0.5) for (let k = 0; k < 6; k++) {
          const u = (p * 0.1 + k / 6) % 1, a = along(CANAL, u), b = along(CANAL, 1 - u);
          rect(a[0] - 3, a[1] - 1, 3, 3, COL.ink); rect(a[0] - 2, a[1], 2, 2, COL.dsteel);
          rect(b[0] + 1, b[1] - 1, 3, 3, COL.ink); rect(b[0] + 2, b[1], 2, 2, COL.gold);
        }
      }
      // 2) Den 1: postup Hegemonie se zastaví, kanál výbuchy mostů, povodeň, zákopová linie
      if (t >= tt.mud && t < tt.now) {
        const p = clamp01((t - tt.mud) / 2.4);
        arrow([126, 22], [142, 52], ease(p), COL.steel);
        for (const [dt, bx, by] of [[1.0, 144, 44], [1.5, 142, 60], [2.0, 145, 69]]) { const u = (t - tt.mud - dt) / 0.7; if (u > 0 && u < 1) burst(bx, by, u, COL.gold); }
        const fl = clamp01((t - tt.mud - 2.2) / 2.0); g.fillStyle = 'rgba(63,98,128,0.35)'; g.fillRect(104, 46, 80, 28 * fl);
        const ln = clamp01((t - tt.mud - 3.0) / 2.2); dash([[PL.front[0], 59], [PL.front[2], 59]], ln, COL.rust);
        if (ln > 0) dash([[PL.front[0], 60], [PL.front[2], 60]], ln, COL.rust);
      }
      // 3) svět: železnice, konvoje a ponorky, Port Ember
      if (t >= tt.world && t < tt.plane) {
        if (t >= tt.east) { dash(RAIL, 1, COL.white); const u = ((t - tt.east) * 0.16) % 1, [x, y] = along(RAIL, u); rect(x - 3, y - 1, 7, 3, COL.ink); rect(x - 2, y, 5, 1, COL.gold); rect(x + 2, y - 1, 1, 1, COL.steel); }
        if (t >= tt.west) {
          dash(SEA, 1, '#9cbccc');
          for (let k = 0; k < 3; k++) {
            const u = ((t - tt.west) * 0.09 + k / 3) % 1, [x, y] = along(SEA, u), sunk = k === 1 && u > 0.35 && u < 0.5;
            if (sunk) { burst(x, y, (u - 0.35) / 0.15, COL.red); } else ship(x, y);
          }
          for (const [sx, sy] of [[36, 78], [54, 90]]) { sub2(sx + Math.round(Math.sin(t * 0.8 + sx) * 3), sy); ring(sx, sy, t + sx, COL.water, 2.2); }
        }
        if (t >= tt.ember) {
          ring(em[0], em[1], t, COL.gold, 1.8);
          for (const e of [[82, 24], [66, 90]]) dash([[em[0], em[1]], e], 1, COL.gold);
        }
      }
      // 4) jih: Kharsun a Zahran vybírají strany
      if (t >= tt.south && t < tt.cta) {
        const a = clamp01((t - tt.south - 0.8) / 2.5), b = clamp01((t - tt.south - 3.2) / 2.5);
        ring(kh[0], kh[1], t, COL.gold, 1.6); dash(LINK_H, a, COL.steel);
        if (t > tt.south + 3.0) { ring(zh[0], zh[1], t, COL.yellow, 1.6); dash([[zh[0], zh[1] - 3], [186, 110], [conC[0] + 76, 100]], b, COL.olive); }
        if (t >= tt.bigger) { ring(144, 59, t, COL.rust, 1.4); }
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
    } else if (still) {
      const [name, a, b] = still;
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (name === 'locks') { drawStill(locks, t, a, b, 0.5, 0.6); rain(t); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(217,143,63,${0.03 + 0.03 * Math.sin(t * 17) * Math.sin(t * 5)})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
      if (name === 'trench') { drawStill(trench, t, a, b, 0.7, 0.5); const fl = Math.max(0, Math.sin(t * 2.3 + 1) * Math.sin(t * 7)); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(217,143,63,${0.05 * fl})`; g.fillRect(0, 0, W, 70); g.globalCompositeOperation = 'source-over'; rain(t, 0.25); }
      if (name === 'plane') {
        drawStill(plane, t, a, b, 0.5, 0.5);
        g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(217,143,63,${0.04 + 0.03 * Math.sin(t * 13) * Math.sin(t * 4)})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
        for (const [x0, y0, sp, k] of papers) { const x = (x0 + t * 14 * sp) % (W + 10) - 5, y = y0 + Math.sin(t * 1.5 + k) * 5 - ((t * 3 * sp) % 12); rect(x, y, 3, 2, COL.white); rect(x + 1, y, 1, 1, '#a39782'); }
      }
    } else if (gameOn) {
      const u = t - tt.cta; cam.set(hRef.x - 160 + u * 22, FY, 2.1);
      while (shellI < 40 && u > 0.6 + shellI * 0.9) { life.debug.shell?.(hRef.x - 100 + u * 22 + ((shellI * 53) % 200), FY + ((shellI * 31) % 60), shellI % 3 === 0); shellI++; }
    }
    if (!gameOn && game) cam.set(hRef.x, hRef.y, 1);
    // popisky
    LB.forEach(([x, y, , , a, b], i) => {
      const el = lbEls[i], on = isMap && t >= a && t < b;
      el.style.opacity = on ? win(t, a, b, 0.4) : 0;
      if (on) { el.style.left = `${((x - cx) * z + W / 2) * PX}px`; el.style.top = `${((y - cy) * z + H / 2) * PX}px`; }
    });
    // titulek, den, karta míst, razítko
    $('#rh-title').style.opacity = win(t, 0.2, tt.canal + 3.5, 0.6);
    const day = t >= tt.mud && t < tt.now ? ['DAY <b>1</b>', win(t, tt.mud + 0.2, tt.now - 0.3, 0.4)] : t >= tt.now && t < tt.world ? ['DAY <b>30</b>', win(t, tt.now + 0.2, tt.world - 0.3, 0.4)] : ['', 0];
    $('#rh-day').innerHTML = day[0]; $('#rh-day').style.opacity = day[1];
    const places = ['VERDEL RIDGE', 'HILL 304', 'BONE QUARRY', 'BLACKWATER CANAL: THE BROKEN LOCKS'];
    const pa = tt.now + 4.2, card = $('#rh-card');
    const shown = t >= pa && t < tt.neutral ? places.filter((_, i) => t >= pa + i * 1.6) : [];
    card.style.opacity = shown.length ? win(t, pa, tt.neutral, 0.3) : 0;
    if (card.dataset.n !== String(shown.length)) { card.dataset.n = String(shown.length); card.innerHTML = shown.map((p) => `<div class="row">${p}</div>`).join(''); }
    const sup = $('#rh-sub'), s = sub(t);
    sup.style.bottom = t >= tt.south && t < tt.cta ? '' : '30px'; sup.style.top = t >= tt.south && t < tt.cta ? '24px' : '';
    if (s && t < CARD - 0.5) { sup.style.opacity = 1; if (sup.dataset.t !== s) { sup.dataset.t = s; sup.innerHTML = `<span>${s}</span>`; } } else sup.style.opacity = 0;
    $('#rh-end').style.opacity = t >= CARD ? 1 : 0;
    paint({ ...f, black: Math.max(f.black, t > END - 0.8 ? clamp01((t - END + 0.8) / 0.7) : 0) }, 0);
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true };
}
