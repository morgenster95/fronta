// Day reel Day 19 (28. 11. 2026, noviny 28. 11. 13:00 UTC; /?reel=front19&vacant=700, jen vývojový server), na výšku, ~90 s.
// Hrdina: Silas Zeaglermkt (zeaglermkt, Hegemonie, medik, Officers' Mess, collie Maggie) podle deníku: raid se lopatou (Den 10), dopisy nahlas a hvězdy,
// kolie z země nikoho (Den 18), batoh kamaráda. Pak patroni z novin, ztráty, nemocnice, závod, počty, výzva.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, camPath, subtitles, transitions, fxLayers, slam, clamp01, win, easeOut, tagAt, dayTitle } from './reel-kit.js';
import { makeFront19Scenes } from './cinema-front19.js';
import { makeFight } from './fight-fx.js';
import { loadImage } from './assets.js';
import script from '../../marketing/reels/front19.script.json';
import D from '../../marketing/reels/front19.data.json';

const files = import.meta.glob('../../marketing/reels/front19.vo.json', { eager: true, import: 'default' });

const CSS = `${BASE}${FX_CSS}
#f19-art { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; object-fit: cover; opacity: 0; }
.f19-panel { position: absolute; left: 7%; right: 7%; background: rgba(14,13,12,0.93); border: 3px solid #524a3f; padding: 14px 16px; opacity: 0; }
.f19-panel .t { font-family: 'Silkscreen', monospace; font-size: 20px; color: #d98f3f; text-align: center; letter-spacing: 0.08em; margin-bottom: 8px; }
.f19-panel .row { display: flex; justify-content: space-between; align-items: baseline; font-family: 'Silkscreen', monospace; font-size: 22px; margin: 4px 0; color: #e3d9c3; }
.f19-panel .row b { font-size: 36px; font-weight: 400; } .f19-panel .row b.r { color: #c8553d; } .f19-panel .row b.g { color: #c9c26a; }
.f19-panel .note { font-family: 'VT323', monospace; font-size: 28px; color: #c9b99a; text-align: center; margin-top: 8px; }
#f19-fell { top: 10%; border-color: #a33b2b; } #f19-hosp { top: 10%; border-color: #c9c26a; } #f19-race { top: 10%; border-color: #8a9295; }
.f19-tag { position: absolute; transform: translate(-50%, -100%); font-family: 'Silkscreen', monospace; font-size: 22px; max-width: 480px; text-align: center; padding: 6px 12px; background: rgba(14,13,12,0.92); border: 3px solid #c8553d; color: #e3d9c3; opacity: 0; }
#f19-hero { transform: translate(-50%, 0); }
.f19-tag small { display: block; font-family: 'VT323', monospace; font-size: 26px; color: #c9b99a; }
#f19-cap { position: absolute; left: 0; right: 0; top: 17%; text-align: center; font-family: 'Silkscreen', monospace; font-size: 28px; letter-spacing: 0.1em; color: #e3d9c3; text-shadow: 4px 4px 0 #0e0d0c; opacity: 0; }
#f19-cap small { display: block; font-family: 'VT323', monospace; font-size: 34px; letter-spacing: 0.04em; color: #d98f3f; }
.f19-card { position: absolute; left: 7%; right: 7%; background: rgba(14,13,12,0.94); border: 4px solid #d98f3f; padding: 14px 18px; opacity: 0; text-align: center; }
.f19-card .k { font-family: 'Silkscreen', monospace; font-size: 24px; color: #d98f3f; letter-spacing: 0.08em; } .f19-card .b { font-family: 'VT323', monospace; font-size: 36px; color: #e3d9c3; margin-top: 6px; line-height: 1.12; } .f19-card .n { font-family: 'Silkscreen', monospace; font-size: 22px; color: #c9c26a; margin-top: 8px; }
#f19-thanks { top: 8%; } #f19-collie { top: 8%; border-color: #c4b8a0; }
#f19-big { position: absolute; left: 0; right: 0; top: 26%; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 6px 6px 0 #0e0d0c; opacity: 0; }
#f19-big .k { font-size: 30px; letter-spacing: 0.12em; color: #c9b99a; } #f19-big b { display: block; font-size: 120px; font-weight: 400; color: #c9c26a; line-height: 1; } #f19-big .p { font-size: 34px; color: #d98f3f; margin-top: 10px; }
#f19-side { position: absolute; left: 0; right: 0; top: 58%; text-align: center; font-family: 'Silkscreen', monospace; opacity: 0; }
#f19-side span { display: inline-block; padding: 10px 18px; background: rgba(14,13,12,0.92); border: 3px solid #8a9295; font-size: 30px; color: #e3d9c3; } #f19-side span b { font-weight: 400; font-size: 50px; margin-left: 10px; }
#f19-cta { position: absolute; left: 6%; right: 6%; top: 46%; text-align: center; background: rgba(14,13,12,0.94); border: 4px solid #d98f3f; padding: 16px; opacity: 0; }
#f19-cta .big { font-family: 'Silkscreen', monospace; font-size: 40px; color: #d98f3f; line-height: 1.15; } #f19-cta .sm { font-family: 'VT323', monospace; font-size: 30px; color: #e3d9c3; margin-top: 6px; }
#f19-cta .url { font-family: 'Silkscreen', monospace; font-size: 24px; color: #e3d9c3; margin-top: 10px; border-top: 2px solid #524a3f; padding-top: 10px; }
`;

