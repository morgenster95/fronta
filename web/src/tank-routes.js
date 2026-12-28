// Trasy tanků (15. 12. 2026, NÁVRH pro uživatele, jen vývojový náhled /?rear=1&tankroutes=1, na živém webu se nespustí):
// každá strana má park tanků v týlu (Hegemonie nahoře, Concord dole). Tank v cyklu: oprava v parku (mechanici pracují) → vyjede na cestu v týlu
// → z boku po cestě k jedné ze 3 tras → po trase k frontě (Hegemonie čelem na jih, Concord zezadu na sever), přes vlastní zákopy jen po
// přejezdu z prken (jako historické přejezdy přes vlastní linie; vojáci u přejezdu nestojí) → v zemi nikoho zastaví a pálí → otočí se
// (uživatel 15. 12.: na cestě zpět se otočit, ne couvat) a jede zpět zádí k nepříteli → z boku do parku → oprava → dokola. Všichni vidí totéž (fáze z času).
import { AnimatedSprite, Container, Graphics, Rectangle, Sprite, Texture } from 'pixi.js';
import { loadTexture } from './assets.js';

const strip = (t, n) => { const w = t.width / n; return Array.from({ length: n }, (_, i) => new Texture({ source: t.source, frame: new Rectangle(i * w, 0, w, t.height) })); };
const SPEED = 0.02; // px/ms (~1,2 m/s ve hře; těžký tank, uživatel 15. 12.: původní tempo 0,034 bylo „hrozně rychlé“, teď asi 60 %)
const TURN_STEP = 520; // ms na jeden směr při otáčení na místě (8 směrů Hegemonie, 4 směry Concordu)
// směry jako u vojáků: 0 = jih (k divákovi), po směru hodin 1 JV, 2 V, 3 SV, 4 S (zády k divákovi), 5 SZ, 6 Z, 7 JZ
const headingOf = (dx, dy) => (((Math.round(Math.atan2(dx, dy) / (Math.PI / 4)) % 8) + 8) % 8);

