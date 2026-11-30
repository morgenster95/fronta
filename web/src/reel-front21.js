// Day reel Day 21 (30. 11. 2026, noviny 30. 11. 13:00 UTC; /?reel=front21&vacant=700, jen vývojový server), na výšku.
// Hrdina: Nils Koalaman (koalaman612, Concord): včera narukoval jako medik, dnes ho los z nováčků udělal pilotem (den po pádu Nilse Antonioa).
// Scény: titulek nad hrdinou na mapě, zamrzlá cesta s nováčky (kreslená), los = proměna medika v pilota na mapě, jeho letadlo nad Hegemonií,
// křídlo záplatované tabulí (kreslená, zpráva Tomase Wraye), Clement Lancegribko (Hegemonie, 6 zabití), ztráty / nemocnice / závod s pohyblivou kamerou, výzva.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, camPath, subtitles, transitions, fxLayers, slam, clamp01, win, easeOut, tagAt, dayTitle } from './reel-kit.js';
import { makeFight } from './fight-fx.js';
import { makeFront21Scenes } from './cinema-front21.js';
import script from '../../marketing/reels/front21.script.json';
import D from '../../marketing/reels/front21.data.json';

const files = import.meta.glob('../../marketing/reels/front21.vo.json', { eager: true, import: 'default' });

const CSS = `${BASE}${FX_CSS}
#f21-art { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; object-fit: cover; opacity: 0; }
.f21-panel { position: absolute; left: 7%; right: 7%; top: 8%; background: rgba(14,13,12,0.93); border: 3px solid #524a3f; padding: 14px 16px; opacity: 0; }
.f21-panel .t { font-family: 'Silkscreen', monospace; font-size: 20px; color: #d98f3f; text-align: center; letter-spacing: 0.08em; margin-bottom: 8px; }
.f21-panel .row { display: flex; justify-content: space-between; align-items: baseline; font-family: 'Silkscreen', monospace; font-size: 22px; margin: 4px 0; color: #e3d9c3; }
.f21-panel .row b { font-size: 36px; font-weight: 400; } .f21-panel .row b.r { color: #c8553d; } .f21-panel .row b.g { color: #c9c26a; }
.f21-panel .note { font-family: 'VT323', monospace; font-size: 28px; color: #c9b99a; text-align: center; margin-top: 8px; }
#f21-fell { border-color: #a33b2b; } #f21-hosp { border-color: #c9c26a; } #f21-race { border-color: #8a9295; }
.f21-bar { height: 22px; background: #1c1a17; border: 2px solid #524a3f; position: relative; margin: 2px 0 8px; } .f21-bar i { position: absolute; left: 0; top: 0; bottom: 0; }
.f21-card { position: absolute; left: 7%; right: 7%; top: 8%; background: rgba(14,13,12,0.94); border: 4px solid #d98f3f; padding: 14px 18px; opacity: 0; text-align: center; }
.f21-card .k { font-family: 'Silkscreen', monospace; font-size: 22px; color: #d98f3f; letter-spacing: 0.08em; } .f21-card .b { font-family: 'VT323', monospace; font-size: 36px; color: #e3d9c3; margin-top: 6px; line-height: 1.12; } .f21-card .n { font-family: 'Silkscreen', monospace; font-size: 20px; color: #c9c26a; margin-top: 8px; }
.f21-tag { position: absolute; transform: translate(-50%, 0); font-family: 'Silkscreen', monospace; font-size: 22px; padding: 6px 12px; background: rgba(14,13,12,0.94); border: 3px solid #c8553d; color: #e3d9c3; text-align: center; opacity: 0; white-space: nowrap; }
.f21-tag small { display: block; font-family: 'VT323', monospace; font-size: 26px; color: #c9b99a; }
.f21-lead { position: absolute; left: 5%; right: 5%; top: 3%; display: flex; gap: 16px; align-items: center; background: rgba(14,13,12,0.94); border: 4px solid #d98f3f; padding: 12px 14px; opacity: 0; }
.f21-lead img { width: 132px; height: 186px; image-rendering: pixelated; border: 3px solid #524a3f; flex: none; }
.f21-lead .k { font-family: 'Silkscreen', monospace; font-size: 18px; color: #d98f3f; } .f21-lead .nm { font-family: 'Silkscreen', monospace; font-size: 30px; color: #e3d9c3; line-height: 1.05; margin: 6px 0; } .f21-lead .q { font-family: 'VT323', monospace; font-size: 28px; color: #c9b99a; }
#f21-cap { position: absolute; left: 0; right: 0; top: 17%; text-align: center; font-family: 'Silkscreen', monospace; font-size: 28px; letter-spacing: 0.1em; color: #e3d9c3; text-shadow: 4px 4px 0 #0e0d0c; opacity: 0; }
#f21-cap small { display: block; font-family: 'VT323', monospace; font-size: 34px; letter-spacing: 0.04em; color: #d98f3f; }
#f21-big { position: absolute; left: 0; right: 0; top: 26%; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 6px 6px 0 #0e0d0c; opacity: 0; }
#f21-big .k { font-size: 30px; letter-spacing: 0.12em; color: #c9b99a; } #f21-big b { display: block; font-size: 120px; font-weight: 400; color: #c9c26a; line-height: 1; } #f21-big .p { font-size: 22px; color: #d98f3f; margin-top: 10px; padding: 0 4%; }
#f21-cta { position: absolute; left: 6%; right: 6%; top: 46%; text-align: center; background: rgba(14,13,12,0.94); border: 4px solid #d98f3f; padding: 16px; opacity: 0; }
#f21-cta .big { font-family: 'Silkscreen', monospace; font-size: 40px; color: #d98f3f; line-height: 1.15; } #f21-cta .sm { font-family: 'VT323', monospace; font-size: 30px; color: #e3d9c3; margin-top: 6px; }
#f21-cta .url { font-family: 'Silkscreen', monospace; font-size: 24px; color: #e3d9c3; margin-top: 10px; border-top: 2px solid #524a3f; padding-top: 10px; }
`;

