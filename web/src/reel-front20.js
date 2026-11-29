// Day reel Day 20 (28. 11. 2026, noviny 28. 11. 13:00 UTC; /?reel=front20&vacant=700, jen vývojový server), na výšku, ~90 s.
// Uživatel 28. 11.: ne zase platící hráč se psem, jiný příběh a voják. Hrdina: Karel Pavla (pavla.9_, Concord, odstřelovač, dobrovolník č. 68, First Wave) podle deníku:
// Widow a tři helmy na tyčích (Den 12, malovaná scéna pod titulkem), střelba (Den 13), raid a nosítka (Den 16), cesta zpět s dopisem (Den 17), nová skrýš (dnes).
// Pak krátké poděkování patronům z novin, ztráty, nemocnice, závod, počty, výzva.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, camPath, subtitles, transitions, fxLayers, slam, clamp01, win, easeOut, tagAt, dayTitle } from './reel-kit.js';
import { makeFight } from './fight-fx.js';
import { makeLeaderScenes } from './cinema-leaders.js';
import script from '../../marketing/reels/front20.script.json';
import D from '../../marketing/reels/front20.data.json';

const files = import.meta.glob('../../marketing/reels/front20.vo.json', { eager: true, import: 'default' });

const CSS = `${BASE}${FX_CSS}
#f20-leader .b, #f20-marshal .b { display: none; } #f20-leader, #f20-marshal { padding: 8px 12px; }
#f20-art { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; object-fit: cover; opacity: 0; }
.f20-panel { position: absolute; left: 7%; right: 7%; background: rgba(14,13,12,0.93); border: 3px solid #524a3f; padding: 14px 16px; opacity: 0; }
.f20-panel .t { font-family: 'Silkscreen', monospace; font-size: 20px; color: #d98f3f; text-align: center; letter-spacing: 0.08em; margin-bottom: 8px; }
.f20-panel .row { display: flex; justify-content: space-between; align-items: baseline; font-family: 'Silkscreen', monospace; font-size: 22px; margin: 4px 0; color: #e3d9c3; }
.f20-panel .row b { font-size: 36px; font-weight: 400; } .f20-panel .row b.r { color: #c8553d; } .f20-panel .row b.g { color: #c9c26a; }
.f20-panel .note { font-family: 'VT323', monospace; font-size: 28px; color: #c9b99a; text-align: center; margin-top: 8px; }
#f20-fell { top: 10%; border-color: #a33b2b; } #f20-hosp { top: 10%; border-color: #c9c26a; } #f20-race { top: 10%; border-color: #8a9295; }
.f20-tag { position: absolute; transform: translate(-50%, -100%); font-family: 'Silkscreen', monospace; font-size: 22px; max-width: 480px; text-align: center; padding: 6px 12px; background: rgba(14,13,12,0.92); border: 3px solid #c8553d; color: #e3d9c3; opacity: 0; }
#f20-hero { transform: translate(-50%, 0); }
.f20-tag small { display: block; font-family: 'VT323', monospace; font-size: 26px; color: #c9b99a; }
#f20-cap { position: absolute; left: 0; right: 0; top: 17%; text-align: center; font-family: 'Silkscreen', monospace; font-size: 28px; letter-spacing: 0.1em; color: #e3d9c3; text-shadow: 4px 4px 0 #0e0d0c; opacity: 0; }
#f20-cap small { display: block; font-family: 'VT323', monospace; font-size: 34px; letter-spacing: 0.04em; color: #d98f3f; }
.f20-card { position: absolute; left: 7%; right: 7%; background: rgba(14,13,12,0.94); border: 4px solid #d98f3f; padding: 14px 18px; opacity: 0; text-align: center; }
.f20-card .k { font-family: 'Silkscreen', monospace; font-size: 24px; color: #d98f3f; letter-spacing: 0.08em; } .f20-card .b { font-family: 'VT323', monospace; font-size: 36px; color: #e3d9c3; margin-top: 6px; line-height: 1.12; } .f20-card .n { font-family: 'Silkscreen', monospace; font-size: 22px; color: #c9c26a; margin-top: 8px; }
#f20-thanks { top: 8%; } #f20-letter { top: 8%; border-color: #c4b8a0; } #f20-letter canvas { width: 144px; height: 96px; image-rendering: pixelated; display: block; margin: 8px auto 0; border: 3px solid #524a3f; }
#f20-big { position: absolute; left: 0; right: 0; top: 26%; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 6px 6px 0 #0e0d0c; opacity: 0; }
#f20-big .k { font-size: 30px; letter-spacing: 0.12em; color: #c9b99a; } #f20-big b { display: block; font-size: 120px; font-weight: 400; color: #c9c26a; line-height: 1; } #f20-big .p { font-size: 34px; color: #d98f3f; margin-top: 10px; }
#f20-side { position: absolute; left: 0; right: 0; top: 58%; text-align: center; font-family: 'Silkscreen', monospace; opacity: 0; }
#f20-side span { display: inline-block; padding: 10px 18px; background: rgba(14,13,12,0.92); border: 3px solid #8a9295; font-size: 30px; color: #e3d9c3; } #f20-side span b { font-weight: 400; font-size: 50px; margin-left: 10px; }
#f20-cta { position: absolute; left: 6%; right: 6%; top: 46%; text-align: center; background: rgba(14,13,12,0.94); border: 4px solid #d98f3f; padding: 16px; opacity: 0; }
#f20-cta .big { font-family: 'Silkscreen', monospace; font-size: 40px; color: #d98f3f; line-height: 1.15; } #f20-cta .sm { font-family: 'VT323', monospace; font-size: 30px; color: #e3d9c3; margin-top: 6px; }
#f20-cta .url { font-family: 'Silkscreen', monospace; font-size: 24px; color: #e3d9c3; margin-top: 10px; border-top: 2px solid #524a3f; padding-top: 10px; }
`;

