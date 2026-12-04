// Akviziční trial reel D (4. 12. 2026): „I gave 2,500 strangers a gun. They gave me a war.“ (~35 s, smyčka, energický hlas).
// Háček nad hořící frontou → komentář = voják (@you) → karta vojáka se psem (dlouho) → noční raid (cinema-storm) → drátaři (cinema-wire)
// → pouštní horizont jihu (nová kresba v kódu, 90×160 ×12) → noviny ve 13:00 → výzva. /?reel=trialD&vacant=700 (jen vývojový server).
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, camPath, subtitles, transitions, fxLayers, slam, clamp01, win, typed, easeOut, tagAt } from './reel-kit.js';
import script from '../../marketing/reels/trialD.script.json';
import { makeStormScenes } from './cinema-storm.js';
import { makeWireScenes } from './cinema-wire.js';
import dogA from '../../art/cine/dog_jackrussell_sit.png';
import { shareCard } from './share.js';

const files = import.meta.glob('../../marketing/reels/trialD.vo.json', { eager: true, import: 'default' });

const CSS = `${BASE}${FX_CSS}
#td-top { left: 4%; right: 4%; top: 13%; text-align: center; font-family: 'Silkscreen', monospace; font-size: 48px; line-height: 1.07; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; }
#td-top b { color: #d98f3f; font-weight: 400; }
#td-t2 { left: 4%; right: 4%; top: 34%; text-align: center; font-family: 'Silkscreen', monospace; font-size: 66px; line-height: 1.02; color: #c8553d; text-shadow: 6px 6px 0 #0e0d0c; opacity: 0; }
#td-dead { left: 6%; right: 6%; top: 62%; text-align: center; background: rgba(14,13,12,0.9); border: 4px solid #a33b2b; padding: 10px 6px; opacity: 0; font-family: 'Silkscreen', monospace; }
#td-dead b { display: block; font-size: 92px; font-weight: 400; line-height: 1; color: #c8553d; } #td-dead span { font-size: 24px; color: #e3d9c3; letter-spacing: 0.08em; }
.td-art { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; object-fit: cover; opacity: 0; }
#rw-cine { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; object-fit: cover; opacity: 0; }
.td-tag { position: absolute; transform: translate(-50%, -100%); font-family: 'Silkscreen', monospace; font-size: 26px; padding: 6px 12px; background: rgba(14,13,12,0.92); border: 3px solid #d98f3f; white-space: nowrap; color: #e3d9c3; opacity: 0; text-align: center; }
.td-tag small { display: block; font-family: 'VT323', monospace; font-size: 26px; color: #c9b99a; }
#td-bub { left: 50%; top: 38%; width: 74%; transform: translate(-50%, 0); background: #f4f1ea; color: #111; border-radius: 22px; padding: 16px 20px; font-family: Arial, Helvetica, sans-serif; box-shadow: 0 8px 0 rgba(0,0,0,0.4); opacity: 0; }
#td-bub .u { font-size: 24px; font-weight: 700; } #td-bub .u span { font-weight: 400; color: #777; margin-left: 8px; }
#td-bub .c { font-size: 40px; font-weight: 700; margin-top: 4px; min-height: 46px; letter-spacing: 0.02em; }
#td-card { position: absolute; left: 7%; right: 7%; top: 8%; background: #e3d9c3; border: 5px solid #0e0d0c; box-shadow: 8px 8px 0 #0e0d0c; padding: 16px 18px; opacity: 0; color: #2b2722; font-family: 'VT323', monospace; }
#td-card .hd { font-family: 'Silkscreen', monospace; font-size: 18px; color: #7e3b2a; border-bottom: 2px solid #857a68; padding-bottom: 6px; margin-bottom: 10px; display: flex; justify-content: space-between; }
#td-card .row { display: flex; gap: 16px; align-items: center; }
#td-card .nm { font-family: 'Silkscreen', monospace; font-size: 28px; line-height: 1.05; } #td-card .ln { font-size: 30px; line-height: 1.05; margin-top: 4px; }
#td-card .star { color: #b5402c; } #td-card img { width: 150px; height: 150px; image-rendering: pixelated; object-fit: contain; background: #cdbf9f; border: 3px solid #857a68; flex: none; }
#td-card .ft { margin-top: 10px; border-top: 2px solid #857a68; padding-top: 6px; font-family: 'Silkscreen', monospace; font-size: 16px; color: #7e3b2a; }
.td-lbl { position: absolute; left: 0; right: 0; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; }
#td-l1 { top: 60%; font-size: 52px; line-height: 1.05; } #td-l1 b { color: #d98f3f; font-weight: 400; display: block; }
#td-south { top: 9%; font-size: 40px; line-height: 1.1; } #td-south small { display: block; font-family: 'VT323', monospace; font-size: 36px; color: #f0c98c; margin-top: 8px; }
#td-news { left: 8%; right: 8%; top: 20%; background: #e8dfc8; color: #1c1a17; padding: 14px 16px; border: 4px solid #1c1a17; box-shadow: 8px 8px 0 rgba(0,0,0,0.5); opacity: 0; }
#td-news .mh { font-family: 'Silkscreen', monospace; font-size: 30px; text-align: center; border-bottom: 3px double #1c1a17; padding-bottom: 6px; }
#td-news .ln { font-family: 'VT323', monospace; font-size: 36px; margin-top: 8px; line-height: 1.05; } #td-news .ln b { color: #8c2a1e; font-weight: 400; }
#td-cta { left: 6%; right: 6%; top: 60%; text-align: center; background: rgba(14,13,12,0.94); border: 4px solid #d98f3f; padding: 14px; opacity: 0; }
#td-cta .big { font-family: 'Silkscreen', monospace; font-size: 36px; color: #d98f3f; line-height: 1.15; } #td-cta .sm { font-family: 'VT323', monospace; font-size: 30px; color: #e3d9c3; margin-top: 6px; }
#td-share { position: absolute; left: 50%; top: 45%; height: 72%; aspect-ratio: 9 / 16; transform: translate(-50%, -50%) rotate(-2deg); border: 6px solid #0e0d0c; box-shadow: 12px 12px 0 rgba(0,0,0,0.55); opacity: 0; background: #1c1a17; }
#td-share img { width: 100%; height: 100%; display: block; image-rendering: pixelated; }
#td-share b { position: absolute; left: 50%; bottom: -34px; transform: translateX(-50%); font-family: 'Silkscreen', monospace; font-size: 26px; color: #e3d9c3; text-shadow: 3px 3px 0 #0e0d0c; white-space: nowrap; }
#td-flash { inset: 0; background: #fff6dc; opacity: 0; }
`;

