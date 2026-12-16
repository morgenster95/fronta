// Day reel Day 37 (16. 12. 2026): tanky v depu obou stran čekají na posádku (noviny „The Eisenwurms are ready“, „The Alders have landed“),
// ztráty a počty z novin Dne 37 (padlí H 82 / C 72, na linii 1342 / 1439), rámečky patronů (web/src/patron-frame.js), výzva TANK (los zítra).
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, slam, clamp01, easeOut, ease, dayTitle } from './reel-kit.js';
import { drawTierFrame } from './patron-frame.js';
const ASSETS = `${import.meta.env.BASE_URL}assets`;
import script from '../../marketing/reels/front37.script.json';
import D from '../../marketing/reels/front37.data.json';

const files = import.meta.glob('../../marketing/reels/front37.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
.f37 { position: absolute; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; }
.f37 .row { display: flex; justify-content: center; gap: 28px; }
.f37 .col { background: rgba(14,13,12,0.82); border-bottom: 6px solid currentColor; padding: 12px 18px 10px; min-width: 200px; }
.f37 .col b { display: block; font-size: 120px; line-height: 1; font-weight: 400; } .f37 .col small { display: block; font-size: 22px; letter-spacing: 0.08em; color: #c9b99a; margin-top: 4px; }
.f37 .cap { font-size: 34px; margin-bottom: 12px; background: rgba(14,13,12,0.82); display: inline-block; padding: 4px 14px; }
.f37 .big { font-size: 56px; line-height: 1.1; background: rgba(14,13,12,0.9); border: 4px solid #d98f3f; color: #d98f3f; padding: 18px; }
.f37 .sm { font-family: 'VT323', monospace; font-size: 36px; color: #e3d9c3; margin-top: 10px; background: rgba(14,13,12,0.82); display: inline-block; padding: 2px 12px; }
.f37.hold .row { gap: 14px; } .f37.hold .col { min-width: 200px; padding: 12px 10px 10px; } .f37.hold .col b { font-size: 70px; }
.f37 .card { background: rgba(14,13,12,0.9); border: 4px solid #a7b4bb; padding: 14px 20px; font-size: 44px; line-height: 1.15; } .f37 .card small { display: block; font-family: 'VT323', monospace; font-size: 32px; color: #c9b99a; margin-top: 6px; }
#f37-frames { left: 0; right: 0; top: 0; bottom: 0; background: #1c1a17; }
#f37-frames .fr { display: flex; justify-content: center; gap: 14px; margin-top: 4px; }
#f37-frames .fr div { font-size: 20px; color: #c9b99a; } #f37-frames canvas { width: 116px; height: 116px; image-rendering: pixelated; display: block; margin-bottom: 8px; }
`;

const imgOf = (src) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });

export async function startDay37Reel({ cam, life, soldiers }) {
  let vo = files['../../marketing/reels/front37.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo), END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sub = subtitles(vo);
  const fx = transitions([[tt.con - 0.1, 'black', 0.35], [tt.roll - 0.1, 'black', 0.3], [tt.alder - 0.1, 'black', 0.3], [tt.fell - 0.1, 'black', 0.3], [tt.frame - 0.1, 'black', 0.3], [tt.hold - 0.1, 'black', 0.3]]);
  // tanky v akci (uživatel 16. 12.: „ukázat tanky v akci, jak jezdí a střílí, na svých pozicích, vrstvy spritů“): skutečné trasy ze hry
  // (web/src/tank-routes.js, náhled tankroutes=1 přes marketing/reels/front37.cfg.json): Eisenwurm a Alder na stejné ose, přejezd po prknech
  // přes vlastní zákop (vojáci u přejezdu skrytí), zastaví v zemi nikoho a pálí. Fáze trasy řídí reel (t0), výstřely a dopady podle času videu.
  const SHOTS = [
    ...[0.2, 1.3].map((d) => ({ f: 0, at: tt.fireh + d, hit: tt.fireh + 1.7 + (d > 1 ? 0.6 : 0) })),
    { f: 1, at: tt.alder + 2.9, hit: tt.alder + 3.4 },
    ...[[0, 0.3], [0, 1.3], [1, 3.0], [1, 4.0]].map(([f, d]) => ({ f, at: tt.fell + d, hit: tt.fell + d + 0.6 })),
  ];
  const SFX = [[tt.day, 'bell', 0], [tt.crew, 'drum', 0], [tt.roll - 0.1, 'tank', tt.fireh - tt.roll + 0.6], [tt.alder - 0.1, 'tank', 3.2],
    ...SHOTS.flatMap((q) => [[q.at, 'shell', q.f ? 0 : 1], [q.hit, 'boomv', 0.4]]),
    [tt.fell, 'bell', 0], [tt.hold, 'drum', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];

  const hs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 0 && s.slot?.line === 'front' && s.y > 1000 && s.y < 1300), cs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 1 && s.slot?.line === 'front' && s.y > 1300);
  const hMax = Math.max(...hs0.map((s) => s.y)), cMin = Math.min(...cs0.map((s) => s.y));
  const hs = hs0.filter((s) => s.y > hMax - 30).sort((a, b) => a.x - b.x), cs = cs0.filter((s) => s.y < cMin + 30).sort((a, b) => a.x - b.x);
  const hRef = hs[Math.floor(hs.length * 0.5)] || soldiers[0], cRef = cs[Math.floor(cs.length * 0.5)] || hRef;
  const info = window.__front?.rearFx?.info || {};
  const dH = info.tank || { x: hRef.x, y: hRef.y - 400 }, dC = info.tankC || { x: cRef.x, y: cRef.y + 400 };

  life.debug.quiet?.(true);
  // tanky: z ukázky tras jen jeden Eisenwurm a jeden Alder na téměř stejné ose (proti sobě); ostatní pryč (v depu stojí tanky z rear.js)
  const TR = window.__front?.tankRoutes?.();
  const laneOf = (k) => k.legs.find((l) => l.kind === 'fire').a;
  const pick = (f, x) => TR?.tanks.filter((k) => k.f === f).sort((a, b) => Math.abs(laneOf(a)[0] - x) - Math.abs(laneOf(b)[0] - x))[0];
  const kH = pick(0, 32328), kC = kH && pick(1, laneOf(kH)[0]);
  if (TR) for (const k of [...TR.tanks]) if (k !== kH && k !== kC) { k.body.visible = k.shadow.visible = false; k.mech.forEach((m) => (m.visible = false)); TR.tanks.splice(TR.tanks.indexOf(k), 1); }
  const realShell = life.debug.shell; life.debug.shell = () => {}; // dopady střel řídí reel (čas videa), ne setTimeout v tank-routes
  const legAt = (k, kind, pred = () => true) => { let st = 0; for (const l of k.legs) { if (l.kind === kind && pred(l)) return [l, st]; st += l.ms; } return [k.legs[0], 0]; };
  const smooth = (u) => u * u * (3 - 2 * u);
  const unsmooth = (e) => { let a = 0, b = 1; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (smooth(m) < e) a = m; else b = m; } return (a + b) / 2; };
  // fáze tanku: jízda k bodu palby (y z → do) nebo stání v bodě palby
  const tankAt = (k, t, y) => {
    const [fl, fs] = legAt(k, 'fire');
    let ph = fs + 900;
    if (y != null) { const [dl, ds] = legAt(k, 'drive', (l) => l.b[0] === fl.a[0] && l.b[1] === fl.a[1]); ph = ds + unsmooth(clamp01((y - dl.a[1]) / (dl.b[1] - dl.a[1]))) * dl.ms; ph = Math.min(ph, fs - 1); }
    k.t0 = ph - t * 1000;
  };
  const yH = kH ? laneOf(kH)[1] : hRef.y + 70, yC = kC ? laneOf(kC)[1] : cRef.y - 70, xT = kH ? laneOf(kH)[0] : hRef.x, xC = kC ? laneOf(kC)[0] : cRef.x;
  const done = new Set(); let lastT = -1;
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
    <div id="f37-heg" class="f37" style="left:6%;right:6%;top:21%"><div class="card">3 EISENWURMS<small>HEGEMONY DEPOT · 8 MEN EACH</small></div></div>
    <div id="f37-con" class="f37" style="left:6%;right:6%;top:21%"><div class="card" style="border-color:#c9c26a">5 ALDERS<small>CONCORD DEPOT · 2 MEN EACH</small></div></div>
    <div id="f37-crew" class="f37" style="left:6%;right:6%;top:21%"><div class="big">CREWS<br>WANTED</div></div>
    <div id="f37-fell" class="f37" style="left:6%;right:6%;top:37%"><div class="cap">FELL TODAY: <span id="f37-sum">0</span></div><div class="row"><div class="col" style="color:#8a9295"><b id="f37-h">0</b><small>HEGEMONY</small></div><div class="col" style="color:#8c8a5c"><b id="f37-c">0</b><small>CONCORD</small></div></div></div>
    <div id="f37-frames" class="f37"><div style="position:absolute;left:0;right:0;top:30%"><div class="cap">PATRON FRAMES</div><div class="fr" id="f37-fr"></div><div class="sm">for every patron of the front</div></div></div>
    <div id="f37-hold" class="f37 hold" style="left:6%;right:6%;top:19%"><div class="cap">ON THE LINE: <span id="f37-hsum">0</span></div><div class="row"><div class="col" style="color:#8a9295"><b id="f37-hh">0</b><small>HEGEMONY</small></div><div class="col" style="color:#8c8a5c"><b id="f37-hc">0</b><small>CONCORD</small></div></div></div>
    <div id="f37-cta" class="f37" style="top:21%;left:6%;right:6%"><div class="big">TANK<br>SEATS</div><div class="sm">comment TANK + your side<br>crews drawn tomorrow</div></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  const paint = fxLayers(root);
  const day = dayTitle(root);
  const $ = (s) => root.querySelector(s);
  const game = document.querySelector('canvas');
  const num = (sel, v, t, a, d = 0.8) => { $(sel).textContent = Math.round(v * easeOut(clamp01((t - a) / d))); };
  const win = (t, a, b) => Math.min(ease(clamp01((t - a) / 0.25)), clamp01((b - t) / 0.2));
  const u = (t, a, b) => ease(clamp01((t - a) / (b - a)));

  // rámečky patronů: 4 stupně (1 / 3 / 6 / 12 měsíců) kolem portrétu vojáka ze hry; postupně se rozsvítí
  const portrait = await imgOf(`${ASSETS}/soldiers/hegemony_south.png`), portrait2 = await imgOf(`${ASSETS}/soldiers/concord_south.png`);
  const frs = [1, 2, 3, 4].map((t) => {
    const d = document.createElement('div'); const c = document.createElement('canvas'); c.width = 44; c.height = 44;
    const g = c.getContext('2d'); drawTierFrame(g, t); g.fillStyle = '#2b2722'; g.fillRect(6, 6, 32, 32); const im = t % 2 ? portrait : portrait2; if (im) g.drawImage(im, 6, 6);
    d.appendChild(c); d.insertAdjacentHTML('beforeend', ['1 MONTH', '3 MONTHS', '6 MONTHS', '12 MONTHS'][t - 1]); $('#f37-fr').appendChild(d); return d;
  });

  const rollY = (t) => yH - 200 + 200 * clamp01((t - tt.roll + 0.15) / (tt.fireh - tt.roll - 0.1));
  const alderY = (t) => yC + 190 - 190 * clamp01((t - tt.alder + 0.15) / 2.5);
  function frame(t) {
    const f = fx(t);
    if (TR && kH && kC) {
      if (t < lastT) done.clear(); lastT = t;
      if (t < tt.roll - 0.1) tankAt(kH, t); else if (t < tt.fireh) tankAt(kH, t, rollY(t)); else tankAt(kH, t);
      if (t < tt.alder - 0.1) tankAt(kC, t); else if (t < tt.alder + 2.4) tankAt(kC, t, alderY(t)); else tankAt(kC, t);
      for (const k of [kH, kC]) { if (k.shotAt > t * 1000) k.shotAt = -1e9; k.nextShot = 1e15; }
      SHOTS.forEach((q, i) => {
        const k = q.f ? kC : kH;
        if (t >= q.at && t < q.at + 0.08 && !done.has('s' + i)) { done.add('s' + i); k.nextShot = -1; }
        if (t >= q.hit && t < q.hit + 0.08 && !done.has('h' + i)) { done.add('h' + i); const hx = (q.f ? xT : xC) + ((i * 53) % 120) - 60; realShell(hx, q.f ? hRef.y + 8 : cRef.y + 4, true); }
      });
    }
    // kamera: depo Hegemonie (titulek a věta heg, pomalý najezd) → depo Concordu → zblízka první Eisenwurm → první linie → přejezd H → C → mezi liniemi
    let x, y, z;
    if (t < tt.con) { x = dH.x - 60; y = dH.y - 14; z = 2.6 + 0.8 * u(t, 0, tt.con); }
    else if (t < tt.crew) { x = dC.x - 70; y = dC.y - 10; z = 3 + 0.4 * u(t, tt.con, tt.crew); }
    else if (t < tt.roll) { x = dH.x - 90 + 10 * u(t, tt.crew, tt.roll); y = dH.y - 30; z = 4.6; }
    else if (t < tt.fireh) { x = xT; y = rollY(t) + 30; z = 2.6; }
    else if (t < tt.alder) { const k = u(t, tt.fireh + 0.5, tt.fireh + 1.6); x = xT; y = yH + 30 + (yC + 20 - yH - 30) * k; z = 2.6 - 0.4 * k; }
    else if (t < tt.fell) { x = xC; y = alderY(t) - 30; z = 2.6; }
    else if (t < tt.frame) { const k = u(t, tt.fell + 1.9, tt.fell + 2.9); x = xT + (xC - xT) * k; y = yH + 110 + (yC - 110 - yH - 110) * k; z = 2; }
    else if (t < tt.hold) { x = hRef.x - 60; y = hRef.y - 14; z = 3; }
    else if (t < tt.cta) { const k = u(t, tt.hold + 0.4, tt.cta - 0.3); x = hRef.x - 20 + (cRef.x - hRef.x) * k; y = hRef.y - 14 + (cRef.y - hRef.y) * k; z = 3; }
    else { x = dH.x - 60; y = dH.y - 14; z = 3.2; }
    cam.set(x, y, z);
    const dim = t > END - 1.1 ? 0.5 * clamp01((t - END + 1.1) / 0.3) : 0;
    if (game) game.style.filter = `sepia(0.15) brightness(${(0.95 - dim).toFixed(2)}) contrast(1.06) saturate(0.9)`;
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    day(t, { n: D.label, sub: 'THE TANKS ARE READY', from: 0.2, to: tt.heg - 0.1, subAt: 1.0 });
    $('#f37-heg').style.opacity = win(t, tt.heg + 0.1, tt.con - 0.15);
    $('#f37-con').style.opacity = win(t, tt.con + 0.2, tt.crew - 0.15);
    slam($('#f37-crew'), t, tt.crew + 0.1, tt.roll - 0.15, 1.2, 0);
    slam($('#f37-fell'), t, tt.fell + 0.2, tt.frame - 0.15, 1.2, 0);
    num('#f37-h', D.fell[0], t, tt.fell + 0.5); num('#f37-c', D.fell[1], t, tt.fell + 0.5); num('#f37-sum', D.fell[0] + D.fell[1], t, tt.fell + 0.5);
    $('#f37-frames').style.opacity = t >= tt.frame && t < tt.hold - 0.05 ? 1 : 0;
    frs.forEach((d, i) => { const a = tt.frame + 0.4 + i * 0.45; d.style.opacity = t >= a ? 1 : 0.15; d.style.transform = `scale(${t >= a ? 1 + 0.15 * clamp01(1 - (t - a) / 0.2) : 1})`; });
    slam($('#f37-hold'), t, tt.hold + 0.2, tt.cta - 0.15, 1.2, 0);
    num('#f37-hh', D.strength[0], t, tt.hold + 0.5); num('#f37-hc', D.strength[1], t, tt.hold + 0.5); num('#f37-hsum', D.strength[0] + D.strength[1], t, tt.hold + 0.5);
    slam($('#f37-cta'), t, tt.cta + 0.1, END - 1.1, 1.2, 0);
    const logo = t >= END - 1.1, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.1) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>AND</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  // tank je vidět až od své scény (Eisenwurm od „roll“, Alder od „alder“); update v tank-routes jinak nastaví viditelnost sám
  window.__reelPost = (t) => {
    if (!TR || !kH || !kC) return;
    for (const [k, a] of [[kH, tt.roll - 0.1], [kC, tt.alder - 0.1]]) { const v = t >= a; k.body.visible = k.shadow.visible = v; k.mech.forEach((m) => (m.visible = false)); }
  };
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
