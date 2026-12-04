// Reel STORM (4. 12. 2026): výzva RAID + představení Storm Platoon (nášivky obou stran). Žádný Day reel, bez titulku dne.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, camPath, subtitles, transitions, fxLayers, slam, clamp01 } from './reel-kit.js';
import { makeFight } from './fight-fx.js';
import { makeStormScenes } from './cinema-storm.js';
import script from '../../marketing/reels/storm.script.json';

const files = import.meta.glob('../../marketing/reels/storm.vo.json', { eager: true, import: 'default' });

const CSS = `${BASE}${FX_CSS}
#st-night { position: absolute; inset: 0; background: rgba(40,46,90,0.42); mix-blend-mode: multiply; }
#st-flare { position: absolute; inset: 0; background: radial-gradient(circle at 62% 10%, rgba(255,246,220,0.55) 0, rgba(255,246,220,0.2) 25%, rgba(0,0,0,0) 60%); mix-blend-mode: screen; }
#st-flash { position: absolute; inset: 0; background: #fff6dc; opacity: 0; }
#st-art { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; object-fit: cover; opacity: 0; }
.st-lbl { position: absolute; left: 0; right: 0; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; }
#st-name { top: 9%; font-size: 64px; line-height: 1.05; } #st-name b { display: block; font-weight: 400; color: #d98f3f; }
#st-h { top: 39%; font-size: 30px; color: #a9b4b8; } #st-c { top: 72%; font-size: 30px; color: #c9c26a; }
#st-rule { top: 12%; font-size: 40px; color: #c8553d; line-height: 1.1; } #st-rule small { display: block; font-family: 'VT323', monospace; font-size: 38px; color: #c9b99a; margin-top: 8px; }
#st-cta { position: absolute; left: 6%; right: 6%; top: 19%; text-align: center; background: rgba(14,13,12,0.95); border: 4px solid #c8553d; padding: 16px; opacity: 0; }
#st-cta .big { font-family: 'Silkscreen', monospace; font-size: 54px; color: #e3d9c3; line-height: 1.1; } #st-cta .big b { color: #c8553d; font-weight: 400; }
#st-cta .sm { font-family: 'VT323', monospace; font-size: 32px; color: #e3d9c3; margin-top: 8px; }
#st-cta .url { font-family: 'Silkscreen', monospace; font-size: 24px; color: #e3d9c3; margin-top: 10px; border-top: 2px solid #524a3f; padding-top: 10px; }
`;

