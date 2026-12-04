// Day reel Day 25 (4. 12. 2026): Mess Hall (stan s kamny, Discord), generálové k Kharsunu, jižní hranice, poděkování patronům Mace a Matho, padlí.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, camPath, subtitles, transitions, fxLayers, slam, clamp01, easeOut, dayTitle, tagAt, win } from './reel-kit.js';
import { makeFront25Scenes } from './cinema-front25.js';
import dogA from '../../art/cine/dog_jackrussell_sit.png';
import dogB from '../../art/cine/dog_dachshund_sit.png';
import script from '../../marketing/reels/front25.script.json';
import D from '../../marketing/reels/front25.data.json';

const files = import.meta.glob('../../marketing/reels/front25.vo.json', { eager: true, import: 'default' });

const CSS = `${BASE}${FX_CSS}
#f25-art { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; object-fit: cover; opacity: 0; }
.f25-lead { position: absolute; left: 5%; right: 5%; top: 10%; display: flex; gap: 16px; align-items: center; background: rgba(14,13,12,0.94); border: 4px solid #d98f3f; padding: 12px 14px; opacity: 0; }
.f25-lead img { width: 132px; height: 186px; image-rendering: pixelated; border: 3px solid #524a3f; flex: none; }
.f25-lead .k { font-family: 'Silkscreen', monospace; font-size: 18px; color: #d98f3f; } .f25-lead .nm { font-family: 'Silkscreen', monospace; font-size: 30px; color: #e3d9c3; line-height: 1.05; margin: 6px 0; } .f25-lead .q { font-family: 'VT323', monospace; font-size: 32px; color: #e3d9c3; line-height: 1.05; }
.f25-stamp { position: absolute; left: 0; right: 0; top: 19%; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 6px 6px 0 #0e0d0c; opacity: 0; font-size: 40px; }
.f25-stamp b { display: block; font-size: 170px; line-height: 1; font-weight: 400; color: #c8553d; margin: 6px 0; } .f25-stamp small { display: block; font-family: 'VT323', monospace; font-size: 38px; color: #c9b99a; margin-top: 8px; }
.f25-lbl { position: absolute; left: 0; right: 0; text-align: center; font-family: 'Silkscreen', monospace; font-size: 38px; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; line-height: 1.1; }
.f25-lbl small { display: block; font-family: 'VT323', monospace; font-size: 34px; color: #d98f3f; margin-top: 4px; }
.f25-tag { position: absolute; transform: translate(-50%, 0); font-family: 'Silkscreen', monospace; font-size: 24px; padding: 6px 12px; background: rgba(14,13,12,0.92); border: 3px solid #d98f3f; white-space: nowrap; color: #e3d9c3; opacity: 0; text-align: center; }
.f25-tag small { display: block; font-family: 'VT323', monospace; font-size: 26px; color: #d98f3f; }
#f25-card { position: absolute; left: 7%; right: 7%; top: 8%; background: #e3d9c3; border: 5px solid #0e0d0c; box-shadow: 8px 8px 0 #0e0d0c; padding: 16px 18px; opacity: 0; color: #2b2722; font-family: 'VT323', monospace; }
#f25-card .hd { font-family: 'Silkscreen', monospace; font-size: 18px; color: #7e3b2a; border-bottom: 2px solid #857a68; padding-bottom: 6px; margin-bottom: 10px; display: flex; justify-content: space-between; }
#f25-card .row { display: flex; gap: 16px; align-items: center; }
#f25-card .nm { font-family: 'Silkscreen', monospace; font-size: 28px; line-height: 1.05; color: #2b2722; } #f25-card .ln { font-size: 30px; line-height: 1.05; margin-top: 4px; }
#f25-card .star { color: #b5402c; } #f25-card img { width: 150px; height: 150px; image-rendering: pixelated; object-fit: contain; background: #cdbf9f; border: 3px solid #857a68; flex: none; }
#f25-card .ft { margin-top: 10px; border-top: 2px solid #857a68; padding-top: 6px; font-family: 'Silkscreen', monospace; font-size: 16px; color: #7e3b2a; }
#f25-cta { position: absolute; left: 6%; right: 6%; top: 19%; text-align: center; background: rgba(14,13,12,0.95); border: 4px solid #c9c26a; padding: 16px; opacity: 0; }
#f25-cta .big { font-family: 'Silkscreen', monospace; font-size: 46px; color: #c9c26a; line-height: 1.1; } #f25-cta .sm { font-family: 'VT323', monospace; font-size: 32px; color: #e3d9c3; margin-top: 8px; }
#f25-cta .url { font-family: 'Silkscreen', monospace; font-size: 24px; color: #e3d9c3; margin-top: 10px; border-top: 2px solid #524a3f; padding-top: 10px; }
`;

