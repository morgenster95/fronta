// Akviziční reel „COMMENT ONE WORD. GET A SOLDIER.“ (12. 12. 2026): vše přímo na mapě hry, herci ze spritů hry (makeFight), žádné screenshoty.
// Hook (komentář → voják naběhne do zákopu) → dvě strany a vůdci → hodnosti a družstvo → noční raid a karta → pád a dědic → výzva.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, camPath, transitions, fxLayers, clamp01, ease, easeOut, tagAt } from './reel-kit.js';
import { makeFight } from './fight-fx.js';
import script from '../../marketing/reels/recruit.script.json';
import vane from '../../web/public/assets/leaders/vane.png';
import hale from '../../web/public/assets/leaders/hale.png';
import card1 from '../../web/public/assets/cards/card_03.png';
import { loadImage } from './assets.js';
import medalHeg from '../../docs/mockups/medals/png/service_heg.png';

const files = import.meta.glob('../../marketing/reels/recruit.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
.rc { position: absolute; left: 6%; right: 6%; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; opacity: 0; text-shadow: 5px 5px 0 #0e0d0c; }
.rc .big { font-size: 56px; line-height: 1.15; background: rgba(14,13,12,0.86); border-top: 6px solid #d98f3f; border-bottom: 6px solid #d98f3f; padding: 20px 12px; } .rc .big i { font-style: normal; color: #d98f3f; }
.rc .sm { font-family: 'VT323', monospace; font-size: 38px; margin-top: 10px; background: rgba(14,13,12,0.88); display: inline-block; padding: 4px 16px; }
.rc .bub { display: inline-block; background: #e3d9c3; color: #0e0d0c; border: 6px solid #0e0d0c; padding: 14px 28px; font-size: 52px; text-shadow: none; }
.rc .bub small { display: block; font-family: 'VT323', monospace; font-size: 30px; color: #524a3f; text-align: left; }
.rc .ld { position: absolute; width: 22%; border: 8px solid #d98f3f; image-rendering: pixelated; top: 0; }
.rc .tg { display: inline-block; background: #0e0d0c; border: 4px solid #d98f3f; color: #d98f3f; font-size: 30px; padding: 8px 16px; white-space: nowrap; transform: translate(-50%, -100%); position: absolute; text-shadow: none; }
.rc .cd { width: 36%; image-rendering: pixelated; filter: drop-shadow(8px 8px 0 #0e0d0c); }
.rc .url { font-size: 40px; margin-top: 14px; background: rgba(14,13,12,0.9); display: inline-block; padding: 6px 18px; color: #d98f3f; }
`;

export async function startRecruitReel({ cam, life, soldiers, tex, anims }) {
  let vo = files['../../marketing/reels/recruit.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo), END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const ids = ['hook', 'side', 'rank', 'raid', 'heir', 'medal', 'cta'];
  const fx = transitions(ids.slice(1).map((k) => [tt[k] - 0.05, 'black', 0.35]));
  const SFX = [...ids.map((k) => [tt[k], 'drum', 0]), [END - 1.3, 'end', 0]];
  const pos = (q) => (q?.sprite ? { x: q.sprite.x, y: q.sprite.y } : q);
  const fr = soldiers.filter((s) => !s.vacant && s.handle && s.slot?.line === 'front');
  const h0 = fr.filter((s) => s.faction === 0), c0 = fr.filter((s) => s.faction === 1);
  const med = (a) => a.map((s) => pos(s).y).sort((p, q) => p - q)[a.length >> 1];
  const hero = soldiers.find((s) => s.handle === 'rylan_45h' && !s.vacant) || h0[h0.length >> 1];
  const P = pos(hero), cx = P.x, cy = P.y, cyC = med(c0), mid = (cy + cyC) / 2;
  life.debug.quiet?.(true);
  document.body.classList.add('reel');
  const fight = await makeFight({ anims, soldiers, tex });
  const T = { hook: tt.hook, side: tt.side, rank: tt.rank, raid: tt.raid, heir: tt.heir, medal: tt.medal, cta: tt.cta };
  // Concord: hrdina na druhé straně (zády ke kameře, míří na sever); u něj se odehraje představení strany a hodnosti
  const cHero = c0.slice().sort((p, q) => Math.abs(pos(p).x - cx) - Math.abs(pos(q).x - cx))[0], B = pos(cHero), bx = B.x, by = B.y;
  // obránce pro souboj lopatami: skutečný hegemonský voják ve stejné linii kousek od hrdiny
  const duelD = h0.filter((s) => { const q = pos(s); return Math.abs(q.y - cy) < 12 && Math.abs(q.x - cx) > 130 && Math.abs(q.x - cx) < 260; }).sort((p, q) => pos(p).x - pos(q).x)[0] || h0[0];
  const D0 = pos(duelD);
  for (const s of soldiers) { const q = pos(s); if (s.sprite && ((Math.abs(q.x - cx) < 110 && Math.abs(q.y - cy) < 26) || (Math.abs(q.x - bx) < 110 && Math.abs(q.y - by) < 26))) fight.puppet({ x: -9999, y: -9999, from: 0, to: END, keys: [], hide: s }); }
  const mk = (key, dir) => ({ run: (t0, move, fps = 12) => ({ t0, key, dir, anim: 'run', fps, loop: true, move }), an: (anim, t0, extra = {}) => ({ t0, key, dir, anim, fps: extra.fps || 8, loop: !!extra.loop }), still: (t0) => ({ t0, key, dir }) });
  const Hg = mk('hegemony', 'south'), Cn = mk('concord', 'north'), CW = mk('concord', 'west'), CE = mk('concord', 'east');
  // Hegemonie: hrdina naběhne (hook), pak střílí, padne a leží; sousedi střílí; dědic naběhne na jeho místo
  [-2, -1, 1, 2].forEach((k, i) => fight.puppet({ x: cx + k * 26, y: cy, from: 0, to: T.rank, keys: [Hg.still(0), Hg.an('idle', 1.5, { loop: true, fps: 4 })] }));
  [-2, -1, 1, 2].forEach((k, i) => fight.puppet({ x: cx + k * 26, y: cy, from: T.heir, to: END, keys: [Hg.still(T.heir), Hg.an('fire', T.heir + 0.1 + i * 0.25, { loop: true })] }));
  [-2, -1, 0, 1, 2].forEach((k) => fight.puppet({ x: cx + k * 26, y: cy, from: T.rank, to: T.heir, keys: [Hg.still(T.rank), Hg.an('idle', T.rank + 0.3, { loop: true, fps: 4 })] }));
  fight.puppet({ x: cx, y: cy - 120, from: 0, to: T.rank, keys: [Hg.run(0, [cx, cy, 2.0]), Hg.an('salute', 2.0, { fps: 7 }), Hg.still(3.2)] });
  fight.puppet({ x: cx, y: cy, from: T.heir, to: END, keys: [Hg.still(T.heir), Hg.an('fire', T.heir + 0.2, { loop: true }), Hg.an('fall', T.heir + 1.9, { fps: 7 })] });
  fight.puppet({ x: cx + 18, y: cy - 120, from: T.heir + 3.0, to: END, keys: [Hg.run(T.heir + 3.0, [cx + 18, cy + 2, 1.7]), Hg.an('salute', T.heir + 4.7, { fps: 7 }), Hg.still(T.heir + 5.6)] });
  // Concord: představení strany (naběhne a zasalutuje), pak hodnost a družstvo za ním
  [-2, -1, 1, 2].forEach((k, i) => fight.puppet({ x: bx + k * 26, y: by, from: 0, to: T.raid, keys: [Cn.still(0), Cn.an('fire', T.side + 0.5 + i * 0.3, { loop: true }), Cn.an('idle', T.rank - 0.3, { loop: true, fps: 4 })] }));
  // vběhnou zákopem z boku (z jihu by je zakrýval titulek a val): hrdina zprava, družstvo z obou stran
  fight.puppet({ x: bx + 190, y: by, from: 0, to: T.raid, keys: [{ ...CW.run(T.side, [bx, by, 1.9]), t0: T.side }, Cn.still(T.side + 1.9), Cn.an('fire', T.side + 2.3, { loop: true }), Cn.an('wave', T.rank + 0.6, { loop: true, fps: 6 }), Cn.an('idle', T.rank + 3.2, { loop: true, fps: 4 })] });
  [[-52, 0.1], [52, 0.25], [-78, 0.4]].forEach(([dx, d]) => { const R = dx < 0 ? CE : CW, x0 = bx + dx + (dx < 0 ? -170 : 170); fight.puppet({ x: x0, y: by, from: T.rank, to: T.raid - 0.1, keys: [R.run(T.rank + d, [bx + dx, by, 1.5]), Cn.still(T.rank + d + 1.5), Cn.an('fire', T.rank + d + 1.9, { loop: true })] }); });
  // noc: raideři Hegemonie se plazí k nepříteli, pak souboj lopatami v zákopě
  [-30, -10, 10, 30].forEach((dx, i) => fight.puppet({ x: cx + dx, y: cy + 16, from: T.raid, to: T.raid + 2.7, keys: [{ t0: T.raid + 0.1 * i, key: 'hegemony', dir: 'south', anim: 'crawl', fps: 7, loop: true, move: [cx + dx + 8 * (i % 2 ? 1 : -1), cy + 150, 2.6] }] }));
  fight.scene({ at: T.raid + 2.8, defender: duelD, side: 1, win: 'defender', end: T.heir - 0.2 });

  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  const cardImg = await loadImage(card1);
  root.innerHTML = `
   <div id="rc-bub" class="rc" style="top:14%"><div class="bub"><small>new comment</small>HEGEMONY</div></div>
   <div id="rc-tag" class="rc" style="left:0;right:auto"><div class="tg" id="rc-tagt">YOUR SOLDIER</div></div>
   <div id="rc-hook" class="rc" style="top:60%"><div class="big">COMMENT<br><i>ONE WORD.</i></div></div>
   <div id="rc-ld" class="rc" style="top:13%"><img class="ld" id="rc-vane" src="${vane}" style="left:0"><img class="ld" id="rc-hale" src="${hale}" style="right:0"></div>
   <div id="rc-side" class="rc" style="top:60%"><div class="big" id="rc-sidet">HEGEMONY</div><div class="sm">comment HEGEMONY or CONCORD</div></div>
   <div id="rc-rank" class="rc" style="top:60%"><div class="big">EARN STRIPES.<br><i>LEAD A SQUAD.</i></div></div>
   <div id="rc-raid" class="rc" style="top:15%"><div class="big">NIGHT RAID.<br><i>FIND RARE CARDS.</i></div></div>
   <div id="rc-card" class="rc" style="top:57%;left:auto;right:5%;width:30%"><img class="cd" style="width:100%" src="${card1}"></div>
   <div id="rc-heir" class="rc" style="top:60%"><div class="big">FALL?<br><i>YOUR HEIR TAKES OVER.</i></div></div>
   <div id="rc-medal" class="rc" style="top:60%"><div class="big">WIN MEDALS.<br><i>BUILD A HOUSE.</i></div></div>
   <div id="rc-med" class="rc" style="top:14%"><img id="rc-med1" src="${medalHeg}" style="width:24%;image-rendering:pixelated;filter:drop-shadow(6px 6px 0 #0e0d0c)"><div class="tg" id="rc-med2" style="position:static;transform:none;margin-top:18px;display:block">SERVICE MEDAL</div><div class="tg" id="rc-med3" style="position:static;transform:none;margin-top:14px;display:block">YOUR HOUSE · 2ND GEN.</div></div>
   <div id="rc-cta" class="rc" style="top:60%"><div class="big">YOUR SOLDIER<br><i>IS WAITING.</i></div><div class="sm">comment HEGEMONY or CONCORD</div><br><div class="url">mudandiron.app</div></div>
   <div id="rd-big"></div>`;
  document.body.appendChild(root);
  const paint = fxLayers(root);
  const $ = (s) => root.querySelector(s);
  const game = document.querySelector('canvas');
  const K = camPath([
    [0, cx, cy + 4, 4], [T.side - 0.05, cx, cy + 4, 4],
    [T.side, bx, by + 4, 4.6, 'cut'], [T.side + 2.6, bx, by + 4, 4.6], [T.side + 3.7, bx, mid, 1.5], [T.rank - 0.05, bx, mid, 1.5],
    [T.rank, bx, by + 4, 4.4, 'cut'], [T.raid - 0.05, bx, by + 4, 4.8],
    [T.raid, cx, cy + 40, 3.6, 'cut'], [T.raid + 2.7, cx, cy + 100, 3.4], [T.raid + 2.8, D0.x - 8, D0.y - 18, 6, 'cut'], [T.heir - 0.05, D0.x - 8, D0.y - 18, 6.4],
    [T.heir, cx, cy - 22, 4.6, 'cut'], [T.cta - 0.05, cx + 4, cy - 22, 5],
    [T.medal, cx + 14, cy - 30, 6, 'cut'], [T.cta - 0.05, cx + 14, cy - 30, 6.6], [T.cta, cx + 4, cy - 22, 5, 'cut'], [END - 1.3, cx + 4, cy - 22, 3.2], [END, cx + 4, cy - 22, 3.2],
  ]);

  let shellT = 0;
  const show = (sel, t, a, b, n = 0) => { const el = $(sel), lt = t - a - n * 0.2, u = ease(clamp01(lt / 0.35)); el.style.opacity = t < a || t > b ? 0 : Math.min(u, clamp01((b - t) / 0.25)); el.style.transform = `translateY(${(1 - u) * 20}px) scale(${0.95 + 0.05 * u})`; };
  function frame(t) {
    const f = fx(t);
    const [x, y, z] = K(t);
    cam.set(x, y, z);
    for (const q of soldiers) if (q.sprite && q.vacant && q.sprite.alpha < 1) q.sprite.alpha = 1;
    fight.update(t);
    const night = t >= T.raid && t < T.heir;
    const tgx = t < T.rank ? (t < T.side ? cx : bx) : (t < T.raid ? bx : cx), tgy = t < T.side ? cy : (t < T.raid ? by : cy);
    if (game) game.style.filter = night ? 'brightness(0.55) saturate(0.7) hue-rotate(15deg) contrast(1.15)' : 'sepia(0.15) brightness(0.92) contrast(1.08) saturate(0.85)';
    // přestřelka: dopady po obou stranách při představení stran, noční dopady při raidu
    if ((t >= T.side + 2.6 && t < T.rank - 0.3) || (night && t < T.raid + 2.7)) { const k = Math.floor(t * 2.2); if (k !== shellT) { shellT = k; life.debug.shell?.(cx + ((k * 61) % 160) - 60, (night ? cy + 40 + ((k * 37) % 120) : (k % 2 ? cy + 70 : cyC - 70)), false); } }
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    // hook: bublina komentáře → jmenovka nad vojákem
    show('#rc-bub', t, 0.2, 2.4); show('#rc-hook', t, 0.6, T.side - 0.1);
    const c = { x, y, zoom: z, w: innerWidth, h: innerHeight };
    const tagOn = (t >= 2.4 && t < T.side - 0.1) || (t >= T.side + 2.0 && t < T.side + 3.5) || (t >= T.rank + 0.5 && t < T.raid - 0.1);
    $('#rc-tagt').textContent = t < T.rank ? 'YOUR SOLDIER' : 'SERGEANT · 2ND SQUAD';
    tagAt($('#rc-tag'), { x: tgx, y: tgy }, c, tagOn ? 1 : 0, 30);
    // strany: vůdci vjedou a jména se střídají podle kamery
    show('#rc-ld', t, T.side + 0.1, T.rank - 0.1); show('#rc-side', t, T.side + 0.3, T.rank - 0.1);
    const onCon = t < T.side + 2.6; $('#rc-sidet').innerHTML = onCon ? '<i style="color:#c9c26a">CONCORD</i>' : 'HEGEMONY';
    $('#rc-vane').style.opacity = onCon ? 0.35 : 1; $('#rc-hale').style.opacity = onCon ? 1 : 0.35;
    show('#rc-rank', t, T.rank + 0.1, T.raid - 0.1); show('#rc-raid', t, T.raid + 0.1, T.heir - 0.1);
    // karta vyskočí na konci raidu
    const cu = easeOut(clamp01((t - (T.heir - 2.0)) / 0.5)); $('#rc-card').style.opacity = t >= T.heir - 2.0 && t < T.heir - 0.1 ? 1 : 0; $('#rc-card').style.transform = `translateY(${(1 - cu) * 120}px) scale(${0.6 + 0.4 * cu}) rotate(${(1 - cu) * -12}deg)`;
    show('#rc-heir', t, T.heir + 0.1, T.medal - 0.1);
    show('#rc-medal', t, T.medal + 0.1, T.cta - 0.1); show('#rc-med', t, T.medal + 0.2, T.cta - 0.1);
    const mu = easeOut(clamp01((t - T.medal - 0.4) / 0.5)); $('#rc-med1').style.transform = `scale(${0.4 + 0.6 * mu}) rotate(${(1 - mu) * 25}deg)`;
    $('#rc-med2').style.opacity = clamp01((t - T.medal - 1.6) / 0.4); $('#rc-med3').style.opacity = clamp01((t - T.medal - 2.9) / 0.4);
    show('#rc-cta', t, T.cta + 0.1, END - 1.3);
    const logo = t >= END - 1.3, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.3) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>AND</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
