// Náborový reel „Day 1 → Day 20“ (30. 11. 2026; /?reel=war20&vacant=700, jen vývojový server), na výšku, ~40 s, akviziční.
// Hook = palba na zasněženou frontu (skutečné výbuchy ve hře, letadlo nad linií), pak tichý Den 1 (kreslený), komentář = voják,
// role v 8 směrech (sprity ze hry), montáž dnů (děla, noční raid, piloti, psi, kartičky, sníh, sestřelené letadlo), deník a rod (skutečné zápisy
// Nilse Antonioa), výzva s počty obou armád. Hlas marketing/reels/war20.script.json.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, camPath, subtitles, transitions, fxLayers, slam, clamp01, win, easeOut, typed } from './reel-kit.js';
import { makeFight } from './fight-fx.js';
import { sprite, makeLeaderScenes } from './cinema-leaders.js';
import script from '../../marketing/reels/war20.script.json';

const files = import.meta.glob('../../marketing/reels/war20.vo.json', { eager: true, import: 'default' });

const CSS = `${BASE}${FX_CSS}
#w-night { position: absolute; inset: 0; background: rgba(18,22,52,0.55); mix-blend-mode: multiply; opacity: 0; }
#w-dim { position: absolute; inset: 0; background: rgba(14,13,12,0.78); opacity: 0; }
#w-hook, #w-lead, #w-art, #w-roles, #w-snow { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; object-fit: cover; opacity: 0; }
#w-snow { object-fit: fill; }
.w-stamp { position: absolute; left: 0; right: 0; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 6px 6px 0 #0e0d0c; opacity: 0; letter-spacing: 0.06em; }
.w-stamp b { color: #d98f3f; font-weight: 400; }
#w-real { top: 12%; font-size: 52px; line-height: 1.1; } #w-all { top: 12%; font-size: 46px; line-height: 1.15; } #w-all small { font-size: 26px; color: #c9b99a; } #w-realtag { left: 50%; top: 58%; } #w-day1 { top: 18%; font-size: 92px; }
#w-hooktxt { top: 40%; font-size: 30px; line-height: 1.25; padding: 0 6%; }
#w-hooktxt span { background: rgba(14,13,12,0.9); padding: 4px 12px; box-decoration-break: clone; -webkit-box-decoration-break: clone; }
.w-dayst { position: absolute; left: 6%; top: 14%; font-family: 'Silkscreen', monospace; opacity: 0; }
.w-dayst .d { display: inline-block; background: #7e3b2a; color: #e3d9c3; font-size: 40px; padding: 4px 14px; text-shadow: 3px 3px 0 #0e0d0c; transform: rotate(-3deg); }
.w-dayst .c { display: block; margin-top: 10px; font-size: 26px; color: #e3d9c3; text-shadow: 3px 3px 0 #0e0d0c; background: rgba(14,13,12,0.85); padding: 4px 10px; width: max-content; max-width: 88vw; }
#w-cmt { position: absolute; left: 5%; right: 5%; bottom: 22%; background: rgba(250,250,250,0.97); border-radius: 18px; padding: 14px 18px; font-family: -apple-system, 'Segoe UI', Roboto, Arial, sans-serif; color: #111; opacity: 0; box-shadow: 0 8px 0 rgba(0,0,0,0.35); }
#w-cmt .row { display: flex; gap: 12px; align-items: flex-start; }
#w-cmt .av { width: 46px; height: 46px; border-radius: 50%; background: linear-gradient(135deg, #d98f3f, #7e3b2a); flex: none; }
#w-cmt .u { font-weight: 700; font-size: 22px; } #w-cmt .t { font-size: 30px; font-weight: 600; letter-spacing: 0.02em; min-height: 36px; }
#w-cmt .rep { margin: 12px 0 0 58px; display: flex; gap: 10px; opacity: 0; } #w-cmt .rep .av { width: 34px; height: 34px; background: #1c1a17; border: 2px solid #d98f3f; }
#w-cmt .rep .t { font-size: 21px; font-weight: 400; color: #333; }
.w-tag { position: absolute; transform: translate(-50%, 0); font-family: 'Silkscreen', monospace; font-size: 22px; padding: 6px 12px; background: rgba(14,13,12,0.94); border: 3px solid #d98f3f; color: #e3d9c3; text-align: center; opacity: 0; white-space: nowrap; }
.w-tag small { display: block; font-family: 'VT323', monospace; font-size: 26px; color: #c9c26a; }
.w-role { position: absolute; width: 33%; text-align: center; top: 61%; font-family: 'Silkscreen', monospace; opacity: 0; }
.w-role .n { font-size: 26px; color: #d98f3f; text-shadow: 3px 3px 0 #0e0d0c; } .w-role .x { font-family: 'VT323', monospace; font-size: 26px; color: #e3d9c3; margin-top: 4px; line-height: 1.05; }
#w-cards { position: absolute; left: 0; right: 0; top: 30%; height: 360px; opacity: 0; }
#w-cards img { position: absolute; width: 150px; height: 242px; image-rendering: pixelated; border: 3px solid #0e0d0c; box-shadow: 6px 6px 0 rgba(0,0,0,0.5); }
#w-diary { position: absolute; left: 5%; right: 5%; top: 9%; background: #e3d9c3; border: 4px solid #0e0d0c; padding: 16px 18px; opacity: 0; box-shadow: 8px 8px 0 #0e0d0c; }
#w-diary .h { display: flex; gap: 14px; align-items: center; border-bottom: 3px solid #524a3f; padding-bottom: 10px; }
#w-diary canvas { width: 96px; height: 96px; image-rendering: pixelated; background: #c4b8a0; border: 3px solid #524a3f; flex: none; }
#w-diary .nm { font-family: 'Silkscreen', monospace; font-size: 28px; color: #0e0d0c; } #w-diary .rk { font-family: 'VT323', monospace; font-size: 26px; color: #524a3f; }
#w-diary .e { font-family: 'VT323', monospace; font-size: 27px; color: #1c1a17; line-height: 1.12; margin-top: 10px; min-height: 30px; }
#w-diary .e b { font-family: 'Silkscreen', monospace; font-size: 18px; color: #7e3b2a; font-weight: 400; margin-right: 6px; }
#w-fallen { position: absolute; right: 6%; top: 21%; font-family: 'Silkscreen', monospace; font-size: 30px; color: #a33b2b; border: 4px solid #a33b2b; padding: 4px 10px; transform: rotate(-12deg); opacity: 0; background: rgba(227,217,195,0.6); }
#w-heir { position: absolute; left: 5%; right: 5%; top: 62%; text-align: center; font-family: 'Silkscreen', monospace; font-size: 30px; color: #e3d9c3; background: rgba(14,13,12,0.94); border: 4px solid #c9c26a; padding: 12px; opacity: 0; }
#w-heir small { display: block; font-family: 'VT323', monospace; font-size: 28px; color: #c9c26a; margin-top: 4px; }
.w-lead { position: absolute; left: 5%; right: 5%; top: 3%; display: flex; gap: 16px; align-items: center; background: rgba(14,13,12,0.94); border: 4px solid #d98f3f; padding: 12px 14px; opacity: 0; }
.w-lead img { width: 132px; height: 186px; image-rendering: pixelated; border: 3px solid #524a3f; flex: none; }
.w-lead .k { font-family: 'Silkscreen', monospace; font-size: 26px; color: #d98f3f; } .w-lead .nm { font-family: 'Silkscreen', monospace; font-size: 30px; color: #e3d9c3; line-height: 1.05; margin: 6px 0; } .w-lead .q { font-family: 'VT323', monospace; font-size: 28px; color: #c9b99a; }
#w-army { position: absolute; left: 0; right: 0; top: 28%; text-align: center; font-family: 'Silkscreen', monospace; opacity: 0; }
#w-army .k { font-size: 28px; color: #c9b99a; letter-spacing: 0.1em; text-shadow: 3px 3px 0 #0e0d0c; } #w-army b { display: block; font-size: 110px; font-weight: 400; color: #c9c26a; text-shadow: 6px 6px 0 #0e0d0c; line-height: 1; }
#w-army .s { margin-top: 12px; font-size: 24px; color: #e3d9c3; display: flex; justify-content: center; gap: 10px; } #w-army .s span { background: rgba(14,13,12,0.9); padding: 4px 10px; white-space: nowrap; }
#w-cta { position: absolute; left: 6%; right: 6%; top: 52%; text-align: center; background: rgba(14,13,12,0.95); border: 4px solid #d98f3f; padding: 16px; opacity: 0; }
#w-cta .big { font-family: 'Silkscreen', monospace; font-size: 40px; color: #d98f3f; line-height: 1.15; } #w-cta .sm { font-family: 'VT323', monospace; font-size: 32px; color: #e3d9c3; margin-top: 6px; }
#w-cta .url { font-family: 'Silkscreen', monospace; font-size: 24px; color: #e3d9c3; margin-top: 10px; border-top: 2px solid #524a3f; padding-top: 10px; }
`;