export async function startDay25Reel({ cam, soldiers, tex, anims }) {
  let vo = files['../../marketing/reels/front25.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo);
  const END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const live = soldiers.filter((q) => !q.vacant && q.sprite && q.faction === 1 && q.slot?.line === 'front').sort((a, b) => a.x - b.x);
  const fC = live;
  const at = (l, u) => l[Math.floor(l.length * u)] || soldiers[0];
  const posOf = (q) => (q?.sprite ? { x: q.sprite.x, y: q.sprite.y } : q);
  const by = (h) => soldiers.find((s) => s.handle === h && s.slot);
  const hA = by(D.heroA.handle), hB = by(D.heroB.handle);
  const sc = await makeFront25Scenes(tex, anims);

  // reflektor: představovaný voják je celý vidět (kolem něj se skryjí ostatní i psi, bunkry a letadla)
  const mid = tt.dogs - 0.4;
  const spots = [[tt.thanks + 0.4, mid, hA, 'A'], [mid, tt.count - 0.1, hB, 'B']];
  const spotAt = (t) => spots.find(([a, b]) => t >= a && t < b);
  let hidden = [];
  window.__reelPost = (t) => {
    for (const o of hidden) o.visible = true;
    hidden = [];
    const F = spotAt(t)?.[2];
    if (!F) return;
    const hide = (o) => { if (o && o.visible) { o.visible = false; hidden.push(o); } };
    const P = posOf(F);
    for (const q of soldiers) { if (q === F || !q.sprite) continue; const Q = posOf(q), dx = Q.x - P.x, dy = Q.y - P.y; if (Math.abs(dx) < 26 && dy > -44 && dy < 34) { hide(q.sprite); hide(q.dogSprite); } }
    const fr = window.__front;
    for (const pb of fr?.orderFx?.pillboxes || []) if (Math.abs(pb.s.x - P.x) < 60 && Math.abs(pb.s.y - P.y) < 60) { hide(pb.s); hide(pb.fl); }
    hide(fr?.orderFx?.flash);
    for (const pl of fr?.planeFx?.planes || []) { hide(pl.body); hide(pl.shadow); }
  };

  const sub = subtitles(vo);
  const fx = transitions([[tt.mess - 0.1, 'whip'], [tt.south, 'black', 0.6], [tt.brandt, 'black', 0.4], [tt.hale, 'black', 0.4], [tt.guards, 'whip'], [tt.thanks, 'black', 0.5], [tt.count, 'black', 0.5], [tt.cta, 'black', 0.5]].sort((a, b) => a[0] - b[0]));
  const SFX = [[tt.day, 'bell', 0], [tt.south, 'drum', 0], [tt.thanks, 'bell', 0], [tt.count, 'bell', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];

  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
    <div id="f25-dim" style="position:absolute;inset:0;background:#0e0d0c;opacity:0"></div>
    <div id="f25-leadV" class="f25-lead" style="border-color:#8a9295"><img src="/assets/leaders/vane.png" alt=""><div><div class="k" style="color:#c4b8a0">MARSHAL OF THE HEGEMONY</div><div class="nm">LUDWIG VON BRANDT</div><div class="q">“Kharsun is a free people. We do not leave a free people alone.”</div></div></div>
    <div id="f25-leadH" class="f25-lead"><img src="/assets/leaders/hale.png" alt=""><div><div class="k">PRESIDENT OF THE CONCORD</div><div class="nm">ELIAS HALE</div><div class="q">“The Hegemony is not freeing Kharsun. It is buying it.”</div></div></div>
    <div id="f25-mess" class="f25-lbl" style="top:12%">THE MESS HALL<small>open to both armies</small></div>
    <div id="f25-board" class="f25-lbl" style="top:11%;left:5%;right:5%;font-size:30px;background:rgba(14,13,12,0.92);border:3px solid #d98f3f;padding:8px 6px">THE MESS HALL ON DISCORD<small style="font-size:30px;white-space:nowrap">discord.gg/JDPKstQSXG</small></div>
    <div id="f25-south" class="f25-lbl" style="top:11%">THE SOUTH<small>Kharsun · Zahran</small></div>
    <div id="f25-tagA" class="f25-tag">${D.heroA.name}<small>${D.heroA.sub}</small></div>
    <div id="f25-tagB" class="f25-tag">${D.heroB.name}<small>${D.heroB.sub}</small></div>
    <div id="f25-card"></div>
    <div id="f25-count" class="f25-stamp">SOLDIERS FELL<b>0</b><small>HEGEMONY 79 · CONCORD 71</small></div>
    <div id="f25-cta"><div class="big">PICK<br>A SIDE</div><div class="sm">comment HEGEMONY or CONCORD</div><div class="url">mudandiron.app<br><span style="font-size:19px;white-space:nowrap">MESS HALL: discord.gg/JDPKstQSXG</span></div></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  sc.canvas.id = 'f25-art'; root.prepend(sc.canvas);
  const paint = fxLayers(root);
  const day = dayTitle(root);
  const $ = (s) => root.querySelector(s);
  const show = (sel, o) => { const el = $(sel); if (el) el.style.opacity = o; };
  const CARDS = [
    [spots[0][0] + 0.2, spots[0][1], dogA, 'CYRIL MACE', ['Courier · Concord', 'War Bonds ribbon', 'Field Post'], 'Trench Dog: Skipper, Jack Russell terrier'],
    [spots[1][0] + 0.2, spots[1][1], dogB, 'MAREK “LUCKY” MATHO', ['Medic · Concord', '<span class="star">★</span> Officers’ Mess', 'Ribbon · 36 patients treated'], 'Trench Dog: Chips, dachshund'],
  ];
  const K = [[0, 0, 0, 1], [END, 0, 0, 1]];
  const camAt = camPath(K);

  function frame(t) {
    const f = fx(t);
    let [x, y, z] = camAt(t);
    const S = spotAt(t);
    if (S) { const p = posOf(S[2]); x = p.x; y = p.y - 16; z = 4; }
    if (t >= tt.count - 0.6) { const q = at(fC, 0.5); const p0 = posOf(q); x = p0.x; y = p0.y - 10; z = 2.6; }
    cam.set(x, y, z * (1 + 0.04 * f.punch));
    for (const q of soldiers) if (q.sprite && q.vacant && q.sprite.alpha < 1) q.sprite.alpha = 1; // žádní duchové
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    day(t, { n: D.label, sub: 'THE MESS HALL', from: 0.2, to: tt.mess - 0.1, subAt: 1.0 });
    const drawn = t < tt.south ? ['mess', t, t >= tt.board ? clamp01((t - tt.board) / 0.4) * clamp01((tt.south - 0.2 - t) / 0.4) : 0]
      : t < tt.thanks ? ['border', t - tt.south, tt.thanks - tt.south] : null;
    if (drawn) sc.draw(...drawn);
    show('#f25-art', drawn ? 1 : 0);
    slam($('#f25-mess'), t, tt.mess + 0.2, tt.rules - 0.1, 1.2, 0);
    slam($('#f25-board'), t, tt.board + 0.4, tt.south - 0.3, 1.2, 0);
    slam($('#f25-south'), t, tt.south + 0.2, tt.brandt - 0.1, 1.2, 0);
    slam($('#f25-leadV'), t, tt.brandt + 0.2, tt.hale - 0.1, 1.2, 1);
    slam($('#f25-leadH'), t, tt.hale + 0.2, tt.guards - 0.1, 1.2, -1);
    for (const [S2, id] of [[spots[0], '#f25-tagA'], [spots[1], '#f25-tagB']]) {
      const el = $(id), who = S2[2] && posOf(S2[2]);
      if (who) { el.style.left = '50%'; el.style.top = '63%'; el.style.opacity = win(t, S2[0] + 0.2, S2[1] - 0.05, 0.12); } else el.style.opacity = 0;
    }
    { const cd = CARDS.find((c) => t >= c[0] && t < c[1]), el = $('#f25-card');
      if (cd) { if (el.dataset.k !== cd[3]) { el.dataset.k = cd[3]; el.innerHTML = `<div class="hd"><span>SOLDIER CARD</span><span>MUD &amp; IRON</span></div><div class="row"><img src="${cd[2]}" alt=""><div><div class="nm">${cd[3]}</div>${cd[4].map((l) => `<div class="ln">${l}</div>`).join('')}</div></div><div class="ft">${cd[5]} · support: mudandiron.app</div>`; } el.style.opacity = win(t, cd[0], cd[1] - 0.05, 0.15); } else el.style.opacity = 0; }
    show('#f25-dim', t < tt.count - 0.3 ? 0 : Math.min(0.66, (t - tt.count + 0.3) / 0.5));
    slam($('#f25-count'), t, tt.count + 0.1, tt.cta - 0.2, 1.3, -1);
    $('#f25-count b').textContent = Math.round(D.fell * easeOut(clamp01((t - tt.count) / 1.4)));
    slam($('#f25-cta'), t, tt.cta + 0.2, END - 1.3, 1.25, -2);
    const logo = t >= END - 1.3, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.3) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>&amp;</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3 && !(t >= tt.brandt && t < tt.guards)) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '17%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