export async function startStormReel({ cam, life, map, soldiers, tex, anims }) {
  let vo = files['../../marketing/reels/storm.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo);
  const END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sc = await makeStormScenes(tex, anims);
  // ---- scény přímo na mapě hry: skutečné zákopy, drát, krátery, sousední vojáci (Hegemonie na severu, Concord na jihu) ----
  const T = map.tile;
  const mid = ((map.front[0] + map.front[1]) / 2) * T;
  const front = (f) => soldiers.filter((q) => q.faction === f && q.slot?.line === 'front' && !q.vacant).sort((a, b) => a.x - b.x);
  const fH = front(0), fC = front(1);
  const pbs = window.__front?.orderFx?.pillboxes || [];
  const clear = (q) => !pbs.some((p) => Math.abs(p.s.x - q.x) < 100 && Math.abs(p.s.y - q.y) < 70);
  const pick = (list, from) => { for (let i = from; i < list.length - 8; i++) if (clear(list[i]) && clear(list[i + 3]) && Math.abs(list[i + 3].x - list[i].x) < 120) return i; return from; };
  const iC0 = pick(fC, Math.floor(fC.length / 2));
  const fCall = soldiers.filter((q) => q.faction === 1 && q.slot?.line === 'front' && q.sprite);
  const row = fCall.filter((q) => Math.abs(q.y - fC[iC0].y) < 6 && Math.abs(q.x - fC[iC0].x) < 120).sort((a, b) => a.x - b.x); // sousedé v téže řadě zákopu
  console.log('storm yC', Math.round(fC[0].y), 'yH', Math.round(fH[0].y), 'mid', Math.round(mid)); console.log('storm row', row.length, row.map((q) => [Math.round(q.x), Math.round(q.y)]).join(' '));
  const iC = 0; while (row.length < 7) row.push(row[row.length - 1]);
  const fight = await makeFight({ anims, soldiers, tex });
  const X = row[iC].x, YC = row[iC].y;
  const dur = (a) => a;
  // 1) zem nikoho: plazí se obě strany proti sobě (každá k nepřátelskému zákopu)
  const crawl = (key, dir, x, y0, y1, from, to) => fight.puppet({ x, y: y0, from, to, keys: [{ t0: from, key, anim: 'crawl', dir, fps: 7, loop: true, move: [x, y1, (to - from) * 1.0] }] });
  const tA = 0, tB = tt.jump;
  [[-46, 0.0], [-10, 0.7], [30, 0.3]].forEach(([dx, d]) => crawl('hegemony', 'south', X + dx, mid - 90, YC - 60, tA + d, tB));
  [[-28, 0.4], [14, 0.0], [48, 0.9]].forEach(([dx, d]) => crawl('concord', 'north', X + dx, YC - 10, YC - 120, tA + d, tB));
  // 2) zákop: a) souboj lopatkou + odstřelovač, b) výstřel zblízka, c) granát
  const dj = tt.home - tt.jump, j1 = tt.jump, j2 = tt.jump + dj / 3, j3 = tt.jump + (2 * dj) / 3;
  const R1 = fight.scene({ at: j1, defender: row[iC], side: 0, shooter: row[iC + 1], end: j2 });
  const R1b = fight.scene({ at: j1, defender: row[iC + 3], side: 0, win: 'defender', delay: 0.4, end: j2 });
  const bx = row[iC + 2], by2 = bx.x, byy = bx.y;
  const pp = (o) => fight.puppet(o);
  pp({ x: by2 - 15, y: byy, from: j2, to: j3, hide: null, keys: [{ t0: j2, key: 'hegemony', dir: 'east' }, { t0: j2 + 0.6, key: 'hegemony', anim: 'fire', dir: 'east', fps: 9 }, { t0: j2 + 2.0, key: 'hegemony', dir: 'east' }] });
  pp({ x: by2, y: byy, from: j2, to: j3, hide: bx, keys: [{ t0: j2, key: 'concord', anim: 'kneel', dir: 'west', fps: 3 }, { t0: j2 + 0.7, key: 'concord', anim: 'die', dir: 'west', fps: 8 }] });
  const gx = row[iC + 4] || row[iC], gy = gx.y;
  pp({ x: gx.x - 34, y: gy + 2, from: j3, to: tt.home, keys: [{ t0: j3, key: 'hegemony', anim: 'crawl', dir: 'east', fps: 6, loop: true, move: [gx.x - 28, gy + 2, 0.5] }, { t0: j3 + 0.5, key: 'hegemony', anim: 'grenade', dir: 'east', fps: 8 }, { t0: j3 + 1.8, key: 'hegemony', dir: 'east' }] });
  pp({ x: gx.x, y: gy, from: j3, to: tt.home, hide: gx, keys: [{ t0: j3, key: 'concord', anim: 'fire', dir: 'south', fps: 7, loop: true }, { t0: j3 + 1.7, key: 'concord', anim: 'die', dir: 'west', fps: 8 }] });
  const flashes = [R1?.hit, R1?.shot, R1b?.hit, j2 + 0.65, j3 + 1.65].filter(Boolean);
  // 3) domů: raideři běží zpět zemí nikoho
  [[-30, 0.0], [4, 0.3], [34, 0.15]].forEach(([dx, d]) => fight.puppet({ x: X + dx, y: YC - 50, from: tt.home, to: tt.three, keys: [{ t0: tt.home + d, key: 'hegemony', anim: 'run', dir: 'north', fps: 9, loop: true, move: [X + dx, YC - 170, 3.0] }] }));
  const camAt = camPath([[0, X, YC - 95, 4.4], [tt.fear - 0.01, X + 10, YC - 90, 4.8], [tt.fear, X - 20, YC - 85, 5.2, 'cut'], [tt.jump - 0.01, X - 10, YC - 70, 5.5],
    [j1, X, row[iC].y - 40, 6.2, 'cut'], [j2 - 0.01, X + 4, row[iC].y - 40, 6.5],
    [j2, by2 - 6, byy - 38, 7.0, 'cut'], [j3 - 0.01, by2 - 4, byy - 38, 7.3],
    [j3, gx.x - 14, gy - 38, 6.8, 'cut'], [tt.home - 0.01, gx.x - 10, gy - 38, 7.0],
    [tt.home, X, YC - 100, 3.4, 'cut'], [tt.three, X, YC - 130, 3.6], [END, X, YC - 100, 3]]);
  const sub = subtitles(vo);
  const fx = transitions([[tt.fear, 'whip'], [tt.jump, 'black', 0.4], [j2, 'whip'], [j3, 'whip'], [tt.home, 'black', 0.4], [tt.three, 'black', 0.5], [tt.storm, 'flash'], [tt.cta, 'black', 0.5]].sort((a, b) => a[0] - b[0]));
  const SFX = [[R1?.hit || tt.jump + 1, 'stamp', 0], [R1?.shot || tt.jump + 2, 'shoot', 0], [j2 + 0.65, 'shoot', 0], [j3 + 1.65, 'drum', 0], [tt.storm, 'bell', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];

  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
    <div id="st-night"></div><div id="st-flare"></div><div id="st-flash"></div>
    <div id="st-name" class="st-lbl">STORM<b>PLATOON</b></div>
    <div id="st-h" class="st-lbl">HEGEMONY</div><div id="st-c" class="st-lbl">CONCORD</div>
    <div id="st-rule" class="st-lbl">3 NIGHT RAIDS<small>come back alive, three times</small></div>
    <div id="st-cta"><div class="big">COMMENT<br><b>RAID</b></div><div class="sm">your soldier goes over the top tonight</div><div class="url">mudandiron.app</div></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  sc.canvas.id = 'st-art'; root.prepend(sc.canvas);
  const paint = fxLayers(root);
  const $ = (s) => root.querySelector(s);
  const show = (sel, o) => { const el = $(sel); if (el) el.style.opacity = o; };

  function frame(t) {
    const f = fx(t);
    fight.update(t);
    for (const q of soldiers) if (q.vacant && q.sprite && q.sprite.alpha < 1) q.sprite.alpha = 1;
    const [cx, cy, cz] = camAt(Math.min(t, tt.three - 0.01));
    cam.set(cx, cy, cz * (1 + 0.03 * f.punch));
    const map_ = t < tt.three;
    show('#st-night', map_ ? 1 : 0); show('#st-flare', map_ ? 0.5 + Math.sin(t * 11) * 0.08 : 0);
    const fl = flashes.find((q) => t >= q && t < q + 0.12); show('#st-flash', fl != null ? 0.5 * (1 - (t - fl) / 0.12) : 0);
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    if (t >= tt.three) sc.draw('patches', t - tt.three);
    show('#st-art', t >= tt.three ? 1 : 0);
    slam($('#st-rule'), t, tt.three + 0.2, tt.storm - 0.1, 1.2, -2);
    slam($('#st-name'), t, tt.storm + 0.05, tt.cta - 0.2, 1.4, -2);
    slam($('#st-h'), t, tt.storm + 0.5, tt.cta - 0.2, 1.2, 0);
    slam($('#st-c'), t, tt.storm + 0.8, tt.cta - 0.2, 1.2, 0);
    slam($('#st-cta'), t, tt.cta + 0.2, END - 1.3, 1.25, -2);
    const logo = t >= END - 1.3, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.3) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>&amp;</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = t < tt.three ? 'auto' : '17%'; if (t < tt.three) subEl.style.top = '13%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
