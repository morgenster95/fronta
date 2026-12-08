// MUD & IRON: WHY THIS WAR STARTED (YouTube 16:9, vysvětlovací video, 8. 12. 2026; /?reel=newshist, jen vývojový server).
// Mapa světa podle PDF (správná mapa) kreslená kódem v mřížce 480×270 (art/world/hist_map.png, make_hist_map.py), ikony = sprity z PixelLabu
// (art/cine/hist_icon_*.png), scény zdymadel a letadla kreslené v kódu v mřížce 240×135 se sprity hry (žádné obrázky AI jako pozadí),
// zákop a závěr = záběry přímo na mapě hry. Plátno 1920×1080 (natáčení s deviceScaleFactor 2), plynulá kamera bez „klepání“.
import { cues, subtitles, transitions, fxLayers, FX_CSS, clamp01, ease, win } from './reel-kit.js';
import { off } from './cinema.js';
import script from '../../marketing/reels/newshist.script.json';
import worldUrl from '../../art/world/hist_map.png';
import basinUrl from '../../art/world/hist_basin.png';
import planeKhUrl from '../../art/cine/hist_plane_kh.png';
import { loadImage } from './assets.js';

const icons = import.meta.glob('../../art/cine/hist_icon_*.png', { eager: true, import: 'default' });
const files = import.meta.glob('../../marketing/reels/newshist.vo.json', { eager: true, import: 'default' });
const RW = 1920, RH = 1080, GM = 4, GS = 8; // mapy 480×238 (×4), scény 240×135 (×8)
// souřadnice z mřížek snímků správných map uživatele (docs/canon, 2000 px šířky) -> pixely pixelartu (480 px šířky, ořez make_hist_maps_from_jpeg.py)
const gG = ([x, y]) => [(x * 1.25 - 65) * 480 / 1870, (y * 1.25 - 135) * 480 / 1870];
const gB = ([x, y]) => [(x * 1.25 - 65) * 480 / 1875, (y * 1.25 - 135) * 480 / 1875];
const WORLD = {
  W: 480, H: 238,
  places: { brenhold: gG([535, 271]), cinderfell: gG([892, 254]), hollenwerk: gG([1066, 289]), portember: gG([407, 372]), valen: gG([178, 524]), aldermere: gG([547, 603]), fenwick: gG([812, 673]), saltmarsh: gG([1021, 680]), dharkesh: gG([481, 744]), kharsun: gG([410, 775]), zahran: gG([1095, 767]), mill: gG([1065, 519]), steppe: gG([1350, 380]) },
  canal: [[935, 95], [900, 200], [890, 260], [885, 330], [878, 410], [868, 470], [855, 540], [840, 600], [830, 650], [815, 685]].map(gG),
  rail: [[1545, 463], [1420, 475], [1330, 490], [1215, 480], [1150, 430], [1130, 360], [1066, 289], [960, 275], [892, 254], [740, 265], [640, 262], [535, 271]].map(gG),
  sea: [[178, 524], [260, 525], [380, 560], [480, 600], [547, 603]].map(gG),
  khar: [[481, 744], [470, 680], [465, 560], [450, 450], [410, 380], [350, 330], [535, 271]].map(gG),
  zah: [[1095, 767], [1060, 730], [1021, 680]].map(gG),
  subs: [[337, 277], [545, 402], [233, 552]].map(gG),
};
const BASIN = {
  W: 480, H: 238,
  canal: [[865, 110], [850, 205], [840, 250], [835, 290], [820, 370], [805, 430], [790, 490], [775, 520], [765, 560], [750, 620], [725, 700], [700, 790], [685, 855]].map(gB),
  locks: [[838, 282], [807, 425], [785, 515], [765, 578], [755, 620]].map(gB),
  front: [[205, 527], [250, 490], [300, 487], [370, 460], [430, 460], [500, 470], [560, 485], [620, 488], [700, 500], [785, 525], [850, 545], [900, 535], [960, 515], [1040, 500], [1100, 490], [1130, 483], [1180, 470], [1260, 455], [1330, 425]].map(gB),
};
const COL = { steel: '#8a9295', dsteel: '#666d70', gold: '#d98f3f', yellow: '#c9c26a', olive: '#8c8a5c', rust: '#a85a36', red: '#b5402c', ink: '#0e0d0c', white: '#e3d9c3', pale: '#c4b8a0', water: '#6a8fa8' };
const lerp = (a, b, u) => a + (b - a) * u;
function along(pts, u) {
  const L = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  let d = clamp01(u) * tot;
  for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const k = L[i] ? d / L[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } d -= L[i]; }
}
function sprite(tx, tint) {
  if (!tx?.source?.resource) return null;
  const f = tx.frame, o = off(f.width, f.height), g = o.getContext('2d');
  g.drawImage(tx.source.resource, f.x, f.y, f.width, f.height, 0, 0, f.width, f.height);
  if (tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(0, 0, f.width, f.height); }
  return o;
}
function tinted(img, tint) {
  if (!img) return null;
  const o = off(img.width, img.height), g = o.getContext('2d');
  g.drawImage(img, 0, 0);
  if (tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(0, 0, img.width, img.height); }
  return o;
}
const up = (img, k) => { const o = off(img.width * k, img.height * k), g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0, o.width, o.height); return o; };
const BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const dith = (x, y, v) => v > (BAY[y & 3][x & 3] + 0.5) / 16;
const hash = (n) => { let x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

export async function startNewsHistReel({ cam, life, map, soldiers, tex = {}, anims = {} }) {
  const [worldImg, basinImg, planeKh] = await Promise.all([loadImage(worldUrl), loadImage(basinUrl), loadImage(planeKhUrl)]);
  const IC = {};
  for (const [k, u] of Object.entries(icons)) IC[k.match(/hist_icon_(\w+)\.png/)[1]] = await loadImage(u);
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
  const SFX = [[tt.canal, 'drum', 0], [tt.locks2 + 0.1, 'stamp', 0], [tt.mud + 1.2, 'stamp', 0], [tt.plane, 'drum', 0], [tt.cta + 1.0, 'shoot', 0], [tt.cta + 2.4, 'shoot', 0], [tt.cta + 4.0, 'shoot', 0], [END - 3.5, 'end', 0]];

  // ---- předpřipravené bitmapy (zvětšené ×GM, ať se kamera hýbe plynule a bez chvění)
  WORLD.big = up(worldImg, GM); BASIN.big = up(basinImg, GM);
  const ICB = Object.fromEntries(Object.entries(IC).map(([k, v]) => [k, up(v, GM)]));
  const SC = { ...WORLD.places, eagser: WORLD.places.aldermere };
  // ---- sprity hry pro scény
  const NIGHT = 'rgba(30,36,72,0.34)', LAMP = 'rgba(150,90,30,0.14)';
  const A = (k, a, d, tint) => (anims[k]?.[a]?.[d] || []).map((t) => sprite(t, tint));
  const SP = { walkW: A('hegemony', 'walk', 'west', NIGHT), standS: sprite(tex.hegemony?.south, LAMP), standN: sprite(tex.concord?.north, LAMP),
    heg: { idle: A('hegemony', 'idle', 'south', NIGHT), duck: A('hegemony', 'duck', 'south', NIGHT), walkE: A('hegemony', 'walk', 'east', NIGHT), walkW: A('hegemony', 'walk', 'west', NIGHT) },
    con: { idle: A('concord', 'idle', 'north', NIGHT), duck: A('concord', 'duck', 'north', NIGHT), walkE: A('concord', 'walk', 'east', NIGHT), walkW: A('concord', 'walk', 'west', NIGHT) } };
  const prop = async (u, tint) => tinted(await loadImage(u).catch(() => null), tint);
  const PR = { wire: await Promise.all([0, 1, 2, 3].map((i) => prop(`/assets/props/wire_broken_${i}.png`, 'rgba(30,36,72,0.12)'))), crater: await prop('/assets/props/crater_m.png', NIGHT), craterS: await prop('/assets/props/crater_s.png', NIGHT), craterW: await prop('/assets/props/crater_water.png', NIGHT), picket: await prop('/assets/props/screw_picket_0.png', NIGHT) };
  const plane = tinted(planeKh, NIGHT);

  // ---- časování
  const B_ = (x, y) => gB([x, y]), G_ = (x, y) => gG([x, y]);
  const K = [[0, ...B_(560, 400), 1.15], [tt.trade, ...B_(830, 300), 1.3], [tt.locks - 0.01, ...B_(840, 520), 1.2],
    [tt.mud, ...B_(800, 320), 1.25, 'cut'], [tt.now - 0.01, ...B_(760, 500), 1.5],
    [tt.world, ...G_(900, 420), 1.15, 'cut'], [tt.east, ...G_(1150, 380), 1.3], [tt.west, ...G_(520, 520), 1.3], [tt.ember, ...G_(420, 440), 1.4], [tt.plane - 0.01, ...G_(420, 440), 1.4],
    [tt.south, ...G_(800, 780), 1.15, 'cut'], [tt.cta - 0.01, ...G_(800, 700), 1.22]];
  K.sort((a, b) => a[0] - b[0]);
  const camAt = (t) => {
    let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++;
    const [t0, x0, y0, z0] = K[i], [t1, x1, y1, z1, kind] = K[i + 1];
    let r;
    if (kind === 'cut') r = [x0, y0, z0];
    else { const u = ease(clamp01((t - t0) / Math.max(0.01, t1 - t0))); r = [lerp(x0, x1, u), lerp(y0, y1, u), lerp(z0, z1, u)]; }
    const z = Math.max(1.14, r[2]);
    return [Math.min(480 - 240 / z, Math.max(240 / z, r[0])), Math.min(238 - 135 / z, Math.max(135 / z, r[1])), z];
  };
  const mapOn = (t) => t < tt.locks - 0.1 || (t >= tt.mud && t < tt.now - 0.01 - 0 && false) || (t >= tt.mud && t < tt.now) || (t >= tt.world && t < tt.plane) || (t >= tt.south && t < tt.cta);
  const GAME = (t) => (t >= tt.now && t < tt.world) || (t >= tt.cta && t < CARD);

  // ---- DOM
  document.body.classList.add('reel');
  const game = document.querySelector('canvas');
  const style = document.createElement('style');
  style.textContent = `${FX_CSS}
#rh { position: fixed; inset: 0; z-index: 40; pointer-events: none; font-family: 'VT323', monospace; color: #e3d9c3; overflow: hidden; }
#rh > * { position: absolute; }
#rh-c { inset: 0; width: 100%; height: 100%; background: #141a2c; }
#rh-vig { inset: 0; background: radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(8,7,6,0.6) 100%); }
.rh-l { background: rgba(14,13,12,0.78); padding: 3px 8px; border: 2px solid #3d3730; font-family: 'Silkscreen', monospace; font-size: 16px; letter-spacing: 0.08em; transform: translate(-50%, -50%); white-space: nowrap; opacity: 0; }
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
  root.innerHTML = `<canvas id="rh-c" width="${RW}" height="${RH}"></canvas><div id="rh-vig"></div>
<div id="rh-day"></div>
<div id="rh-title"><div class="a">MUD <b>AND</b> IRON</div><div class="b">WHY THIS WAR STARTED</div></div>
<div id="rh-card"></div><div id="rh-sub"></div>
<div id="rh-end"><div class="logo">MUD <b>AND</b> IRON</div>
 <div class="sides"><div class="side heg"><div class="emb">&#9632;</div><div class="n">THE HEGEMONY</div><div class="m">Order holds the line.</div></div>
 <div class="side con"><div class="emb">&#9733;</div><div class="n">THE CONCORD</div><div class="m">Together we hold.</div></div></div>
 <div class="url">mudandiron.app</div><div class="how">Follow and comment HEGEMONY or CONCORD to enlist</div></div>`;
  document.body.appendChild(root);
  const cv = root.querySelector('#rh-c'), g = cv.getContext('2d');
  const paint = fxLayers(root);
  const $ = (s) => root.querySelector(s);
  const LB = [
    [...B_(820, 175), 'THE HEGEMONY', 'coal · iron · steel', tt.trade + 0.4, tt.locks - 0.6, COL.steel], [...B_(790, 830), 'THE CONCORD', 'grain · ports · ships', tt.trade + 1.6, tt.locks - 0.6, COL.olive],
    [...B_(940, 360), 'BLACKWATER CANAL', '', tt.canal + 1, tt.trade + 6, COL.white],
    [...B_(610, 380), 'BLACKWATER BASIN', '', tt.mud + 0.3, tt.now - 0.2, COL.white],
    [...B_(870, 282), 'LOCK 5', '', tt.mud + 1.1, tt.now - 0.2, COL.pale], [...B_(840, 425), 'LOCK 6', '', tt.mud + 1.6, tt.now - 0.2, COL.pale], [...B_(820, 515), 'LOCK 7', '', tt.mud + 2.1, tt.now - 0.2, COL.pale],
    [...G_(1700, 420), 'KORSK', 'grain by rail', tt.east + 0.3, tt.west, COL.pale], [...G_(178, 590), 'VALEN', 'rifles by sea', tt.west + 0.3, tt.ember, COL.pale],
    [...G_(360, 470), 'NORDHAVEN SOUND', 'submarines', tt.west + 1.2, tt.ember, COL.water], [SC.portember[0], SC.portember[1] - 22, 'PORT EMBER', 'neutral', tt.ember + 0.4, tt.plane - 0.4, COL.gold],
    [SC.kharsun[0], SC.kharsun[1] - 22, 'KHARSUN', 'Sand Corps', tt.south + 0.5, tt.cta - 0.5, COL.gold], [SC.zahran[0], SC.zahran[1] - 22, 'ZAHRAN', 'the Emirate', tt.south + 3.0, tt.cta - 0.5, COL.yellow],
    [...G_(820, 190), 'HEGEMONY ARMY', '+ Kharsun', tt.bigger + 0.2, tt.cta - 0.5, COL.steel], [...G_(800, 640), 'CONCORD ARMY', '+ Zahran', tt.bigger + 1.4, tt.cta - 0.5, COL.olive],
  ];
  const lbEls = LB.map(([, , a, b, , , c]) => { const d = document.createElement('div'); d.className = 'rh-l'; d.style.color = c; d.innerHTML = a + (b ? `<small>${b}</small>` : ''); root.insertBefore(d, $('#rh-day')); return d; });

  // ---- pomocné kreslení (jednotky mřížky mapy; kvantizace na 1/4 pixelu mřížky = pixely ×1 na výstupu)
  const q = (v) => Math.round(v * 4) / 4;
  const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(q(x), q(y), w, h); };
  const ring = (x, y, t, c, per = 1.6, max = 16) => { const u = (t % per) / per, r = 4 + u * max; g.strokeStyle = c; g.globalAlpha = 1 - u; g.lineWidth = 0.5; g.strokeRect(q(x - r), q(y - r), r * 2, r * 2); g.globalAlpha = 1; };
  const dash = (pts, p, c, w = 1) => { const n = 240; for (let i = 0; i < n * p; i++) { if (i % 3) continue; const [x, y] = along(pts, i / n); rect(x, y, w, w, c); } };
  const burst = (x, y, u, c) => { const r = 3 + u * 14; g.strokeStyle = c; g.globalAlpha = 1 - u; g.lineWidth = 0.7; g.strokeRect(q(x - r), q(y - r), r * 2, r * 2); g.globalAlpha = 1; rect(x - 1.5, y - 1.5, 3, 3, COL.yellow); };
  // ikona: střed dole (x, y) = kotva, měřítko k
  const icon = (k, x, y, sc = 0.5, flip = false) => { const im = ICB[k]; if (!im) return; const w = im.width / GM * sc, h = im.height / GM * sc; g.save(); g.translate(q(x), q(y)); if (flip) g.scale(-1, 1); g.drawImage(im, -w / 2, -h, w, h); g.restore(); };
  const CANB = BASIN.canal, FRONTB = BASIN.front, RAIL = WORLD.rail, SEA = WORLD.sea, KHAR = WORLD.khar, ZAH = WORLD.zah, SUBS = WORLD.subs, CANW = WORLD.canal;
  const hs = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 0 && s.slot?.line === 'front' && s.y > 1000 && s.y < 1300).sort((a, b) => a.x - b.x);
  const cs = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 1 && s.slot?.line === 'front' && s.y > 1300).sort((a, b) => a.x - b.x);
  const hRef = hs[Math.floor(hs.length * 0.5)] || soldiers[0], cRef = cs[Math.floor(cs.length * 0.5)] || hRef;
  life.debug.quiet?.(true);
  let shellI = 0, shellJ = 0;

  // ---- scéna zdymadel (240×135, ×8)
  function drawLocks(t) {
    g.setTransform(GS, 0, 0, GS, 0, 0); g.imageSmoothingEnabled = false;
    const u0 = t - tt.locks, close = clamp01((t - (tt.locks2 - 0.4)) / 2.6), open = 1 - ease(close);
    for (let y = 0; y < 135; y++) for (let x = 0; x < 240; x++) {
      let c;
      if (y < 44) c = dith(x, y, 0.15 + y / 130) ? '#4b4560' : '#141a2c';
      else if (y < 100) c = '#2a3138';
      else if (y < 124 && x >= 60 && x < 180) c = dith(x, y + Math.floor(Math.sin(x * 0.2 + t * 1.5) * 1.4), 0.4 + (y - 100) / 60) ? '#2a3138' : '#141a2c';
      else c = dith(x, y, 0.45) ? '#524a3f' : '#3d3730';
      if (y < 40 && x % 3 === 0 && y % 3 === 0 && hash(x * 7 + y) > 0.985) c = '#8a9295';
      g.fillStyle = c; g.fillRect(x, y, 1, 1);
    }
    // vzdálené komíny s dýmem
    for (const cx of [20, 36, 200]) { g.fillStyle = '#0e0d0c'; g.fillRect(cx, 30, 3, 14); g.fillRect(cx - 2, 40, 7, 4); for (let k = 0; k < 6; k++) { const yy = 28 - k * 4 - ((t * 3) % 4); g.fillStyle = k % 2 ? '#524a3f' : '#3d3730'; g.fillRect(cx - k + Math.floor(Math.sin(t + k) * 1), yy, 4 + k, 3); } }
    // kamenné zdi (cihly) vlevo a vpravo a brány
    const brick = (x0, y0, w, h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const row = Math.floor((y - y0) / 4), mortar = (y - y0) % 4 === 0 || (x + (row % 2) * 4) % 8 === 0; g.fillStyle = mortar ? '#2b2722' : (hash(x * 31 + y * 17) > 0.5 ? '#524a3f' : '#3d3730'); g.fillRect(x, y, 1, 1); } };
    brick(0, 44, 60, 80); brick(180, 44, 60, 80);
    g.fillStyle = '#0e0d0c'; g.fillRect(0, 43, 60, 1); g.fillRect(180, 43, 60, 1); g.fillRect(0, 124, 240, 1);
    // brány: dvě křídla se zavírají (open 1 → 0)
    const leaf = (x0, w, flip) => { g.fillStyle = '#1c2630'; g.fillRect(x0, 46, w, 54); g.fillStyle = '#2a3138'; for (let y = 46; y < 100; y += 2) g.fillRect(x0, y, w, 1); g.fillStyle = '#10161c'; for (let x = x0 + 5; x < x0 + w; x += 6) g.fillRect(x, 48, 1, 50); g.fillStyle = '#8a9295'; for (let x = x0 + 3; x < x0 + w; x += 6) for (const y of [50, 62, 74, 86, 96]) g.fillRect(x, y, 1, 1);
      g.fillStyle = '#7e3b2a'; g.fillRect(x0, 46, w, 2); g.fillRect(x0, 98, w, 2); g.fillRect(flip ? x0 + w - 2 : x0, 46, 2, 54);
      for (let k = 0; k < w; k++) { const yy = 48 + Math.round((k / Math.max(1, w)) * 48); g.fillStyle = '#a85a36'; g.fillRect(flip ? x0 + w - 1 - k : x0 + k, yy, 1, 2); g.fillRect(flip ? x0 + w - 1 - k : x0 + k, 96 - (yy - 48), 1, 2); } };
    const wgt = lerp(60, 8, open); leaf(60, wgt, false); leaf(180 - wgt, wgt, true);
    if (open > 0.1) { g.fillStyle = '#0e0d0c'; g.fillRect(60 + wgt, 46, 120 - 2 * wgt, 54); g.fillStyle = '#4b4560'; for (let y = 46; y < 100; y++) for (let x = 60 + wgt; x < 180 - wgt; x++) if (dith(x, y, 0.25 + (y - 46) / 120)) g.fillRect(x, y, 1, 1); }
    // lampy se záblesky a odrazem
    for (const lx of [54, 186]) {
      g.fillStyle = '#0e0d0c'; g.fillRect(lx, 30, 2, 14); g.fillStyle = '#d98f3f'; g.fillRect(lx - 2, 26, 6, 5); g.fillStyle = '#c9c26a'; g.fillRect(lx - 1, 27, 4, 3);
      const fl = 0.6 + 0.4 * Math.sin(t * 9 + lx) * Math.sin(t * 3.1);
      g.globalCompositeOperation = 'lighter'; for (let r = 6; r < 22; r += 4) { g.fillStyle = `rgba(217,143,63,${(0.05 * fl * (22 - r)) / 16})`; g.fillRect(lx + 1 - r, 28 - r, r * 2, r * 2); } g.globalCompositeOperation = 'source-over';
      
    }
    // pramice ZEZADU (pohled od zádi) pluje k bráně: s přibližováním se zmenšuje, před branou zastaví a čeká
    {
      const pu = ease(clamp01(u0 / 7)), sc = lerp(1, 0.72, pu), cx0 = 120, by = Math.round(lerp(126, 108, pu)) + Math.round(Math.sin(t * 1.4)), hw = Math.round(15 * sc), hh = Math.round(9 * sc);
      g.fillStyle = 'rgba(14,13,12,0.55)'; g.fillRect(cx0 - hw - 2, by, hw * 2 + 4, 2);   // stín na vodě
      g.fillStyle = '#0e0d0c'; g.fillRect(cx0 - hw, by - hh, hw * 2, hh);                 // trup (zadní stěna) s obrysem
      g.fillStyle = '#524a3f'; g.fillRect(cx0 - hw + 1, by - hh + 1, hw * 2 - 2, hh - 2);
      for (let y = by - hh + 2; y < by - 1; y += 2) { g.fillStyle = '#3d3730'; g.fillRect(cx0 - hw + 1, y, hw * 2 - 2, 1); }
      g.fillStyle = '#7e3b2a'; g.fillRect(cx0 - hw, by - hh, hw * 2, 1);                  // pás barvy u hrany
      const cw = Math.round(10 * sc), ch = Math.round(8 * sc);                           // kabina kormidelníka
      g.fillStyle = '#0e0d0c'; g.fillRect(cx0 - cw, by - hh - ch, cw * 2, ch); g.fillStyle = '#6b6152'; g.fillRect(cx0 - cw + 1, by - hh - ch + 1, cw * 2 - 2, ch - 1);
      g.fillStyle = '#d98f3f'; g.fillRect(cx0 - 2, by - hh - ch + 2, 4, 3);              // okénko se světlem
      g.fillStyle = '#0e0d0c'; g.fillRect(cx0 + cw - 4, by - hh - ch - Math.round(8 * sc), 3, Math.round(8 * sc)); // komín
      for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#8a9295' : '#c4b8a0'; g.fillRect(cx0 + cw - 4 + Math.round(Math.sin(t + k) * 2), by - hh - ch - Math.round(8 * sc) - 3 - ((t * 4 + k * 5) % 22), 3 + (k >> 1), 3); }
      g.fillStyle = '#0e0d0c'; g.fillRect(cx0 - 1, by - hh - ch - 6, 1, 6); g.fillStyle = '#d98f3f'; g.fillRect(cx0 - 2, by - hh - ch - 8, 3, 3); // zadní lucerna
      g.fillStyle = 'rgba(255,255,255,0.18)'; for (let i = -hw; i < hw; i += 3) g.fillRect(cx0 + i, by + 2 + (i & 3), 2, 1);  // vlnky za zádí
      // pěna za lodí v kanálu (zůstává stopa směrem k divákovi)
      g.fillStyle = 'rgba(196,184,160,0.35)'; for (let k = 0; k < 8; k++) g.fillRect(cx0 - hw + k * 4 + ((t * 6) | 0) % 3, by + 3 + (k % 3), 3, 1);
    }
    // vojáci Hegemonie v mlze pochodují po nábřeží (zbraně vzhůru ke zdymadlu)
    if (t >= tt.force - 0.5) {
      const w = SP.walkW; if (w.length) for (let k = 0; k < 7; k++) { const x = 250 - ((t - tt.force + 0.5) * 22) + k * 20 - 20, y = 134; const f = w[Math.floor((t * 8 + k * 2) % w.length)]; if (x > -20 && x < 250) g.drawImage(f, Math.round(x), y - f.height); }
      g.fillStyle = 'rgba(196,184,160,0.10)'; for (let y = 84; y < 135; y += 3) g.fillRect(0, y, 240, 2);
    }
    // déšť a noční tón
    g.fillStyle = 'rgba(170,180,195,0.5)'; for (let k = 0; k < 140; k++) { const p = hash(k), qq = hash(k + 99), yy = ((qq * 170 + t * 130) % 150) - 8; g.fillRect(Math.round((p * 240 - yy * 0.25 + 240) % 240), Math.round(yy), 1, 3); }
    g.fillStyle = 'rgba(30,36,72,0.20)'; g.fillRect(0, 0, 240, 135);
  }
  // ---- scéna letadla (240×135, pohled shora jako ve hře): země nikoho, vrak, oheň, papíry letí k oběma zákopům
  function drawPlane(t) {
    g.setTransform(GS, 0, 0, GS, 0, 0); g.imageSmoothingEnabled = false;
    for (let y = 0; y < 135; y++) for (let x = 0; x < 240; x++) { const v = 0.35 + 0.25 * Math.sin(x * 0.07 + y * 0.11) * Math.sin(y * 0.05 - x * 0.03) + hash(x * 3 + y * 131) * 0.15; g.fillStyle = dith(x, y, v) ? '#3d3730' : (dith(x + 2, y + 1, v * 0.7) ? '#2b2722' : '#1c1a17'); g.fillRect(x, y, 1, 1); }
    const fire = 0.6 + 0.4 * Math.sin(t * 11) * Math.sin(t * 4.3);
    const pu = clamp01((t - tt.plane) / 2.5), PX = 108, PY = 42;
    // krátery a drát
    for (const [im, x, y] of [[PR.crater, 28, 60], [PR.craterW, 170, 80], [PR.crater, 190, 40], [PR.craterS, 70, 96], [PR.craterS, 140, 100], [PR.craterW, 20, 98]]) if (im) g.drawImage(im, x, y);
    for (let k = 0; k < 11; k++) { const im = PR.wire[k % 4]; if (im) g.drawImage(im, 10 + k * 22, 24 + (k % 3) * 2); if (PR.picket && k % 2 === 0) g.drawImage(PR.picket, 14 + k * 22, 20); }
    for (let k = 0; k < 11; k++) { const im = PR.wire[(k + 1) % 4]; if (im) g.drawImage(im, 4 + k * 22, 104 + (k % 2) * 2); }
    // zákopy nahoře (Hegemonie) a dole (Concord): pytle a vojáci, kteří jen sledují oheň
    const bags = (y) => { for (let x = 0; x < 240; x += 6) { g.fillStyle = '#0e0d0c'; g.fillRect(x, y, 6, 4); g.fillStyle = (x / 6) % 2 ? '#857a68' : '#6b6152'; g.fillRect(x + 1, y + 1, 4, 2); } };
    bags(0); bags(131);
    // vojáci v obou zákopech se hýbou: střídají stání, krčení a chůzi podél zákopu (nikdo nestojí zkamenělý), po zřícení letadla se otáčejí k vraku a krčí
    const alive = (set, k, x0, y0, seed, dirE) => {
      const ph = t * 0.35 + seed * 1.7, mode = Math.floor(ph) % 4, pu = ph - Math.floor(ph);
      const walkers = seed % 3 === 0, fw = walkers ? (Math.floor(ph / 4) % 2 ? set.walkW : set.walkE) : null;
      let frames, x = x0;
      if (walkers && fw.length) { frames = fw; x = x0 + (Math.floor(ph / 4) % 2 ? -1 : 1) * (pu + (mode % 4) * 1) * 6; }
      else if (t > tt.plane + 0.4 && mode === 1 && set.duck.length) frames = set.duck; else frames = set.idle;
      if (!frames?.length) return;
      const f = frames[Math.floor(t * 6 + seed) % frames.length]; g.drawImage(f, Math.round(x), y0 - f.height + 30 + (set === SP.heg ? -4 : 2));
    };
    for (let k = 0; k < 8; k++) { alive(SP.heg, k, 20 + k * 28, 10, k, 1); alive(SP.con, k, 34 + k * 28, 116, k + 3, 0); }
    // vrak: letadlo se sklopeným křídlem, kouř a plameny, světlo ohně
    g.save(); g.translate(PX + 48, PY + 48); g.rotate(-0.38); g.drawImage(plane, -48, -48); g.restore();
    g.globalCompositeOperation = 'lighter'; for (let r = 8; r < 70; r += 8) { g.fillStyle = `rgba(217,143,63,${(0.045 * fire * (70 - r)) / 40})`; g.fillRect(PX + 48 - r, PY + 48 - r, r * 2, r * 2); } g.globalCompositeOperation = 'source-over';
    for (let k = 0; k < 40; k++) { const ph = (t * 1.6 + k * 0.17) % 1, fx = PX + 48 + (hash(k) - 0.5) * 22, fy = PY + 52 - ph * 34; g.fillStyle = ph < 0.4 ? '#e3d9c3' : ph < 0.7 ? '#d98f3f' : '#a85a36'; g.fillRect(Math.round(fx + Math.sin(t * 3 + k) * 2), Math.round(fy), 3 - (ph > 0.6), 3 - (ph > 0.6)); }
    for (let k = 0; k < 14; k++) { const ph = (t * 0.5 + k * 0.11) % 1; g.fillStyle = `rgba(60,56,52,${0.55 * (1 - ph)})`; g.fillRect(Math.round(PX + 40 + ph * 30 + Math.sin(k) * 6), Math.round(PY + 30 - ph * 40), 5 + Math.round(ph * 6), 5 + Math.round(ph * 6)); }
    // tajné papíry: větr je nese ke stranám zákopů
    for (let k = 0; k < 26; k++) { const dirUp = k % 2 === 0, ph = clamp01(((t - tt.plane - 1.2) * 0.14 + k * 0.045) % 1.2); if (t < tt.plane + 1) continue; const x = PX + 48 + Math.sin(k * 3.1) * 14 + (ph * 100 * (hash(k + 5) - 0.5)), y = (PY + 52) + (dirUp ? -1 : 1) * ph * 70 + Math.sin(t * 3 + k) * 2; g.fillStyle = '#e3d9c3'; g.fillRect(Math.round(x), Math.round(y), 4, 3); g.fillStyle = '#a39782'; g.fillRect(Math.round(x) + 1, Math.round(y), 1, 1); }
    g.fillStyle = 'rgba(30,36,72,0.20)'; g.fillRect(0, 0, 240, 135);
  }

  function frame(t) {
    const f = fx(t);
    const isMap = mapOn(t), gameOn = GAME(t);
    const locksOn = t >= tt.locks - 0.1 && t < tt.mud, planeOn = t >= tt.plane && t < tt.south;
    cv.style.opacity = gameOn ? 0 : 1;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#141a2c'; g.fillRect(0, 0, RW, RH);
    const [cx, cy, z] = camAt(t);
    if (isMap) {
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      g.setTransform(GM * z, 0, 0, GM * z, RW / 2 - cx * GM * z, RH / 2 - cy * GM * z);
      const useB = t < tt.world, M = useB ? BASIN : WORLD;
      g.drawImage(M.big, 0, 0, 480, M.H);
      if (!useB) { icon('factory', SC.brenhold[0], SC.brenhold[1] + 14, 0.5); icon('factory', SC.hollenwerk[0], SC.hollenwerk[1] + 14, 0.45); icon('harbor', SC.eagser[0] - 2, SC.eagser[1] + 8, 0.42); icon('harbor', SC.saltmarsh[0], SC.saltmarsh[1] + 6, 0.42); }
      if (t >= tt.south && !useB) { icon('fort', SC.kharsun[0], SC.kharsun[1] + 6, 0.62); icon('palace', SC.zahran[0], SC.zahran[1] + 6, 0.62); }
      // 1) kanál: obchod (pramice proti sobě po kanálu)
      if (t >= tt.canal && t < tt.locks) {
        const p = Math.max(0, t - tt.trade);
        if (t >= tt.trade - 0.5) for (let k = 0; k < 4; k++) {
          const u = (p * 0.07 + k / 4) % 1, a = along(CANB, u), b = along(CANB, 1 - u);
          icon('barge', a[0], a[1] + 6, 0.3); rect(a[0] - 1, a[1] - 5, 2, 2, COL.dsteel);
          icon('barge', b[0], b[1] + 6, 0.3, true); rect(b[0] - 1, b[1] - 5, 2, 2, COL.gold);
        }
      }
      // 2) Den 1: postup Hegemonie se zastaví na zdymadlech, mosty vybuchují, povodeň, zákopová linie
      if (t >= tt.mud && t < tt.now) {
        const p = clamp01((t - tt.mud) / 2.4), a = B_(700, 190), b = BASIN.locks[2];
        for (let i = 0; i < 40 * ease(p); i++) { const k = i / 40; rect(lerp(a[0], b[0], k), lerp(a[1], b[1], k), 1.6, 1.6, COL.steel); }
        rect(lerp(a[0], b[0], ease(p)) - 2, lerp(a[1], b[1], ease(p)) - 2, 5, 5, COL.ink); rect(lerp(a[0], b[0], ease(p)) - 1, lerp(a[1], b[1], ease(p)) - 1, 3, 3, COL.steel);
        [[1.0, 0], [1.5, 1], [2.0, 2]].forEach(([dt, i]) => { const u = (t - tt.mud - dt) / 0.7; if (u > 0 && u < 1) burst(BASIN.locks[i][0], BASIN.locks[i][1], u, COL.gold); });
        const fl = clamp01((t - tt.mud - 2.2) / 2.0);
        if (fl > 0) { g.strokeStyle = 'rgba(100,150,190,0.55)'; g.lineWidth = 2 + 5 * fl; g.beginPath(); CANB.slice(5).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
        const ln = clamp01((t - tt.mud - 3.0) / 2.2); dash(FRONTB.map((p) => [p[0], p[1] - 0.3]), ln, COL.red, 1.2);
      }
      // 3) svět: železnice, konvoje a ponorky, Port Ember
      if (t >= tt.world && t < tt.plane) {
        if (t >= tt.east) { dash(RAIL, 1, COL.white); const u = ((t - tt.east) * 0.14) % 1, [x, y] = along(RAIL, u), [x2, y2] = along(RAIL, Math.min(1, u + 0.01)); icon('train', x, y + 8, 0.48, x2 < x); }
        if (t >= tt.west) {
          dash(SEA, 1, '#9cbccc');
          for (let k = 0; k < 3; k++) { const u = ((t - tt.west) * 0.085 + k / 3) % 1, [x, y] = along(SEA, u), sunk = k === 1 && u > 0.38 && u < 0.52; if (sunk) burst(x, y, (u - 0.38) / 0.14, COL.red); else icon('ship', x, y + 8, 0.42); }
          for (const [sx, sy] of SUBS) { icon('sub', sx + Math.sin(t * 0.8 + sx) * 3, sy + 6, 0.5); ring(sx, sy, t + sx, COL.water, 2.2, 14); }
        }
        if (t >= tt.ember) { ring(SC.portember[0], SC.portember[1], t, COL.gold, 1.8, 18); for (const e of [SC.brenhold, SC.eagser]) dash([[SC.portember[0], SC.portember[1]], e], 1, COL.gold); }
      }
      // 4) jih: Kharsun a Zahran vybírají strany
      if (t >= tt.south && t < tt.cta && t >= tt.world) {
        const a = clamp01((t - tt.south - 0.8) / 2.5), b = clamp01((t - tt.south - 3.2) / 2.5);
        ring(SC.kharsun[0], SC.kharsun[1], t, COL.gold, 1.6, 16); dash(KHAR, a, COL.steel, 1.6);
        if (t > tt.south + 3.0) { ring(SC.zahran[0], SC.zahran[1], t, COL.yellow, 1.6, 16); dash(ZAH, b, COL.yellow, 1.6); }
        if (t >= tt.bigger) ring(...gG([840, 600]), t, COL.rust, 1.4, 20);
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
    } else if (locksOn) drawLocks(t);
    else if (planeOn) drawPlane(t);
    // kamera hry (zákop a závěr): vždy přímo na mapě hry
    if (t >= tt.now && t < tt.world) {
      const u = t - tt.now, ref = u < 11 ? hRef : cRef; cam.set(ref.x - 140 + u * 10, ref.y - 14, 2.1);
      while (shellI < 60 && u > 0.5 + shellI * 0.8) { life.debug.shell?.(ref.x - 100 + u * 10 + ((shellI * 53) % 200), ref.y - 8 + ((shellI * 31) % 40), shellI % 3 === 0); shellI++; }
      if (game) game.style.filter = 'sepia(0.3) brightness(0.6) contrast(1.1) saturate(0.8)';
    } else if (t >= tt.cta && t < CARD) {
      const u = t - tt.cta; cam.set(hRef.x - 160 + u * 22, hRef.y - 14, 2.1);
      while (shellJ < 40 && u > 0.6 + shellJ * 0.9) { life.debug.shell?.(hRef.x - 100 + u * 22 + ((shellJ * 53) % 200), hRef.y - 8 + ((shellJ * 31) % 40), shellJ % 3 === 0); shellJ++; }
      if (game) game.style.filter = 'none';
    } else if (game) cam.set(hRef.x, hRef.y, 1);
    // popisky
    LB.forEach(([x, y, , , a, b], i) => {
      const el = lbEls[i], on = isMap && t >= a && t < b;
      el.style.opacity = on ? win(t, a, b, 0.4) : 0;
      if (on) { el.style.left = `${(x - cx) * z * 2 + 480}px`; el.style.top = `${(y - cy) * z * 2 + 270}px`; }
    });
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
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt, cam, hRef, cRef };
}