// pouštní horizont jihu: nová kresba v kódu, 90×160, paleta písku a soumraku, dithering, vlající praporky (Kharsun vlevo, Zahran vpravo)
function makeSouth() {
  const W = 90, H = 160;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'td-art'; cv.id = 'td-south-art';
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const mix = (cols, v, x, y) => { const f = v * (cols.length - 1), i = Math.min(cols.length - 2, Math.floor(f)); return (f - i) * 16 > bayer[y & 3][x & 3] ? cols[i + 1] : cols[i]; };
  const SKY = ['#1d2145', '#3a2d55', '#7a3b4a', '#c0643a', '#e89a46', '#f5cf78'];
  const D1 = ['#c98f4c', '#d9a35a', '#e8bd72'], D2 = ['#a9743d', '#bd8848', '#cf9d58'], D3 = ['#7e5530', '#93653a', '#a8763f'];
  const hash = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };
  const flag = (x, y, col, mark, t, ph) => {
    px('#2b1f18', x, y, 1, 22);
    for (let u = 0; u < 12; u++) for (let v = 0; v < 8; v++) px(v === 0 || v === 7 ? '#2b1f18' : col, x + 1 + u, y + v + Math.round(Math.sin(t * 5 + u * 0.6 + ph) * (u / 8)), 1, 1);
    mark(x, y);
  };
  return {
    canvas: cv,
    draw(t) {
      g.clearRect(0, 0, W, H);
      for (let y = 0; y < 78; y++) for (let x = 0; x < W; x++) px(mix(SKY, Math.min(0.999, y / 78), x, y), x, y);
      for (let k = 0; k < 40; k++) if (hash(k, 3) > 0.2) px('#f0e8d0', hash(k, 1) * W, hash(k, 2) * 26, 1, 1);          // první hvězdy
      const pulse = Math.round(Math.sin(t * 1.2));                                                                        // slunce klesá k dunám
      const sy = 60 + t * 1.2;
      for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) if (x * x + y * y <= 81 + pulse * 6) px(y < -3 ? '#f7dc8a' : '#e0553a', 62 + x, sy + y);
      const dune = (y0, amp, ph, cols, sp) => { for (let x = 0; x < W; x++) { const yt = Math.round(y0 + Math.sin(x * 0.07 + ph + t * sp) * amp + Math.sin(x * 0.19 + ph * 2) * (amp / 3)); for (let y = yt; y < H; y++) px(mix(cols, Math.min(0.999, (y - yt) / 14), x, y), x, y); } };
      dune(76, 3, 0.4, D1, 0.00);
      dune(88, 4, 2.1, D2, 0.00);
      // praporky na hřebenu: Kharsun vlevo (písková s rudým kotoučem), Zahran vpravo (modrozelená se zlatým pruhem)
      flag(14, 62, '#c8a84a', (x, y) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (a * a + b * b <= 2) px('#c0392b', x + 6 + a, y + 3 + b); }, t, 0);
      flag(70, 66, '#1f6f6a', (x, y) => { px('#e8c25a', x + 2, y + 3, 9, 2); }, t, 1.7);
      dune(104, 5, 4.0, D3, 0.00);
      // karavana: tři malé siluety jdou po hřebenu zleva doprava
      for (let k = 0; k < 3; k++) { const cx = ((t * 6 + k * 14) % (W + 30)) - 15, cy = 100 - Math.round(Math.sin(cx * 0.07 + 4) * 1.5); px('#2a1a14', cx, cy - 7, 3, 7); px('#2a1a14', cx - 1, cy - 4, 5, 1); px('#2a1a14', cx + 1, cy - 9, 1, 2); }
      // prach a žár nad dunami
      for (let k = 0; k < 26; k++) { const x = (hash(k, 7) * W + t * (6 + hash(k, 8) * 8)) % W, y = 100 + hash(k, 9) * 50 - ((t * 5 + k * 9) % 12); px('#f0cf8c', x, y, 1, 1); }
      for (let y = 0; y < H; y++) if (y % 2) for (let x = 0; x < W; x += 2) { const f = (y - 100) / 60; if (f > 0 && hash(x, y + Math.floor(t * 3)) > 0.97) px('#fff0c0', x, y); }
      // vinětace
      const gr = g.createRadialGradient(W / 2, H * 0.55, W * 0.35, W / 2, H * 0.55, W * 0.95); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(10,6,16,0.45)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    },
  };
}

