// Výzva „Winter Supply“ (20. 12. 2026): video jen o sdílení karty. Nejdřív apel (sdílej kartu, označ @mudandiron), pak bedny a krátce příběh (zima, balíčky od rodin), konec: termín, bonus, výzva.
// Karty ze hry (shareCard s výzvou Winter Supply), pixelové rekvizity ze hry 1:1 (art/cine/prop_*), pozadí kreslené v kódu paletou Trench-24; žádná čísla, která hra nemá.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, slam, clamp01, easeOut, ease } from './reel-kit.js';
import { shareCard } from './share.js';
import { loadImage } from './assets.js';
import { shardOf } from '../../engine/roster.js';
import cratesSrc from '../../art/cine/prop_crates.png';
import cartSrc from '../../art/cine/prop_cart.png';
import sackSrc from '../../art/cine/prop_mail_sack.png';
import script from '../../marketing/reels/share1.script.json';

const files = import.meta.glob('../../marketing/reels/share1.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
#sh-wrap { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; transform: scale(0.5); transform-origin: 0 0; opacity: 1; }
#sh-bg { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; opacity: 1; }
.sh { position: absolute; left: 0; right: 0; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 6px 6px 0 #0e0d0c; opacity: 0; }
.sh .t1 { font-size: 104px; line-height: 1.02; letter-spacing: 0.02em; }
.sh .t2 { font-size: 44px; line-height: 1.2; background: rgba(14,13,12,0.88); display: inline-block; padding: 14px 22px; border-bottom: 6px solid #d98f3f; margin-top: 14px; text-shadow: 4px 4px 0 #0e0d0c; }
.sh .at { font-family: 'VT323', monospace; font-size: 1.5em; letter-spacing: 0; color: #d98f3f; }
.sh .gold { color: #d98f3f; }
.sh .step { display: block; background: rgba(14,13,12,0.9); border-left: 10px solid #d98f3f; padding: 12px 20px; margin: 12px 70px; text-align: left; font-size: 40px; text-shadow: 4px 4px 0 #0e0d0c; }
.sh img.px, .shimg { position: absolute; image-rendering: pixelated; }
.shcard { position: absolute; width: 410px; image-rendering: auto; box-shadow: 10px 10px 0 rgba(14,13,12,0.8); border: 6px solid #0e0d0c; }
.shc { position: absolute; image-rendering: pixelated; width: 192px; height: 192px; }
.shp { position: absolute; font-family: 'Silkscreen', monospace; font-size: 84px; color: #d98f3f; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; }
`;

export async function startShare1Reel({ cam, life, soldiers, tex, theme }) {
  let vo = files['../../marketing/reels/share1.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo), END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sub = subtitles(vo);
  const fx = transitions([[tt.crate - 0.1, 'black', 0.3], [tt.story - 0.1, 'black', 0.35], [tt.deadline - 0.1, 'black', 0.3], [tt.cta - 0.1, 'black', 0.35]]);
  const SFX = [[tt.hook, 'bell', 0], [tt.tag, 'drum', 0], [tt.crate, 'drum', 0], [tt.story, 'drum', 0], [tt.fam, 'drum', 0], [tt.deadline, 'drum', 0], [tt.bonus, 'drum', 0], [tt.cta, 'bell', 0]];
  life.debug.quiet?.(true);
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);

  // dvě karty ze hry (Hegemonie, Concord) s výzvou Winter Supply; skutečné záznamy vojáků, když jdou načíst
  theme.winterSupply = { ...theme.winterSupply, enabled: true };
  const roster = await fetch('/data/roster.json').then((r) => r.json()).catch(() => ({}));
  const pickS = (f) => soldiers.filter((s) => !s.vacant && s.handle && s.faction === f && (s.medals || []).length).sort((a, b) => (b.medals.length - a.medals.length) || (a.handle < b.handle ? -1 : 1))[0] || soldiers.find((s) => !s.vacant && s.faction === f);
  const cardUrl = async (f) => {
    const s = pickS(f); let rec = null;
    try { const k = shardOf(s.handle, roster.shards); rec = (await fetch(`/data/records/${k}.json`).then((r) => r.json()))[s.handle] || null; } catch {}
    const blob = await shareCard({ s, rec, theme, tex: s.tex ?? tex[theme.factions[f].sprite] });
    return URL.createObjectURL(blob);
  };
  const [urlH, urlC] = [await cardUrl(0), await cardUrl(1)];
  const [crates, cart, sack] = await Promise.all([loadImage(cratesSrc), loadImage(cartSrc), loadImage(sackSrc)].map((p) => p.catch(() => null)));
  const mH = new Image(); mH.src = '/assets/medals/winter-heg.png'; const mC = new Image(); mC.src = '/assets/medals/winter-con.png';

  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `<div id="sh-wrap">
    <canvas id="sh-bg" width="135" height="240"></canvas>
    <div id="sh-hook" class="sh" style="top:11%"><div class="t1" style="font-size:118px">SHARE<br>YOUR CARD</div></div>
    <img id="sh-cH" class="shcard" src="${urlH}"><img id="sh-cC" class="shcard" src="${urlC}">
    <div id="sh-tag" class="sh" style="top:63.5%"><span class="step"><span class="gold">1</span> POST IT TO YOUR STORY</span><span class="step"><span class="gold">2</span> TAG <span class="at">@mudandiron</span></span></div>
    <div id="sh-crate" class="sh" style="top:16%"><div class="t1" style="font-size:78px">1 NEW SOLDIER<br><span class="gold">= 1 CRATE</span></div></div>
    <div id="sh-wag" style="position:absolute;inset:0;opacity:0"></div>
    <div id="sh-story" class="sh" style="top:22%"><div class="t1" style="font-size:88px">WINTER.</div><div class="t2" id="sh-st2">SNOW ON THE RAILS</div></div>
    <div id="sh-fam" class="sh" style="top:57%"><div class="t2">FAMILIES SEND PARCELS<br>TO THE FRONT</div></div>
    <img id="sh-sack" class="shimg" style="opacity:0"><img id="sh-crt" class="shimg" style="opacity:0">
    <div id="sh-dead" class="sh" style="top:20%"><div class="t1" style="font-size:80px">FILL THE<br>WAGONS</div><div class="t2">BEFORE CHRISTMAS EVE</div></div>
    <div id="sh-bonus" class="sh" style="top:22%"><div class="t2" style="font-size:40px">MORE CRATES =<br>FEWER WOUNDED LOST<br>FOR A WEEK</div></div>
    <div id="sh-med" style="position:absolute;inset:0;opacity:0"><img id="sh-mH" class="shimg" style="left:27%;top:39%;width:225px;height:345px"><img id="sh-mC" class="shimg" style="right:27%;top:39%;width:225px;height:345px"><div class="sh" style="top:63%;opacity:1"><div class="t2" style="font-size:34px">WINNER GETS THE<br>WINTER SUPPLY MEDAL</div></div></div>
    <div id="sh-cta" class="sh" style="top:13%"><div class="t1" style="font-size:84px">SHARE<br>YOUR CARD</div><div class="t2" style="font-size:52px">TAG <span class="at">@mudandiron</span></div></div>
    <img id="sh-cH2" class="shcard" src="${urlH}" style="left:70px;top:560px;width:330px;transform:rotate(-3deg);opacity:0"><img id="sh-cC2" class="shcard" src="${urlC}" style="left:680px;top:560px;width:330px;transform:rotate(3deg);opacity:0"><canvas id="sh-sH" class="shc" width="32" height="32" style="left:200px;top:1160px;width:260px;height:260px"></canvas><canvas id="sh-sC" class="shc" width="32" height="32" style="left:620px;top:1160px;width:260px;height:260px"></canvas></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  const paint = fxLayers(root);
  const $ = (s) => root.querySelector(s);
  const bg = $('#sh-bg').getContext('2d'); bg.imageSmoothingEnabled = false;
  const BM = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const SKY = [[18, 22, 38], [32, 40, 64], [58, 68, 96], [96, 98, 118], [150, 140, 140]];
  // pozadí: večerní obloha s ditheringem, sníh, padající vločky (kreslí se v kódu, 135×240)
  function drawBg(t, dark) {
    const im = bg.createImageData(135, 240), d = im.data;
    for (let y = 0; y < 240; y++) for (let x = 0; x < 135; x++) {
      let c;
      if (y < 160) { const u = (y / 160) * 4, k = Math.min(3, Math.floor(u)), f = u - k; c = SKY[BM[y & 3][x & 3] / 16 < f ? k + 1 : k]; if (dark) c = c.map((v) => v * 0.7); }
      else { const f = 0.25 + 0.3 * ((y - 160) / 80); c = BM[y & 3][x & 3] / 16 < f ? [176, 186, 198] : [210, 216, 224]; if (y < 163) c = [120, 128, 140]; }
      const i = (y * 135 + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
    }
    bg.putImageData(im, 0, 0);
    bg.fillStyle = '#f2f2f6';
    for (let n = 0; n < 70; n++) { const sp = 6 + (n % 5) * 2.5, x = (n * 37 + Math.sin(t * 0.8 + n) * 3) % 135, y = (n * 53 + t * sp * 3) % 240; bg.fillRect(Math.floor((x + 135) % 135), Math.floor(y), 1, 1); }
  }
  const DIRS = ['south', 'south-west', 'west', 'north-west', 'north', 'north-east', 'east', 'south-east'];
  const sH = $('#sh-sH').getContext('2d'), sC = $('#sh-sC').getContext('2d');
  const drawSprite = (g, key, dir) => {
    const tx = tex[key]?.[dir] || tex[key]?.south; g.clearRect(0, 0, 32, 32);
    if (!tx?.source?.resource) return;
    const f = tx.frame; g.imageSmoothingEnabled = false;
    g.drawImage(tx.source.resource, f.x, f.y, f.width, f.height, (32 - f.width) / 2, 32 - f.height, f.width, f.height);
  };
  // scéna beden: dva vozy, vojáci přicházejí a každý přidá bednu (jen +1, bez vymyšlených čísel)
  const wag = $('#sh-wag');
  const cartPx = (x, y) => `position:absolute;left:${x}px;top:${y}px;image-rendering:pixelated;width:${22 * 13}px;height:${21 * 13}px`;
  wag.innerHTML = `<img src="${cart?.src || ''}" style="${cartPx(70, 700)}"><img src="${cart?.src || ''}" style="${cartPx(724, 700)}">` +
    ['H', 'C'].map((k, i) => `<div id="sh-st${k}" style="position:absolute;left:${(i ? 724 : 70) + 40}px;top:${700 - 150}px;width:240px;height:240px"></div><div class="sh" style="top:${700 + 21 * 13 + 24}px;left:${i ? 540 : 0}px;right:${i ? 0 : 540}px;opacity:1;font-size:44px;color:${i ? '#c9c26a' : '#a7b4bb'}">${i ? 'CONCORD' : 'HEGEMONY'}</div>`).join('') +
    ['H', 'C'].map((k) => `<canvas id="sh-w${k}" class="shc" width="32" height="32" style="top:${700 + 21 * 13 - 192 + 10}px"></canvas><div class="shp" id="sh-p${k}"></div>`).join('');
  const stk = { H: $('#sh-stH'), C: $('#sh-stC') };
  const cratesAt = [tt.crate + 1.4, tt.crate + 2.7, tt.crate + 4.0];
  const pushCrate = (el, n) => { while (el.children.length < n) { const im = document.createElement('img'); im.src = crates?.src || ''; const i = el.children.length; im.style.cssText = `position:absolute;image-rendering:pixelated;width:${48 * 4}px;left:${(i % 2) * 40}px;bottom:${Math.floor(i / 2) * 50}px`; el.appendChild(im); } };

  function frame(t) {
    const f = fx(t);
    drawBg(t, t >= tt.story - 0.05 && t < tt.deadline - 0.05);
    const win = (a, b) => Math.min(ease(clamp01((t - a) / 0.25)), clamp01((b - t) / 0.2));
    // 1) apel: karty vlevo a vpravo
    const cardsOn = t < tt.crate - 0.05;
    const slide = easeOut(clamp01((t - 0.15) / 0.6));
    const cH = $('#sh-cH'), cC = $('#sh-cC');
    cH.style.cssText = `left:${40 - (1 - slide) * 500}px;top:${460 + Math.sin(t * 1.6) * 6}px;opacity:${cardsOn ? 1 : 0};transform:rotate(-4deg)`; cC.style.cssText = `left:${630 + (1 - slide) * 500}px;top:${480 + Math.sin(t * 1.6 + 1) * 6}px;opacity:${cardsOn ? 1 : 0};transform:rotate(4deg)`;
    cH.style.width = cC.style.width = '410px';
    $('#sh-hook').style.opacity = win(0.1, tt.crate - 0.1); $('#sh-hook').style.transform = `scale(${1 + 0.04 * Math.sin(t * 5)})`;
    // vrstvení: pásek s kroky nad kartami
    slam($('#sh-tag'), t, tt.tag + 0.1, tt.crate - 0.15, 1.2, 0);
    // 2) bedny
    wag.style.opacity = t >= tt.crate - 0.05 && t < tt.story - 0.05 ? 1 : 0;
    $('#sh-crate').style.opacity = win(tt.crate, tt.story - 0.1);
    if (wag.style.opacity === '1') {
      ['H', 'C'].forEach((k, i) => {
        const n = cratesAt.filter((a) => t >= a + 0.5).length; pushCrate(stk[k], n);
        [...stk[k].children].forEach((c, j) => { c.style.opacity = j < n ? 1 : 0; });
        const a = cratesAt[Math.min(2, Math.max(0, cratesAt.filter((x) => t >= x).length - 1))], u = clamp01((t - a) / 0.9);
        const w = $('#sh-w' + k); const key = i ? 'concord' : 'hegemony';
        const arrive = cratesAt.some((x) => t >= x && t < x + 0.9);
        w.style.opacity = arrive ? 1 : 0; w.style.left = `${(i ? 724 - 150 : 70 + 22 * 13 + 10) + (i ? (1 - u) * 220 : -(1 - u) * 220)}px`;
        drawSprite(k === 'H' ? sHc : sCc, key, i ? 'east' : 'west');
        const p = $('#sh-p' + k); p.textContent = '+1'; p.style.left = `${(i ? 830 : 190)}px`; p.style.top = `${520 - 80 * clamp01((t - a) / 1.0)}px`; p.style.opacity = arrive && u > 0.7 ? 1 - clamp01((t - a - 0.9) / 0.4) : 0;
      });
    }
    // 3) příběh
    const stOn = t >= tt.story - 0.05 && t < tt.deadline - 0.05;
    $('#sh-story').style.opacity = stOn ? win(tt.story, tt.deadline - 0.1) : 0;
    $('#sh-st2').textContent = t < tt.fam ? 'SNOW ON THE RAILS' : 'BOTH ARMIES RUN OUT OF FOOD';
    $('#sh-fam').style.opacity = win(tt.fam + 0.1, tt.deadline - 0.1);
    const sk = $('#sh-sack'); if (sack) sk.src = sack.src; const on = stOn && t > tt.fam - 0.2 ? 1 : 0; sk.style.cssText = 'display:none';
    const ct = $('#sh-crt'); if (crates) ct.src = crates.src; ct.style.cssText = `left:${(1080 - 48 * 10) / 2}px;top:640px;width:${48 * 10}px;image-rendering:pixelated;position:absolute;opacity:${on};transform:translateY(${Math.sin(t * 3 + 1) * 6}px)`;
    // 4) termín a bonus
    slam($('#sh-dead'), t, tt.deadline + 0.05, tt.bonus - 0.1, 1.2, 0);
    $('#sh-bonus').style.opacity = win(tt.bonus, tt.cta - 0.1);
    $('#sh-med').style.opacity = t >= tt.bonus + 1.2 && t < tt.cta - 0.1 ? 1 : 0; $('#sh-mH').src = mH.src; $('#sh-mC').src = mC.src;
    // 5) závěrečná výzva
    const ctaOn = t >= tt.cta && t < END - 1.1;
    slam($('#sh-cta'), t, tt.cta + 0.05, END - 1.1, 1.2, 0);
    $('#sh-sH').style.opacity = $('#sh-sC').style.opacity = ctaOn ? 1 : 0; $('#sh-cH2').style.opacity = $('#sh-cC2').style.opacity = ctaOn ? 1 : 0;
    if (ctaOn) { drawSprite(sH, 'hegemony', 'south'); drawSprite(sC, 'concord', 'south'); }
    const logo = t >= END - 1.1, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.1) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>AND</i> IRON</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
  }
  const sHc = $('#sh-wH').getContext('2d'), sCc = $('#sh-wC').getContext('2d');
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
