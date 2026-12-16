// Reel „TANK CALL“ (16. 12. 2026): 13 s, bez hlasu, jen text + hudba. Nábor 34 tankistů (Hegemonie 24 míst, Concord 10), los z nových komentářů.
// Záběry: depo tanků na mapě → rozdělená obrazovka 24 × 10 míst → komentáře a 34 karet → tank na frontě a dopad granátu → oddálení na zákopy → dva tanky proti sobě.
// Čísla: 24 = 3 Eisenwurmy × 8, 10 = 5 Alderů × 2 (theme.tanks); 34 = součet. /?reel=tankcall&vacant=700 (jen vývojový server).
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, transitions, fxLayers, clamp01, win, easeOut, ease, tagAt } from './reel-kit.js';

const ASSETS = `${import.meta.env.BASE_URL}assets`;
const SEATS = [24, 10];
const CSS = `${BASE}${FX_CSS}
.tc { position: absolute; opacity: 0; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; text-align: center; left: 3%; right: 3%; background: rgba(14,13,12,0.78); padding: 14px 8px 18px; border-top: 5px solid #d98f3f; }
#tc-chips { inset: 0; opacity: 1 !important; }
.tc b { font-weight: 400; color: #d98f3f; }
#tc-h1 { top: 17%; font-size: 82px; line-height: 1.08; }
#tc-split { inset: 0; background: #14110f; opacity: 0; display: flex; }
#tc-split .col { flex: 1; position: relative; border-right: 4px solid #0e0d0c; overflow: hidden; }
#tc-split .col:last-child { border: 0; }
#tc-split .ttl { position: absolute; left: 0; right: 0; top: 16%; text-align: center; font-family: 'Silkscreen', monospace; font-size: 44px; line-height: 1.05; text-shadow: 4px 4px 0 #0e0d0c; }
#tc-split .ttl big { display: block; font-size: 128px; line-height: 1; color: #e3d9c3; } #tc-split .ttl small { display: block; font-size: 30px; margin-top: 4px; }
#tc-split img.tk { position: absolute; left: 50%; image-rendering: pixelated; transform: translateX(-50%); }
#tc-split .seats { position: absolute; left: 50%; transform: translateX(-50%); display: grid; gap: 8px; }
#tc-split .seat { width: 76px; height: 76px; background: #2a2622; border: 4px solid #4a443d; display: flex; align-items: center; justify-content: center; font-family: 'Silkscreen', monospace; font-size: 40px; color: #4a443d; }
#tc-split .seat.on { color: #14110f; }
#tc-pile { inset: 0; background: rgba(14,13,12,0.62); opacity: 0; }
.tc-chip { position: absolute; font-family: Arial, Helvetica, sans-serif; font-weight: 700; font-size: 34px; background: #f4f1ea; color: #111; border-radius: 18px; padding: 10px 18px; box-shadow: 0 6px 0 rgba(0,0,0,0.45); white-space: nowrap; opacity: 0; }
.tc-chip.c { background: #dfe6c8; }
#tc-cards { position: absolute; left: 50%; top: 56%; transform: translate(-50%, -50%); display: grid; grid-template-columns: repeat(8, 1fr); gap: 9px; opacity: 0; }
.tc-card { width: 108px; height: 130px; background: #e3d9c3; border: 5px solid #0e0d0c; box-shadow: 6px 6px 0 #0e0d0c; display: flex; align-items: center; justify-content: center; }
.tc-card.h { border-color: #6f777b; } .tc-card.c { border-color: #7b8a4a; } .tc-card.pick { background: #f0d98c; border-color: #d98f3f; box-shadow: 0 0 0 5px rgba(240,201,140,0.55), 6px 6px 0 #0e0d0c; }
.tc-card { position: relative; } .tc-card.tanker::after { content: 'TANK'; position: absolute; left: 0; right: 0; bottom: 3px; text-align: center; font-family: 'Silkscreen', monospace; font-size: 18px; color: #8c2a1e; }
.tc-card img { width: 88px; height: 88px; image-rendering: pixelated; }
#tc-h2 { top: 17%; font-size: 60px; line-height: 1.1; } #tc-h3 { top: 62%; font-size: 62px; line-height: 1.1; }
#tc-h4 { top: 64%; font-size: 62px; line-height: 1.1; } #tc-h5 { top: 15%; font-size: 76px; line-height: 1.08; }
#tc-h5 small { display: block; font-size: 44px; color: #f0c98c; margin-top: 12px; } #tc-h5 i { display: block; font-style: normal; font-family: 'VT323', monospace; font-size: 40px; color: #c9b99a; margin-top: 14px; text-shadow: 3px 3px 0 #0e0d0c; }
.tc-world { position: absolute; image-rendering: pixelated; opacity: 0; transform-origin: 50% 100%; }
.tc-tag { position: absolute; transform: translate(-50%, -100%); font-family: 'Silkscreen', monospace; font-size: 36px; padding: 6px 14px; background: #d98f3f; color: #14110f; border: 4px solid #0e0d0c; white-space: nowrap; opacity: 0; }
.tc-tag::after { content: ''; position: absolute; left: 50%; bottom: -16px; transform: translateX(-50%); border: 8px solid transparent; border-top-color: #d98f3f; }
#tc-duel { inset: 0; background: rgba(14,13,12,0.985); opacity: 0; }
#tc-duel img { position: absolute; left: 50%; image-rendering: pixelated; transform: translateX(-50%); }
#tc-tk { position: absolute; image-rendering: pixelated; background-repeat: no-repeat; opacity: 0; }
#tc-flash { inset: 0; background: #fff6dc; opacity: 0; }
`;