export async function startTrialDReel({ cam, life, map, theme, soldiers, tex, anims }) {
  const roster = await fetch('/data/roster.json').then((r) => r.json()).catch(() => null);
  let vo = files['../../marketing/reels/trialD.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 1.6;
  }
  const C = cues(vo);
  const END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map(([, , k]) => [k, C.at(k)]));
  const T = map.tile;
  const real = soldiers.filter((s) => !s.vacant && s.handle);
  const N = real.length;
  const fallen = roster?.fallen ? roster.fallen[0] + roster.fallen[1] : 0;
  const nTxt = N >= 1000 ? `${(Math.floor(N / 500) * 500).toLocaleString('en-US')}` : String(N);
  const front = (f) => soldiers.filter((s) => s.faction === f && s.slot?.line === 'front').sort((a, b) => a.x - b.x);
  const fC = front(1), mC = fC[Math.floor(fC.length / 2)] || real[0];
  const mid = ((map.front[0] + map.front[1]) / 2) * T;
  const you = fC.filter((s) => s.vacant).sort((a, b) => Math.abs(a.x - mC.x) - Math.abs(b.x - mC.x))[0] || mC;
  const SPAWN = tt.spawn + 0.5;
  // skutečný obrázek „I ENLISTED“, který hra dává hráči ke sdílení do story (bez psa: pes už byl na kartě)
  const who = real.find((q) => q.faction === 1 && !q.dog && q.medals?.includes?.('first-wave') && q.name) || real.find((q) => q.faction === 1 && !q.dog && q.name) || mC;
  let shareUrl = '';
  try {
    const role = theme.archetypes.find((a) => a.id === who.archetype) || { name: 'Rifleman' };
    const blob = await shareCard({ s: { ...who, archetype: role, medals: who.medals || [] }, rec: null, theme, tex: tex[theme.factions[who.faction].sprite] });
    shareUrl = URL.createObjectURL(blob);
  } catch (e) { console.warn('share image', e); }
  const mace = soldiers.find((s) => s.handle === 'monty.mace') || mC;
  const CARDS = [
    [tt.real + 0.15, tt.share - 0.1, dogA, 'CYRIL MACE', ['Courier · Concord', 'War Bonds ribbon', 'Field Post'], 'Trench Dog: Skipper, Jack Russell terrier', mace],
  ];
  const hk = tt.spawn;
  const K = [[0, mC.x, mC.y - 50, 3.0], [hk * 0.33 - 0.01, mC.x + 40, mC.y - 50, 3.3],
    [hk * 0.33, mC.x - 260, mC.y - 50, 2.6, 'cut'], [hk * 0.66 - 0.01, mC.x - 200, mC.y - 50, 2.9],
    [hk * 0.66, mC.x + 230, mC.y - 50, 2.8, 'cut'], [hk - 0.01, mC.x + 270, mC.y - 50, 3.1]];
  K.push([tt.spawn, you.x, you.y - 36, 4.6, 'cut'], [SPAWN + 1.0, you.x, you.y - 36, 4.9]);
  K.push([CARDS[0][0], mace.x, mace.y - 14, 5.4, 'cut'], [tt.share - 0.01, mace.x + 8, mace.y - 14, 5.8]);
  K.push([tt.share, mC.x, mC.y - 50, 2.4, 'cut'], [tt.raid - 0.01, mC.x + 60, mC.y - 50, 2.6]);
  K.push([tt.raid, mC.x, mC.y - 40, 2.0, 'cut'], [tt.news - 0.01, mC.x + 40, mC.y - 40, 2.1], [tt.news, mC.x - 30, mC.y - 40, 2.0, 'cut'], [END, mC.x + 60, mC.y - 40, 2.2]);
  const camAt = camPath(K);
  const sub = subtitles(vo);
  const fx = transitions([[tt.spawn * 0.33, 'flash'], [tt.spawn * 0.66, 'flash'], [tt.spawn, 'whip'], [tt.real, 'whip'], [tt.share, 'whip'], [tt.raid, 'black', 0.35], [tt.wire, 'whip'], [tt.south, 'black', 0.4], [tt.news, 'whip'], [tt.cta, 'flash']]);
  const booms = [[0.05, mC.x + 30, mC.y - 70, true], [0.55, mC.x - 90, mC.y - 110, false], [1.0, mC.x + 120, mC.y - 40, true], [1.6, mC.x - 40, mC.y - 140, false], [2.2, mC.x + 60, mC.y - 100, true], [3.0, mC.x - 20, mC.y - 90, true], [3.6, mC.x + 90, mC.y - 120, false], [4.2, mC.x - 70, mC.y - 60, true]];
  const base = real.filter((s) => s.slot?.line === 'front' && Math.abs(s.x - mC.x) < 160).slice(0, 8);
  const shots = [...base.map((s, i) => [0.1 + i * 0.3, s]), ...base.map((s, i) => [tt.news + 0.3 + i * 0.35, s]), ...base.map((s, i) => [tt.share + 0.2 + i * 0.4, s])].sort((a, b) => a[0] - b[0]);
  for (let k = 0; k < 5; k++) booms.push([tt.news + 0.4 + k * 0.8, mC.x + (k % 2 ? 70 : -70), mC.y - 80 - k * 8, k % 2 === 0]);
  booms.sort((a, b) => a[0] - b[0]);
  const SFX = [[SPAWN - 0.4, 'type', 0], [SPAWN, 'stamp', 0], [tt.real, 'drum', 0], [tt.raid, 'drum', 0], [tt.wire + 0.6, 'stamp', 0], [tt.south, 'bell', 0], [tt.cta, 'drum', 0], [END - 0.8, 'end', 0]];
  for (const [t0] of shots) SFX.push([+t0.toFixed(2), 'shoot', 0]);
  for (const [t0, , , big] of booms) SFX.push([+t0.toFixed(2), 'shell', big ? 1 : 0]);

  document.body.classList.add('reel');
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);
  const root = document.createElement('div');
  root.id = 'rd';
  root.innerHTML = `
    <div id="td-flash"></div>
    <div id="td-top">I GAVE <b>${nTxt} STRANGERS</b><br>A GUN.</div>
    <div id="td-t2">THEY GAVE<br>ME A WAR.</div>
    <div id="td-dead"><b>0</b><span>SOLDIERS HAVE FALLEN</span></div>
    <div id="td-bub"><div class="u">@you<span>now</span></div><div class="c"></div></div>
    <div id="td-you" class="td-tag">@YOU<small>Concord rifleman · just enlisted</small></div>
    <div id="td-card"></div>
    <div id="td-share"><img src="${shareUrl}" alt=""><b>SHARE YOUR SOLDIER</b></div>
    <div id="td-l1" class="td-lbl">NIGHT RAID<b>comment RAID</b></div>
    <div id="td-l2" class="td-lbl">WIRING PARTY</div>
    <div id="td-south" class="td-lbl">THE SOUTH<small>Kharsun · Zahran</small></div>
    <div id="td-news"><div class="mh">TRENCH GAZETTE</div><div class="ln">1 PM, every day.<br>Who was hit. <b>Who fell.</b><br>Who held the line.</div></div>
    <div id="td-cta"><div class="big">COMMENT ONE WORD:<br>HEGEMONY OR CONCORD</div><div class="sm">free game · you're in within minutes</div></div>
    <div id="rd-sub"></div>
  `;
  document.body.appendChild(root);
  const storm = await makeStormScenes(tex, anims);
  storm.canvas.className = 'td-art'; storm.canvas.id = 'td-raid-art';
  const wire = makeWireScenes(tex, anims);
  const south = makeSouth();
  root.prepend(south.canvas); root.prepend(wire.canvas); root.prepend(storm.canvas);
  const paint = fxLayers(root);
  const $ = (s) => root.querySelector(s);
  const show = (sel, o) => { const el = $(sel); if (el) el.style.opacity = o; };
  const game = document.querySelector('canvas');
  let bi = 0, si = 0;

  function frame(t) {
    const f = fx(t);
    for (const q of soldiers) if (q.vacant && q.sprite && q.sprite.alpha < 1) { q.sprite.alpha = 1; q.sprite.tint = [0xffffff, 0xf0ece4, 0xe6e2da, 0xfff4e8][q.variant % 4]; } // žádní duchové
    if (you.sprite) you.sprite.visible = t >= SPAWN;
    const [x, y, z] = camAt(t);
    cam.set(x, y, z * (1 + 0.05 * f.punch));
    while (si < shots.length && shots[si][0] <= t) { life.debug.shoot([shots[si][1]]); si++; }
    while (bi < booms.length && booms[bi][0] <= t) { const [, bx, by0, big] = booms[bi]; life.debug.shell?.(bx, by0, big); bi++; }
    paint({ ...f, black: Math.max(f.black, t > END - 0.35 ? clamp01((t - END + 0.35) / 0.3) : 0) });
    // kreslené scény přes mapu: raid → drát → jih
    const inRaid = t >= tt.raid && t < tt.wire, inWire = t >= tt.wire && t < tt.south, inSouth = t >= tt.south && t < tt.news;
    if (inRaid) storm.draw('crawl', t - tt.raid + 5, false, false);
    if (inWire) wire.draw('stake', t - tt.wire, {});
    if (inSouth) south.draw(t - tt.south);
    storm.canvas.style.opacity = inRaid ? 1 : 0; wire.canvas.style.opacity = inWire ? 1 : 0; south.canvas.style.opacity = inSouth ? 1 : 0;
    if (game) game.style.visibility = inRaid || inWire || inSouth ? 'hidden' : '';
    slam($('#td-l1'), t, tt.raid + 0.2, tt.wire - 0.1, 1.3, -2);
    slam($('#td-l2'), t, tt.wire + 0.1, tt.south - 0.1, 1.3, -2);
    slam($('#td-south'), t, tt.south + 0.2, tt.news - 0.1, 1.3, -2);
    // háček
    const tp = $('#td-top');
    tp.style.opacity = t < tt.spawn ? 1 : 0;
    tp.style.transform = `scale(${1 + 0.12 * clamp01(1 - t / 0.25)})`;
    // háček: druhá rána („THEY GAVE ME A WAR.“) a počítadlo padlých
    const t2 = tt.spawn * 0.45;
    show('#td-t2', t >= t2 && t < tt.spawn ? 1 : 0);
    $('#td-t2').style.transform = `scale(${1 + 0.25 * clamp01(1 - (t - t2) / 0.22)})`;
    show('#td-dead', win(t, 0.25, tt.spawn - 0.05, 0.1));
    $('#td-dead b').textContent = Math.round(fallen * easeOut(clamp01((t - 0.25) / 1.6))).toLocaleString('en-US');
    // komentář → voják
    const bub = $('#td-bub');
    const drop = easeOut(clamp01((t - (SPAWN - 0.45)) / 0.45));
    bub.style.opacity = t >= tt.spawn && t < SPAWN ? 1 : 0;
    bub.style.transform = `translate(-50%, ${drop * 260}px) scale(${1 - drop * 0.6})`;
    $('#td-bub .c').textContent = typed('CONCORD', t, tt.spawn + 0.05, 16);
    $('#td-flash').style.opacity = Math.max(t >= SPAWN && t < SPAWN + 0.2 ? (1 - (t - SPAWN) / 0.2) * 0.8 : 0, t >= tt.cta && t < tt.cta + 0.2 ? (1 - (t - tt.cta) / 0.2) * 0.5 : 0);
    tagAt($('#td-you'), { x: you.x, y: you.y - 34 }, cam, win(t, SPAWN + 0.15, tt.real - 0.1, 0.15), 0);
    // karta vojáka se psem (dlouho, dva patroni po sobě)
    { const cd = CARDS.find((c) => t >= c[0] && t < c[1]), el = $('#td-card');
      if (cd) { if (el.dataset.k !== cd[3]) { el.dataset.k = cd[3]; el.innerHTML = `<div class="hd"><span>SOLDIER CARD</span><span>MUD &amp; IRON</span></div><div class="row"><img src="${cd[2]}" alt=""><div><div class="nm">${cd[3]}</div>${cd[4].map((l) => `<div class="ln">${l}</div>`).join('')}</div></div><div class="ft">${cd[5]} · support: mudandiron.app</div>`; } el.style.opacity = win(t, cd[0], cd[1], 0.12); } else el.style.opacity = 0; }
    show('#td-share', win(t, tt.share + 0.1, tt.raid - 0.1, 0.12));
    show('#td-news', win(t, tt.news + 0.2, tt.cta - 0.05, 0.12));
    slam($('#td-cta'), t, tt.cta, END - 0.2, 1.3, -3);
    const s = sub(t);
    const subEl = $('#rd-sub');
    if (s && t >= 0.3 && t >= tt.spawn - 0.05 && t < tt.cta) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '12%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }

  window.__reel = { seconds: END, sfx: SFX, frame, ready: true };
}
