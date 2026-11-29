// Day reel Day 20 (28. 11. 2026, noviny 28. 11. 13:00 UTC; /?reel=front20&vacant=700, jen vývojový server), na výšku, ~90 s.
// Uživatel 28. 11.: ne zase platící hráč se psem, jiný příběh a voják. Hrdina: Karel Pavla (pavla.9_, Concord, odstřelovač, dobrovolník č. 68, First Wave) podle deníku:
// Widow a tři helmy na tyčích (Den 12, malovaná scéna pod titulkem), střelba (Den 13), raid a nosítka (Den 16), cesta zpět s dopisem (Den 17), nová skrýš (dnes).
// Pak krátké poděkování patronům z novin, ztráty, nemocnice, závod, počty, výzva.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, camPath, subtitles, transitions, fxLayers, slam, clamp01, win, easeOut, tagAt, dayTitle } from './reel-kit.js';
import { makeFight } from './fight-fx.js';
import { shareCard } from './share.js';
import { makeLeaderScenes } from './cinema-leaders.js';
import { makeFront20Scenes } from './cinema-front20.js';
import script from '../../marketing/reels/front20.script.json';
import D from '../../marketing/reels/front20.data.json';

const files = import.meta.glob('../../marketing/reels/front20.vo.json', { eager: true, import: 'default' });

