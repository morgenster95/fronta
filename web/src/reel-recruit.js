// Akviziční reel „ONE COMMENT. ONE SOLDIER.“ (12. 12. 2026): jak se hraje, ukázky skutečných funkcí. Mapa ze hry + snímky webu (marketing/reels/recruit/).
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, slam, clamp01, easeOut, ease } from './reel-kit.js';
import script from '../../marketing/reels/recruit.script.json';
import cardImg from '../../marketing/reels/recruit/card.png';
import houseImg from '../../marketing/reels/recruit/house.png';
import boardsImg from '../../marketing/reels/recruit/boards.png';
import vane from '../../marketing/reels/recruit/vane.png';
import hale from '../../marketing/reels/recruit/hale.png';
const cardUrls = Object.values(import.meta.glob('../../marketing/reels/recruit/card_0*.png', { eager: true, import: 'default' }));
const SPR = import.meta.glob('../../web/public/assets/soldiers/{hegemony,concord}_*.png', { eager: true, import: 'default' });
const DIRS = ['south', 'south-west', 'west', 'north-west', 'north', 'north-east', 'east', 'south-east'];
const spr = (f, d) => SPR[Object.keys(SPR).find((k) => k.endsWith(`/${f}_${d}.png`))];
const files = import.meta.glob('../../marketing/reels/recruit.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
.rc { position: absolute; left: 6%; right: 6%; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; opacity: 0; text-shadow: 5px 5px 0 #0e0d0c; }
.rc .big { font-size: 50px; line-height: 1.15; background: rgba(14,13,12,0.88); border-top: 6px solid #d98f3f; border-bottom: 6px solid #d98f3f; padding: 22px 12px; } .rc .big i { font-style: normal; color: #d98f3f; }
.rc .sm { font-family: 'VT323', monospace; font-size: 38px; margin-top: 12px; background: rgba(14,13,12,0.88); display: inline-block; padding: 4px 16px; }
.rc img.pan { max-height: 410px; width: auto; max-width: 88%; border: 8px solid #d98f3f; image-rendering: auto; display: block; margin: 0 auto; }
.rc img.px { image-rendering: pixelated; }
.rc .bub { display: inline-block; background: #e3d9c3; color: #0e0d0c; border: 6px solid #0e0d0c; padding: 16px 30px; font-size: 52px; text-shadow: none; }
.rc .bub small { display: block; font-family: 'VT323', monospace; font-size: 30px; color: #524a3f; text-align: left; }
.rc .tag { display: inline-block; background: #0e0d0c; border: 4px solid #d98f3f; color: #d98f3f; font-size: 34px; padding: 8px 18px; margin: 10px 0; }
.rc .lead { display: flex; justify-content: center; gap: 70px; } .rc .lead img { width: 220px; border: 8px solid #d98f3f; image-rendering: pixelated; }
.rc .rk { display: flex; justify-content: center; gap: 14px; align-items: flex-end; font-size: 20px; } .rc .rk div { background: rgba(14,13,12,0.88); padding: 12px 10px; }
.rc .rk b { display: block; font-size: 70px; color: #d98f3f; line-height: 1; font-weight: 400; margin-bottom: 8px; }
.rc .fan { position: relative; height: 430px; } .rc .fan img { position: absolute; top: 40px; width: 25%; image-rendering: pixelated; filter: drop-shadow(8px 8px 0 #0e0d0c); }
.rc .tt { display: flex; justify-content: center; gap: 40px; } .rc .tt > div { width: 44%; } .rc .tt img.sp { width: 100%; image-rendering: pixelated; background: rgba(14,13,12,0.6); border: 6px solid #d98f3f; }
.rc .tt .tag { font-size: 30px; margin: 0; } .rc .tt img.pt { width: 36%; image-rendering: pixelated; border: 6px solid #d98f3f; display: block; margin: 0 auto 10px; }
#rc-flash { position: absolute; inset: 0; background: #fff; opacity: 0; pointer-events: none; z-index: 50; }
.rc .url { font-size: 38px; margin-top: 14px; background: rgba(14,13,12,0.9); display: inline-block; padding: 6px 18px; color: #d98f3f; }
`;

export async function startRecruitReel({ cam, life, soldiers }) {
  let vo = files['../../marketing/reels/recruit.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo), END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sub = subtitles(vo);
  const ids = ['hook', 'side', 'card', 'rank', 'raid', 'call', 'board', 'house', 'cta'];
  const fx = transitions(ids.slice(1).map((k) => [tt[k] - 0.08, 'whip', 0.3]));
  const SFX = [...ids.map((k) => [tt[k], 'drum', 0]), [END - 1.3, 'end', 0]];
  const hero = soldiers.find((s) => s.handle === 'rylan_45h' && !s.vacant) || soldiers.find((s) => !s.vacant && s.handle && s.faction === 0 && s.slot?.line === 'front');
  const fr = soldiers.filter((s) => !s.vacant && s.handle && s.slot?.line === 'front');
  const h0 = fr.filter((s) => s.faction === 0), c0 = fr.filter((s) => s.faction === 1);
  const med = (a) => a.map((s) => s.y).sort((p, q) => p - q)[a.length >> 1];
  const midY = (med(h0) + med(c0)) / 2, midX = hero.x;
  const wire = soldiers.filter((s) => s.onWire);
  life.debug.quiet?.(true);
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
   <div id="rc-hook" class="rc" style="top:30%"><div class="bub"><small>new comment</small>HEGEMONY</div><br><div class="tag" id="rc-new" style="margin-top:640px">YOUR SOLDIER: IVO RYLAN</div></div>
   <div id="rc-hookt" class="rc" style="top:58%"><div class="big">ONE COMMENT.<br><i>ONE SOLDIER.</i></div></div>
   <div id="rc-side" class="rc" style="top:15%"><div class="tt"><div><img class="pt" src="${vane}"><img class="sp" id="rc-sh" src=""><div class="tag" id="rc-th" style="margin-top:8px">HEGEMONY</div></div><div><img class="pt" src="${hale}"><img class="sp" id="rc-sc" src=""><div class="tag" id="rc-tc" style="margin-top:8px">CONCORD</div></div></div></div>
   <div id="rc-sidet" class="rc" style="top:58%"><div class="big">PICK A SIDE.</div><div class="sm">comment HEGEMONY or CONCORD</div></div>
   <div id="rc-card" class="rc" style="top:15%"><img class="pan" src="${cardImg}"></div>
   <div id="rc-cardt" class="rc" style="top:58%"><div class="big">A NAME. A CARD.<br><i>A DIARY.</i></div></div>
   <div id="rc-rank" class="rc" style="top:25%"><div class="rk"><div><b>—</b>PRIVATE</div><div><b>^^</b>CORPORAL</div><div><b>^^^</b>SERGEANT</div></div><div class="tag" style="margin-top:40px">leads the 2nd Squad</div></div>
   <div id="rc-rankt" class="rc" style="top:58%"><div class="big">EARN<br><i>STRIPES.</i></div></div>
   <div id="rc-raid" class="rc" style="top:15%"><div class="fan">${cardUrls.slice(0, 5).map((u, i) => `<img src="${u}" style="left:${50 + (i - 2) * 15.5 - 12.5}%;transform:rotate(${(i - 2) * 9}deg);top:${40 + Math.abs(i - 2) * 30}px" data-i="${i}">`).join('')}</div></div>
   <div id="rc-raidt" class="rc" style="top:58%"><div class="big">RAID.<br><i>FIND CARDS.</i></div></div>
   <div id="rc-call" class="rc" style="top:18%"><div class="tag" style="font-size:54px">RAID</div><br><div class="tag" style="font-size:54px">WIRE</div><br><div class="tag" style="font-size:54px">MASK</div></div>
   <div id="rc-callt" class="rc" style="top:58%"><div class="big">ANSWER<br><i>THE CALL.</i></div></div>
   <div id="rc-board" class="rc" style="top:15%"><img class="pan" src="${boardsImg}"></div>
   <div id="rc-boardt" class="rc" style="top:58%"><div class="big">CLIMB<br><i>THE RANKS.</i></div></div>
   <div id="rc-house" class="rc" style="top:13%"><img class="pan" src="${houseImg}"></div>
   <div id="rc-houset" class="rc" style="top:58%"><div class="big">FALL?<br><i>YOUR HEIR<br>STEPS UP.</i></div><div class="sm">build a house that lasts</div></div>
   <div id="rc-ctat" class="rc" style="top:36%"><div class="big">YOUR SOLDIER<br><i>IS WAITING.</i></div><div class="sm">comment HEGEMONY or CONCORD</div><br><div class="url">mudandiron.app</div></div>
   <div id="rc-flash"></div>
   <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  const paint = fxLayers(root);
  const $ = (s) => root.querySelector(s);
  const game = document.querySelector('canvas');
  // které prvky v jaké části (od kdy do kdy)
  const parts = { hook: ['#rc-hook', '#rc-hookt'], side: ['#rc-side', '#rc-sidet'], card: ['#rc-card', '#rc-cardt'], rank: ['#rc-rank', '#rc-rankt'], raid: ['#rc-raid', '#rc-raidt'], call: ['#rc-call', '#rc-callt'], board: ['#rc-board', '#rc-boardt'], house: ['#rc-house', '#rc-houset'], cta: ['#rc-ctat'] };
  const solid = new Set(['card', 'rank', 'board', 'house']); // záběr na panel: mapa pod ním ztmavená
  function frame(t) {
    const f = fx(t);
    const u = (a, b) => ease(clamp01((t - a) / (b - a)));
    let cur = 'hook';
    for (const k of ids) if (t >= tt[k]) cur = k;
    const i = ids.indexOf(cur), nextT = i < ids.length - 1 ? tt[ids[i + 1]] : END - 1.3;
    let x = midX, y = midY, z = 3;
    if (cur === 'hook') { x = hero.x; y = hero.y; z = 3.2; }
    else if (cur === 'side') { y = midY; z = 1.6; x = midX + 40 * u(tt.side, nextT); }
    else if (cur === 'raid' || cur === 'call') { const w = wire[wire.length >> 1] || hero; x = w.x; y = w.y - 6; z = 4; }
    else if (cur === 'cta') { z = 1.2; x = midX + 60 * u(tt.cta, END); }
    else { x = hero.x; y = hero.y - 4; z = 3; }
    cam.set(x + 14 * Math.sin(t * 1.7), y, z * (1 + 0.06 * Math.sin(t * 3.1)));
    if (game) game.style.filter = solid.has(cur) ? 'brightness(0.35) saturate(0.6)' : 'sepia(0.2) brightness(0.85) contrast(1.1) saturate(0.8)';
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    for (const k of ids) {
      const a = tt[k], b = k === 'cta' ? END - 1.3 : tt[ids[ids.indexOf(k) + 1]] - 0.05;
      parts[k].forEach((sel, n) => {
        const el = $(sel), lt = t - a - n * 0.12;
        if (t < a || t > b) { el.style.opacity = 0; return; }
        const u = clamp01(lt / 0.2), over = u < 1 ? 0.55 + 0.6 * ease(u) : 1 + 0.05 * Math.sin(lt * 16) * Math.exp(-lt * 1.5);
        el.style.opacity = lt < 0 ? 0 : (lt < 0.5 && Math.floor(lt * 18) % 2 && lt < 0.25 ? 0.4 : 1);
        el.style.transform = `scale(${over}) rotate(${(1 - u) * (n ? 3 : -3)}deg)`;
      });
    }
    const flash = ids.reduce((m, k) => Math.max(m, t >= tt[k] ? Math.max(0, 1 - (t - tt[k]) / 0.18) : 0), 0);
    $('#rc-flash').style.opacity = flash * 0.55;
    // otáčení vojáků (8 směrů ze spritů hry) a blikání jmen
    const di = Math.floor(t * 7) % 8;
    $('#rc-sh').src = spr('hegemony', DIRS[di]); $('#rc-sc').src = spr('concord', DIRS[(di + 4) % 8]);
    $('#rc-th').style.opacity = Math.floor(t * 4) % 2 ? 1 : 0.55; $('#rc-tc').style.opacity = Math.floor(t * 4) % 2 ? 0.55 : 1;
    // karty: po jedné, s rozdílným zpožděním
    const rl = t - tt.raid; root.querySelectorAll('#rc-raid img').forEach((im) => { const i = +im.dataset.i, uu = clamp01((rl - 0.08 * i) / 0.18); im.style.opacity = uu; im.style.marginTop = `${(1 - uu) * -300}px`; });
    // hodnosti po jedné; výzvy RAID/WIRE/MASK střídavě blikají
    const kl = t - tt.rank; root.querySelectorAll('#rc-rank .rk div').forEach((d, i) => { d.style.opacity = clamp01((kl - 0.12 - 0.22 * i) / 0.1); });
    const cl = t - tt.call; root.querySelectorAll('#rc-call .tag').forEach((d, i) => { d.style.opacity = Math.floor(cl * 5) % 3 === i ? 1 : 0.35; });
    const logo = t >= END - 1.3, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.3) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>AND</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (false && s && !logo && t >= 0.3) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