export async function startTankCallReel({ cam, life, soldiers }) {
  const K = innerWidth / 1080; // rozměry níže jsou psané pro 1080 px šířky; natáčí se v okně 540×960 (tools/record-reel.mjs)
  const kpx = (str) => str.replace(/(-?\d+(?:\.\d+)?)px/g, (m, n) => `${Math.round(n * K * 100) / 100}px`);
  const END = 13;
  const S = 20 / 13; // celé video 20 s
  const T = { s2: 1.8, s3: 4.2, s4: 6.8, s5: 9.3, s6: 11 };
  const info = window.__front?.rearFx?.info || {};
  const dep = info.tank || null; // depo Hegemonie { x, y }
  const hs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 0 && s.slot?.line === 'front' && s.y > 1000 && s.y < 1300);
  const hMax = Math.max(...hs0.map((s) => s.y));
  const hs = hs0.filter((s) => s.y > hMax - 30).sort((a, b) => a.x - b.x);
  const hRef = hs[Math.floor(hs.length * 0.5)] || soldiers[0];
  const fx = transitions([[T.s2 - 0.1, 'whip'], [T.s4 - 0.1, 'whip'], [T.s5 - 0.1, 'black', 0.3], [T.s6 - 0.1, 'whip']]);
  const SFX = [[0.05, 'drum', 0], [T.s2, 'drum', 0], [T.s3, 'drum', 0], [8.0, 'drum', 0], [T.s5, 'bell', 0], [T.s6, 'drum', 0]];
  life.debug.quiet?.(true);
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = kpx(CSS); document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  const seatGrid = (n, cols, color) => `<div class="seats" data-n="${n}" style="grid-template-columns:repeat(${cols},76px)">${Array.from({ length: n }, (_, i) => `<div class="seat" data-i="${i}" data-c="${color}">?</div>`).join('')}</div>`;
  const chips = Array.from({ length: 8 }, (_, i) => `<div class="tc-chip ${i % 3 === 1 ? 'c' : ''}" data-i="${i}">TANK ${i % 3 === 1 ? 'CONCORD' : 'HEGEMONY'}</div>`).join('');
  const ROLES = ['', 'medic', 'machinegunner', 'sniper', 'sapper', 'runner', 'cook', 'signaller'];
  const cardMeta = Array.from({ length: 56 }, (_, i) => { const h = (i * 37 + 11) % 5 !== 0 && (i * 53 + 7) % 7 < 5, role = ROLES[(i * 5 + 3) % ROLES.length]; return { h, role }; });
  const PICKS = [3, 9, 12, 17, 22, 26, 31, 35, 40, 44, 49, 53]; // vylosované karty (jen pár: změní roli na tankistu)
  const cards = cardMeta.map((m, i) => `<div class="tc-card ${m.h ? 'h' : 'c'}" data-i="${i}"><img src="${ASSETS}/soldiers/${m.h ? 'hegemony' : 'concord'}${m.role ? '_' + m.role : ''}_south.png" alt=""></div>`).join('');
  root.innerHTML = `
    <div id="tc-h1" class="tc"><b>34</b> NEW SOLDIERS<br>GET A TANK</div>
    <div id="tc-split">
      <div class="col" id="tc-ch" style="color:#9aa3a7"><div class="ttl"><small>&nbsp;</small>HEGEMONY<big>24</big><small>SEATS</small></div><img class="tk" src="${ASSETS}/props/tank_heg_front.png" style="width:288px;height:360px;top:36%">${seatGrid(24, 4, '#9aa3a7')}</div>
      <div class="col" id="tc-cc" style="color:#9bad5a"><div class="ttl"><small>ONLY</small>CONCORD<big>10</big><small>SEATS</small></div><img class="tk" src="${ASSETS}/props/tank_con_back.png" style="width:240px;height:288px;top:37%">${seatGrid(10, 4, '#9bad5a')}</div>
    </div>
    <div id="tc-tk"></div><div id="tc-pile"></div><div id="tc-chips">${chips}</div><div id="tc-cards">${cards}</div>
    <div id="tc-h2" class="tc">I'M DRAWING THE CREWS<br>FROM <b>NEW COMMENTS</b></div>
    <div id="tc-h3" class="tc">IF IT BURNS,<br>YOUR <b>DIARY</b><br>WRITES IT DOWN.</div>
    <div id="tc-h4" class="tc">EVERYONE ELSE<br>STAYS IN THE <b>TRENCH</b></div>
    <div id="tc-duel"><img id="tc-d1" src="${ASSETS}/props/tank_heg_front.png" style="width:200px;height:250px;top:35%"><img id="tc-d2" src="${ASSETS}/props/tank_con_back.png" style="width:200px;height:240px;top:59%"></div>
    <div id="tc-h5" class="tc">ONE DAY ONLY.<small>COMMENT <b>TANK</b> + YOUR SIDE</small><i>mudandiron.app</i></div>
    <div class="tc-tag" id="tc-you1">@YOU</div><div class="tc-tag" id="tc-you2">@YOU</div><div class="tc-tag" id="tc-you3" style="top:57%;left:50%">@YOU</div>
    <div id="tc-flash"></div>`;
  root.innerHTML = kpx(root.innerHTML);
  document.body.appendChild(root);
  const paint = fxLayers(root);
  const $ = (s) => root.querySelector(s);
  const game = document.querySelector('canvas');
  // štít jen pro kroky, které se opakují (nerozsvěcovat dvakrát)
  const seatEls = [...root.querySelectorAll('#tc-split .seat')], chipEls = [...root.querySelectorAll('.tc-chip')], cardEls = [...root.querySelectorAll('.tc-card')];
  const el = (id) => $(id);
  const op = (e, v) => { e.style.opacity = v; };
  const grid = (id, top) => { $(id).style.top = top; };
  grid('#tc-ch .seats', '60%'); grid('#tc-cc .seats', '60%');
  const world = (e, x, y, w, h, c, o) => { e.style.width = `${w * c.zoom}px`; e.style.height = `${h * c.zoom}px`; e.style.left = `${(x - c.x) * c.zoom + c.w / 2 - (w * c.zoom) / 2}px`; e.style.top = `${(y - c.y) * c.zoom + c.h / 2 - h * c.zoom}px`; e.style.opacity = o; };
  let shells = 0, hidden = [];
  window.__reelPost = (t) => { // drátaři (wiring party) v zemi nikoho nesmí být pod tankem ani vedle něj: skrýt, dokud jede tank
    for (const o of hidden) o.visible = true;
    hidden = [];
    t /= S; // hodiny světa běží v reálném čase, scény v natažené ose
    if (t < T.s3 - 0.1 || t > T.s6) return;
    for (const q of soldiers) if (q.onWire && q.sprite?.visible && Math.abs(q.sprite.x - hRef.x) < 90) { q.sprite.visible = false; hidden.push(q.sprite); }
  };

  function frame(t) {
    t /= S; // natažení časové osy (vypravěč potřebuje víc času)
    const f = fx(t);
    const u = (a, b) => ease(clamp01((t - a) / (b - a)));
    // 1) kamera
    let x, y, z;
    if (t < T.s3) { x = dep ? dep.x - 70 : hRef.x; y = dep ? dep.y - 20 : hRef.y; z = 6.2 + 0.8 * u(0, T.s2); }
    else if (t < T.s4) { x = hRef.x; y = hRef.y - 4; z = 4.2; }
    else if (t < T.s5) { x = hRef.x; y = hRef.y + 6; z = 4; }
    else if (t < T.s6) { x = hRef.x; y = hRef.y - 10; z = 4 - 2.7 * u(T.s5, T.s6 - 0.2); }
    else { x = dep ? dep.x - 70 : hRef.x; y = dep ? dep.y - 20 : hRef.y; z = 7; }
    cam.set(x, y, z * K); // zoom v px okna: stejný záběr v okně 540×960 i 1080×1920
    if (game) game.style.filter = 'sepia(0.08) brightness(0.88) contrast(1.05) saturate(1)';
    const c = { x: cam.x ?? x, y: cam.y ?? y, zoom: cam.zoom ?? z, w: cam.w || 1080, h: cam.h || 1920 };
    // 2) S1: nadpis a @YOU nad prvním tankem v depu (první snímek už ukazuje tank, @YOU i číslo)
    const h1 = $('#tc-h1'); op(h1, t < T.s2 ? 1 : 0); h1.style.transform = `scale(${1 + 0.1 * clamp01(1 - t / 0.25)})`;
    if (dep) tagAt($('#tc-you1'), { x: dep.x - 90, y: dep.y - 64 }, c, t < T.s2 - 0.1 ? 1 : 0, 0); else op($('#tc-you1'), 0);
    // 3) S2: rozdělená obrazovka, místa se rozsvěcují
    const sp = $('#tc-split'); op(sp, t >= T.s2 && t < T.s3 ? clamp01((t - T.s2) / 0.12) : 0); // tvrdý střih do losu, žádný prázdný záběr mezi
    seatEls.forEach((s, i) => {
      const heg = s.closest('#tc-ch'), k = heg ? i : i - 24, n = heg ? 24 : 10, at = T.s2 + 0.35 + (k / n) * 1.4;
      const on = t >= at; s.classList.toggle('on', on);
      s.style.background = on ? s.dataset.c : '#2a2622'; s.style.borderColor = on ? '#e3d9c3' : '#4a443d';
    });
    // 4) S3: komentáře (pevná místa, nepřekrývají se) → karty různých rolí → pár z nich se rozsvítí a změní se na tankisty
    op($('#tc-pile'), t >= T.s3 && t < T.s4 ? clamp01((T.s4 - t) / 0.12) : 0);
    chipEls.forEach((e, i) => {
      const a = T.s3 + 0.15 + i * 0.12, p = easeOut(clamp01((t - a) / 0.45)), gone = t > T.s3 + 1.25;
      const ex = i % 2 ? 580 : 90, ey = 620 + Math.floor(i / 2) * 120, sx = i % 2 ? 1180 : -440;
      e.style.left = `${(sx + (ex - sx) * p) * K}px`; e.style.top = `${ey * K}px`; op(e, t >= a && !gone ? Math.min(1, p * 2) * (t > T.s3 + 1.05 ? clamp01((T.s3 + 1.25 - t) / 0.2) : 1) : 0);
    });
    const cd = $('#tc-cards'); op(cd, win(t, T.s3 + 1.15, T.s4 - 0.08, 0.1));
    cardEls.forEach((e, i) => {
      const at = T.s3 + 1.25 + i * 0.008, pk = PICKS.indexOf(i), pickAt = T.s3 + 1.6 + pk * 0.05;
      const picked = pk >= 0 && t >= pickAt, m = cardMeta[i], fac = m.h ? 'hegemony' : 'concord', face = 'south'; // karty vždy zepředu (i Concord)
      e.classList.toggle('pick', picked);
      // vylosovaný se na kartě otočí (původní role: jih → západ → sever → východ) a skončí jako tankista čelem k nepříteli
      const turn = picked ? ['west', 'south', 'east', 'south'][Math.floor((t - pickAt) / 0.1)] : null;
      const want = !picked ? `${fac}${m.role ? '_' + m.role : ''}_${face}` : turn ? `${fac}${m.role ? '_' + m.role : ''}_${turn}` : `${fac}_tanker_${face}`;
      if (e.dataset.img !== want) { e.dataset.img = want; e.querySelector('img').src = `${ASSETS}/soldiers/${want}.png`; }
      e.classList.toggle('tanker', picked && !turn);
      const dim = t > T.s3 + 1.6 && pk < 0 ? 0.35 + 0.65 * clamp01(1 - (t - T.s3 - 1.6) / 0.3) : 1;
      e.style.opacity = dim;
      e.style.transform = `scale(${t < at ? 0 : picked ? 1 + 0.22 * clamp01(1 - (t - pickAt) / 0.2) : 1})`;
    });
    const h2 = $('#tc-h2'); op(h2, t >= T.s3 && t < T.s4 ? clamp01((T.s4 - 0.1 - t) / 0.12) : 0); h2.style.transform = `scale(${1 + 0.1 * clamp01(1 - (t - T.s3) / 0.25)})`;
    // 5) S4: tank (jízda → střelba) v zemi nikoho, drátaři v okolí skryti (reflektor níž), dopady granátů, ráz
    const shake = t > 8.3 && t < 8.8 ? Math.sin(t * 90) * (8.8 - t) * 14 : 0;
    const tk = $('#tc-tk'), firing = t >= 7.9, sheet = firing ? 'tank_heg_front_fire' : 'tank_heg_front_drive', fr = Math.floor(t * 10) % 9;
    const TW = 64, TH = 80, zz = c.zoom, ty = hRef.y + 2 + 10 * u(T.s4 + 0.2, 7.8); // stojí před zákopem už od losu, jen popojede
    tk.style.backgroundImage = `url(${ASSETS}/props/${sheet}.png)`; tk.style.backgroundSize = `${576 * zz}px ${TH * zz}px`; tk.style.backgroundPosition = `${-fr * TW * zz}px 0`;
    tk.style.width = `${TW * zz}px`; tk.style.height = `${TH * zz}px`;
    tk.style.left = `${(hRef.x - c.x) * zz + c.w / 2 - (TW * zz) / 2 + shake * K}px`; tk.style.top = `${(ty - c.y) * zz + c.h / 2 - TH * zz}px`;
    op(tk, t >= T.s3 && t < T.s6 ? 1 : 0); // zůstává i při oddálení, nemizí
    if (t >= 8.3 && shells === 0) { shells = 1; life.debug.shell?.(hRef.x + 34, ty + 6, false); }
    if (t >= 8.6 && shells === 1) { shells = 2; life.debug.shell?.(hRef.x - 40, ty + 14, false); }
    if (t < 8.2) shells = 0;
    $('#tc-flash').style.opacity = t >= 8.3 && t < 8.5 ? (1 - (t - 8.3) / 0.2) * 0.7 : 0;
    const h3 = $('#tc-h3'); op(h3, win(t, T.s4 + 0.4, T.s5 - 0.1, 0.15)); h3.style.transform = `scale(${1 + 0.1 * clamp01(1 - (t - T.s4 - 0.4) / 0.25)})`;
    // 6) S5: oddálení, @YOU v zákopu
    const h4 = $('#tc-h4'); op(h4, win(t, T.s5 + 0.1, T.s6 - 0.1, 0.15)); h4.style.transform = `scale(${1 + 0.1 * clamp01(1 - (t - T.s5 - 0.1) / 0.25)})`;
    tagAt($('#tc-you2'), { x: hRef.x, y: hRef.y - 22 }, c, win(t, T.s5 + 0.2, T.s6 - 0.1, 0.15), 0);
    // 7) S6: dva tanky proti sobě, @YOU mezi nimi, výzva
    op($('#tc-duel'), win(t, T.s6, END, 0.15) * (t > END - 0.5 ? clamp01((END - t) / 0.5) : 1));
    const d1 = $('#tc-d1'), d2 = $('#tc-d2'), dp = easeOut(clamp01((t - T.s6) / 0.5));
    d1.style.top = `${35 + (1 - dp) * -8}%`; d2.style.top = `${59 + (1 - dp) * 8}%`;
    op($('#tc-you3'), win(t, T.s6 + 0.25, END - 0.5, 0.15));
    const h5 = $('#tc-h5'); op(h5, win(t, T.s6 + 0.05, END - 0.25, 0.12)); h5.style.transform = `scale(${1 + 0.12 * clamp01(1 - (t - T.s6) / 0.25)})`;
    paint({ ...f, black: Math.max(f.black, t > END - 0.4 ? clamp01((t - END + 0.4) / 0.35) * 0.0 : 0) }, 0);
  }
  window.__reel = { seconds: Math.round(END * S), sfx: SFX.map(([a, ...r]) => [a * S, ...r]), frame, ready: true };
}