const CSS = `${BASE}${FX_CSS}
.f20-lead { position: absolute; left: 5%; right: 5%; top: 2%; display: flex; gap: 16px; align-items: center; background: rgba(14,13,12,0.94); border: 4px solid #d98f3f; padding: 12px 14px; opacity: 0; }
.f20-lead img { width: 132px; height: 186px; image-rendering: pixelated; border: 3px solid #524a3f; flex: none; }
.f20-lead .k { font-family: 'Silkscreen', monospace; font-size: 18px; color: #d98f3f; letter-spacing: 0.06em; } .f20-lead .nm { font-family: 'Silkscreen', monospace; font-size: 34px; color: #e3d9c3; line-height: 1.05; margin: 6px 0; } .f20-lead .q { font-family: 'VT323', monospace; font-size: 30px; color: #c9b99a; }
.f20-sc { position: absolute; right: 4%; top: 15%; width: 46%; image-rendering: auto; border: 4px solid #d98f3f; opacity: 0; box-shadow: 8px 8px 0 #0e0d0c; }
#f20-thanks { top: 2% !important; padding: 8px 12px; } #f20-thanks .b { font-size: 28px; }
#f20-art2, #f20-art { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; object-fit: cover; opacity: 0; }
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

export async function startDay20Reel({ cam, map, theme, soldiers, tex, anims }) {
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
  const hRef = fH[Math.floor(fH.length * 0.5)] || soldiers[0];
  const fy = fH.length ? Math.max(...fH.map((q) => q.y)) : cRef.y;
  const hero = soldiers.find((s) => s.handle === D.hero.handle && s.sprite);
  const posOf = (q) => (q?.sprite ? { x: q.sprite.x, y: q.sprite.y } : q);
  const H = hero ? posOf(hero) : { x: cRef.x, y: cRef.y };
  const planes = window.__front?.planeFx;
  const plane = planes?.planes?.find((p) => p.f === 1);
  const tF = tt.fall, tL = tt.lot, tCd = tt.card, tBr = tt.brother;
  const sky1 = [0, 0];
  planes?.placeAt?.(1, tF + 1.0, hRef.x);
  const sky2 = [tF, tF + 2.4];
  const P0 = planes?.poseOf?.(1, (tF + 2.4) * 1000) || { x: hRef.x, y: hRef.y - 60, dir: 1 };

  const mk = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); return c; };
  const rect = (g, col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const img = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = `/assets/props/plane_con_${plane?.variant ?? 0}_pilot.png`; });
  const planeC = (flip, dark) => mk(96, 96, (g) => { if (!img) return; if (dark) g.filter = 'brightness(0.32)'; if (flip < 0) { g.translate(96, 0); g.scale(-1, 1); } g.drawImage(img, 0, 0); });
  const mug = mk(4, 5, (g) => { rect(g, '#0e0d0c', 0, 0, 4, 5); rect(g, '#a39782', 1, 1, 2, 3); });
  const paper = mk(6, 8, (g) => { rect(g, '#0e0d0c', 0, 0, 6, 8); rect(g, '#e3d9c3', 1, 1, 4, 6); rect(g, '#7e3b2a', 2, 3, 2, 1); });
  const harm = mk(8, 3, (g) => { rect(g, '#0e0d0c', 0, 0, 8, 3); rect(g, '#8a9295', 1, 1, 6, 1); });
  const heart = mk(7, 9, (g) => { rect(g, '#0e0d0c', 0, 0, 7, 9); rect(g, '#e3d9c3', 1, 1, 5, 7); for (const [x, y, w] of [[2, 3, 1], [4, 3, 1], [2, 4, 3], [3, 5, 1]]) rect(g, '#a33b2b', x, y, w, 1); });
  const watch = mk(6, 6, (g) => { rect(g, '#0e0d0c', 1, 0, 4, 6); rect(g, '#0e0d0c', 0, 1, 6, 4); rect(g, '#d98f3f', 1, 1, 4, 4); rect(g, '#e3d9c3', 2, 2, 2, 2); });
  const helmet = mk(10, 6, (g) => { rect(g, '#0e0d0c', 0, 2, 10, 4); rect(g, '#0e0d0c', 2, 0, 6, 2); rect(g, '#6f7148', 1, 3, 8, 2); rect(g, '#6f7148', 3, 1, 4, 2); });
  const tracer = mk(1, 6, (g) => rect(g, '#e8d27a', 0, 0, 1, 6));
  const spark = mk(9, 9, (g) => { rect(g, '#d98f3f', 3, 0, 3, 9); rect(g, '#d98f3f', 0, 3, 9, 3); rect(g, '#e3d9c3', 3, 3, 3, 3); });
  const blob = (r, col) => mk(r * 2, r * 2, (g) => { rect(g, col, r / 2, 0, r, r * 2); rect(g, col, 0, r / 2, r * 2, r); });

  const fight = await makeFight({ anims, soldiers, tex });
  const sc = await makeLeaderScenes(tex, anims);
  const c20 = await makeFront20Scenes(tex, anims);

  // ---- scény na mapě (herci ze hry; Concord střílí na sever, strana nepřítele je nahoře) ----
  const kC = 'concord';
  const st = (x, y, from, to, key, dir, extra = {}) => fight.puppet({ x, y, from, to, keys: [{ t0: from, key, dir, ...extra }] });
  const tA = tt.lot, tH = tt.card, tM = tt.card, hit = tt.card;
  // 7) Pád: skutečné letadlo nad nepřítelem, palba ze země (stopovky), pak střemhlav, výbuch, trosky a kouř
  const avgY = (l) => (l.length ? l.reduce((a, q) => a + q.y, 0) / l.length : H.y);
  const noMan = Math.round((avgY(fH) + avgY(fC)) / 2);                                  // dopad do země nikoho (mezi linie, nic ho nepřekryje)
  const dive0 = tF + 2.4, hitT = dive0 + 2.6, gyI = noMan, gxI = P0.x + P0.dir * 56;
  const diveAt = (t) => { const u = Math.min(1, Math.max(0, (t - dive0) / 2.6)); return [P0.x + P0.dir * 56 * u, P0.y + (gyI - P0.y) * u * u]; };
  fight.prop({ canvas: planeC(P0.dir), from: dive0, to: hitT, pos: diveAt });
  fight.prop({ canvas: planeC(P0.dir, true), from: hitT + 0.6, to: tt.leader + 1, pos: () => [gxI, gyI - 6] }); // trosky až pod výbuchem (nižší zIndex)
  for (let i = 0; i < 6; i++) fight.prop({ canvas: tracer, from: tF + 0.6, to: dive0 + 1.2, pos: (t) => { const k = ((t - tF - 0.6 + i * 0.25) % 0.9) / 0.9; const [px, py] = t < dive0 ? [P0.x - P0.dir * 8, P0.y] : diveAt(t); const gx2 = P0.x - 70 + i * 24; return [gx2 + (px - gx2) * k, (P0.y + 100) + (py - (P0.y + 100)) * k]; } });
  // výbuch: nepravidelný ohnivý mrak (bílé jádro, žlutá, oranžová, rudý okraj, kouř) v pěti fázích, nad troskami
  const H32 = (x, y, k) => { let n = (x * 374761393 + y * 668265263 + k * 1013) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const boomC = (r, k) => mk(r * 2 + 4, r * 2 + 4, (g) => {
    for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) {
      const d = Math.hypot(x, y * 1.15) / r + (H32(x, y, k) - 0.5) * 0.35;
      if (d > 1) continue;
      const col = k >= 4 ? (d < 0.6 ? '#3d3730' : '#2b2722') : d < 0.25 - k * 0.05 ? '#e3d9c3' : d < 0.45 ? '#e8d27a' : d < 0.68 ? '#d98f3f' : d < 0.86 ? '#a85a36' : '#5c2a22';
      g.fillStyle = col; g.fillRect(x + r + 2, y + r + 2, 1, 1);
    }
  });
  [[10, 0, 0, 0.14], [18, 1, 0.12, 0.18], [26, 2, 0.28, 0.22], [32, 3, 0.48, 0.3], [30, 4, 0.74, 0.6]].forEach(([r, k, d, len]) => fight.prop({ canvas: boomC(r, k), from: hitT + d, to: hitT + d + len, pos: () => [gxI, gyI + 4] })); // zIndex nad troskami
  for (let i = 0; i < 6; i++) fight.prop({ canvas: blob(2 + (i % 3), i % 2 ? '#d98f3f' : '#a85a36'), from: hitT + 0.7, to: tt.leader, pos: (t) => [gxI - 24 + i * 9, gyI - 4 - ((t * 6 + i * 3) % 6)] }); // oheň na troskách
  for (let i = 0; i < 5; i++) fight.prop({ canvas: blob(5 + (i % 3), i % 2 ? '#524a3f' : '#1c1a17'), from: dive0 + 0.4, to: tt.leader, pos: (t) => { const k = (t - dive0 - 0.4 + i * 0.6) % 3; const [px, py] = t < hitT ? diveAt(t) : [gxI, gyI]; return [px - P0.dir * 6 * k + i * 2, py - 4 - k * 10]; } });
  // ---- kamera ----
  const K = [[0, H.x, H.y + 30, 3.4, 'cut']];
  const cutAt = (t0, x, y, z, x1 = x, y1 = y) => K.push([t0, x, y, z, 'cut'], [t0 + 0.9, x1, y1, z]);
  const pan = (l) => [l[Math.floor(l.length * 0.18)] || l[0], l[Math.floor(l.length * 0.82)] || l.at(-1)];
  // patroni: každý svůj záběr (skutečný voják, reflektor) + jeho sdílecí karta
  const pats = (D.patronHandles || []).map((h) => soldiers.find((q) => q.handle === h && q.sprite)).filter(Boolean);
  const pw = (tt.fell - tt.thanks) / Math.max(1, pats.length);
  pats.forEach((q, i) => { const p = posOf(q); K.push([tt.thanks + i * pw, p.x + 20, p.y - 10, 3.8, 'cut'], [tt.thanks + (i + 1) * pw - 0.01, p.x + 24, p.y - 12, 4.0]); });
  if (!pats.length) K.push([tt.thanks, cRef.x, cRef.y, 2.0, 'cut']);
  if (fC.length) { const [a, b] = pan(fC); K.push([tt.fell, a.x, a.y - 20, 2.4, 'cut'], [tt.hosp - 0.01, b.x, b.y - 20, 2.4]); }
  const site = window.__front?.hospitals?.sites?.filter((q) => q.faction === 1).sort((a, b) => b.beds.length - a.beds.length)[0];
  if (site) K.push([tt.hosp, site.x, site.y - 10, 2.0, 'cut'], [tt.race - 0.01, site.x + 20, site.y - 10, 3.0]);
  if (fH.length) { const [a, b] = pan(fH); K.push([tt.race, b.x, b.y - 30, 2.0, 'cut'], [tt.army - 0.01, a.x, a.y - 30, 2.0]); }
  if (fH.length) { const [a, b] = pan(fH); K.push([tt.army, a.x, a.y - 60, 1.6, 'cut'], [tt.army + 3.0, b.x, b.y - 60, 1.6]); }
  if (fC.length) { const [a, b] = pan(fC); K.push([tt.army + 3.0, a.x, a.y - 60, 1.6, 'cut'], [tt.cta - 0.01, b.x, b.y - 60, 1.6]); }
  K.push([tt.cta, cRef.x, fy + 20, 2.0, 'cut'], [END, cRef.x + 60, fy + 30, 2.1]);
  const camAt = camPath(K.sort((p, q) => p[0] - q[0]));
  const scoutFlight = tt.scout + 5.4;
  const sub = subtitles(vo);
  const fx = transitions([[tL, 'black', 0.4], [tt.scout, 'black', 0.4], [scoutFlight, 'whip'], [tCd, 'black', 0.4], [tF, 'flash'], [tt.leader, 'black', 0.4], [tt.marshal, 'black', 0.4], [tt.brother, 'black', 0.4], [tt.thanks, 'flash'], ...pats.slice(1).map((q, i) => [tt.thanks + (i + 1) * pw, 'whip']), [tt.hosp, 'whip'], [tt.fell, 'black', 0.4], [tt.race, 'whip'], [tt.army, 'whip'], [tt.cta, 'black', 0.4]].sort((x, y) => x[0] - y[0]));
  const SFX = [[tt.day, 'drum', 0], [tL, 'drum', 0], [dive0, 'drum', 0], [hitT, 'drum', 0], [tt.thanks, 'drum', 0], [tt.fell, 'drum', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];

  document.body.classList.add('reel');
  const style = document.createElement('style');
  style.textContent = CSS + `