export async function startDay19Reel({ cam, map, soldiers, tex, anims }) {
  let vo = files['../../marketing/reels/front19.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo);
  const END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const front = (f) => soldiers.filter((s) => s.faction === f && s.slot?.line === 'front' && !s.vacant).sort((a, b) => a.x - b.x);
  const fH = front(0), fC = front(1);
  const hRef = fH[Math.floor(fH.length * 0.55)] || soldiers[0];
  const fy = fH.length ? Math.max(...fH.map((q) => q.y)) : hRef.y;
  const hero = soldiers.find((s) => s.handle === D.hero.handle && s.sprite);
  const posOf = (q) => (q?.sprite ? { x: q.sprite.x, y: q.sprite.y } : q);
  const hp = hero ? posOf(hero) : { x: hRef.x, y: hRef.y };
  // raid (Den 10): obránce = nějaký voják Concordu v přední linii (ustoupí hercům), raider Hegemonie = Silas
  const defC = fC[Math.floor(fC.length * 0.5)] || soldiers.find((s) => s.faction === 1);
  const site = window.__front?.hospitals?.sites?.filter((s) => s.faction === 0).sort((a, b) => b.beds.length - a.beds.length)[0];
  const K = [[0, hp.x, hp.y - 30, 3.6, 'cut']];
  K.push([tt.raid, defC.x, defC.y - 10, 4.0, 'cut'], [tt.letters - 0.01, defC.x, defC.y - 10, 4.2]);
  K.push([tt.dog, hp.x, hp.y - 14, 4.2, 'cut'], [tt.thanks - 0.01, hp.x, hp.y - 14, 4.4]);
  K.push([tt.thanks, hp.x, hp.y - 20, 3.0, 'cut'], [tt.fell - 0.01, hp.x, hp.y - 20, 3.4]);
  if (site) K.push([tt.fell, site.x - 70, site.y - 10, 3.3, 'cut'], [tt.army - 0.01, site.x + 70, site.y - 10, 3.3]);
  else K.push([tt.fell, hRef.x, hRef.y, 1.4, 'cut'], [tt.army - 0.01, hRef.x, hRef.y, 1.4]);
  const pan = (l) => [l[Math.floor(l.length * 0.18)] || l[0], l[Math.floor(l.length * 0.82)] || l.at(-1)];
  if (fH.length) { const [a, b] = pan(fH); K.push([tt.army, a.x, a.y - 60, 1.6, 'cut'], [tt.army + 3.0, b.x, b.y - 60, 1.6]); }
  if (fC.length) { const [a, b] = pan(fC); K.push([tt.army + 3.0, a.x, a.y - 60, 1.6, 'cut'], [tt.cta - 0.01, b.x, b.y - 60, 1.6]); }
  K.push([tt.cta, hRef.x, fy + 20, 2.0, 'cut'], [END, hRef.x + 60, fy + 30, 2.1]);
  const spots = [[0, tt.raid, hero, 4.2, 44], [tt.dog, tt.thanks, hero, 4.4, 14]].filter((x) => x[2]);
  const spotAt = (t) => spots.find(([a, b]) => t >= a && t < b);
  const camAt = camPath(K.sort((p, q) => p[0] - q[0]));
  const sub = subtitles(vo);
  const fx = transitions([[tt.raid, 'black', 0.4], [tt.letters, 'black', 0.4], [tt.dog, 'black', 0.4], [tt.thanks, 'flash'], [tt.fell, 'black', 0.4], [tt.race, 'whip'], [tt.army, 'whip'], [tt.cta, 'black', 0.4]].sort((x, y) => x[0] - y[0]));
  const SFX = [[tt.day, 'drum', 0], [tt.raid + 2.4, 'drum', 0], [tt.raid + 3.4, 'drum', 0], [tt.dog + 3.0, 'drum', 0], [tt.thanks, 'drum', 0], [tt.fell, 'drum', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];

  document.body.classList.add('reel');
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);
  const root = document.createElement('div');
  root.id = 'rd';
  root.innerHTML = `
    <div id="f19-fell" class="f19-panel"><div class="t">DAY ${D.label} · CASUALTIES</div><div class="row"><span>HEGEMONY</span><b class="r">${D.fell[0]} FELL</b></div><div class="row"><span>CONCORD</span><b class="r">${D.fell[1]} FELL</b></div><div class="note">rifles and machine guns</div></div>
    <div id="f19-hosp" class="f19-panel"><div class="t">DIED WAITING FOR CARE</div><div class="row"><span>YESTERDAY</span><b class="r">${D.nocareYesterday[0] + D.nocareYesterday[1]}</b></div><div class="row"><span>TODAY</span><b class="g">${D.nocare[0] + D.nocare[1]}</b></div><div class="note">38 beds in each hospital</div></div>
    <div id="f19-race" class="f19-panel"><div class="t">THE RACE FOR THE BONE QUARRY</div><div class="row"><span>HEGEMONY</span><b>${D.race[0]}</b></div><div class="row"><span>CONCORD</span><b>${D.race[1]}</b></div><div class="note">300 wins the heights</div></div>
    <div id="f19-hero" class="f19-tag">★ ${D.hero.name.toUpperCase()}<small>${D.hero.note}</small></div>
    <div id="f19-raider" class="f19-tag">${D.hero.name.toUpperCase()}<small>Day 10 · the canal</small></div>
    <div id="f19-maggie" class="f19-tag">MAGGIE<small>chose Silas</small></div>
    <div id="f19-cap"></div>
    <div id="f19-collie" class="f19-card"><div class="k">DAY 18 · DAWN</div><div class="b">A border collie came in from no man's land.<br>It chose Silas.</div></div>
    <div id="f19-thanks" class="f19-card"><div class="k">THE FRONT THANKS</div><div class="b">${D.patrons.join('<br>')}<br>bought War Bonds</div><div class="n">★ OFFICERS' MESS · THE FRONT REMEMBERS WHO KEPT IT FED</div></div>
    <div id="f19-big"><div class="k">ON THE FRONT NOW</div><b>0</b><div class="p">+${D.joined[0] + D.joined[1]} yesterday</div></div>
    <div id="f19-side"><span></span></div>
    <div id="f19-cta"><div class="big">PICK A SIDE<br>HEGEMONY or CONCORD</div><div class="sm">comment it on any post<br>and your soldier joins the line</div><div class="url">mudandiron.app</div></div>
    <div id="rd-big"></div>
    <div id="rd-sub"></div>
  `;
  document.body.appendChild(root);
  const paint = fxLayers(root);
  const day = dayTitle(root);
  const $ = (s) => root.querySelector(s);
  const show = (sel, o) => { const el = $(sel); if (el) el.style.opacity = o; };
  const fight = await makeFight({ anims, soldiers, tex });
  const sc = await makeFront19Scenes(tex, anims);
  sc.canvas.id = 'f19-art'; root.prepend(sc.canvas);
  // raid: Silas (Hegemonie) skočí do zákopu Concordu, obránce dostane lopatou a padne, Silas odejde (rychle: „over in seconds“)
  if (defC) fight.scene({ at: tt.raid + 0.6, defender: defC, side: 0, end: tt.letters, win: 'hurt' });
  // Maggie: sprite psa ze hry (props/dog_collie_sit.png) sedí vlevo od Silase na volném místě (herní pes bývá zakrytý parapetem, proto ho v záběru skryjeme)
  const dogImg = await loadImage('/assets/props/dog_collie_sit.png').catch(() => null);
  if (dogImg && hero) { const dc = document.createElement('canvas'); dc.width = dogImg.width; dc.height = dogImg.height; dc.getContext('2d').drawImage(dogImg, 0, 0); fight.prop({ canvas: dc, from: 0, to: tt.thanks, pos: () => [hp.x - 15, hp.y + 3 - dc.height / 2] }); }

  // reflektor (pravidlo uživatele 23. 11.): představovaný voják musí být celý vidět; okolí se skryje (běží těsně před vykreslením)
  let hidden = [];
  window.__reelPost = (t) => {
    for (const o of hidden) o.visible = true;
    hidden = [];
    const hide = (o) => { if (o && o.visible) { o.visible = false; hidden.push(o); } };
    for (const pl of window.__front?.planeFx?.planes || []) { hide(pl.body); hide(pl.shadow); } // letadlo nesmí přeletět přes příběh
    const F = spotAt(t)?.[2];
    if (!F) return;
    const P = posOf(F);
    if (F === hero) hide(hero.dogSprite);
    for (const q of soldiers) {
      if (q === F || !q.sprite) continue;
      const Q = posOf(q), dx = Q.x - P.x, dy = Q.y - P.y;
      if (Math.abs(dx) < 26 && dy > -44 && dy < 34) { hide(q.sprite); hide(q.dogSprite); }
    }
    const fr = window.__front;
    for (const pb of fr?.orderFx?.pillboxes || []) if (Math.abs(pb.s.x - P.x) < 60 && Math.abs(pb.s.y - P.y) < 60) { hide(pb.s); hide(pb.fl); }
    hide(fr?.orderFx?.flash);
  };

  const CAPS = [[tt.raid, tt.letters, 'DAY 10 · BLACKWATER CANAL', 'a shovel and a knife'], [tt.letters, tt.dog, 'NIGHT', 'letters for the men with none']];

  function frame(t) {
    const f = fx(t);
    let [x, y, z] = camAt(t);
    const S = spotAt(t);
    if (S) { const p = posOf(S[2]); x = p.x; y = p.y - S[4]; z = S[3]; }
    cam.set(x, y, z * (1 + 0.05 * f.punch));
    for (const q of soldiers) if (q.sprite && q.vacant && q.sprite.alpha < 1) q.sprite.alpha = 1; // žádní duchové
    fight.update(t);
    const film0 = t >= tt.letters && t < tt.dog ? ['brazier', t - tt.letters] : null;
    if (film0) sc.draw(film0[0], film0[1]);
    show('#f19-art', film0 ? 1 : 0);
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    day(t, { n: D.label, sub: 'THE MEDIC AND HIS COLLIE', from: 0.2, to: tt.raid - 0.1, subAt: 1.0 });
    const cap = CAPS.find(([a, b]) => t >= a + 0.2 && t < b - 0.2);
    const capEl = $('#f19-cap');
    if (cap) { if (capEl.dataset.text !== cap[2]) { capEl.dataset.text = cap[2]; capEl.innerHTML = `${cap[2]}<small>${cap[3]}</small>`; } capEl.style.opacity = win(t, cap[0] + 0.2, cap[1] - 0.2, 0.3); } else capEl.style.opacity = 0;
    tagAt($('#f19-hero'), { x: hp.x, y: hp.y + 10 }, cam, t < tt.raid ? win(t, 0.0, tt.raid - 0.05, 0.12) : 0, 0); // pod hrdinou (střed obrazu zabírá titulek dne)
    if (defC) tagAt($('#f19-raider'), { x: defC.x + 13, y: defC.y - 34 }, cam, t >= tt.raid + 0.8 && t < tt.letters - 0.4 ? 0.95 : 0, 0);
    tagAt($('#f19-maggie'), { x: hp.x - 15, y: hp.y - 24 }, cam, t >= tt.dog + 2.5 && t < tt.thanks - 0.2 ? 0.95 : 0, 0);
    slam($('#f19-collie'), t, tt.dog + 0.4, tt.dog + 6.5, 1.25, -2);
    slam($('#f19-thanks'), t, tt.thanks + 0.3, tt.fell - 0.3, 1.25, -2);
    slam($('#f19-fell'), t, tt.fell + 0.4, tt.hosp - 0.05, 1.3, -2);
    slam($('#f19-hosp'), t, tt.hosp + 0.4, tt.race - 0.05, 1.3, -2);
    slam($('#f19-race'), t, tt.race + 0.4, tt.army - 0.05, 1.3, -2);
    show('#f19-big', t >= tt.army && t < tt.cta ? 1 : 0);
    $('#f19-big b').textContent = Math.round((D.army[0] + D.army[1]) * easeOut(clamp01((t - tt.army) / 1.2))).toLocaleString('en-US');
    const split = tt.army + 3.0;
    const side = t >= tt.army + 1.2 && t < tt.cta ? (t < split ? 0 : 1) : -1;
    show('#f19-side', side >= 0 ? 1 : 0);
    if (side >= 0) $('#f19-side span').innerHTML = `${side ? 'CONCORD' : 'HEGEMONY'}<b>${D.army[side].toLocaleString('en-US')}</b>`;
    slam($('#f19-cta'), t, tt.cta + 0.2, END - 1.3, 1.25, -2);
    const logo = t >= END - 1.3;
    const bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.3) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>&amp;</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= tt.raid) {
      subEl.style.opacity = 1;
      const top = film0 ? '7%' : null;
      subEl.style.top = top || 'auto'; subEl.style.bottom = top ? 'auto' : '11%';
      if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; }
    } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