export async function startDay21Reel({ cam, soldiers, tex, anims }) {
  let vo = files['../../marketing/reels/front21.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo);
  const END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const live = soldiers.filter((s) => !s.vacant && s.sprite);
  const front = (f) => live.filter((s) => s.faction === f && s.slot?.line === 'front').sort((a, b) => a.x - b.x);
  const fH = front(0), fC = front(1);
  const at = (l, u) => l[Math.floor(l.length * u)] || l[0] || soldiers[0];
  const posOf = (q) => (q?.sprite ? { x: q.sprite.x, y: q.sprite.y } : q);
  const hero = soldiers.find((s) => s.handle === D.hero.handle && s.sprite) || at(fC, 0.4);
  const H = posOf(hero);
  const sniper = soldiers.find((s) => s.handle === D.sniper.handle && s.sprite) || at(fC, 0.6);
  const SN = posOf(sniper);
  const hRef = posOf(at(fH, 0.5));
  const planes = window.__front?.planeFx;
  planes?.placeAt?.(1, tt.fly + 1.2, hRef.x);

  const fight = await makeFight({ anims, soldiers, tex });
  const sc = await makeFront21Scenes(tex, anims);
  const mk = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); return c; };
  const rect = (g, col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  // los: důstojník přinese pilotní čepici, medik Nils se v záblesku promění v pilota a odejde k letadlu
  const tL = tt.lot, swap = tL + 2.6;
  fight.puppet({ x: H.x + 60, y: H.y + 4, from: tL, to: tt.fly, keys: [{ t0: tL, key: 'concord', anim: 'walk', dir: 'west', fps: 6, loop: true, move: [H.x + 18, H.y + 4, 1.8] }, { t0: tL + 1.8, key: 'concord_officer', dir: 'west' }] });
  fight.puppet({ x: H.x, y: H.y + 4, from: tL, to: tt.fly, hide: hero, keys: [{ t0: tL, key: 'concord_medic', dir: 'east' }, { t0: tL + 1.9, key: 'concord_medic', dir: 'east' }, { t0: swap, key: 'concord_pilot', dir: 'east' }, { t0: swap + 0.9, key: 'concord_pilot', anim: 'walk', dir: 'west', fps: 6, loop: true, move: [H.x - 60, H.y + 4, 2.4] }] });
  const flash = mk(13, 13, (g) => { rect(g, '#e3d9c3', 5, 0, 3, 13); rect(g, '#e3d9c3', 0, 5, 13, 3); rect(g, '#e8d27a', 4, 4, 5, 5); });
  fight.prop({ canvas: flash, from: swap - 0.1, to: swap + 0.25, pos: () => [H.x, H.y - 12] });

  // ---- kamera ----
  const K = [[0, H.x, H.y + 20, 3.6, 'cut'], [tt.road - 0.01, H.x, H.y + 10, 3.9]];
  K.push([tL, H.x + 10, H.y - 4, 4.4, 'cut'], [tt.fly - 0.01, H.x - 10, H.y - 4, 4.6]);
  K.push([tt.sniper, SN.x, SN.y - 6, 4.4, 'cut'], [tt.fell - 0.01, SN.x, SN.y - 8, 4.8]);
  const pan = (l) => [at(l, 0.2), at(l, 0.8)];
  if (fC.length) { const [a, b] = pan(fC); K.push([tt.fell, a.x, a.y - 20, 2.4, 'cut'], [tt.hosp - 0.01, b.x, b.y - 20, 2.4]); }
  const site = window.__front?.hospitals?.sites?.filter((q) => q.faction === 1).sort((a, b) => b.beds.length - a.beds.length)[0];
  if (site) K.push([tt.hosp, site.x, site.y - 10, 2.0, 'cut'], [tt.race - 0.01, site.x + 20, site.y - 10, 3.0]);
  if (fH.length) { const [a, b] = pan(fH); K.push([tt.race, b.x, b.y - 30, 2.0, 'cut'], [tt.army - 0.01, a.x, a.y - 30, 2.0]); }
  if (fC.length) { const [a, b] = pan(fC); K.push([tt.army, a.x, a.y - 50, 1.6, 'cut'], [tt.cta - 0.01, b.x, b.y - 50, 1.6]); }
  K.push([tt.cta, hRef.x, hRef.y + 40, 2.0, 'cut'], [END, hRef.x + 60, hRef.y + 50, 2.1]);
  const camAt = camPath(K.sort((p, q) => p[0] - q[0]));
  const sub = subtitles(vo);
  const fx = transitions([[tt.road, 'black', 0.4], [tL, 'black', 0.4], [tt.fly, 'whip'], [tt.wing, 'black', 0.4], [tt.sniper, 'black', 0.4], [tt.fell, 'flash'], [tt.hosp, 'whip'], [tt.race, 'whip'], [tt.army, 'whip'], [tt.cta, 'black', 0.4]].sort((a, b) => a[0] - b[0]));
  const SFX = [[tt.day, 'drum', 0], [swap, 'drum', 0], [tt.wing, 'drum', 0], [tt.fell, 'drum', 0], [tt.race, 'drum', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];

  // ---- DOM ----
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  const total = D.army[0] + D.army[1], lead = D.race[0] - D.race[1];
  root.innerHTML = `
    <div id="f21-cap"></div>
    <div id="f21-hero" class="f21-tag">NILS KOALAMAN<small>Concord · enlisted Day 20</small></div>
    <div id="f21-pilot" class="f21-tag" style="border-color:#c9c26a">NILS KOALAMAN<small>the new Concord pilot</small></div>
    <div id="f21-sn" class="f21-tag" style="border-color:#8a9295">CLEMENT LANCEGRIBKO<small>Hegemony rifleman · ${D.sniper.kills} kills</small></div>
    <div id="f21-road" class="f21-card"><div class="k">DAY 20 · NEW ON THE LINE</div><div class="b">A tin of tobacco<br>and nothing else.</div><div class="n">NILS KOALAMAN · MEDIC</div></div>
    <div id="f21-lot" class="f21-card"><div class="k">DAY 21 · THE LOT</div><div class="b">Drawn from the new recruits.<br>Another Nils takes the sky.</div><div class="n">★ CONCORD PILOT</div></div>
    <div id="f21-fly" class="f21-card"><div class="k">EYES IN THE SKY</div><div class="b">Over the Hegemony trench.</div><div class="n">CONCORD RIFLEMEN SHOOT BETTER</div></div>
    <div id="f21-wray" class="f21-lead"><img src="/assets/leaders/wray.png" alt=""><div><div class="k">NEWS FROM THE WORLD · TOMAS WRAY</div><div class="nm">A BLACKBOARD FOR A WING</div><div class="q">Metal is short on both sides of the line.</div></div></div>
    <div id="f21-fell" class="f21-panel"><div class="t">DAY ${D.label} · CASUALTIES</div><div class="row"><span>HEGEMONY</span><b class="r">${D.fell[0]} FELL</b></div><div class="row"><span>CONCORD</span><b class="r">${D.fell[1]} FELL</b></div><div class="note">${D.hit[0] + D.hit[1]} hit · the mud froze in the night</div></div>
    <div id="f21-hosp" class="f21-panel"><div class="t">BOTH HOSPITALS FULL</div><div class="row"><span>BEDS EACH</span><b class="g">${D.beds}</b></div><div class="row"><span>ON STRETCHERS</span><b class="r">${D.stretchers[0] + D.stretchers[1]}</b></div><div class="note">medics reach every wounded man</div></div>
    <div id="f21-race" class="f21-panel"><div class="t">THE RACE FOR THE BONE QUARRY</div>
      <div class="row"><span>HEGEMONY</span><b>${D.race[0]}</b></div><div class="f21-bar"><i style="width:${D.race[0] / 3}%;background:#8a9295"></i></div>
      <div class="row"><span>CONCORD</span><b>${D.race[1]}</b></div><div class="f21-bar"><i style="width:${D.race[1] / 3}%;background:#c9c26a"></i></div>
      <div class="note">${300 - D.race[0]} more and the heights are Hegemony's</div></div>
    <div id="f21-big"><div class="k">ON THE FRONT NOW</div><b>0</b><div class="p">+${D.joined[0] + D.joined[1]} yesterday · Hegemony ${D.joined[0]} · Concord ${D.joined[1]}</div></div>
    <div id="f21-cta"><div class="big">PICK A SIDE<br>HEGEMONY or CONCORD</div><div class="sm">comment it on any post<br>a new recruit could be the next pilot</div><div class="url">mudandiron.app</div></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  sc.canvas.id = 'f21-art'; root.prepend(sc.canvas);
  const paint = fxLayers(root);
  const day = dayTitle(root);
  const $ = (s) => root.querySelector(s);
  const show = (sel, o) => { const el = $(sel); if (el) el.style.opacity = o; };

  // reflektor: hrdina, Karel a záběry na mapě bez sousedů přes postavu; letadla jen při letu
  let hidden = [];
  const spots = [[0, tt.road, H, 30, -44, 34], [tL, tt.fly, H, 80, -44, 34], [tt.sniper, tt.fell, SN, 30, -44, 34]];
  window.__reelPost = (t) => {
    for (const o of hidden) o.visible = true;
    hidden = [];
    const hide = (o) => { if (o && o.visible) { o.visible = false; hidden.push(o); } };
    if (!(t >= tt.fly && t < tt.wing)) for (const p of planes?.planes || []) { hide(p.body); hide(p.shadow); }
    const S = spots.find(([a, b]) => t >= a && t < b);
    if (!S) return;
    const [, , P, RX, dyA, dyB] = S;
    for (const q of soldiers) {
      if (!q.sprite || q === hero || q === sniper) continue;
      const dx = q.sprite.x - P.x, dy = q.sprite.y - P.y;
      if (Math.abs(dx) < RX && dy > dyA && dy < dyB) { hide(q.sprite); hide(q.dogSprite); }
    }
    const fr = window.__front;
    for (const pb of fr?.orderFx?.pillboxes || []) if (Math.abs(pb.s.x - P.x) < 60 && Math.abs(pb.s.y - P.y) < 60) { hide(pb.s); hide(pb.fl); }
  };

  const CAPS = [[tt.road, tL, 'DAY 20', 'up the frozen road'], [tL, tt.fly, 'DAY 21', 'the lot'], [tt.wing, tt.sniper, 'TODAY', 'a field workshop']];
  function frame(t) {
    const f = fx(t);
    let [x, y, z] = camAt(t);
    if (t >= tt.fly && t < tt.wing && planes?.poseOf) { const P = planes.poseOf(1, t * 1000); if (P) { x = P.x; y = P.y + 8; z = 2.6; } }
    cam.set(x, y, z * (1 + 0.05 * f.punch));
    for (const q of soldiers) if (q.sprite && q.vacant && q.sprite.alpha < 1) q.sprite.alpha = 1; // žádní duchové
    fight.update(t);
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    day(t, { n: D.label, sub: 'ANOTHER NILS TAKES THE SKY', from: 0.2, to: tt.road - 0.1, subAt: 1.0 });
    const drawn = t >= tt.road && t < tL ? ['road', t - tt.road] : t >= tt.wing && t < tt.sniper ? ['blackboard', t - tt.wing] : null;
    if (drawn) sc.draw(drawn[0], drawn[1]);
    show('#f21-art', drawn ? 1 : 0);
    const cap = CAPS.find(([a, b]) => t >= a + 0.2 && t < b - 0.2);
    const capEl = $('#f21-cap');
    capEl.style.top = drawn ? '30%' : '17%';
    if (cap) { if (capEl.dataset.text !== cap[2]) { capEl.dataset.text = cap[2]; capEl.innerHTML = `${cap[2]}<small>${cap[3]}</small>`; } capEl.style.opacity = win(t, cap[0] + 0.2, cap[1] - 0.2, 0.3); } else capEl.style.opacity = 0;
    // jmenovky pod postavou (nezakrývá titulek)
    tagAt($('#f21-hero'), { x: H.x, y: H.y + 36 }, cam, t >= 1.2 && t < tt.road - 0.2 ? 0.95 : 0, 0);
    const pilotX = t < swap + 0.9 ? H.x : H.x - 60 * clamp01((t - swap - 0.9) / 2.4);
    tagAt($('#f21-pilot'), { x: pilotX, y: H.y + 36 }, cam, t >= swap + 0.2 && t < tt.fly - 0.1 ? 0.95 : 0, 0);
    tagAt($('#f21-sn'), { x: SN.x, y: SN.y + 34 }, cam, t >= tt.sniper + 0.3 && t < tt.fell - 0.2 ? 0.95 : 0, 0);
    const T = (id, a, b) => slam($('#f21-' + id), t, a + 0.3, b - 0.3, 1.25, -2);
    T('road', tt.road, tL); T('lot', tL, tt.fly); T('fly', tt.fly, tt.wing); T('wray', tt.wing, tt.sniper);
    slam($('#f21-fell'), t, tt.fell + 0.4, tt.hosp - 0.05, 1.3, -2);
    slam($('#f21-hosp'), t, tt.hosp + 0.4, tt.race - 0.05, 1.3, -2);
    slam($('#f21-race'), t, tt.race + 0.4, tt.army - 0.05, 1.3, -2);
    show('#f21-big', t >= tt.army && t < tt.cta ? 1 : 0);
    $('#f21-big b').textContent = Math.round(total * easeOut(clamp01((t - tt.army) / 1.2))).toLocaleString('en-US');
    slam($('#f21-cta'), t, tt.cta + 0.2, END - 1.3, 1.25, -2);
    const logo = t >= END - 1.3, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.3) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>&amp;</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '9%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