.f20-lead { position: absolute; left: 5%; right: 5%; top: 2%; display: flex; gap: 16px; align-items: center; background: rgba(14,13,12,0.94); border: 4px solid #d98f3f; padding: 12px 14px; opacity: 0; }
.f20-lead img { width: 132px; height: 186px; image-rendering: pixelated; border: 3px solid #524a3f; flex: none; }
.f20-lead .k { font-family: 'Silkscreen', monospace; font-size: 18px; color: #d98f3f; letter-spacing: 0.06em; } .f20-lead .nm { font-family: 'Silkscreen', monospace; font-size: 34px; color: #e3d9c3; line-height: 1.05; margin: 6px 0; } .f20-lead .q { font-family: 'VT323', monospace; font-size: 30px; color: #c9b99a; }
.f20-sc { position: absolute; right: 4%; top: 15%; width: 46%; image-rendering: auto; border: 4px solid #d98f3f; opacity: 0; box-shadow: 8px 8px 0 #0e0d0c; }
#f20-thanks { top: 2% !important; padding: 8px 12px; } #f20-thanks .b { font-size: 28px; }
#f20-art { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; object-fit: cover; opacity: 0; }`;
  document.head.appendChild(style);
  const root = document.createElement('div');
  const card = (id, k, b, n, top = '8%') => `<div id="f20-${id}" class="f20-card" style="top:${top}"><div class="k">${k}</div><div class="b">${b}</div>${n ? `<div class="n">${n}</div>` : ''}</div>`;
  root.id = 'rd';
  root.innerHTML = `
    <div id="f20-fell" class="f20-panel"><div class="t">DAY ${D.label} · CASUALTIES</div><div class="row"><span>HEGEMONY</span><b class="r">${D.fell[0]} FELL</b></div><div class="row"><span>CONCORD</span><b class="r">${D.fell[1]} FELL</b></div><div class="note">rifles and machine guns</div></div>
    <div id="f20-hosp" class="f20-panel"><div class="t">BOTH HOSPITALS FULL</div><div class="row"><span>BEDS EACH</span><b class="g">${D.beds}</b></div><div class="row"><span>ON STRETCHERS</span><b class="r">${D.stretchers[0] + D.stretchers[1]}</b></div><div class="note">fifteen men wait outside</div></div>
    <div id="f20-race" class="f20-panel"><div class="t">THE RACE FOR THE BONE QUARRY</div><div class="row"><span>HEGEMONY</span><b>${D.race[0]}</b></div><div class="row"><span>CONCORD</span><b>${D.race[1]}</b></div><div class="note">300 wins the heights</div></div>
    <div id="f20-nils" class="f20-tag">NILS ANTONIOO<small>${D.hero.note}</small></div>
    <div id="f20-cap"></div>
    ${card('lot', 'DAY 9 · THE LOT', 'One name drawn.<br>Nils flies for Concord.', '★ CONCORD PILOT')}
    ${card('scout', 'EYES IN THE SKY', 'The riflemen shot better<br>because of his flights.', D.hero.scout)}
    ${card('sweet', 'A SWEETHEART CARD', 'Behind the compass.<br>“Seaside.”', 'THE MECHANIC SWORE HE NEVER SAW IT', '59%')}
    ${card('fall', 'DAY 20 · PLANE DOWN', 'Hit from the ground.<br>Gone behind the lines.', 'NILS DID NOT GET OUT', '10%')}
    <div id="f20-leader" class="f20-lead"><img src="/assets/leaders/hale.png" alt=""><div><div class="k">PRESIDENT OF THE CONCORD</div><div class="nm">ELIAS HALE</div><div class="q">“${D.leader.title}.”</div></div></div>
    <div id="f20-marshal" class="f20-lead"><img src="/assets/leaders/vane.png" alt=""><div><div class="k">MARSHAL OF THE HEGEMONY</div><div class="nm">LUDWIG VON BRANDT</div><div class="q">Read the report. Said nothing.</div></div></div>
    ${card('brother', 'AT ' + D.hero.sector, 'Tobias put the pocket watch<br>beside the bunk.', 'TOBIAS TAKES THE POST')}
    <div id="f20-thanks" class="f20-card" style="top:2%"><div class="k">THE FRONT THANKS</div><div class="b">★ WAR BONDS ★</div></div>
    <div id="f20-big"><div class="k">ON THE FRONT NOW</div><b>0</b><div class="p">+${D.joined[0] + D.joined[1]} yesterday</div></div>
    <div id="f20-side"><span></span></div>
    <div id="f20-cta"><div class="big">PICK A SIDE<br>HEGEMONY or CONCORD</div><div class="sm">comment it on any post<br>new recruits may draw the sky</div><div class="url">mudandiron.app</div></div>
    <div id="rd-big"></div>
    <div id="rd-sub"></div>
  `;
  document.body.appendChild(root);
  sc.canvas.id = 'f20-art'; root.prepend(sc.canvas);
  c20.canvas.id = 'f20-art2'; root.prepend(c20.canvas);
  const scs = [];
  for (const q of pats) {
    try {
      const blob = await shareCard({ s: q, rec: null, theme, tex: q.tex ?? tex[theme.factions[q.faction].sprite] });
      const im = document.createElement('img'); im.className = 'f20-sc'; im.src = URL.createObjectURL(blob); root.appendChild(im); scs.push(im);
      await new Promise((r) => { if (im.complete) r(); else { im.onload = r; im.onerror = r; } });
    } catch (e) { console.warn('share card', q.handle, e); scs.push(null); }
  }
  const paint = fxLayers(root);
  const day = dayTitle(root);
  const $ = (s) => root.querySelector(s);
  const show = (sel, o) => { const el = $(sel); if (el) el.style.opacity = o; };

  // reflektor: hrdina i jeho okolí je celé vidět (skutečné sousedy schovat, letadla jen na nebi)
  let hidden = [];
  const spots = pats.map((q, i) => [tt.thanks + i * pw, tt.thanks + (i + 1) * pw, posOf(q), 30, -44, 34]);
  window.__reelPost = (t) => {
    for (const o of hidden) o.visible = true;
    hidden = [];
    const hide = (o) => { if (o && o.visible) { o.visible = false; hidden.push(o); } };
    const sky = t >= sky2[0] && t < sky2[1];
    if (!sky) for (const p of planes?.planes || []) { hide(p.body); hide(p.shadow); }
    const S = spots.find(([a, b]) => t >= a && t < b);
    if (!S) return;
    const [, , P, RX, dyA, dyB] = S;
    for (const q of soldiers) {
      if (!q.sprite || q === hero || pats.includes(q)) continue;
      const Q = posOf(q), dx = Q.x - P.x, dy = Q.y - P.y;
      if (Math.abs(dx) < RX && dy > dyA && dy < dyB) { hide(q.sprite); hide(q.dogSprite); }
    }
    const fr = window.__front;
    for (const pb of fr?.orderFx?.pillboxes || []) if (Math.abs(pb.s.x - P.x) < 90 && Math.abs(pb.s.y - P.y) < 90) { hide(pb.s); hide(pb.fl); }
    hide(fr?.orderFx?.flash);
  };

  const CAPS = [[tL, tt.scout, 'DAY 9', 'the lot'], [tt.scout, tCd, 'DAYS 9 TO 19', 'flights over the enemy'], [tt.brother, tt.thanks, 'DAY 20', 'sector ' + D.hero.sector]];
  function frame(t) {
    const f = fx(t);
    let [x, y, z] = camAt(t);
    if (t >= tF && t < dive0 && planes?.poseOf) { const P = planes.poseOf(1, t * 1000); if (P) { x = P.x; y = P.y + 6; z = 2.4; } }
    if (t >= dive0 && t < tt.leader) { const [px, py] = t < hitT ? diveAt(t) : [gxI, gyI]; x = px; y = py + (t < hitT ? 14 : -4); z = 2.8; }
    cam.set(x, y, z * (1 + 0.05 * f.punch));
    for (const q of soldiers) if (q.sprite && q.vacant && q.sprite.alpha < 1) q.sprite.alpha = 1; // žádní duchové
    fight.update(t);
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    day(t, { n: D.label, sub: 'THE LAST FLIGHT OF NILS', from: 0.2, to: tt.lot - 0.1, subAt: 1.0 });
    const cap = CAPS.find(([a, b]) => t >= a + 0.2 && t < b - 0.2);
    const capEl = $('#f20-cap');
    capEl.style.top = '17%';
    if (cap) { if (capEl.dataset.text !== cap[2]) { capEl.dataset.text = cap[2]; capEl.innerHTML = `${cap[2]}<small>${cap[3]}</small>`; } capEl.style.opacity = win(t, cap[0] + 0.2, cap[1] - 0.2, 0.3); } else capEl.style.opacity = 0;
    // jmenovka Nilse sleduje herce (pod ním, ať nezakrývá titulky)
    const np = null;
    tagAt($('#f20-nils'), { x: H.x, y: H.y + 34 }, cam, 0, 0);
    const T = (id, a, b) => slam($('#f20-' + id), t, a + 0.3, b - 0.3, 1.25, -2);
    T('lot', tL, tt.scout); T('scout', tt.scout, tCd); T('sweet', tCd, tF); T('fall', tF, tt.leader); T('leader', tt.leader, tt.marshal); T('marshal', tt.marshal, tt.brother); T('brother', tt.brother, tt.thanks);
    const drawn = t >= tL && t < tt.scout ? ['lotRoom', t - tL] : t >= tt.scout && t < scoutFlight ? ['airfield', t - tt.scout] : t >= scoutFlight && t < tCd ? ['flight', t - scoutFlight] : t >= tCd && t < tF ? ['hangar', t - tCd] : t >= tt.brother && t < tt.thanks ? ['dugout', t - tt.brother] : null;
    const office = t >= tt.leader && t < tt.marshal ? ['conHall', t - tt.leader] : t >= tt.marshal && t < tt.brother ? ['hegHQ', t - tt.marshal] : null;
    if (office) sc.draw(office[0], office[1]);
    if (drawn) c20.draw(drawn[0], drawn[1]);
    show('#f20-art', office ? 1 : 0);
    show('#f20-art2', drawn ? 1 : 0);
    slam($('#f20-thanks'), t, tt.thanks + 0.3, tt.fell - 0.3, 1.25, -2);
    scs.forEach((im, i) => { if (im) slam(im, t, tt.thanks + i * pw + 0.25, tt.thanks + (i + 1) * pw - 0.1, 1.2, 2); });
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
