// Trial Reel 1 (14. 12. 2026): „213 of my followers died yesterday“, 15 s, rada Instagramu. Vše na mapě hry, skuteční hráči ze soupisky.
// Čísla z novin (marketing/reels/trial1.data.json). Žádné vyznamenání (bojové medaile se nezveřejňují), bez dne a loga v 1. snímku.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, camPath, transitions, fxLayers, clamp01, easeOut, ease, slam, tagAt } from './reel-kit.js';
import { makeFight } from './fight-fx.js';
import script from '../../marketing/reels/trial1.script.json';
import D from '../../marketing/reels/trial1.data.json';

const files = import.meta.glob('../../marketing/reels/trial1.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
.t1 { position: absolute; left: 6%; right: 6%; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; }
.t1 .big { font-size: 50px; line-height: 1.12; background: rgba(14,13,12,0.9); border: 4px solid #c9c26a; color: #e3d9c3; padding: 16px 14px; }
.t1 .big b { color: #c9c26a; font-weight: 400; }
.t1 .cap { font-size: 38px; line-height: 1.15; background: rgba(14,13,12,0.88); display: inline-block; padding: 8px 16px; }
.t1 .sm { font-family: 'VT323', monospace; font-size: 34px; margin-top: 10px; }
.t1 .half { display: inline-block; width: 46%; padding: 22px 8px; font-size: 30px; background: rgba(14,13,12,0.9); border-bottom: 8px solid currentColor; }
.t1st { position: absolute; left: 0; right: 0; top: 30%; height: 330px; opacity: 0; }
.t1st canvas { position: absolute; width: 256px; height: 256px; image-rendering: pixelated; top: 20px; }
.t1st .ped { position: absolute; width: 190px; height: 26px; top: 252px; background: radial-gradient(ellipse at 50% 50%, rgba(14,13,12,0.85), rgba(14,13,12,0)); }
.t1st .fl { position: absolute; top: 300px; font-family: 'Silkscreen', monospace; font-size: 30px; letter-spacing: 0.08em; background: rgba(14,13,12,0.88); padding: 4px 10px; }
.t1tag { position: absolute; transform: translate(-50%, -100%); font-family: 'VT323', monospace; font-size: 34px; background: #e3d9c3; color: #0e0d0c; padding: 0 10px; border: 3px solid #0e0d0c; opacity: 0; white-space: nowrap; }
.t1tag.dead { text-decoration: line-through; text-decoration-color: #b0432f; text-decoration-thickness: 5px; }
.t1tag.you { background: #c9c26a; font-size: 42px; border-color: #0e0d0c; }
.t1cm { position: absolute; transform: translate(-50%, -100%); font-family: 'Silkscreen', monospace; font-size: 34px; background: #fff; color: #0e0d0c; padding: 8px 14px; border: 4px solid #0e0d0c; opacity: 0; white-space: nowrap; }
`;

export async function startTrial1Reel({ cam, life, map, soldiers, tex, anims }) {
  let vo = files['../../marketing/reels/trial1.vo.json'];
  if (!vo) {
    let c = 0;
    const at = { hook: 0.2, one: 5.4, m1: 8.7, m2: 10.5, m3: 11.9, m4: 13.3, gaz: 15.3, cta: 0 };
    vo = { lines: script.lines.map(([, text, id]) => { const s = Math.max(at[id], c), d = text.length / 15 + 0.2; c = s + d + 0.2; return [s, d, text, id]; }) };
    vo.seconds = c + 1.2;
  }
  const C = cues(vo), END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  tt.real = tt.hook + C.len('hook') + 0.15; // jména a věta „real person“ jen jako titulek, bez hlasu
  const sub = subtitles(vo);
  const fx = transitions([[tt.real - 0.1, 'whip'], [tt.one - 0.1, 'whip'], [tt.m1 - 0.05, 'whip'], [tt.m2 - 0.05, 'whip'], [tt.m3 - 0.05, 'whip'], [tt.m4 - 0.05, 'whip'], [tt.gaz - 0.1, 'black', 0.4], [tt.cta - 0.1, 'black', 0.4]]);
  const SFX = [[0.2, 'drum', 0], [tt.real, 'drum', 0], [tt.one, 'drum', 0], [tt.m1, 'drum', 0], [tt.m2, 'bell', 0], [tt.m3, 'drum', 0], [tt.m4, 'drum', 0], [tt.gaz, 'drum', 0], [tt.cta, 'drum', 0], [END - 1.2, 'end', 0]];
  const pos = (q) => (q?.sprite ? { x: q.sprite.x, y: q.sprite.y } : q);
  const fr = soldiers.filter((s) => !s.vacant && s.handle && s.slot?.line === 'front');
  const hs0 = fr.filter((s) => s.faction === 0 && s.y > 1000 && s.y < 1300), cs0 = fr.filter((s) => s.faction === 1 && s.y > 1300);
  const hMax = Math.max(...hs0.map((s) => s.y)), cMin = Math.min(...cs0.map((s) => s.y));
  const hs = hs0.filter((s) => s.y > hMax - 30).sort((a, b) => a.x - b.x), cs = cs0.filter((s) => s.y < cMin + 30).sort((a, b) => a.x - b.x);
  const hRef = pos(hs[Math.floor(hs.length * 0.5)] || soldiers[0]), cRef = pos(cs[Math.floor(cs.length * 0.5)] || hRef);
  life.debug.quiet?.(true);
  document.body.classList.add('reel');
  const fight = await makeFight({ anims, soldiers, tex });

  // padající: raideři Hegemonie se plazí zemí nikoho k Concordu a padají (od 1. snímku v záběru, nikdo se nevynořuje)
  const fallers = (x0, y0, a, n, gap, span) => {
    for (let i = 0; i < n; i++) {
      const x = x0 + (i - (n - 1) / 2) * gap, tf = a + 0.7 + (i * span) / n + (i % 2) * 0.25, d = 14 + (i % 3) * 12;
      fight.puppet({ x, y: y0 + (i % 2) * 8, from: a, to: a + 4.5, keys: [
        { t0: a, key: 'hegemony', dir: 'south', anim: 'crawl', fps: 7, loop: true, move: [x + (i % 2 ? 4 : -4), y0 + (i % 2) * 8 + d, tf - a] },
        { t0: tf, key: 'hegemony', anim: 'fall', dir: 'south', fps: 8 },
        { t0: tf + 0.9, key: 'hegemony', anim: 'lying-wounded', dir: 'east', fps: 1 }] });
    }
  };
  fallers(hRef.x - 20, hMax + 22, 0, 7, 22, 2.6);          // úvod (hook)
  const Hg = { still: (t0) => ({ t0, key: 'hegemony', dir: 'south' }), an: (anim, t0, o = {}) => ({ t0, key: 'hegemony', dir: 'south', anim, fps: o.fps || 8, loop: !!o.loop }) };
  const away = (cx, cy, rx, ry, a, b) => { for (const q of soldiers) if (q.sprite && Math.abs(q.x - cx) < rx && Math.abs(q.y - cy) < ry) fight.puppet({ x: -9999, y: -9999, from: a, to: b, keys: [], hide: q }); };
  // m1 odstřelovač: Concord střílí na sever, vojáka Hegemonie zasáhne (oba stojí od začátku záběru, skuteční vojáci na jejich místě se schovají)
  const snp = cs[Math.floor(cs.length * 0.7)] || cs[0];
  const vic = hs.reduce((m, q) => (Math.abs(q.x - snp.x) < Math.abs(m.x - snp.x) ? q : m), hs[0]);
  fight.puppet({ x: snp.x, y: snp.y, from: tt.m1 - 0.05, to: tt.m2, hide: snp, keys: [{ t0: tt.m1 - 0.05, key: 'concord_sniper', dir: 'north' }, { t0: tt.m1 + 0.2, key: 'concord_sniper', anim: 'fire', dir: 'north', fps: 7, loop: false }] });
  fight.puppet({ x: vic.x, y: vic.y, from: tt.m1 - 0.05, to: tt.m2, hide: vic, keys: [Hg.still(tt.m1 - 0.05), Hg.an('idle', tt.m1, { loop: true, fps: 4 }), Hg.an('fall', tt.m1 + 1.3, { fps: 7 })] });
  // m2 plyn: pět vojáků Hegemonie v oblaku padne (jejich úsek skutečných vojáků ustoupí)
  const gx = hRef.x - 150, gy = hRef.y;
  away(gx, gy, 70, 18, tt.m2 - 0.05, tt.m3);
  [-2, -1, 0, 1, 2].forEach((k, i) => fight.puppet({ x: gx + k * 26, y: gy, from: tt.m2 - 0.05, to: tt.m3, keys: [Hg.still(tt.m2 - 0.05), Hg.an('idle', tt.m2, { loop: true, fps: 4 }), Hg.an('fall', tt.m2 + 0.55 + i * 0.12, { fps: 7 })] }));
  // m3 noční raid: Hegemonie se plazí, padá
  fallers(hRef.x + 160, hMax + 22, tt.m3 - 0.05, 6, 22, 0.9);
  // m4 lopatka v zákopu Hegemonie
  const dfn = hs[Math.floor(hs.length * 0.3)] || hs[0];
  fight.scene({ at: tt.m4 - 0.05, defender: dfn, side: 1, end: tt.gaz, win: 'hurt' });
  fight.update(0);

  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  const pick = [cs[Math.floor(cs.length * 0.35)], cs[Math.floor(cs.length * 0.5)], cs[Math.floor(cs.length * 0.65)]];
  const you = cs[Math.floor(cs.length * 0.5)] || cs[0];
  root.innerHTML = `
    <div id="t1-hook" class="t1" style="top:18%"><div class="big"><b id="t1-n">0</b> OF MY FOLLOWERS<br>DIED IN ONE DAY</div></div>
    <div id="t1-real" class="t1" style="top:19%"><div class="cap">EVERY SOLDIER IS<br>A REAL PERSON</div></div>
    <div id="t1-one" class="t1" style="top:19%"><div class="cap">ONE COMMENT.<br>YOU ARE ON THE LINE</div></div>
    <div id="t1-mc" class="t1" style="top:19%"><div class="cap"></div><div class="sm"></div></div>
    <div id="t1-fog" style="position:absolute;left:0;right:0;top:0;bottom:0;background:rgba(170,190,40,0.30);opacity:0;pointer-events:none"></div>
    <div id="t1-gaz2" class="t1" style="top:19%"><div class="big">TRENCH GAZETTE<br><b>13:00 UTC</b></div></div>
    <div id="t1-cta" class="t1" style="top:17%"><div class="cap">PICK A SIDE</div><div class="sm" style="margin-top:14px">mudandiron.app · link in bio</div></div>
    <div id="t1-st" class="t1st"><canvas id="t1-h" width="32" height="32" style="left:4%"></canvas><canvas id="t1-c" width="32" height="32" style="right:4%"></canvas>
      <div class="ped" style="left:calc(4% + 33px)"></div><div class="ped" style="right:calc(4% + 33px)"></div>
      <div class="fl" style="left:calc(4% + 38px);color:#a7b4bb">HEGEMONY</div><div class="fl" style="right:calc(4% + 46px);color:#c9c26a">CONCORD</div></div></div>
    <div id="t1-tg0" class="t1tag">${pick[0]?.handle || ''}</div><div id="t1-tg1" class="t1tag dead">${pick[1]?.handle || ''}</div><div id="t1-tg2" class="t1tag">${pick[2]?.handle || ''}</div>
    <div id="t1-cm" class="t1cm">CONCORD</div><div id="t1-you" class="t1tag you">@YOU</div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  const paint = fxLayers(root);
  const $ = (s) => root.querySelector(s);
  const game = document.querySelector('canvas');
  const DIRS = ['south', 'south-west', 'west', 'north-west', 'north', 'north-east', 'east', 'south-east'];
  const ctxH = $('#t1-h').getContext('2d'), ctxC = $('#t1-c').getContext('2d');
  const drawSprite = (g, key, dir) => {
    const tx = tex[key]?.[dir] || tex[key]?.south;
    g.clearRect(0, 0, 32, 32);
    if (!tx?.source?.resource) return;
    const f = tx.frame; g.imageSmoothingEnabled = false;
    g.drawImage(tx.source.resource, f.x, f.y, f.width, f.height, (32 - f.width) / 2, 32 - f.height, f.width, f.height);
  };
  const show = (sel, t, a, b) => { const el = $(sel), u = ease(clamp01((t - a) / 0.3)); el.style.opacity = t < a || t > b ? 0 : Math.min(u, clamp01((b - t) / 0.2)); el.style.transform = `translateY(${(1 - u) * 18}px)`; };

  // kamera: úvod padající na zemi nikoho → řada Concordu se jmény → komentář → noční výpad → noviny → výzva
  const cy = cRef.y - 14, ux = pos(you).x, uy = pos(you).y;
  const mid = { x: (snp.x + vic.x) / 2, y: (snp.y + vic.y) / 2 };
  const K = camPath([
    [0, hRef.x - 40, hMax + 50, 3.3], [tt.real - 0.05, hRef.x + 40, hMax + 56, 3.3],
    [tt.real, cRef.x - 30, cy, 2.6, 'cut'], [tt.one - 0.05, cRef.x + 30, cy, 2.6],
    [tt.one, ux, uy - 6, 4, 'cut'], [tt.m1 - 0.05, ux, uy - 6, 4.2],
    [tt.m1, snp.x, snp.y - 8, 4.6, 'cut'], [tt.m1 + 1.05, snp.x, snp.y - 8, 4.8], [tt.m1 + 1.1, vic.x, vic.y - 6, 4.6, 'cut'], [tt.m2 - 0.05, vic.x, vic.y - 6, 4.8],
    [tt.m2, gx, gy, 4.2, 'cut'], [tt.m3 - 0.05, gx, gy, 4.4],
    [tt.m3, hRef.x + 170, hMax + 60, 3.2, 'cut'], [tt.m4 - 0.05, hRef.x + 190, hMax + 60, 3.2],
    [tt.m4, dfn.x, dfn.y - 4, 5, 'cut'], [tt.gaz - 0.05, dfn.x, dfn.y - 4, 5.2],
    [tt.gaz, ux, uy - 6, 4, 'cut'], [tt.cta - 0.05, ux, uy - 6, 4.2],
    [tt.cta, (hRef.x + cRef.x) / 2, (hMax + cMin) / 2, 2.6, 'cut'], [END, (hRef.x + cRef.x) / 2, (hMax + cMin) / 2, 2.6],
  ]);
  const MC = [['m1', 'SNIPERS', ''], ['m2', 'GAS', '146 DEAD IN ONE CLOUD'], ['m3', 'RAIDS', '105 DEAD IN ONE RAID'], ['m4', 'TRENCH FIGHTS', '']];
  let shellT = 0;
  function frame(t) {
    const f = fx(t);
    const [x, y, z] = K(t);
    cam.set(x, y, z);
    for (const q of soldiers) if (q.sprite && q.vacant && q.sprite.alpha < 1) q.sprite.alpha = 1;
    fight.update(t);
    const night = t >= tt.m3 && t < tt.m4;
    if (game) game.style.filter = night ? 'brightness(0.72) saturate(0.8) hue-rotate(15deg) contrast(1.15)' : 'sepia(0.15) brightness(0.92) contrast(1.08) saturate(0.85)';
    const k = Math.floor(t * 1.2);
    if (k !== shellT) { shellT = k; if (t < tt.real || night) life.debug.shell?.(hRef.x + (t < tt.real ? 0 : 0) + ((k * 61) % 120) - 30, hMax + 60 + ((k * 37) % 90), false); }
    paint({ ...f, black: Math.max(f.black, t > END - 0.5 ? clamp01((t - END + 0.5) / 0.4) : 0) }, 0);
    // 1) hook: první snímek už nese větu, číslo se dopočítá do 0,9 s
    $('#t1-n').textContent = Math.round(D.fallen * 1);
    show('#t1-hook', t, 0, tt.real - 0.2); if (t < 0.3) $('#t1-hook').style.opacity = 1;
    // 2) jména nad skutečnými vojáky, jedno přeškrtnuté
    show('#t1-real', t, tt.real + 0.1, tt.one - 0.2);
    [0, 1, 2].forEach((i) => { const w = pos(pick[i]); const o = t >= tt.real + 0.2 && t < tt.one - 0.1 ? 1 : 0; tagAt($(`#t1-tg${i}`), w, cam, o, 22); });
    // 3) komentář CONCORD padá a stane se @YOU
    show('#t1-one', t, tt.one + 0.1, tt.m1 - 0.2);
    const c0 = tt.one + 0.2, cu = clamp01((t - c0) / 0.9);
    const yw = { x: ux, y: uy };
    tagAt($('#t1-cm'), { x: yw.x, y: yw.y - 60 * (1 - easeOut(cu)) - 8 }, cam, t >= c0 && t < c0 + 1.1 ? 1 : 0, 26);
    // 4) střihy: odstřelovač, plyn, raid, lopatka (popisek + starší čísla z novin)
    const mi = MC.findIndex(([id], i) => t >= tt[id] && t < (MC[i + 1] ? tt[MC[i + 1][0]] : tt.gaz));
    const mc = $('#t1-mc');
    if (mi >= 0) { mc.children[0].textContent = MC[mi][1]; mc.children[1].textContent = MC[mi][2]; const u = clamp01((t - tt[MC[mi][0]]) / 0.2); mc.style.opacity = u; mc.style.transform = `translateY(${(1 - u) * 14}px)`; } else mc.style.opacity = 0;
    $('#t1-fog').style.opacity = t >= tt.m2 && t < tt.m3 ? 0.65 + 0.35 * Math.sin(t * 3) : 0;
    $('#t1-st').style.opacity = 0;
    tagAt($('#t1-you'), yw, cam, t >= c0 + 1.0 && t < tt.m1 - 0.1 || t >= tt.gaz && t < tt.cta - 0.1 ? 1 : 0, 24);
    slam($('#t1-gaz2'), t, tt.gaz + 0.2, tt.cta - 0.2, 1.25, -2);
    const stOn = t >= tt.cta + 0.1 && t < END - 1.1;
    $('#t1-st').style.opacity = stOn ? 1 : 0;
    if (stOn) { const k = Math.floor(t / 0.11); drawSprite(ctxH, 'hegemony', DIRS[k % 8]); drawSprite(ctxC, 'concord', DIRS[(k + 4) % 8]); }
    slam($('#t1-cta'), t, tt.cta + 0.1, END - 1.1, 1.2, 0);
    const logo = t >= END - 1.1, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.1) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>AND</i> IRON</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.2) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
