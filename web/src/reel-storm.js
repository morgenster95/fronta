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
  // vlastní „herci“ v zákopu (uživatel 4. 12.: ne skuteční vojáci z fronty); skuteční v okolí se po dobu scény schovají, herci koukají správným směrem
  const pp = (o) => fight.puppet(o);
  const dj = tt.home - tt.jump, j1 = tt.jump, j2 = tt.jump + dj / 3, j3 = tt.jump + (2 * dj) / 3;
  const SX = row[0].x + 30, SY = row[0].y;
  const H = (x, keys, from, to) => pp({ x, y: SY, from, to, keys });
  const SX_ = 0;
  // A) lopatka v zákopu; vedle Concord střílí na sever, od drátu střílí raider na jih
  const dA = { x: SX, y: SY, faction: 1, sprite: null };
  const R1 = fight.scene({ at: j1, defender: dA, side: 0, end: j2 });
  H(SX + 30, [{ t0: j1, key: 'concord', anim: 'fire', dir: 'north', fps: 7, loop: true }, { t0: j1 + 2.3, key: 'concord', anim: 'die', dir: 'north', fps: 8 }], j1, j2);
  H(SX - 28, [{ t0: j1, key: 'concord', anim: 'fire', dir: 'north', fps: 7, loop: true }], j1, j2);
  pp({ x: SX + 14, y: SY - 46, from: j1, to: j2, keys: [{ t0: j1, key: 'hegemony', anim: 'fire', dir: 'south', fps: 8, loop: true }] });
  // B) přestřelka přes okraj zákopu: dva raideři venku (střílí na jih), dva obránci v zákopu (střílí na sever)
  const col = (key, dir, x, y, keys, from, to) => pp({ x, y, from, to, keys: [{ t0: from, key, anim: 'fire', dir, fps: 8, loop: true }, ...keys] });
  col('hegemony', 'south', SX - 22, SY - 44, [{ t0: j2 + 2.3, key: 'hegemony', anim: 'fall', dir: 'south', fps: 8 }], j2, j3);
  col('hegemony', 'south', SX + 8, SY - 52, [], j2, j3);
  col('concord', 'north', SX - 22, SY, [{ t0: j2 + 1.2, key: 'concord', anim: 'die', dir: 'north', fps: 8 }], j2, j3);
  col('concord', 'north', SX + 8, SY, [], j2, j3);
  // C) granát: raider venku hází na jih, tři Concordisté v zákopu se krčí a padnou
  pp({ x: SX, y: SY - 50, from: j3, to: tt.home, keys: [{ t0: j3, key: 'hegemony', anim: 'grenade', dir: 'south', fps: 8 }, { t0: j3 + 1.8, key: 'hegemony', dir: 'south' }] });
  for (const [dx, k] of [[-24, 'duck'], [0, 'fire'], [24, 'kneel']]) pp({ x: SX + dx, y: SY, from: j3, to: tt.home, keys: [{ t0: j3, key: 'concord', anim: k, dir: 'north', fps: 7, loop: k !== 'kneel' }, { t0: j3 + 1.7 + (dx + 24) / 160, key: 'concord', anim: 'die', dir: 'north', fps: 8 }] });
  const flashes = [R1?.hit, R1?.shot, j2 + 1.2, j3 + 1.7].filter(Boolean);
  const camAt = camPath([[0, SX, SY - 25, 6.0], [j2 - 0.01, SX + 4, SY - 25, 6.6], [j2, SX, SY - 25, 6.4, 'cut'], [j3 - 0.01, SX + 4, SY - 25, 6.8], [j3, SX - 4, SY - 25, 6.4, 'cut'], [END, SX, SY - 25, 6.8]]);
  const hid = [];
  const clearHide = () => { for (const o of hid) o.visible = true; hid.length = 0; };
  const hideNear = () => { for (const q of soldiers) { if (!q.sprite) continue; if (Math.abs(q.x - SX) < 90 && Math.abs(q.y - SY) < 60) { for (const o of [q.sprite, q.dogSprite]) if (o && o.visible) { o.visible = false; hid.push(o); } } } };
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
    clearHide(); const inShots = t >= tt.jump && t < tt.home; if (inShots) hideNear();
    fight.update(t);
    for (const q of soldiers) if (q.vacant && q.sprite && q.sprite.alpha < 1) q.sprite.alpha = 1;
    const [cx, cy, cz] = camAt(Math.min(Math.max(t, tt.jump), tt.home - 0.01));
    cam.set(cx, cy, cz * (1 + 0.03 * f.punch));
    const map_ = inShots;
    show('#st-night', map_ ? 1 : 0); show('#st-flare', map_ ? 0.5 + Math.sin(t * 11) * 0.08 : 0);
    const fl = flashes.find((q) => t >= q && t < q + 0.12); show('#st-flash', fl != null ? 0.5 * (1 - (t - fl) / 0.12) : 0);
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    if (!inShots) sc.draw(t < tt.jump ? 'crawl' : t < tt.three ? 'home' : 'patches', t < tt.jump ? t : t < tt.three ? t - tt.home : t - tt.three);
    show('#st-art', inShots ? 0 : 1);
    slam($('#st-rule'), t, tt.three + 0.2, tt.storm - 0.1, 1.2, -2);
    slam($('#st-name'), t, tt.storm + 0.05, tt.cta - 0.2, 1.4, -2);
    slam($('#st-h'), t, tt.storm + 0.5, tt.cta - 0.2, 1.2, 0);
    slam($('#st-c'), t, tt.storm + 0.8, tt.cta - 0.2, 1.2, 0);
    slam($('#st-cta'), t, tt.cta + 0.2, END - 1.3, 1.25, -2);
    const logo = t >= END - 1.3, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.3) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>&amp;</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = t < tt.three ? 'auto' : '17%'; if (t < tt.three) subEl.style.top = '9%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
