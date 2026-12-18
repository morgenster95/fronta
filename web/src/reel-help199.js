// Krátký virální reel 18. 12. 2026 „199 of us died yesterday“ (~12 s): kreslené scény zákopu (cinema-help.js), komentář se mění ve vojáka, výběr strany.
// Čísla: 199 = Day 39 (84 Hegemonie + 115 Concord, noviny 18. 12.). Žádné vymyšlené cíle ani sliby: noví vojáci vznikají komentářem HEGEMONY/CONCORD, část nováčků si losuje zvláštní roli (pilot, tank, medik).
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, clamp01, easeOut, ease } from './reel-kit.js';
import { makeHelpScenes } from './cinema-help.js';
import { makeFight } from './fight-fx.js';
import { loadTexture } from './assets.js';
import { Sprite, Texture, Rectangle, Graphics } from 'pixi.js';
import script from '../../marketing/reels/help199.script.json';
import qImg from '../../marketing/reels/h199/q.png';
import planeImg from '../../marketing/reels/h199/plane.png';
import tankImg from '../../marketing/reels/h199/tank.png';
import medicImg from '../../marketing/reels/h199/medic.png';

const files = import.meta.glob('../../marketing/reels/help199.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
#h199-art { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; image-rendering: pixelated; opacity: 1 !important; }
.h199 { position: absolute; left: 0; right: 0; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; }
.h199 .big { font-size: 118px; line-height: 1; color: #d98f3f; display: block; } .h199 .mid { font-size: 44px; letter-spacing: 0.04em; display: block; margin-top: 8px; background: rgba(14,13,12,0.8); padding: 6px 14px; }
.h199 .pl { display: inline-block; background: rgba(14,13,12,0.88); padding: 8px 18px; font-size: 40px; letter-spacing: 0.05em; line-height: 1.15; }
#h199-bub { position: absolute; width: 190px; margin-left: -95px; background: #e3d9c3; color: #0e0d0c; font-family: 'VT323', monospace; font-size: 30px; line-height: 1; padding: 8px 10px; border: 4px solid #0e0d0c; box-shadow: 5px 5px 0 #0e0d0c; opacity: 0; text-align: left; }
#h199-bub b { font-weight: 400; color: #7e3b2a; display: block; font-size: 22px; }
.h199-badges { position: absolute; left: 0; right: 0; display: flex; justify-content: center; gap: 26px; opacity: 0; }
.h199-badges img { width: 116px; image-rendering: pixelated; display: block; }
#h199-you { position: absolute; font-family: 'Silkscreen', monospace; font-size: 26px; color: #0e0d0c; background: #e3d9c3; padding: 3px 10px; opacity: 0; box-shadow: 4px 4px 0 #0e0d0c; }
`;
const SPAWN = [[16, 0.7, 'HEGEMONY', '@you'], [34, 1.35, 'CONCORD', '@your_friend'], [88, 2.0, 'HEGEMONY', '@anyone']];

export async function startHelp199Reel({ cam, life, soldiers, anims, tex }) {
  let vo = files['../../marketing/reels/help199.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.2; return [s, d, text, id]; }) };
    vo.seconds = c + 1.6;
  }
  const C = cues(vo), END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sub = subtitles(vo);
  const fx = transitions([[1.38, 'flash'], [tt.need - 0.05, 'black', 0.35]]);
  life.debug.quiet?.(true);
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  const art = await makeHelpScenes(); art.canvas.id = 'h199-art';
  root.innerHTML = `
    <div id="h199-t1" class="h199" style="top:13%"><span class="big" style="color:#d0452f">199</span><span class="mid">OF US DIED YESTERDAY</span></div>
    <div id="h199-t2" class="h199" style="top:21%"><span class="pl" style="color:#d98f3f">WE NEED REPLACEMENTS</span></div>
    <div id="h199-t3" class="h199" style="top:19%"><span class="pl">EVERY COMMENT =<br><span style="color:#d98f3f">A REAL SOLDIER</span></span></div>
    <div id="h199-bub"><b></b><span></span></div>
    <div id="h199-t4" class="h199" style="top:19%"><span class="pl">SOME DRAW A<br><span style="color:#d98f3f">SPECIAL ROLE</span></span></div>
    <div id="h199-bd" class="h199-badges" style="top:38%"><img id="h199-b0" src="${qImg}"><img id="h199-b1" src="${qImg}"><img id="h199-b2" src="${qImg}"></div>
    <div id="h199-t5" class="h199" style="top:19%"><span class="pl">SEND THIS TO<br><span style="color:#d98f3f">YOUR BACKUP</span></span></div>
    <div id="h199-you">@YOU</div>
    <div id="h199-t6" class="h199" style="top:19%"><span class="pl" style="font-size:52px">HEGEMONY<br><span style="color:#d98f3f">OR CONCORD?</span></span></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  root.prepend(art.canvas);
  document.body.appendChild(root);
  const paint = fxLayers(root);
  const $ = (s) => root.querySelector(s);
  const game = document.querySelector('canvas:not(#h199-art)');
  // ---- úvod na mapě hry: tank Hegemonie (zepředu) v zemi nikoho střílí na první linii Concordu, vojáci Concordu padají (skutečné sprity a animace ze hry)
  // tank Hegemonie stojí tam, kde ho staví hra (tank-routes.js: fireY = přední linie Hegemonie + 70 px, tedy těsně před jejím zákopem, ne u Concordu)
  const hs0 = soldiers.filter((x) => !x.vacant && x.handle && x.faction === 0 && x.slot?.line === 'front' && x.y > 1000 && x.y < 1300);
  const hMax = Math.max(...hs0.map((x) => x.y));
  const hrow = hs0.filter((x) => Math.abs(x.y - hMax) < 4).sort((a, b) => a.x - b.x);
  const TX = hrow[Math.floor(hrow.length * 0.45)].x, TY = hMax + 70;
  const cs0 = soldiers.filter((x) => !x.vacant && x.handle && x.faction === 1 && x.slot?.line === 'front' && x.y > 1300);
  const mm = {}; cs0.forEach((x) => { mm[x.y] = (mm[x.y] || 0) + 1; });
  const cMin = +Object.entries(mm).sort((a, b) => b[1] - a[1])[0][0];
  const cs = cs0.filter((x) => Math.abs(x.y - cMin) < 3).sort((a, b) => a.x - b.x);
  const near = cs.reduce((bi, x, i) => (Math.abs(x.x - TX) < Math.abs(cs[bi].x - TX) ? i : bi), 0);
  const vic = cs.slice(Math.max(0, near - 1), near + 2);
  const posOf = (q) => (q?.sprite ? { x: q.sprite.x, y: q.sprite.y } : { x: q.x, y: q.y });
  const VP = vic.map(posOf), VX = VP.reduce((a, q) => a + q.x, 0) / VP.length;
  const fight = await makeFight({ anims, soldiers, tex });
  const SHOTS = [0.3, 0.7, 1.1], HITS = [1.55, 1.9, 2.25], CUT = 1.4;   // záběr 1: tank střílí v zemi nikoho; střih (CUT) na vojáky Concordu, kteří padají
  vic.forEach((v, i) => {
    const hit = HITS[i];
    fight.puppet({ x: VP[i].x, y: VP[i].y, from: -2, to: tt.need + 1, hide: v, keys: [{ t0: -2, key: 'concord', dir: 'north' }, { t0: hit, key: 'concord', anim: 'die', dir: 'north', fps: 9 }, { t0: hit + 0.9, key: 'concord', anim: 'lying-wounded', dir: 'north', fps: 1 }] });
  });
  const tank = new Sprite(Texture.EMPTY); tank.anchor.set(0.5, 0.5); tank.visible = false;
  const fxg = new Graphics(); let strip = null, still = null;
  loadTexture('/assets/props/tank_heg_front_fire.png').then((t) => { strip = Array.from({ length: 9 }, (_, i) => new Texture({ source: t.source, frame: new Rectangle(i * 64, 0, 64, t.height) })); });
  loadTexture('/assets/props/tank_heg_front.png').then((t) => { still = t; });
  const attach = () => { const L = fight.layer(); if (L && !tank.parent) { L.addChild(fxg, tank); tank.zIndex = TY; fxg.zIndex = 100000; } };
  const slam = (el, t, a, b, from = 1.25) => { const k = clamp01((t - a) / 0.22), o = t < b ? 1 : 0; el.style.opacity = (t >= a ? 1 : 0) * o; el.style.transform = `scale(${(1 + (from - 1) * (1 - easeOut(k))).toFixed(3)})`; };
  const SFX = [[0.3, 'boomv', 0.5], [0.7, 'boomv', 0.5], [1.1, 'boomv', 0.5], [1.55, 'stamp', 0], [1.9, 'stamp', 0], [2.25, 'stamp', 0], [tt.die, 'bell', 0], [tt.need, 'stamp', 0], [tt.comment + 0.7, 'reveal', 0], [tt.comment + 1.35, 'reveal', 0], [tt.comment + 2.0, 'reveal', 0], [tt.role, 'medal', 0], [tt.send, 'reveal', 0], [tt.pick, 'bell', 0], [END - 1.3, 'end', 0]];

  function frame(t) {
    const f = fx(t);
    attach(); fight.update(t);
    const mapOn = t < tt.need - 0.02;
    if (game) { game.style.visibility = mapOn ? 'visible' : 'hidden'; game.style.filter = `sepia(0.25) brightness(0.85) contrast(1.1) saturate(0.85)`; }
    $('#h199-art').style.visibility = mapOn ? 'hidden' : 'visible';
    if (t < CUT) cam.set(TX, TY - 10, 5); else cam.set(VX, cMin - 10, 6.5);
    // tank: pás snímků střelby (9 snímků), výstřel = ústí a kouř; dopady prachu u vojáků
    const sh = SHOTS.findIndex((a) => t >= a && t < a + 0.45);
    if (strip) { tank.texture = strip[sh >= 0 ? Math.min(8, Math.floor((t - SHOTS[sh]) * 20)) : 0]; tank.visible = mapOn; } else if (still) { tank.texture = still; tank.visible = mapOn; }
    const rec = SHOTS.some((a) => t >= a && t < a + 0.1) ? -1 : 0; tank.position.set(TX, TY + rec); fxg.clear();
    // pixelové efekty (čtverečky paletou hry, žádné kruhy): zášleh, kouř a prach u dopadu
    const hh = (i, k) => { const n = Math.imul(i * 374761393 + k * 668265263, 1274126177) >>> 0; return (n ^ (n >>> 15)) / 4294967296 % 1; };
    const sq = (x, y, z, col, al = 1) => fxg.rect(Math.round(x), Math.round(y), z, z).fill({ color: col, alpha: al });
    HITS.forEach((_, i) => {
      const ha = t - HITS[i]; if (ha < 0 || ha > 0.9) return;
      for (let k = 0; k < 12; k++) { const ang = hh(i, k) * Math.PI, sp = 14 + hh(i, k + 20) * 22; sq(VP[i].x + Math.cos(ang) * sp * ha * 1.4, VP[i].y - 14 - Math.sin(ang) * sp * ha + 26 * ha * ha, k % 3 ? 2 : 3, [0x857a68, 0x6b6152, 0xa39782][k % 3], 1 - ha / 0.9); }
    });
    SHOTS.forEach((a, si) => {
      const age = t - a; if (age < 0 || age > 1.3) return;
      if (age < 0.16) { const r = age < 0.08 ? 7 : 4; sq(TX - r / 2, TY + 24, r, 0xd98f3f); sq(TX - r / 4, TY + 25, Math.max(2, r / 2), 0xc9c26a); sq(TX - 1, TY + 28 + r, 2, 0xe3d9c3); }
      for (let k = 0; k < 9; k++) { const d = hh(si, k), life = age - d * 0.12; if (life < 0) continue; sq(TX - 12 + d * 24 + life * (d - 0.5) * 20, TY + 26 + life * 16 - d * 6, k % 2 ? 4 : 3, k % 3 ? 0x6b6152 : 0x857a68, 0.7 * (1 - life / 1.2)); }
    });
    if (mapOn) art.draw(t, tt, END); else art.draw(t, tt, END);
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    slam($('#h199-t1'), t, tt.die + 0.1, tt.need - 0.1, 1.3);
    slam($('#h199-t2'), t, tt.need + 0.1, tt.comment - 0.1);
    slam($('#h199-t3'), t, tt.comment + 0.05, tt.role - 0.1);
    // komentář padá k místu, kde se z něj stane voják (spawn z cinema-help.js): ukázka v bublině
    const bub = $('#h199-bub'); let on = false;
    SPAWN.forEach(([x, s, side, who]) => {
      const a = tt.comment + s - 0.65, e = tt.comment + s;
      if (t >= a && t < e) {
        on = true; const k = ease(clamp01((t - a) / 0.65));
        bub.style.left = `${(x / 90) * 100}%`; bub.style.top = `${24 + k * 44}%`;
        bub.querySelector('b').textContent = who; bub.querySelector('span').textContent = side;
        bub.style.transform = `scale(${(1 - 0.35 * k).toFixed(2)})`;
      }
    });
    bub.style.opacity = on ? 1 : 0;
    slam($('#h199-t4'), t, tt.role + 0.05, tt.send - 0.1);
    $('#h199-bd').style.opacity = t >= tt.role + 0.15 && t < tt.send - 0.1 ? 1 : 0;
    [[qImg, planeImg], [qImg, tankImg], [qImg, medicImg]].forEach(([q, r], i) => { $('#h199-b' + i).src = t >= tt.role + 0.9 + i * 0.35 ? r : q; });
    slam($('#h199-t5'), t, tt.send + 0.05, tt.pick - 0.1);
    $('#h199-you').style.opacity = t >= tt.send && t < tt.pick - 0.2 ? 1 : 0; $('#h199-you').style.left = '12%'; $('#h199-you').style.top = '47%';
    slam($('#h199-t6'), t, tt.pick + 0.05, END - 1.2, 1.2);
    const logo = t >= END - 1.1, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.1) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>AND</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