export async function startDay20Reel({ cam, map, soldiers, tex, anims }) {
  let vo = files['../../marketing/reels/front20.vo.json'];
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
  const cRef = fC[Math.floor(fC.length * 0.5)] || soldiers[0];
  const hero = soldiers.find((s) => s.handle === D.hero.handle && s.sprite);
  const posOf = (q) => (q?.sprite ? { x: q.sprite.x, y: q.sprite.y } : q);
  const hp = hero ? posOf(hero) : { x: cRef.x, y: cRef.y };
  const fy = fH.length ? Math.max(...fH.map((q) => q.y)) : cRef.y;
  // letadlo Concordu přelétá nad frontou v čase „scout“ a „fall“ (placeAt: kde bude v daném čase)
  const planes = window.__front?.planeFx;
  const pl = (t, x) => planes?.placeAt?.(1, t, x);
  pl(tt.scout + 1.5, hp.x);
  const K = [[0, hp.x, hp.y - 30, 3.2, 'cut']];
  for (const id of ['arrive', 'lot', 'hand', 'harmonica', 'card']) K.push([tt[id], hp.x, hp.y - 20, 3.6, 'cut']);
  K.push([tt.scout, hp.x, hp.y - 70, 1.9, 'cut'], [tt.hand - 0.01, hp.x + 60, hp.y - 70, 1.9]);
  K.push([tt.fall, hp.x, hp.y - 70, 1.9, 'cut'], [tt.leader - 0.01, hp.x - 40, hp.y - 60, 1.9]);
  K.push([tt.brother, hp.x, hp.y - 14, 3.8, 'cut'], [tt.thanks - 0.01, hp.x, hp.y - 14, 4.2]);
  K.push([tt.thanks, cRef.x, cRef.y, 1.6, 'cut'], [tt.army - 0.01, cRef.x + 60, cRef.y, 1.6]);
  const pan = (l) => [l[Math.floor(l.length * 0.18)] || l[0], l[Math.floor(l.length * 0.82)] || l.at(-1)];
  if (fH.length) { const [a, b] = pan(fH); K.push([tt.army, a.x, a.y - 60, 1.6, 'cut'], [tt.army + 3.0, b.x, b.y - 60, 1.6]); }
  if (fC.length) { const [a, b] = pan(fC); K.push([tt.army + 3.0, a.x, a.y - 60, 1.6, 'cut'], [tt.cta - 0.01, b.x, b.y - 60, 1.6]); }
  K.push([tt.cta, cRef.x, fy + 20, 2.0, 'cut'], [END, cRef.x + 60, fy + 30, 2.1]);
  const camAt = camPath(K.sort((p, q) => p[0] - q[0]));
  const sub = subtitles(vo);
  const fx = transitions([[tt.lot, 'black', 0.4], [tt.scout, 'whip'], [tt.hand, 'black', 0.4], [tt.harmonica, 'black', 0.4], [tt.card, 'black', 0.4], [tt.fall, 'flash'], [tt.leader, 'black', 0.4], [tt.marshal, 'black', 0.4], [tt.brother, 'black', 0.4], [tt.thanks, 'flash'], [tt.fell, 'black', 0.4], [tt.race, 'whip'], [tt.army, 'whip'], [tt.cta, 'black', 0.4]].sort((x, y) => x[0] - y[0]));
  const SFX = [[tt.day, 'drum', 0], [tt.lot, 'drum', 0], [tt.fall, 'drum', 0], [tt.thanks, 'drum', 0], [tt.fell, 'drum', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];

  document.body.classList.add('reel');
  const style = document.createElement('style');
  style.textContent = CSS + `
#f20-art { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; object-fit: cover; opacity: 0; }`;
  document.head.appendChild(style);
  const root = document.createElement('div');
  root.id = 'rd';
  const card = (id, k, b, n, top = '8%') => `<div id="f20-${id}" class="f20-card" style="top:${top}"><div class="k">${k}</div><div class="b">${b}</div>${n ? `<div class="n">${n}</div>` : ''}</div>`;
  root.innerHTML = `
    <div id="f20-fell" class="f20-panel"><div class="t">DAY ${D.label} · CASUALTIES</div><div class="row"><span>HEGEMONY</span><b class="r">${D.fell[0]} FELL</b></div><div class="row"><span>CONCORD</span><b class="r">${D.fell[1]} FELL</b></div><div class="note">rifles and machine guns</div></div>
    <div id="f20-hosp" class="f20-panel"><div class="t">BOTH HOSPITALS FULL</div><div class="row"><span>BEDS EACH</span><b class="g">${D.beds}</b></div><div class="row"><span>ON STRETCHERS</span><b class="r">${D.stretchers[0] + D.stretchers[1]}</b></div><div class="note">fifteen men wait outside</div></div>
    <div id="f20-race" class="f20-panel"><div class="t">THE RACE FOR THE BONE QUARRY</div><div class="row"><span>HEGEMONY</span><b>${D.race[0]}</b></div><div class="row"><span>CONCORD</span><b>${D.race[1]}</b></div><div class="note">300 wins the heights</div></div>
    <div id="f20-nils" class="f20-tag">NILS ANTONIOO<small>${D.hero.note}</small></div>
    <div id="f20-cap"></div>
    ${card('arrive', 'DAY 8 · SECTOR ' + D.hero.sector, 'A sapper. A replacement.<br>Clean boots.', '')}
    ${card('lot', 'DAY 9 · THE LOT', 'One name drawn.<br>Nils flies for Concord.', '★ CONCORD PILOT')}
    ${card('scout', 'EYES IN THE SKY', 'The riflemen shot better<br>because of his flights.', D.hero.scout)}
    ${card('hand', 'DAY 12 · A BULLET IN THE HAND', 'He did not spill a drop.', '★ RIBBON OF THE FIRST THOUSAND · NO. 527')}
    ${card('harm', 'DAY 15 · NO MAN\'S LAND', 'An enemy harmonica.<br>He learned their songs.', '')}
    ${card('sweet', 'A SWEETHEART CARD', 'Behind the compass.<br>“Seaside.”', 'THE MECHANIC SWORE HE NEVER SAW IT')}
    ${card('fall', 'DAY 20 · PLANE DOWN', 'Hit from the ground.<br>Gone behind the lines.', 'NILS DID NOT GET OUT', '10%')}
    ${card('leader', 'PRESIDENT ELIAS HALE · CONCORD', '', '', '0.8%')}
    ${card('marshal', 'MARSHAL LUDWIG VON BRANDT · HEGEMONY', '', '', '0.8%')}
    ${card('brother', 'AT ' + D.hero.sector, 'Tobias put the pocket watch<br>beside the bunk.', 'TOBIAS TAKES THE POST')}
    <div id="f20-thanks" class="f20-card" style="top:8%"><div class="k">THE FRONT THANKS</div><div class="b">${D.patrons.join(' · ')}</div><div class="n">★ WAR BONDS · THE FRONT REMEMBERS WHO KEPT IT FED</div></div>
    <div id="f20-big"><div class="k">ON THE FRONT NOW</div><b>0</b><div class="p">+${D.joined[0] + D.joined[1]} yesterday</div></div>
    <div id="f20-side"><span></span></div>
    <div id="f20-cta"><div class="big">PICK A SIDE<br>HEGEMONY or CONCORD</div><div class="sm">comment it on any post<br>new recruits may draw the sky</div><div class="url">mudandiron.app</div></div>
    <div id="rd-big"></div>
    <div id="rd-sub"></div>
  `;
  document.body.appendChild(root);
  const paint = fxLayers(root);
  const day = dayTitle(root);
  const $ = (s) => root.querySelector(s);
  const show = (sel, o) => { const el = $(sel); if (el) el.style.opacity = o; };
  const fight = await makeFight({ anims, soldiers, tex });
  const sc = await makeLeaderScenes(tex, anims);
  const img = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = '/assets/props/plane_con_0_pilot.png'; });
  const mk = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); return c; };
  const planeC = mk(96, 96, (g) => { if (img) g.drawImage(img, 0, 0); });
  const puff = (r, col) => mk(r * 2, r * 2, (g) => { g.fillStyle = col; g.fillRect(r / 2, 0, r, r * 2); g.fillRect(0, r / 2, r * 2, r); });
  const cx = cRef.x, cy = cRef.y - 20, tF = tt.fall;
  const dive = (t) => { const u = Math.min(1, Math.max(0, (t - tF - 0.6) / 4)); return [cx - 70 + 80 * u, cy - 100 + 98 * u * u]; };
  fight.prop({ canvas: planeC, from: tF, to: tt.leader, pos: (t) => dive(t) });
  for (let i = 0; i < 4; i++) fight.prop({ canvas: puff(5 + i, i % 2 ? '#524a3f' : '#2b2824'), from: tF + 2.2, to: tt.leader, pos: (t) => { const [x, y] = dive(t); const k = (t - tF - 2.2 + i * 0.5) % 2.5; return [x + 8 + i * 3 + k * 2, y - 4 - k * 9]; } });
  sc.canvas.id = 'f20-art'; root.prepend(sc.canvas);

  // reflektor: Nils musí být celý vidět (jen scény na zemi)
  let hidden = [];
  const spots = [[tt.arrive, tt.scout], [tt.hand, tt.fall], [tt.brother, tt.thanks]];
  const spotOn = (t) => spots.some(([a, b]) => t >= a && t < b);
  window.__reelPost = (t) => {
    for (const o of hidden) o.visible = true;
    hidden = [];
    const hide = (o) => { if (o && o.visible) { o.visible = false; hidden.push(o); } };
    const inSky = t >= tt.scout && t < tt.hand || t >= tt.fall && t < tt.leader;
    if (!inSky) for (const p of window.__front?.planeFx?.planes || []) { hide(p.body); hide(p.shadow); }
    if (!hero || !spotOn(t)) return;
    const P = posOf(hero);
    for (const q of soldiers) {
      if (q === hero || !q.sprite) continue;
      const Q = posOf(q), dx = Q.x - P.x, dy = Q.y - P.y;
      if (Math.abs(dx) < 30 && dy > -44 && dy < 36) { hide(q.sprite); hide(q.dogSprite); }
    }
    const fr = window.__front;
    for (const pb of fr?.orderFx?.pillboxes || []) if (Math.abs(pb.s.x - P.x) < 60 && Math.abs(pb.s.y - P.y) < 60) { hide(pb.s); hide(pb.fl); }
    hide(fr?.orderFx?.flash);
  };

  const CAPS = [[tt.arrive, tt.lot, 'DAY 8', 'a new face'], [tt.lot, tt.scout, 'DAY 9', 'the lot'], [tt.hand, tt.harmonica, 'DAY 12', 'the hand'], [tt.harmonica, tt.card, 'DAY 15', 'the harmonica']];

  function frame(t) {
    const f = fx(t);
    let [x, y, z] = camAt(t);
    if (t >= tt.scout + 0.2 && t < tt.hand && planes?.poseOf) { const P = planes.poseOf(1, t * 1000); if (P) { x = P.x; y = P.y + 10; z = 2.4; } }
    if (t >= tt.fall && t < tt.leader) { const [px, py] = dive(t); x = px + 10; y = py + 30; z = 2.2; }
    cam.set(x, y, z * (1 + 0.05 * f.punch));
    for (const q of soldiers) if (q.sprite && q.vacant && q.sprite.alpha < 1) q.sprite.alpha = 1; // žádní duchové
    fight.update(t);
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    day(t, { n: D.label, sub: 'THE LAST FLIGHT OF NILS', from: 0.2, to: tt.arrive - 0.1, subAt: 1.0 });
    const cap = CAPS.find(([a, b]) => t >= a + 0.2 && t < b - 0.2);
    const capEl = $('#f20-cap');
    capEl.style.top = '17%';
    if (cap) { if (capEl.dataset.text !== cap[2]) { capEl.dataset.text = cap[2]; capEl.innerHTML = `${cap[2]}<small>${cap[3]}</small>`; } capEl.style.opacity = win(t, cap[0] + 0.2, cap[1] - 0.2, 0.3); } else capEl.style.opacity = 0;
    tagAt($('#f20-nils'), { x: hp.x, y: hp.y + 40 }, cam, hero && ((t >= tt.arrive + 0.3 && t < tt.scout) || (t >= tt.brother && t < tt.thanks - 0.2)) ? 0.95 : 0, 0);
    const T = (id, a, b) => slam($('#f20-' + id), t, a + 0.3, b - 0.3, 1.25, -2);
    T('arrive', tt.arrive, tt.lot); T('lot', tt.lot, tt.scout); T('scout', tt.scout, tt.hand); T('hand', tt.hand, tt.harmonica);
    T('harm', tt.harmonica, tt.card); T('sweet', tt.card, tt.fall); T('fall', tt.fall, tt.leader); T('leader', tt.leader, tt.marshal); T('marshal', tt.marshal, tt.brother); T('brother', tt.brother, tt.thanks);
    const office = t >= tt.leader && t < tt.marshal ? ['conHall', t - tt.leader] : t >= tt.marshal && t < tt.brother ? ['hegHQ', t - tt.marshal] : null;
    if (office) sc.draw(office[0], office[1]);
    show('#f20-art', office ? 1 : 0);
    slam($('#f20-thanks'), t, tt.thanks + 0.3, tt.fell - 0.3, 1.25, -2);
    slam($('#f20-fell'), t, tt.fell + 0.4, tt.hosp - 0.05, 1.3, -2);
    slam($('#f20-hosp'), t, tt.hosp + 0.4, tt.race - 0.05, 1.3, -2);
    slam($('#f20-race'), t, tt.race + 0.4, tt.army - 0.05, 1.3, -2);
    show('#f20-big', t >= tt.army && t < tt.cta ? 1 : 0);
    $('#f20-big b').textContent = Math.round((D.army[0] + D.army[1]) * easeOut(clamp01((t - tt.army) / 1.2))).toLocaleString('en-US');
    const split = tt.army + 3.0;
    const side = t >= tt.army + 1.2 && t < tt.cta ? (t < split ? 0 : 1) : -1;
    show('#f20-side', side >= 0 ? 1 : 0);
    if (side >= 0) $('#f20-side span').innerHTML = `${side ? 'CONCORD' : 'HEGEMONY'}<b>${D.army[side].toLocaleString('en-US')}</b>`;
    slam($('#f20-cta'), t, tt.cta + 0.2, END - 1.3, 1.25, -2);
    const logo = t >= END - 1.3;
    const bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.3) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>&amp;</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3) {
      subEl.style.opacity = 1; subEl.style.top = office ? '46%' : 'auto'; subEl.style.bottom = office ? 'auto' : '11%';
      if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; }
    } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