const DIRS8 = ['south', 'south-west', 'west', 'north-west', 'north', 'north-east', 'east', 'south-east'];
const DIARY = [
  [12, 'Hit in the hand while passing a mug along the trench. He did not spill a drop.'],
  [15, "Found an enemy harmonica in no man's land. Learning their songs on it."],
  [20, 'Woke with his hair frozen to the sandbags. The cook brought tea so hot it hurt.'],
];

export async function startWar20Reel({ cam, life, theme, soldiers, tex, anims }) {
  let vo = files['../../marketing/reels/war20.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.2; return [s, d, text, id]; }) };
    vo.seconds = c + 2.6;
  }
  const C = cues(vo);
  const END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const live = soldiers.filter((s) => !s.vacant);
  const army = [0, 1].map((f) => live.filter((s) => s.faction === f).length);
  const front = (f) => live.filter((s) => s.faction === f && s.slot?.line === 'front' && s.sprite).sort((a, b) => a.x - b.x);
  const fH = front(0), fC = front(1);
  const at = (l, u) => l[Math.floor(l.length * u)] || l[0] || soldiers[0];
  const posOf = (q) => (q?.sprite ? { x: q.sprite.x, y: q.sprite.y } : q);
  const hA = posOf(at(fH, 0.5)), hB = posOf(at(fH, 0.25)), cA = posOf(at(fC, 0.5)), cB = posOf(at(fC, 0.7));
  const planes = window.__front?.planeFx;
  const starMedal = theme.support?.star?.medal;
  const realOne = fC.find((q) => starMedal && q.medals?.includes(starMedal)) || at(fC, 0.35);
  const rP = posOf(realOne);
  const all = live.filter((q) => q.sprite);
  const xs = all.map((q) => q.x), minX = Math.min(...xs), maxX = Math.max(...xs);

  // ---- výbuchy (skutečné granáty ve hře) ----
  let seed = 7; const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const SHELLS = [];
  const salvo = (t0, t1, P, n, spread = [150, 70]) => { for (let i = 0; i < n; i++) SHELLS.push([t0 + (t1 - t0) * (i / n) + R() * 0.08, P.x + (R() - 0.5) * 2 * spread[0], P.y + (R() - 0.5) * 2 * spread[1], i % 3 === 0]); };
  for (let i = 0; i < 34; i++) { const tS = tt.scale + 0.25 + (tt.day1 - tt.scale - 0.4) * (i / 34) + R() * 0.05; const side = i % 2 ? fH : fC; const q = side[Math.floor(R() * side.length)] || rP; SHELLS.push([tS, (q.x ?? rP.x) + (R() - 0.5) * 60, (q.y ?? rP.y) + (R() - 0.5) * 40, i % 4 === 0]); }
  salvo(tt.harder + 0.2, tt.m3 - 0.1, { x: hA.x, y: hA.y - 70 }, 9, [150, 50]);
  salvo(tt.m3 + 0.1, tt.m8 - 0.1, hB, 7, [110, 50]);
  SHELLS.sort((a, b) => a[0] - b[0]);
  planes?.placeAt?.(0, tt.m9 + 1.0, cB.x);

  const fight = await makeFight({ anims, soldiers, tex });
  // noční raid: Concord vpadne k obránci Hegemonie (souboj lopatek ze hry)
  const defender = at(fH, 0.62);
  const raid = fight.scene({ at: tt.m8 + 0.2, defender, side: 1, end: tt.m9, win: 'raider' });
  // pes: voják se psem (patron), jinak kdokoli z první linie
  const dogMan = live.find((s) => s.dogSprite && s.sprite) || at(fC, 0.4);
  // komentář → nový voják: skutečný voják Concordu se objeví v záblesku
  const newbie = at(fC, 0.45);
  const nP = posOf(newbie);
  const spawnT = tt.comment + 2.3;

  // sestřelené letadlo nad nepřítelem: střemhlav do země nikoho, ohnivý výbuch, trosky
  const mk = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); return c; };
  const H32 = (x, y, k) => { let n = (x * 374761393 + y * 668265263 + k * 1013) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const boomC = (r, k) => mk(r * 2 + 4, r * 2 + 4, (g) => { for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) { const d = Math.hypot(x, y * 1.15) / r + (H32(x, y, k) - 0.5) * 0.35; if (d > 1) continue; g.fillStyle = k >= 4 ? (d < 0.6 ? '#3d3730' : '#2b2722') : d < 0.25 - k * 0.05 ? '#e3d9c3' : d < 0.45 ? '#e8d27a' : d < 0.68 ? '#d98f3f' : d < 0.86 ? '#a85a36' : '#5c2a22'; g.fillRect(x + r + 2, y + r + 2, 1, 1); } });
  const plane = planes?.planes?.find((p) => p.f === 1);
  const img = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = `/assets/props/plane_con_${plane?.variant ?? 0}_pilot.png`; });
  const planeC = (dark) => mk(96, 96, (g) => { if (!img) return; if (dark) g.filter = 'brightness(0.32)'; g.drawImage(img, 0, 0); });
  const avgY = (l) => (l.length ? l.reduce((a, q) => a + q.y, 0) / l.length : hA.y);
  const noMan = Math.round((avgY(fH) + avgY(fC)) / 2);
  const cx0 = hA.x - 140, cy0 = noMan - 110, cx1 = hA.x + 10, dive0 = tt.crash + 0.2, hitT = dive0 + 1.9;
  const diveAt = (t) => { const u = clamp01((t - dive0) / 1.9); return [cx0 + (cx1 - cx0) * u, cy0 + (noMan - cy0) * u * u]; };
  fight.prop({ canvas: planeC(false), from: tt.crash, to: hitT, pos: (t) => (t < dive0 ? [cx0 - 60 * (dive0 - t), cy0] : diveAt(t)) });
  fight.prop({ canvas: planeC(true), from: hitT + 0.5, to: tt.diary, pos: () => [cx1, noMan - 6] });
  [[10, 0, 0, 0.14], [18, 1, 0.12, 0.18], [26, 2, 0.28, 0.22], [32, 3, 0.48, 0.3], [30, 4, 0.74, 0.8]].forEach(([r, k, d, len]) => fight.prop({ canvas: boomC(r, k), from: hitT + d, to: hitT + d + len, pos: () => [cx1, noMan + 4] }));
  for (let i = 0; i < 5; i++) fight.prop({ canvas: boomC(3 + (i % 3), 4), from: dive0 + 0.3, to: tt.diary, pos: (t) => { const k = (t - dive0 - 0.3 + i * 0.5) % 2.5; const [px, py] = t < hitT ? diveAt(t) : [cx1, noMan]; return [px - 6 * k + i * 2, py - 4 - k * 10]; } });

  // filmový hook (kreslený, 135×240): zasněžená zem nikoho za soumraku, vojáci Concordu v zákopu zády k nám, řada výbuchů
  const HOOK = [[0.05, 68, 156, 36], [0.5, 26, 168, 26], [0.9, 108, 146, 32], [1.3, 56, 136, 44], [1.75, 100, 172, 30], [2.2, 22, 146, 34], [2.65, 80, 160, 46], [3.1, 38, 154, 32], [3.55, 112, 164, 38]];
  // ---- kamera ----
  const K = [
    [0, rP.x, rP.y - 12, 6.0, 'cut'], [tt.scale, rP.x, rP.y - 12, 6.6],
    [tt.scale + 0.35, rP.x, rP.y - 20, 3.0], [tt.scale + 0.7, (rP.x * 2 + (minX + maxX) / 2) / 3, (rP.y + noMan) / 2, 1.2], [tt.scale + 1.1, (minX + maxX) / 2, noMan, 0.45], [tt.scale + 1.6, (minX + maxX) / 2, noMan, 0.2], [tt.day1 - 0.01, (minX + maxX) / 2 + 80, noMan, 0.22],
    [tt.comment, nP.x, nP.y - 10, 3.6, 'cut'], [tt.roles - 0.01, nP.x, nP.y - 10, 4.0],
    [tt.roles, cA.x, cA.y - 30, 1.8, 'cut'], [tt.harder, cA.x + 40, cA.y - 30, 1.8],
    [tt.harder, hA.x - 60, hA.y - 90, 2.6, 'cut'], [tt.m3 - 0.01, hA.x + 60, hA.y - 90, 2.8],
    [tt.m3, hB.x, hB.y - 10, 2.6, 'cut'], [tt.m8 - 0.01, hB.x + 20, hB.y - 10, 2.8],
    [tt.m8, raid ? raid.x : hA.x, (raid ? raid.y : hA.y) - 10, 4.2, 'cut'], [tt.m9 - 0.01, raid ? raid.x : hA.x, (raid ? raid.y : hA.y) - 10, 4.4],
    [tt.m12, posOf(dogMan).x, posOf(dogMan).y - 8, 4.6, 'cut'], [tt.m15 - 0.01, posOf(dogMan).x + 6, posOf(dogMan).y - 8, 4.8],
    [tt.m15, cB.x, cB.y - 20, 2.4, 'cut'], [tt.m17 - 0.01, cB.x + 30, cB.y - 20, 2.4],
    [tt.m17, cA.x - 200, cA.y - 60, 1.2, 'cut'], [tt.crash - 0.01, cA.x + 200, cA.y - 60, 1.2],
    [tt.diary, cA.x, cA.y, 2.0, 'cut'], [tt.joinC - 0.01, cA.x + 40, cA.y, 2.0],
  ];
  const pan = (l) => [at(l, 0.2), at(l, 0.8)];
  const ctaSplit = tt.cta + (END - tt.cta) * 0.5;
  if (fH.length) { const [a, b] = pan(fH); K.push([tt.cta, a.x, a.y - 50, 1.6, 'cut'], [ctaSplit - 0.01, b.x, b.y - 50, 1.6]); }
  if (fC.length) { const [a, b] = pan(fC); K.push([ctaSplit, a.x, a.y - 50, 1.6, 'cut'], [END, b.x, b.y - 50, 1.6]); }
  const camAt = camPath(K.sort((p, q) => p[0] - q[0]));
  const sub = subtitles(vo);
  const cuts = ['day1', 'comment', 'roles', 'harder', 'm3', 'm8', 'm9', 'm12', 'm15', 'm17', 'crash', 'diary', 'joinC', 'joinH', 'cta'];
  const fx = transitions([...cuts.map((k, i) => [tt[k], ['m3', 'm8', 'm9', 'm12', 'm15', 'm17'].includes(k) ? 'whip' : k === 'day1' || k === 'crash' ? 'flash' : 'black', 0.3]), [tt.scale + 0.05, 'whip'], [tt.which, 'flash']].sort((a, b) => a[0] - b[0]));
  const SFX = [[tt.hook, 'drum', 0], [tt.scale, 'drum', 0], [tt.which, 'drum', 0], ...SHELLS.map(([t, , , big]) => [t, 'boomv', big ? 0.55 : 0.3]), [tt.joinC, 'drum', 0], [tt.joinH, 'drum', 0], [tt.day1, 'drum', 0], [spawnT, 'drum', 0], ...['m3', 'm8', 'm9', 'm12', 'm15', 'm17'].map((k) => [tt[k], 'drum', 0]), [hitT, 'boomv', 0.6], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];

  // ---- DOM ----
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  const stamp = (k, d, c) => `<div id="w-${k}" class="w-dayst"><span class="d">DAY ${d}</span><span class="c">${c}</span></div>`;
  const ROLES = [['concord_medic', 'MEDIC', 'keeps the wounded alive'], ['hegemony_sniper', 'SNIPER', 'one shot, one name'], ['concord_pilot', 'PILOT', 'eyes over the enemy']];
  root.innerHTML = `
    <div id="w-night"></div><div id="w-dim"></div>
    <canvas id="w-hook" width="135" height="240"></canvas>
    <canvas id="w-art" width="90" height="160"></canvas>
    <canvas id="w-roles" width="270" height="480"></canvas>
    <canvas id="w-snow" width="135" height="240"></canvas>
    <div id="w-real" class="w-stamp">THIS IS A<br><b>REAL PLAYER</b></div>
    <div id="w-realtag" class="w-tag">${realOne?.name || ''}<small>@${realOne?.handle || ''}</small></div>
    <div id="w-all" class="w-stamp">SO ARE ALL<br><b>${all.length.toLocaleString('en-US')}</b> OF THEM<br><small>DAY 20 OF THE WAR</small></div>
    <div id="w-day1" class="w-stamp">DAY <b>1</b></div>
    <div id="w-hooktxt" class="w-stamp"><span>WHICH SIDE<br>ARE YOU ON?</span></div>
    <div id="w-joinC" class="w-lead"><img src="/assets/leaders/hale.png" alt=""><div><div class="k">JOIN THE CONCORD</div><div class="nm">PRESIDENT ELIAS HALE</div><div class="q">“Wings need a field.”</div></div></div>
    <div id="w-joinH" class="w-lead"><img src="/assets/leaders/vane.png" alt=""><div><div class="k">OR THE HEGEMONY</div><div class="nm">MARSHAL LUDWIG VON BRANDT</div><div class="q">Read the report. Said nothing.</div></div></div>
    <div id="w-cmt"><div class="row"><div class="av"></div><div><div class="u">you</div><div class="t"></div></div></div>
      <div class="rep"><div class="av"></div><div><div class="u">mudandiron</div><div class="t">@you Welcome to the front, Private. Sector ${newbie?.sector || 'R-S4'}.</div></div></div></div>
    <div id="w-new" class="w-tag">YOUR SOLDIER<small>${theme.ranks[newbie?.rank ?? 0]} ${newbie?.name || ''}</small></div>
    ${ROLES.map((r, i) => `<div class="w-role" style="left:${i * 33.3}%"><div class="n">${r[1]}</div><div class="x">${r[2]}</div></div>`).join('')}
    ${stamp('m3', 3, 'The guns arrive')}${stamp('m8', 8, 'Night raids')}${stamp('m9', 9, 'Pilots take the sky')}${stamp('m12', 12, 'Dogs in the trench')}${stamp('m15', 15, 'Sweetheart cards')}${stamp('m17', 17, 'The snow came')}${stamp('crash', 20, 'Plane down')}
    <div id="w-cards">${[1, 6, 3, 7, 5].map((n) => `<img src="/assets/cards/card_0${n}.png" alt="">`).join('')}</div>
    <div id="w-diary"><div class="h"><canvas width="32" height="32"></canvas><div><div class="nm">NILS ANTONIOO</div><div class="rk">Concord pilot · sector R-S4</div></div></div>
      ${DIARY.map(() => '<div class="e"></div>').join('')}</div>
    <div id="w-fallen">FALLEN · DAY 20</div>
    <div id="w-heir">TOBIAS ANTONIOO TAKES THE POST<small>his brother · the family fights on</small></div>
    <div id="w-cta"><div class="big">WHICH SIDE<br>WILL YOU CHOOSE?</div><div class="sm">Comment HEGEMONY or CONCORD under any post.<br>Day 21 starts at 1 PM UTC.</div><div class="url">mudandiron.app</div></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  const paint = fxLayers(root);
  const $ = (s) => root.querySelector(s);
  const show = (sel, o) => { const el = typeof sel === 'string' ? $(sel) : sel; if (el) el.style.opacity = o; };

  // Den 1: tichý podzimní zákop (kreslený v kódu, 90×160, sprity ze hry 1:1)
  const day1 = $('#w-art'), g1 = day1.getContext('2d'); g1.imageSmoothingEnabled = false;
  const BY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const dith = (x0, y0, x1, y1, cols, f) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const v = clamp01(f(x, y)) * 0.999, u = v * (cols.length - 1), i = Math.floor(u); g1.fillStyle = u - i > (BY[y & 3][x & 3] + 0.5) / 16 ? cols[Math.min(cols.length - 1, i + 1)] : cols[i]; g1.fillRect(x, y, 1, 1); } };
  const soldierS = sprite(tex.concord?.south, null), soldierN = sprite(tex.concord?.north, null);
  function drawDay1(t) {
    dith(0, 0, 90, 70, ['#a39782', '#c4b8a0', '#e3d9c3'], (x, y) => 0.2 + 0.7 * (y / 70));
    for (let x = 0; x < 90; x++) { const h = 6 + Math.floor(H32(x >> 2, 1, 3) * 7); g1.fillStyle = '#524a3f'; g1.fillRect(x, 70 - h, 1, h); }
    dith(0, 70, 90, 160, ['#6f7148', '#52543a', '#3d3730'], (x, y) => 0.15 + 0.5 * ((y - 70) / 90) + 0.15 * H32(x >> 1, y >> 1, 5));
    for (let x = 0; x < 90; x += 2) { g1.fillStyle = (x >> 2) % 2 ? '#857a68' : '#a39782'; g1.fillRect(x, 104, 2, 3); g1.fillStyle = '#6b6152'; g1.fillRect(x, 107, 2, 2); }
    g1.fillStyle = '#1c1a17'; g1.fillRect(0, 109, 90, 16); g1.fillStyle = '#2b2722'; g1.fillRect(0, 111, 90, 12);
    g1.fillStyle = '#524a3f'; g1.fillRect(60, 86, 2, 20); g1.fillStyle = '#c4b8a0'; g1.fillRect(52, 84, 18, 7); g1.fillStyle = '#0e0d0c'; for (let k = 0; k < 4; k++) g1.fillRect(55 + k * 3, 86, 2, 3); // cedulka sektoru
    const bx = 20 + ((t * 9) % 70); g1.fillStyle = '#0e0d0c'; g1.fillRect(Math.round(bx), 30 + Math.round(Math.sin(t * 6) * 1), 3, 1); g1.fillRect(Math.round(bx) + 1, 29, 1, 1); // pták
    if (soldierN) { const s = soldierN; g1.drawImage(s, 40 - (s.width >> 1), 122 - s.height); }
    const gr = g1.createRadialGradient(45, 100, 25, 45, 100, 100); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.5)'); g1.fillStyle = gr; g1.fillRect(0, 0, 90, 160);
  }
  // role: tři sprity na podstavcích, otáčejí se v 8 směrech (sprity ze hry)
  const rc = $('#w-roles'), gr2 = rc.getContext('2d'); gr2.imageSmoothingEnabled = false;
  const roleSpr = ROLES.map(([k]) => DIRS8.map((d) => sprite(tex[k]?.[d], null)));
  function drawRoles(t) {
    gr2.clearRect(0, 0, 270, 480);
    ROLES.forEach((r, i) => {
      const cx = 45 + i * 90, foot = 280;
      gr2.fillStyle = '#0e0d0c'; gr2.fillRect(cx - 30, foot - 2, 60, 14); gr2.fillStyle = '#524a3f'; gr2.fillRect(cx - 28, foot, 56, 4); gr2.fillStyle = '#3d3730'; gr2.fillRect(cx - 28, foot + 4, 56, 6);
      const k = Math.floor((t * 3.2 + i * 2.6)) % 8, s = roleSpr[i][k];
      if (s) { const z = 3; gr2.drawImage(s, Math.round(cx - (s.width * z) / 2), Math.round(foot + 2 - s.height * z), s.width * z, s.height * z); }
    });
  }
  // sníh: padající vločky přes mapu (bílé pixely, žádní „duchové“)
  const sc = $('#w-snow'), g3 = sc.getContext('2d');
  function drawSnow(t) {
    g3.clearRect(0, 0, 135, 240);
    for (let k = 0; k < 140; k++) { const x = (H32(k, 1, 9) * 135 + Math.sin(t * 1.3 + k) * 4 + t * 6) % 135, y = (H32(k, 2, 9) * 240 + t * (22 + (k % 5) * 6)) % 240; g3.fillStyle = k % 3 ? '#e3d9c3' : '#c4b8a0'; g3.fillRect(Math.round(x), Math.round(y), k % 7 === 0 ? 2 : 1, k % 7 === 0 ? 2 : 1); }
  }
  // deník: portrét pilota (sprite ze hry)
  { const c = $('#w-diary canvas'), g = c.getContext('2d'); g.imageSmoothingEnabled = false; const s = sprite(tex.concord_pilot?.south, null); if (s) g.drawImage(s, 16 - (s.width >> 1), 31 - s.height); }
  const cards = [...root.querySelectorAll('#w-cards img')];
  const roleEls = [...root.querySelectorAll('.w-role')];
  const entries = [...root.querySelectorAll('#w-diary .e')];

  // reflektor: nový voják je vidět až po „komentáři“; letadla jen v hooku, u pilotů a před pádem
  let hidden = [];
  window.__reelPost = (t) => {
    for (const o of hidden) o.visible = true;
    hidden = [];
    const hide = (o) => { if (o && o.visible) { o.visible = false; hidden.push(o); } };
    const sky = t >= tt.m9 && t < tt.m12;
    if (!sky) for (const p of planes?.planes || []) { hide(p.body); hide(p.shadow); }
    if (t >= tt.comment && t < spawnT) hide(newbie?.sprite);
    if (t < tt.scale + 0.2) for (const q of live) if (q !== realOne && q.sprite && Math.abs(q.sprite.x - rP.x) < 22 && Math.abs(q.sprite.y - rP.y) < 26) { hide(q.sprite); hide(q.dogSprite); }
    if (t >= tt.m12 && t < tt.m15) for (const q of live) if (q !== dogMan && q.sprite && Math.abs(q.sprite.x - posOf(dogMan).x) < 26 && Math.abs(q.sprite.y - posOf(dogMan).y) < 30) { hide(q.sprite); hide(q.dogSprite); }
  };

  const hk = $('#w-hook'), gh = hk.getContext('2d'); gh.imageSmoothingEnabled = false;
  const ditH = (x0, y0, x1, y1, cols, f) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const v = clamp01(f(x, y)) * 0.999, u = v * (cols.length - 1), i = Math.floor(u); gh.fillStyle = u - i > (BY[y & 3][x & 3] + 0.5) / 16 ? cols[Math.min(cols.length - 1, i + 1)] : cols[i]; gh.fillRect(x, y, 1, 1); } };
  const darkN = (() => { const s0 = sprite(tex.concord?.north, null); if (!s0) return null; const c = document.createElement('canvas'); c.width = s0.width; c.height = s0.height; const g = c.getContext('2d'); g.drawImage(s0, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(20,16,14,0.72)'; g.fillRect(0, 0, c.width, c.height); return c; })();
  function drawHook(t) {
    const last = HOOK.filter((b) => b[0] <= t).at(-1);
    const fl = last ? Math.exp(-(t - last[0]) * 4) : 0;
    ditH(0, 0, 135, 120, ['#141a2c', '#4b4560', '#5c2a22', '#a85a36'], (x, y) => 0.1 + 0.75 * (y / 120) ** 1.6 + 0.35 * fl * (y / 120));
    for (let x = 0; x < 135; x++) { const h = 4 + Math.floor(H32(x >> 2, 4, 2) * 8); gh.fillStyle = '#0e0d0c'; gh.fillRect(x, 120 - h, 1, h); } // ruiny a pahýly stromů na obzoru
    ditH(0, 120, 135, 240, ['#c4b8a0', '#857a68', '#524a3f', '#2b2722'], (x, y) => 0.15 + 0.55 * ((y - 120) / 120) + 0.2 * H32(x >> 1, y >> 1, 7) - 0.25 * fl);
    for (let k = 0; k < 14; k++) { const x = Math.floor(H32(k, 1, 4) * 135), y = 130 + Math.floor(H32(k, 2, 4) * 50); gh.fillStyle = '#2b2722'; gh.fillRect(x, y, 4, 2); gh.fillStyle = '#524a3f'; gh.fillRect(x + 1, y - 1, 2, 1); } // krátery
    for (let k = 0; k < 22; k++) { const x = k * 7, y = 182 + (k % 2); gh.fillStyle = '#0e0d0c'; gh.fillRect(x, y, 1, 5); gh.fillRect(x - 2, y + 1, 5, 1); } // drát
    for (const [t0, bx, by, r] of HOOK) {
      const a = t - t0; if (a < 0 || a > 2.4) continue;
      const rr = Math.max(2, Math.round(r * Math.min(1, a / 0.35)));
      const k = a < 0.12 ? 0 : a < 0.3 ? 1 : a < 0.55 ? 2 : a < 0.9 ? 3 : 4;
      if (k < 4) for (let y = -rr; y <= rr; y++) for (let x = -rr; x <= rr; x++) { const d = Math.hypot(x, y * 1.2) / rr + (H32(x + bx, y, k) - 0.5) * 0.35; if (d > 1 || by + y > by + 4) continue; gh.fillStyle = d < 0.25 - k * 0.05 ? '#e3d9c3' : d < 0.45 ? '#e8d27a' : d < 0.68 ? '#d98f3f' : d < 0.86 ? '#a85a36' : '#5c2a22'; gh.fillRect(bx + x, by + y, 1, 1); }
      else { const sm = Math.round(r * 0.8); for (let y = -sm; y <= sm; y++) for (let x = -sm; x <= sm; x++) { const d = Math.hypot(x, y) / sm + (H32(x, y + bx, 9) - 0.5) * 0.4; if (d > 1) continue; gh.fillStyle = d < 0.6 ? '#3d3730' : '#2b2722'; gh.fillRect(bx + x, Math.round(by - (a - 0.9) * 14) + y - sm, 1, 1); } }
      for (let j = 0; j < 10; j++) { const ang = -Math.PI * (0.15 + 0.7 * H32(j, bx, 3)), v = 40 + 50 * H32(j, by, 5); const px = bx + Math.cos(ang) * v * a, py = by + Math.sin(ang) * v * a + 60 * a * a; if (a < 1.6 && py < 240) { gh.fillStyle = j % 3 ? '#2b2722' : '#524a3f'; gh.fillRect(Math.round(px), Math.round(py), 2, 2); } } // hroudy hlíny
    }
    ditH(0, 196, 135, 240, ['#3d3730', '#2b2722', '#1c1a17'], (x, y) => 0.2 + 0.6 * ((y - 196) / 44) + 0.1 * H32(x >> 2, y >> 1, 11)); // val zákopu v popředí
    for (let x = 0; x < 135; x += 6) { gh.fillStyle = (x / 6) % 2 ? '#857a68' : '#6b6152'; gh.fillRect(x, 194, 6, 4); gh.fillStyle = '#c4b8a0'; gh.fillRect(x + 1, 194, 4, 1); } // pytle se sněhem
    if (darkN) for (const [x, d] of [[28, 0.6], [66, 1.1], [104, 0.2]]) { const duck = last && t - last[0] < 0.3 ? 2 : 0; gh.drawImage(darkN, Math.round(x - darkN.width / 2), 226 - darkN.height + duck); }
    if (fl > 0.05) { gh.fillStyle = `rgba(250,200,110,${(0.25 * fl).toFixed(3)})`; gh.fillRect(0, 0, 135, 240); }
    for (let k = 0; k < 90; k++) { const x = (H32(k, 1, 6) * 135 + t * 8) % 135, y = (H32(k, 2, 6) * 240 + t * (26 + (k % 4) * 6)) % 240; gh.fillStyle = '#e3d9c3'; gh.fillRect(Math.round(x), Math.round(y), 1, 1); } // sníh
  }
  // vůdci na konci: jejich kanceláře (kreslené scény, bez oken)
  const ls = await makeLeaderScenes(tex, anims); ls.canvas.id = 'w-lead'; root.insertBefore(ls.canvas, root.firstChild.nextSibling);
  let si = 0;
  function frame(t) {
    const f = fx(t);
    let [x, y, z] = camAt(t);
    if (t >= tt.m9 && t < tt.m12 && planes?.poseOf) { const P = planes.poseOf(0, t * 1000); if (P) { x = P.x; y = P.y + 8; z = 2.6; } }
    if (t >= tt.crash && t < tt.diary) { const [px, py] = t < hitT ? diveAt(Math.max(t, dive0)) : [cx1, noMan]; x = px; y = py + (t < hitT ? 12 : -6); z = 2.8; }
    cam.set(x, y, z * (1 + 0.05 * f.punch));
    for (const q of soldiers) if (q.sprite && q.vacant && q.sprite.alpha < 1) q.sprite.alpha = 1; // žádní duchové
    while (si < SHELLS.length && SHELLS[si][0] <= t) { const [, sx, sy, big] = SHELLS[si++]; life?.shell?.(sx, sy, big); }
    fight.update(t);
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    // hook (kreslená palba) a Den 1
    slam($('#w-real'), t, 0.15, tt.scale - 0.05, 1.4, -2);
    show('#w-realtag', t >= 0.3 && t < tt.scale ? 0.95 : 0);
    slam($('#w-all'), t, tt.scale + 0.9, tt.which - 0.05, 1.3, 0);
    slam($('#w-hooktxt'), t, tt.which + 0.05, tt.day1 - 0.05, 1.3, 0);
    const d1 = t >= tt.day1 && t < tt.comment;
    if (d1) drawDay1(t - tt.day1);
    show('#w-art', d1 ? 1 : 0);
    slam($('#w-day1'), t, tt.day1 + 0.1, tt.comment - 0.05, 1.4, 2);
    // komentář → voják
    const cm = $('#w-cmt');
    show(cm, win(t, tt.comment + 0.1, tt.roles - 0.1, 0.25));
    cm.querySelector('.t').textContent = typed('CONCORD', t, tt.comment + 0.5, 9);
    show(cm.querySelector('.rep'), t >= spawnT + 0.3 ? 1 : 0);
    const nt = $('#w-new');
    if (t >= spawnT && t < tt.roles) { const p = cam.toScreen ? cam.toScreen(nP.x, nP.y + 6) : null; nt.style.left = '50%'; nt.style.top = p ? `${p.y}px` : '54%'; show(nt, 0.95); } else show(nt, 0);
    // role
    const ro = t >= tt.roles && t < tt.harder;
    show('#w-dim', ro ? 1 : t >= tt.diary && t < tt.joinC ? 0.85 : 0);
    if (ro) drawRoles(t - tt.roles);
    show('#w-roles', ro ? 1 : 0);
    roleEls.forEach((el, i) => show(el, ro && t > tt.roles + 0.3 + i * 0.35 ? 1 : 0));
    // montáž
    for (const k of ['m3', 'm8', 'm9', 'm12', 'm15', 'm17', 'crash']) { const nxt = cuts[cuts.indexOf(k) + 1]; slam($(`#w-${k}`), t, tt[k] + 0.05, tt[nxt] - 0.05, 1.3, -2); }
    show('#w-night', t >= tt.m8 && t < tt.m9 ? 1 : 0);
    const cd = t >= tt.m15 && t < tt.m17;
    show('#w-cards', cd ? 1 : 0);
    cards.forEach((im, i) => { const u = easeOut(clamp01((t - tt.m15 - i * 0.18) / 0.35)); im.style.left = `${8 + i * 15}%`; im.style.top = `${40 + Math.abs(i - 2) * 14 - 40 * (1 - u)}px`; im.style.transform = `rotate(${(i - 2) * 7}deg)`; im.style.opacity = u; });
    const sn = t >= tt.m17 && t < tt.crash;
    if (sn) drawSnow(t);
    show('#w-snow', sn ? 1 : 0);
    // deník a rod
    show('#w-diary', t >= tt.diary + 0.1 && t < tt.joinC ? 1 : 0);
    const per = (tt.joinC - tt.diary) * 0.55 / DIARY.length;
    entries.forEach((el, i) => { const a = tt.diary + 0.3 + i * per; el.innerHTML = t >= a ? `<b>DAY ${DIARY[i][0]}</b>${typed(DIARY[i][1], t, a, 60)}` : ''; });
    const fallT = tt.diary + (tt.joinC - tt.diary) * 0.6;
    slam($('#w-fallen'), t, fallT, tt.joinC - 0.05, 1.6, -12);
    slam($('#w-heir'), t, fallT + 0.5, tt.joinC - 0.05, 1.25, 0);
    // počty a výzva
    const lo = t >= tt.joinC && t < tt.joinH ? ['conHall', t - tt.joinC] : t >= tt.joinH && t < tt.cta ? ['hegHQ', t - tt.joinH] : null;
    if (lo) ls.draw(lo[0], lo[1]);
    show('#w-lead', lo ? 1 : 0);
    slam($('#w-joinC'), t, tt.joinC + 0.15, tt.joinH - 0.05, 1.25, -2);
    slam($('#w-joinH'), t, tt.joinH + 0.15, tt.cta - 0.05, 1.25, 2);
    slam($('#w-cta'), t, tt.cta + 0.2, END - 1.3, 1.25, -2);
    const logo = t >= END - 1.3, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.3) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>&amp;</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3) { subEl.style.opacity = 1; subEl.style.top = lo ? '46%' : 'auto'; subEl.style.bottom = lo ? 'auto' : '7%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