// live (16. 12.): pole tanků z roster.tanks (engine/tank.js tanksPublic); každý jede jen svým dnešním nájezdovým uzlem (lane), přejezdy jsou na všech
// uzlech mezi openX0 a openX1 (laneStep jako v enginu), vojáci u přejezdu se na živém webu neskrývají (hráč svého vojáka vždy najde).
export async function initTankRoutes({ truce = false, world, map, soldiers, anims, rearInfo, life, sfx, hospitals, convoy, live = null, laneStep = 3200, openX0 = 0, openX1 = 0, wreckDays = null, day = 0, wrecks = [] }) {
  const T = map.tile, H = map.H * T;
  const load = (n) => loadTexture(`/assets/props/${n}.png`).catch(() => null);
  const names = ['tank_heg_front_drive', 'tank_heg_front_fire', 'tank_heg_side_drive_v11', 'tank_heg_side_fire_v10', 'tank_heg_back_drive_v10', 'tank_heg_dir1', 'tank_heg_dir3', 'tank_heg_dir5', 'tank_heg_dir7',
    'tank_con_back_drive', 'tank_con_back_fire', 'tank_con_side_drive', 'tank_con_front_drive', 'tank_con_dir1', 'tank_con_dir3', 'tank_con_dir5', 'tank_con_dir7'];
  const [hDrive, hFire, hSide, hSideFire, hBack, d1, d3, d5, d7, cDrive, cFire, cSide, cFront, c1, c3, c5, c7] = await Promise.all(names.map(load));
  if (!hDrive || !cDrive || !hSide || !hBack || !d1) return { update() {} };
  const one = (t) => (t ? [t] : null);
  // KIT[strana].dir[0..7] = { drive: [snímky], fire?: [snímky] }; chybějící směr se při otáčení přeskočí (Concord šikmo od 16. 12. má: tank_con_dir1/3/5/7 z PixelLab rotate_image)
  const KIT = [
    { dir: [{ drive: strip(hDrive, 9), fire: strip(hFire, 9) }, { drive: one(d1) }, { drive: strip(hSide, 9), fire: strip(hSideFire, 9) }, { drive: one(d3) }, { drive: strip(hBack, 9) }, { drive: one(d5) }, { drive: strip(hSide, 9), fire: strip(hSideFire, 9), flip: true }, { drive: one(d7) }], muzzle: [[-13, 33], [13, 33]] },
    { dir: [{ drive: cFront ? strip(cFront, 9) : strip(cDrive, 9) }, c1 && { drive: one(c1) }, { drive: strip(cSide, 9) }, c3 && { drive: one(c3) }, { drive: strip(cDrive, 9), fire: strip(cFire, 9) }, c5 && { drive: one(c5) }, { drive: strip(cSide, 9), flip: true }, c7 && { drive: one(c7) }], muzzle: [[0, -24]] },
  ];
  const ground = new Graphics(), layer = new Container(), fxl = new Graphics();
  layer.sortableChildren = true;
  world.addChild(ground, layer, fxl);
  const parkX0 = rearInfo?.tank?.x ?? (map.W * T) / 2;
  const tanks = [], smokes = [];
  for (let f = 0; f < 2; f++) {
    const dir = f === 0 ? 1 : -1; // k nepříteli: Hegemonie dolů (jih), Concord nahoru (sever)
    const parkX = f === 0 ? parkX0 : parkX0 - 1040, parkY = f === 0 ? -330 : H + 330, roadY = f === 0 ? -56 : H + 56;
    const lines = ['reserve', 'support', 'front'];
    // trasa nesmí vést po spojovacím zákopu (line 'comm', svislé zákopy plné vojáků): hledá se nejbližší volný sloupec k cíli
    const comm = map.slots[f].filter((s) => s.line === 'comm');
    // ani přes nemocnice a obvaziště (střecha krytu)
    const blocks = (hospitals?.sites || []).filter((h) => h.roof).map((h) => [h.roof.x - 40, h.roof.x + h.roof.width + 40]);
    const freeLane = (x0) => { for (let d = 0; d <= 600; d += 16) for (const sg of [1, -1]) { const lx = x0 + sg * d; if (!comm.some((s) => Math.abs(s.x - lx) < 48) && !blocks.some(([a, b]) => lx > a && lx < b)) return lx; } return x0; };
    const laneGrid = []; for (let k = Math.floor(openX0 / laneStep); (k + 0.5) * laneStep <= openX1 + laneStep / 2; k++) { const x = Math.round((k + 0.5) * laneStep); if (x >= openX0 - laneStep / 2) laneGrid.push(x); }
    const lanes = live ? laneGrid.map((x) => freeLane(x)) : [-640, 0, 640].map((dx) => freeLane(parkX + dx));
    const laneAt = (x) => lanes[laneGrid.indexOf(x)] ?? freeLane(x);
    // přejezdy přes vlastní zákopy: na každé trase a každé linii prkenný most; vojáci v okolí přejezdu tam nestojí (v náhledu se skryjí)
    const front = map.slots[f].filter((s) => s.line === 'front');
    const fireY = (f === 0 ? Math.max(...front.map((s) => s.y)) : Math.min(...front.map((s) => s.y))) + dir * 70;
    for (const lx of lanes) {
      for (const ln of lines) {
        const near = map.slots[f].filter((s) => s.line === ln && Math.abs(s.x - lx) < 60);
        if (!near.length) continue;
        const y = Math.round(near.reduce((a, s) => a + s.y, 0) / near.length) - 4;
        // prkenný přejezd 40×22 (prkna napříč, okraje, hřebíky)
        ground.rect(lx - 21, y - 12, 42, 24).fill({ color: 0x1c1a17 });
        for (let k = 0; k < 7; k++) ground.rect(lx - 20, y - 11 + k * 3, 40, 2).fill({ color: k % 2 ? 0x6b6152 : 0x857a68 });
        ground.rect(lx - 20, y - 11, 2, 22).fill({ color: 0x3d3730 }).rect(lx + 18, y - 11, 2, 22).fill({ color: 0x3d3730 });
        if (!live) for (const s of soldiers) if (s.faction === f && s.sprite && Math.abs((s.sprite.x ?? s.x) - lx) < 30 && Math.abs((s.sprite.y ?? s.y) - y) < 40) { s.sprite.visible = false; if (s.dogSprite) s.dogSprite.visible = false; s.__hiddenForTank = true; }
      }
      // vyjeté koleje pásů od cesty k frontě
      const ya = Math.min(roadY, fireY), yb = Math.max(roadY, fireY);
      for (let y = ya; y < yb; y += 4) { const h = (y * 2654435761) >>> 0; ground.rect(lx - 18 + (h % 2), y, 5, 2).fill({ color: 0x2b2722, alpha: 0.35 }).rect(lx + 13 + (h % 2), y, 5, 2).fill({ color: 0x2b2722, alpha: 0.35 }); }
    }
    // park: rozježděná plocha
    if (!live) for (let y = parkY - 70; y < parkY + 40; y += 3) for (let x = parkX - 200; x < parkX + 200; x += 3) { const h = ((x * 73856093) ^ (y * 19349663)) >>> 0; if (h % 3 === 0) ground.rect(x, y, 3, 3).fill({ color: 0x3d3730, alpha: 0.3 }); }
    // tři tanky: každý svou trasu, cykly posunuté, ať je vždy nějaký u fronty
    // live (17. 12., uživatel: na mapě bylo tanků víc, než jich je): každý dnes vyjetý tank vyjíždí z místa svého stojícího kusu v depu (rear.js `tankSprites`),
    // ten se skryje (po celý den; tank se po akci vrací na totéž místo), takže počet tanků na mapě = počet tanků ve hře. Zničený tank z depa zmizí taky.
    const park = rearInfo?.tankSprites?.[f] || [];
    if (live) for (const t of live) { const ps = t.f === f && park[(t.slot || 1) - 1]; if (ps && (t.st === 'wreck' || (t.st === 'active' && t.lane != null && (t.day == null || t.day === day)))) ps.spr.visible = false; }
    const specs = live ? live.filter((t) => t.f === f && t.st === 'active' && t.lane != null && (t.day == null || t.day === day)).map((t) => { const ps = park[(t.slot || 1) - 1]; return { lane: laneAt(t.lane), slotX: ps ? ps.x : laneAt(t.lane), park: ps ? ps.y : (f === 0 ? roadY - 150 : roadY + 150), noMech: !!ps, ps, rec: t }; }) : [0, 1, 2].map((i) => ({ lane: lanes[i], slotX: parkX - 100 + i * 100, park: parkY }));
    specs.forEach((sp, i) => {
      const slotX = sp.slotX, lane = sp.lane, parkY = sp.park;
      const raw = [];
      const dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
      const P = { park: [slotX, parkY], gate: [slotX, roadY], laneTop: [lane, roadY], fire: [lane, fireY] };
      const hd = (p, q) => headingOf(q[0] - p[0], q[1] - p[1]);
      const drive = (p, q) => { if (dist(p, q) > 1) raw.push({ kind: 'drive', a: p, b: q, ms: dist(p, q) / SPEED, h: hd(p, q) }); };
      const out0 = hd(P.park, P.gate), toEnemy = hd(P.laneTop, P.fire), home = (toEnemy + 4) % 8;
      if (sp.rec?.onRaid) { // noční raid: u nepřátelského drátu popojíždí a střílí, do parku se vrátí až po novinách
        const fy = map.slots[1 - f].filter((s) => s.line === 'front').map((s) => s.y), ey = f === 0 ? Math.min(...fy) : Math.max(...fy), A = [lane, ey - dir * 175], B = [lane, ey - dir * 235];
        raw.push({ kind: 'fire', a: B, b: B, ms: 9000, h: toEnemy }); drive(B, A); raw.push({ kind: 'fire', a: A, b: A, ms: 15000, h: toEnemy }); raw.push({ kind: 'drive', a: A, b: B, ms: dist(A, B) / SPEED, h: toEnemy }); // couvá, čelem k nepříteli
      } else {
      raw.push({ kind: 'repair', a: P.park, b: P.park, ms: 15000, h: out0 });
      drive(P.park, P.gate); drive(P.gate, P.laneTop); drive(P.laneTop, P.fire);
      raw.push({ kind: 'fire', a: P.fire, b: P.fire, ms: 24000, h: toEnemy });
      drive(P.fire, P.laneTop); drive(P.laneTop, P.gate); drive(P.gate, P.park);
      }
      // mezi dvěma úseky s jiným směrem se tank na místě otočí přes mezilehlé směry (od 16. 12. obě strany po 8 směrech)
      const stepOf = (f2) => (KIT[f2].dir[1] ? 1 : 2);
      const legs = [];
      let cur = raw[raw.length - 1].kind === 'drive' ? raw[raw.length - 1].h : out0;
      for (const l of raw) {
        if (l.h !== cur) {
          const st = stepOf(f), d = (l.h - cur + 8) % 8, cw = d <= 4;
          const seq = [cur]; let c = cur;
          while (c !== l.h) { c = (c + (cw ? st : -st) + 8) % 8; seq.push(c); }
          legs.push({ kind: 'turn', a: l.a, b: l.a, ms: (seq.length - 1) * TURN_STEP + 200, seq, h: l.h });
          cur = l.h;
        }
        legs.push(l);
      }
      const total = legs.reduce((a, l) => a + l.ms, 0);
      const body = new Sprite(KIT[f].dir[out0].drive[0]); body.anchor.set(0.5, 0.5);
      const shadow = new Graphics();
      layer.addChild(shadow, body);
      // mechanici u parkovacího místa (2 vojáci ze hry s animací práce; pracují, když tank stojí v parku)
      const base = f === 0 ? 'hegemony' : 'concord';
      const mech = sp.noMech ? [] : ['east', 'west'].map((d, j) => {
        const fr = anims[base]?.work?.[d] || anims[base]?.idle?.[f === 0 ? 'south' : 'north'];
        if (!fr) return null;
        const m = new AnimatedSprite(fr); m.anchor.set(0.5, 1); m.animationSpeed = 0.09 + j * 0.02; m.play();
        m.x = slotX + (j ? 30 : -30); m.y = parkY + 14; m.zIndex = m.y; layer.addChild(m); return m;
      }).filter(Boolean);
      tanks.push({ rec: sp.rec, ps: sp.ps, f, dir, legs, total, body, shadow, mech, t0: i * (total / 3) + f * 7000, kit: KIT[f], cur: out0, nextShot: 0, shotAt: -1e9, puffs: [], fx: { flash: 0, mz: null } });
    });
    // vraky (live): zničený tank stojí v zemi nikoho u svého uzlu, ohořelý a kouří (nic poloprůhledně na vojácích)
    if (live) {
      const list = [...live.filter((t) => t.f === f && t.st === 'wreck' && t.lane != null), ...(wrecks || []).filter((w) => w.f === f && w.x != null && day - w.day <= (wreckDays?.[w.kind] ?? 4))];
      list.forEach((w, j) => {
        const yH = map.front[0] * T, yC = map.front[1] * T, gap = yC - yH; // vrak uvízl v zemi nikoho blíž nepříteli (útočil a dostal zásah), jako náhled tank-wrecks.js
        const x = laneAt(w.lane ?? w.x) + (j % 2 ? 46 : -46), y = Math.round(f === 0 ? yH + gap * 0.66 : yC - gap * 0.62);
        const tex = (KIT[f].dir[f === 0 ? 0 : 4].drive || [])[0];
        if (!tex) return;
        const wr = new Sprite(tex); wr.anchor.set(0.5, 0.5); wr.x = x; wr.y = y; wr.zIndex = y + 20; wr.tint = 0x4a4540; // bez natočení: pixelová mřížka zůstane čistá
        for (let yy = -16; yy < 16; yy += 2) for (let xx = -36; xx < 36; xx += 2) if (((xx * 7 + yy * 13) & 7) < 3 && xx * xx / 1296 + yy * yy / 256 < 1) ground.rect(x + xx, y + yy + 6, 2, 2).fill({ color: 0x1c1a17 });
        layer.addChild(wr); smokes.push({ x, y: y - 10, t: j * 400 });
      });
    }
  }


  // auta a povozy zásobovací linie (convoy.js) tank poznají: před jeho přejezdem přes cestu plynule zpomalí, počkají a po jeho průjezdu se zase rozjedou
  // (uživatel 15. 12.). Zpomalení a rozjezd = ease in/out (rampa 0–1 přes smoothstep, ~2,2 s).
  function yieldConvoy(dt) {
    if (!convoy?.fleet) return;
    for (const r of convoy.fleet) {
      const roadY = convoy.roadY[r.f];
      let want = 1;
      for (const k of tanks) {
        if (k.f !== r.f) continue;
        const ty = k.body.y, tx = k.body.x, half = k.body.texture.height / 2 + 14;
        const dy = Math.abs(ty - roadY), ahead = (tx - r.x) * r.dir; // ahead > 0: tank je před autem ve směru jízdy
        const leaving = k.prevDy != null && dy > k.prevDy + 0.01 && dy > half + 25; // už cestu přejel a odjíždí: auto může jet
        if (!leaving && dy < half + 170 && ahead > -40 && ahead < 260) want = 0; // tank je na cestě nebo se blíží (~10 m): auto stojí, dokud neprojede
        else if (!leaving && dy < half + 300 && ahead > -40 && ahead < 320) want = Math.min(want, 0.4); // zdálky zvolní
      }
      r.ramp ??= 1;
      r.ramp += Math.max(-1, Math.min(1, want - r.ramp)) * Math.min(1, dt / 2200);
      r.ramp = Math.max(0, Math.min(1, r.ramp));
      r.k = r.ramp * r.ramp * (3 - 2 * r.ramp);
    }
    if (dt > 0) for (const k of tanks) k.prevDy = Math.abs(k.body.y - convoy.roadY[k.f]);
  }

  let lastNow = null;
  function update(now, view) {
    fxl.clear();
    for (const sm of smokes) for (let k = 0; k < 4; k++) { const u = ((now + sm.t + k * 900) % 3600) / 3600; fxl.circle(sm.x + Math.sin(u * 6 + k) * 4, sm.y - u * 40, 3 + u * 6).fill({ color: 0x3d3730, alpha: 0.5 * (1 - u) }); }
    const dt = lastNow == null ? 0 : Math.max(0, Math.min(200, now - lastNow)); lastNow = now; // pozn. v náhledu s ručním časem může dt skákat
    yieldConvoy(dt);
    for (const k of tanks) {
      let ph = truce ? 0 : (now + k.t0) % k.total, leg = k.legs[0];
      for (const l of k.legs) { if (ph < l.ms) { leg = l; break; } ph -= l.ms; }
      const u = Math.min(1, ph / leg.ms), e = u * u * (3 - 2 * u);
      const x = leg.a[0] + (leg.b[0] - leg.a[0]) * e, y = leg.a[1] + (leg.b[1] - leg.a[1]) * e;
      const moving = leg.kind === 'drive';
      const idx = leg.kind === 'turn' ? leg.seq[Math.min(leg.seq.length - 1, Math.floor(u * leg.seq.length))] : leg.h;
      const D = k.kit.dir[idx] || k.kit.dir[leg.h];
      const firing = leg.kind === 'fire' && D.fire && now - k.shotAt < 765;
      const frames = firing ? D.fire : D.drive;
      const travel = Math.hypot(x - leg.a[0], y - leg.a[1]);
      const fi = firing ? Math.floor((now - k.shotAt) / 85) : moving && frames.length > 1 ? Math.floor(travel / 2.2) % 8 + 1 : 0;
      k.body.texture = frames[Math.min(frames.length - 1, fi)];
      k.body.scale.x = D.flip ? -1 : 1;
      const rumble = moving ? (Math.floor(now / 160) % 2 ? 0.5 : -0.5) : 0;
      k.body.x = Math.round(x); k.body.y = Math.round(y + rumble); k.body.zIndex = k.body.y + 20;
      const bw = k.body.texture.width, bh = k.body.texture.height;
      k.shadow.clear().ellipse(x + 2, y + bh * 0.16, bw * 0.55, bh * 0.35).fill({ color: 0x000000, alpha: 0.25 }); k.shadow.zIndex = k.body.zIndex - 1;
      for (const m of k.mech) m.visible = leg.kind === 'repair';
      k.ps?.idler?._setMode(leg.kind === 'repair' ? 'work' : 'stand'); // mechanik z depa pracuje jen, když jeho tank stojí v depu; jinak stojí (17. 12.)
      // jiskry při opravě
      if (leg.kind === 'repair' && Math.floor(now / 140) % 3 === 0) fxl.rect(x + (Math.floor(now / 50) % 2 ? 10 : -12), y + 4, 2, 2).fill({ color: 0xffe9a8 });
      // prach a výfuk za jízdy
      if (moving && Math.random() < 0.12) k.puffs.push({ x: x + (Math.random() - 0.5) * bw * 0.8, y: y - k.dir * bh * 0.4, r: 2.5, a: 0.45, c: 0x6b6152 });
      // střelba v zemi nikoho
      if (leg.kind === 'fire' && now >= k.nextShot) {
        k.nextShot = now + 1600 + Math.random() * 900; k.shotAt = now;
        const mz = k.kit.muzzle[Math.floor(Math.random() * k.kit.muzzle.length)];
        k.puffs.push({ x: x + mz[0], y: y + mz[1], r: 4, a: 0.7, c: 0xc4b8a0 });
        sfx?.cannon?.(x, y);
        const ty = map.front[1 - k.f] * T + 16 + (k.f === 0 ? 1 : -1) * Math.random() * 30, tx = x + (Math.random() - 0.5) * 200;
        setTimeout(() => { if (tx > view.x0 - 80 && tx < view.x1 + 80 && ty > view.y0 - 80 && ty < view.y1 + 80) life?.()?.debug?.shell?.(tx, ty, true); }, 700);
      }
      for (let i = k.puffs.length - 1; i >= 0; i--) { const p = k.puffs[i]; p.y -= 0.25; p.r += 0.06; p.a -= 0.012; if (p.a <= 0) { k.puffs.splice(i, 1); continue; } fxl.circle(p.x, p.y, p.r).fill({ color: p.c, alpha: p.a }); }
    }
  }
  // klepnutí na tank (live): jedoucí tělo, nebo stojící kus v depu; vrací záznam z roster.tanks
  function pick(wx, wy) {
    if (!live) return null;
    const hit = (sp, x, y) => sp && sp.visible !== false && Math.abs(wx - x) < 30 && Math.abs(wy - y) < 24;
    for (const k of tanks) if (k.rec && hit(k.body, k.body.x, k.body.y)) return k.rec;
    for (const f of [0, 1]) { const park = rearInfo?.tankSprites?.[f] || []; for (const t of live) { const ps = t.f === f && park[(t.slot || 1) - 1]; if (ps && hit(ps.spr, ps.x, ps.y)) return t; } }
    return null;
  }
  return { update, tanks, pick };
}
