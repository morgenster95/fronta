// Day reel Day 43 (22. 12. 2026): sestřelené letadlo Hegemonie (pilot nepřežil), zničený tank Alder 4, ztráty (81 / 113),
// výzva pro patrony: skuteční vojáci se psem na mapě a rodová puška se zářezy (kresba z karty vojáka, weapon-art.js), počty na frontě.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, subtitles, transitions, fxLayers, slam, clamp01, easeOut, ease, dayTitle } from './reel-kit.js';
import { Graphics, Rectangle, Sprite, Texture } from 'pixi.js';
import { loadTexture } from './assets.js';
import { makeFight } from './fight-fx.js';
import { drawWeapon } from './weapon-art.js';
import script from '../../marketing/reels/front43.script.json';
import D from '../../marketing/reels/front43.data.json';

const files = import.meta.glob('../../marketing/reels/front43.vo.json', { eager: true, import: 'default' });
const CSS = `${BASE}${FX_CSS}
.f43 { position: absolute; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; }
.f43 .row { display: flex; justify-content: center; gap: 18px; }
.f43 .col { background: rgba(14,13,12,0.82); border-bottom: 6px solid currentColor; padding: 12px 14px 10px; min-width: 170px; }
.f43 .col b { display: block; font-size: 88px; line-height: 1; font-weight: 400; } #f43-army .col b { font-size: 60px; }
.f43 .col small { display: block; font-size: 22px; letter-spacing: 0.08em; color: #c9b99a; margin-top: 4px; }
.f43 .cap { font-size: 34px; margin-bottom: 12px; background: rgba(14,13,12,0.82); display: inline-block; padding: 4px 14px; }
.f43 .card { background: rgba(14,13,12,0.9); border: 4px solid #c9b99a; padding: 14px 18px; font-size: 40px; line-height: 1.15; }
.f43 .card small { display: block; font-family: 'VT323', monospace; font-size: 34px; line-height: 1.05; color: #c9b99a; margin-top: 6px; }
.f43 .np { white-space: nowrap; font-size: 24px; letter-spacing: 0.04em; background: rgba(14,13,12,0.88); padding: 5px 12px; display: inline-block; }
.f43 .np small { display: block; font-family: 'VT323', monospace; font-size: 28px; line-height: 1; color: #d98f3f; letter-spacing: 0; }
.f43 .gun { background: rgba(14,13,12,0.92); border: 4px solid #d98f3f; padding: 14px 8px 12px; }
.f43 .gun canvas { width: 440px; image-rendering: pixelated; display: block; margin: 8px auto; }
.f43 .side canvas { border: 0; outline: 0; box-shadow: none; background: none; width: 224px; height: 224px; image-rendering: pixelated; display: block; } .f43 .side .fl { font-size: 28px; background: rgba(14,13,12,0.88); padding: 4px 8px; margin-top: 8px; }
.f43 .gun .ti { font-size: 30px; color: #d98f3f; } .f43 .gun .li { font-family: 'VT323', monospace; font-size: 34px; line-height: 1; min-height: 34px; white-space: nowrap; }
`;

export async function startDay43Reel({ cam, life, soldiers, anims, tex }) {
  let vo = files['../../marketing/reels/front43.vo.json'];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo), END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sub = subtitles(vo);
  const HITP = tt.plane + 1.1, CRASH = tt.tank - 1.0;
  const fx = transitions([[HITP, 'flash', 0.2], [CRASH, 'flash', 0.25], ...['tank', 'fell', 'dog', 'rifle', 'odds', 'marks', 'army', 'cta'].map((k) => [tt[k] - 0.1, 'black', 0.3])]);
  const SFX = [[tt.day, 'bell', 0], [HITP, 'boomv', 0.4], [CRASH, 'boomv', 0.6], [tt.fell, 'drum', 0], [tt.dog, 'bell', 0], [tt.rifle, 'drum', 0], [tt.join, 'bell', 0], [tt.army, 'drum', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];

  const hs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 0 && s.slot?.line === 'front' && s.y > 1000 && s.y < 1300), cs0 = soldiers.filter((s) => !s.vacant && s.handle && s.faction === 1 && s.slot?.line === 'front' && s.y > 1300);
  const yH = Math.max(...hs0.map((s) => s.y));
  const m = {}; cs0.forEach((s) => { m[s.y] = (m[s.y] || 0) + 1; });
  const yC = +Object.entries(m).sort((a, b) => b[1] - a[1])[0][0];
  const hs = hs0.filter((s) => s.y > yH - 30).sort((a, b) => a.x - b.x), cs = cs0.filter((s) => Math.abs(s.y - yC) < 3).sort((a, b) => a.x - b.x);
  const hRef = hs[Math.floor(hs.length * 0.36)], cRef = cs[Math.floor(cs.length * 0.62)];
  const PX = hs[Math.floor(hs.length * 0.7)].x, MID = (yH + yC) / 2;
  // skuteční patroni se psem v první linii (zdraví), každá strana jeden; přednost má jmenovaný, jinak první zdravý
  const taken = new Set();
  const pick = (f, want) => { const a = soldiers.filter((s) => !s.vacant && s.dog && s.faction === f && !s.wounded && s.sprite && s.dogSprite && s.slot?.line === 'front' && !taken.has(s)); const o = want.map((h) => a.find((s) => s.handle === h)).find(Boolean) || a[0]; taken.add(o); return o; };
  const PAT = [pick(0, ['w0lfer2210', 'tonyhuang000']), pick(1, ['eversonae', 'dominicanknght']), pick(0, ['hay_ant_hud', 'tactical__af']), pick(1, ['monty.mace', 'scottjseale']), pick(0, ['gunny1717', 'mszertao'])]; // psi, kteří jsou na mapě dobře vidět

  life.debug.quiet?.(true);
  if (cam.bounds) cam.bounds = { ...cam.bounds, h: cam.bounds.h + 160 };
  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  const col = (f, id, small) => `<div class="col" style="color:${f ? '#8c8a5c' : '#8a9295'}"><b id="${id}">0</b><small>${small}</small></div>`;
  const nm = (s) => s.name.replace(/ ".*?"/, '').toUpperCase();
  root.innerHTML = `
    <div id="f43-plane" class="f43" style="left:6%;right:6%;top:15%"><div class="card">PLANE DOWN<small>${D.pilot}, Hegemony pilot</small></div></div>
    <div id="f43-tank" class="f43" style="left:6%;right:6%;top:15%"><div class="card">${D.tank.toUpperCase()}<small>Concord tank, knocked out</small></div></div>
    <div id="f43-fell" class="f43" style="left:4%;right:4%;top:15%"><div class="cap">FELL TODAY: <span id="f43-sum">0</span></div><div class="row">${col(0, 'f43-h', 'HEGEMONY')}${col(1, 'f43-c', 'CONCORD')}</div></div>
    <div id="f43-dog" class="f43" style="left:5%;right:5%;top:15%"><div class="card" style="border-color:#d98f3f">TRENCH DOGS<small>for Patreon supporters</small></div></div>
    <div id="f43-nm" class="f43" style="left:0;right:0;top:60%"></div>
    <div id="f43-gun" class="f43" style="left:3%;right:3%;top:15%"><div class="gun"><div class="ti">THE FAMILY RIFLE</div><canvas></canvas><div class="li"></div></div></div>
    <div id="f43-army" class="f43" style="left:4%;right:4%;top:15%"><div class="cap">ON THE LINE NOW</div><div class="row">${col(0, 'f43-ah', 'HEGEMONY')}${col(1, 'f43-ac', 'CONCORD')}</div></div>
    <div id="f43-cta" class="f43" style="left:4%;right:4%;top:17%"><div class="card">PICK A SIDE<small>Comment HEGEMONY or CONCORD</small></div></div>
    <div id="f43-st" class="f43" style="left:0;right:0;top:36%"><div class="row" style="gap:20px">${[0, 1].map((f) => `<div class="side"><canvas width="32" height="32"></canvas><div class="fl" style="color:${f ? '#c9c26a' : '#a7b4bb'}">${f ? 'CONCORD' : 'HEGEMONY'}</div></div>`).join('')}</div></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  const paint = fxLayers(root), day = dayTitle(root), $ = (s) => root.querySelector(s), game = document.querySelector('canvas');
  const num = (sel, v, t, a, d = 0.8) => { $(sel).textContent = Math.round(v * easeOut(clamp01((t - a) / d))); };
  const win = (t, a, b) => Math.min(ease(clamp01((t - a) / 0.25)), clamp01((b - t) / 0.2));
  const u = (t, a, b) => ease(clamp01((t - a) / (b - a))), lin = (t, a, b) => clamp01((t - a) / (b - a));
  // puška: zářezy přibývají jeden po druhém (předkreslené stavy 0–7)
  const guns = await Promise.all([0, 1].map((f) => Promise.all(Array.from({ length: 8 }, async (_, n) => { const c = document.createElement('canvas'); await drawWeapon(c, f, 0, n); return c; }))));
  const gunCv = $('#f43-gun canvas'); gunCv.width = guns[0][0].width; gunCv.height = guns[0][0].height;
  const stCv = [...root.querySelectorAll('#f43-st canvas')].map((c) => c.getContext('2d')), DIRS = ['south', 'south-west', 'west', 'north-west', 'north', 'north-east', 'east', 'south-east'];
  const turn = (g, key, dir) => { const tx = tex[key]?.[dir]; g.clearRect(0, 0, 32, 32); if (!tx?.source?.resource) return; const q = tx.frame; g.imageSmoothingEnabled = false; g.drawImage(tx.source.resource, q.x, q.y, q.width, q.height, (32 - q.width) / 2, 32 - q.height, q.width, q.height); };

  const fight = await makeFight({ anims, soldiers, tex });
  // letadlo Hegemonie: letí nad zákopem Concordu, po zásahu se stočí na sever a s kouřem spadne za vlastní linie
  const plane = new Sprite(Texture.EMPTY), pSh = new Sprite(Texture.EMPTY), prop = new Graphics(), smoke = new Graphics(), wreck = new Sprite(Texture.EMPTY), wrSh = new Graphics(), fire = new Graphics();
  for (const s of [plane, pSh, wreck]) s.anchor.set(0.5);
  pSh.tint = 0; pSh.alpha = 0.26; wreck.tint = 0x8a8072;
  const [pt, wt] = await Promise.all([loadTexture('/assets/props/plane_heg_0_pilot.png'), loadTexture('/assets/props/tank_con_light_drive_a.png')]);
  plane.texture = pSh.texture = pt; wreck.texture = new Texture({ source: wt.source, frame: new Rectangle(0, 0, 64, wt.height) });
  let on = false;
  const TX = hRef.x - 70, TY = MID + 26;
  // vojáci Hegemonie, kteří tank zničili, běží zpátky na sever ke svému zákopu
  for (const [dx, dy, d] of [[-44, -6, 0], [-62, 14, 0.5]]) fight.puppet({ x: TX + dx, y: TY + dy, from: tt.tank, to: tt.fell, keys: [{ t0: tt.tank, key: 'hegemony', anim: 'run', dir: 'north', fps: 11, loop: true, move: [TX + dx + 8, TY + dy - 175, tt.fell - tt.tank + d] }] });
  const attach = () => { const L = fight.layer(); if (!L) return; const world = L.parent?.parent; if (world && !on) world.addChild(L); if (!on) { on = true; [wrSh, wreck, fire, pSh, smoke, plane, prop].forEach((o, i) => { o.zIndex = 99990 + i; L.addChild(o); }); } };
  const V = 62, X0 = PX - V * HITP - 40;
  const pose = (t) => {
    if (t <= HITP) return { x: X0 + V * t, y: yC + 6 + Math.sin(t * 1.9) * 3, r: 0, h: 1 };
    const k = lin(t, HITP, CRASH), dur = CRASH - HITP, a = -1.35 * ease(Math.min(1, k * 1.5)); // plynulé stočení na sever
    const xh = X0 + V * HITP, tgt = [PX + 60, yH - 150];
    const b = [xh + V * dur * 0.55, yC + 6];
    const q = (p0, p1, p2) => (1 - k) ** 2 * p0 + 2 * (1 - k) * k * p1 + k * k * p2;
    return { x: q(xh, b[0], tgt[0]), y: q(yC + 6, b[1], tgt[1]), r: a, h: 1 - k * 0.92 };
  };
  const hsh = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  const burn = (g, x, y, t, s = 1) => { // oheň a kouř z hranatých kousků (paleta hry)
    for (let i = 0; i < 26; i++) { const a = ((t * 0.55 + hsh(i, 1)) % 1), w = Math.round((3 + a * 9) * s); g.rect(Math.round(x + (hsh(i, 2) - 0.5) * 18 * s + a * 10 * s), Math.round(y - a * 46 * s), w, w).fill({ color: a > 0.5 ? 0x3d3730 : 0x1c1a17, alpha: 0.75 * (1 - a) }); }
    for (let i = 0; i < 12; i++) { const a = ((t * 1.7 + hsh(i, 3)) % 1), w = Math.max(1, Math.round((4 - a * 3) * s)); g.rect(Math.round(x + (hsh(i, 4) - 0.5) * 16 * s), Math.round(y - a * 13 * s), w, w).fill(a < 0.35 ? 0xf2d27a : a < 0.7 ? 0xd98f3f : 0xb5402c); }
  };
  const drawPlane = (t) => {
    smoke.clear(); prop.clear(); fire.clear(); wrSh.clear();
    const air = t < CRASH && t < tt.tank;
    plane.visible = pSh.visible = air;
    if (t < tt.tank) {
      if (t > HITP) for (let i = 0; i < 320; i++) { // kouřová stopa: každý kousek vznikl v poloze letadla v čase b
        const b = HITP + i * 0.013, age = t - b; if (age < 0 || age > 2.6 || b > CRASH) continue;
        const p = pose(b), a = age / 2.6, w = Math.round(7 + a * 13);
        smoke.rect(Math.round(p.x + (hsh(i, 5) - 0.5) * 16 - w / 2), Math.round(p.y + (hsh(i, 6) - 0.5) * 16 - a * 14 - w / 2), w, w).fill({ color: age < 0.16 ? 0xd98f3f : i % 3 ? 0x1c1a17 : 0x3d3730, alpha: 0.85 * (1 - a) });
      }
      if (air) {
        const p = pose(t), c = Math.cos(p.r), s = Math.sin(p.r);
        plane.position.set(Math.round(p.x), Math.round(p.y)); plane.rotation = pSh.rotation = p.r;
        pSh.position.set(Math.round(p.x + 12 * p.h), Math.round(p.y + 30 * p.h));
        if (Math.floor(t * 22) % 2) for (let q = -12; q <= 12; q += 2) prop.rect(Math.round(p.x + c * 36 - s * q), Math.round(p.y + s * 36 + c * q), 2, 2).fill({ color: 0xc4b8a0, alpha: 0.5 });
        if (t > HITP) for (let i = 0; i < 22; i++) { const a = (t * 3 + hsh(i, 7)) % 1, w = 7 - Math.round(a * 4); smoke.rect(Math.round(p.x + c * (14 - a * 34) + (hsh(i, 8) - 0.5) * 10), Math.round(p.y + s * (14 - a * 34) + (hsh(i, 9) - 0.5) * 10), w, w).fill(a < 0.4 ? 0xf2d27a : 0xd98f3f); }
      } else { const e = t - CRASH, p = pose(CRASH); burn(smoke, p.x, p.y, t, 1.5); if (e < 0.5) for (let i = 0; i < 40; i++) { const an = hsh(i, 10) * 6.283, r = e * 90 * hsh(i, 11); smoke.rect(Math.round(p.x + Math.cos(an) * r), Math.round(p.y + Math.sin(an) * r * 0.8), 5, 5).fill(i % 3 ? 0xd98f3f : 0xf2d27a); } }
    }
    const w = t >= tt.tank && t < tt.fell; wreck.visible = w;
    if (w) { const x = TX, y = TY; wreck.position.set(x, y); burn(fire, x + 4, y - 12, t, 1.15); }
  };

  // reflektor: patrona se psem nesmí zakrývat soused ani stavba
  let star = null, hid = [];
  window.__reelPost = () => {
    for (const o of hid) o.visible = true; hid = [];
    const hide = (o) => { if (o && o.visible) { o.visible = false; hid.push(o); } };
    const fr = window.__front;
    for (const pl of fr?.planeFx?.planes || []) { hide(pl.body); hide(pl.shadow); }
    if (!star) return;
    for (const q of soldiers) { if (q === star || !q.sprite) continue; if (Math.abs(q.sprite.x - star.sprite.x) < 44 && Math.abs(q.sprite.y - star.sprite.y) < 44) { hide(q.sprite); hide(q.dogSprite); } }
    for (const pb of fr?.orderFx?.pillboxes || []) if (Math.hypot(pb.s.x - star.x, pb.s.y - star.y) < 70) { hide(pb.s); hide(pb.fl); }
  };

  function frame(t) {
    attach(); fight.update(t); drawPlane(t);
    const f = fx(t); let x, y, z = 3; star = null;
    const half = tt.dog + (tt.rifle - tt.dog) * 0.5, who = t < half ? 0 : t < tt.rifle ? 1 : t < tt.odds ? 2 : t < tt.marks ? 3 : 4;
    if (t < tt.tank) { const p = pose(Math.min(t, CRASH)); x = p.x + 14 * (1 - lin(t, HITP, CRASH)); y = p.y - 6; z = 3; }
    else if (t < tt.fell) { x = TX - 10; y = TY - 14; z = 4; }
    else if (t < tt.dog) { x = cRef.x - 40 + 34 * u(t, tt.fell, tt.dog); y = yC - 6; }
    else if (t < tt.army) { star = PAT[who]; const s = star.sprite; z = 6; x = s.x + 5; y = s.y - 12; }
    else if (t < tt.cta) { const k = t < (tt.army + tt.cta) / 2; const r = k ? hRef : cRef; x = r.x - 30 + 24 * (k ? lin(t, tt.army, (tt.army + tt.cta) / 2) : lin(t, (tt.army + tt.cta) / 2, tt.cta)); y = (k ? yH : yC) - 10; }
    else { x = (hRef.x + cRef.x) / 2; y = MID; z = 2.4; }
    cam.set(x, y, z);
    const dim = t > END - 1.1 ? 0.5 * clamp01((t - END + 1.1) / 0.3) : 0;
    if (game) game.style.filter = `sepia(0.2) brightness(${(0.9 - dim).toFixed(2)}) contrast(1.08) saturate(0.85)`;
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    day(t, { n: D.label, sub: 'PLANE DOWN', from: 0.2, to: tt.plane - 0.1, subAt: 1.0 });
    $('#f43-plane').style.opacity = win(t, HITP + 0.6, tt.tank - 0.1);
    $('#f43-tank').style.opacity = win(t, tt.tank + 0.2, tt.fell - 0.1);
    slam($('#f43-fell'), t, tt.fell + 0.2, tt.dog - 0.15, 1.2, 0);
    num('#f43-h', D.fell[0], t, tt.fell + 0.5); num('#f43-c', D.fell[1], t, tt.fell + 0.5); num('#f43-sum', D.fell[0] + D.fell[1], t, tt.fell + 0.5);
    $('#f43-dog').style.opacity = win(t, tt.dog + 0.2, tt.rifle - 0.1);
    const lab = $('#f43-nm'), edges = [tt.dog, half, tt.rifle, tt.odds, tt.marks, tt.army];
    if (star && lab.dataset.w !== String(who)) { lab.dataset.w = who; lab.innerHTML = `<span class="np">${nm(PAT[who])}<small>and a trench dog</small></span>`; }
    lab.style.opacity = star ? win(t, edges[who] + 0.1, edges[who + 1] - 0.1) : 0;
    $('#f43-gun').style.opacity = win(t, tt.rifle + 0.15, tt.army - 0.15);
    const n = t < tt.marks ? 3 : Math.min(7, 3 + Math.floor((t - tt.marks) / 0.5) + 1), g = gunCv.getContext('2d');
    g.clearRect(0, 0, gunCv.width, gunCv.height); { const q = guns[who === 3 ? 1 : 0][n]; g.drawImage(q, (gunCv.width - q.width) >> 1, (gunCv.height - q.height) >> 1); }
    const li = t < tt.odds ? 'New on the front' : t < tt.marks ? 'Saved one time in five' : t < tt.join ? `${n} marks. ${n} kills.` : 'Field Post and Officers\' Mess';
    if ($('#f43-gun .li').textContent !== li) $('#f43-gun .li').textContent = li;
    slam($('#f43-army'), t, tt.army + 0.1, tt.cta - 0.15, 1.2, 0);
    num('#f43-ah', D.army[0], t, tt.army + 0.4, 1.2); num('#f43-ac', D.army[1], t, tt.army + 0.4, 1.2);
    slam($('#f43-cta'), t, tt.cta + 0.1, END - 1.1, 1.2, 0);
    const stOn = t >= tt.cta + 0.1 && t < END - 1.1; $('#f43-st').style.opacity = stOn ? 1 : 0;
    if (stOn) { const k = Math.floor(t / 0.13); turn(stCv[0], 'hegemony', DIRS[k % 8]); turn(stCv[1], 'concord', DIRS[(k + 4) % 8]); }
    const logo = t >= END - 1.1, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.1) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>AND</i> IRON</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = '19%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
