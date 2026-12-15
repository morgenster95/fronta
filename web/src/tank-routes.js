// Trasy tanků (15. 12. 2026, NÁVRH pro uživatele, jen vývojový náhled /?rear=1&tankroutes=1, na živém webu se nespustí):
// každá strana má park tanků v týlu (Hegemonie nahoře, Concord dole). Tank v cyklu: oprava v parku (mechanici pracují) → vyjede na cestu v týlu
// → z boku po cestě k jedné ze 3 tras → po trase k frontě (Hegemonie čelem na jih, Concord zezadu na sever), přes vlastní zákopy jen po
// přejezdu z prken (jako historické přejezdy přes vlastní linie; vojáci u přejezdu nestojí) → v zemi nikoho zastaví a pálí → otočí se
// (uživatel 15. 12.: na cestě zpět se otočit, ne couvat) a jede zpět zádí k nepříteli → z boku do parku → oprava → dokola. Všichni vidí totéž (fáze z času).
import { AnimatedSprite, Container, Graphics, Rectangle, Sprite, Texture } from 'pixi.js';
import { loadTexture } from './assets.js';

const strip = (t, n) => { const w = t.width / n; return Array.from({ length: n }, (_, i) => new Texture({ source: t.source, frame: new Rectangle(i * w, 0, w, t.height) })); };
const SPEED = 0.034; // px/ms (~2 m/s ve hře; skutečný Eisenwurm 2–6 km/h, zrychleno, ať je pohyb vidět)

export async function initTankRoutes({ world, map, soldiers, anims, rearInfo, life, sfx, hospitals }) {
  const T = map.tile, H = map.H * T;
  const load = (n) => loadTexture(`/assets/props/${n}.png`).catch(() => null);
  const [hDrive, hFire, hSide, cDrive, cFire, cSide, hAway, cAway] = await Promise.all(['tank_heg_front_drive', 'tank_heg_front_fire', 'tank_heg_side_drive_v2', 'tank_con_back_drive', 'tank_con_back_fire', 'tank_con_side_drive', 'tank_heg_back', 'tank_con_front_drive'].map(load));
  if (!hDrive || !cDrive) return { update() {} };
  const KIT = [
    { drive: strip(hDrive, 9), fire: strip(hFire, 9), side: strip(hSide, 9), away: hAway ? [hAway] : strip(hDrive, 9), body: [48, 60], muzzle: [[-13, 33], [13, 33]] }, // zezadu zatím jen statický starší sprite (animace jízdy zezadu chybí)
    { drive: strip(cDrive, 9), fire: strip(cFire, 9), side: strip(cSide, 9), away: cAway ? strip(cAway, 9) : strip(cDrive, 9), body: [40, 48], muzzle: [[0, -24]] },
  ];
  const ground = new Graphics(), layer = new Container(), fxl = new Graphics();
  layer.sortableChildren = true;
  world.addChild(ground, layer, fxl);
  const parkX0 = rearInfo?.tank?.x ?? (map.W * T) / 2;
  const tanks = [];
  for (let f = 0; f < 2; f++) {
    const dir = f === 0 ? 1 : -1; // k nepříteli: Hegemonie dolů (jih), Concord nahoru (sever)
    const parkX = f === 0 ? parkX0 : parkX0 - 1040, parkY = f === 0 ? -330 : H + 330, roadY = f === 0 ? -56 : H + 56;
    const lines = ['reserve', 'support', 'front'];
    // trasa nesmí vést po spojovacím zákopu (line 'comm', svislé zákopy plné vojáků): hledá se nejbližší volný sloupec k cíli
    const comm = map.slots[f].filter((s) => s.line === 'comm');
    // ani přes nemocnice a obvaziště (střecha krytu)
    const blocks = (hospitals?.sites || []).filter((h) => h.roof).map((h) => [h.roof.x - 40, h.roof.x + h.roof.width + 40]);
    const freeLane = (x0) => { for (let d = 0; d <= 600; d += 16) for (const sg of [1, -1]) { const lx = x0 + sg * d; if (!comm.some((s) => Math.abs(s.x - lx) < 48) && !blocks.some(([a, b]) => lx > a && lx < b)) return lx; } return x0; };
    const lanes = [-640, 0, 640].map((dx) => freeLane(parkX + dx));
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
        for (const s of soldiers) if (s.faction === f && s.sprite && Math.abs((s.sprite.x ?? s.x) - lx) < 30 && Math.abs((s.sprite.y ?? s.y) - y) < 40) { s.sprite.visible = false; if (s.dogSprite) s.dogSprite.visible = false; s.__hiddenForTank = true; }
      }
      // vyjeté koleje pásů od cesty k frontě
      const ya = Math.min(roadY, fireY), yb = Math.max(roadY, fireY);
      for (let y = ya; y < yb; y += 4) { const h = (y * 2654435761) >>> 0; ground.rect(lx - 18 + (h % 2), y, 5, 2).fill({ color: 0x2b2722, alpha: 0.35 }).rect(lx + 13 + (h % 2), y, 5, 2).fill({ color: 0x2b2722, alpha: 0.35 }); }
    }
    // park: rozježděná plocha
    for (let y = parkY - 70; y < parkY + 40; y += 3) for (let x = parkX - 200; x < parkX + 200; x += 3) { const h = ((x * 73856093) ^ (y * 19349663)) >>> 0; if (h % 3 === 0) ground.rect(x, y, 3, 3).fill({ color: 0x3d3730, alpha: 0.3 }); }
    // tři tanky: každý svou trasu, cykly posunuté, ať je vždy nějaký u fronty
    for (let i = 0; i < 3; i++) {
      const slotX = parkX - 100 + i * 100, lane = lanes[i];
      const legs = [];
      const add = (kind, ms, a, b, view) => legs.push({ kind, ms, a, b, view });
      const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
      const P = { park: [slotX, parkY], gate: [slotX, roadY], laneTop: [lane, roadY], fire: [lane, fireY] };
      add('repair', 11000, P.park, P.park, 'body');
      add('drive', dist(P.park, P.gate) / SPEED, P.park, P.gate, 'body');
      add('drive', dist(P.gate, P.laneTop) / SPEED, P.gate, P.laneTop, 'side');
      add('drive', dist(P.laneTop, P.fire) / SPEED, P.laneTop, P.fire, 'body');
      add('fire', 9000, P.fire, P.fire, 'body');
      add('turn', 1400, P.fire, P.fire, 'side'); // otočka na místě (bokem), pak domů zádí k nepříteli
      add('drive', dist(P.fire, P.laneTop) / SPEED, P.fire, P.laneTop, 'away');
      add('drive', dist(P.laneTop, P.gate) / SPEED, P.laneTop, P.gate, 'side');
      add('turn', 900, P.gate, P.gate, 'side');
      add('drive', dist(P.gate, P.park) / SPEED, P.gate, P.park, 'away');
      add('turn', 900, P.park, P.park, 'side'); // v parku se postaví zase čelem k frontě
      const total = legs.reduce((a, l) => a + l.ms, 0);
      const body = new Sprite(KIT[f].drive[0]); body.anchor.set(0.5, 0.5);
      const shadow = new Graphics();
      layer.addChild(shadow, body);
      // mechanici u parkovacího místa (2 vojáci ze hry s animací práce; pracují, když tank stojí v parku)
      const base = f === 0 ? 'hegemony' : 'concord';
      const mech = ['east', 'west'].map((d, j) => {
        const fr = anims[base]?.work?.[d] || anims[base]?.idle?.[f === 0 ? 'south' : 'north'];
        if (!fr) return null;
        const m = new AnimatedSprite(fr); m.anchor.set(0.5, 1); m.animationSpeed = 0.09 + j * 0.02; m.play();
        m.x = slotX + (j ? 30 : -30); m.y = parkY + 14; m.zIndex = m.y; layer.addChild(m); return m;
      }).filter(Boolean);
      tanks.push({ f, dir, legs, total, body, shadow, mech, t0: i * (total / 3) + f * 7000, kit: KIT[f], nextShot: 0, shotAt: -1e9, puffs: [], fx: { flash: 0, mz: null } });
    }
  }

  function update(now, view) {
    fxl.clear();
    for (const k of tanks) {
      let ph = (now + k.t0) % k.total, leg = k.legs[0];
      for (const l of k.legs) { if (ph < l.ms) { leg = l; break; } ph -= l.ms; }
      const u = Math.min(1, ph / leg.ms), e = u * u * (3 - 2 * u);
      const x = leg.a[0] + (leg.b[0] - leg.a[0]) * e, y = leg.a[1] + (leg.b[1] - leg.a[1]) * e;
      const side = leg.view === 'side';
      const moving = leg.kind === 'drive' || leg.kind === 'reverse' || leg.kind === 'turn';
      const frames = side ? k.kit.side : leg.view === 'away' ? k.kit.away : leg.kind === 'fire' && now - k.shotAt < 765 ? k.kit.fire : k.kit.drive;
      const fi = leg.kind === 'fire' && now - k.shotAt < 765 ? Math.floor((now - k.shotAt) / 85) : moving ? Math.floor(now / 110) % 8 + 1 : 0;
      k.body.texture = frames[Math.min(frames.length - 1, fi)];
      k.body.scale.x = side && (leg.kind === 'turn' ? (k.f === 0) : leg.b[0] < leg.a[0]) ? -1 : 1; // z boku: jede vlevo = zrcadlo; při otočce bokem
      const rumble = moving ? (Math.floor(now / 90) % 2 ? 0.6 : -0.6) : 0;
      k.body.x = Math.round(x); k.body.y = Math.round(y + rumble); k.body.zIndex = k.body.y + 20;
      const [bw, bh] = k.kit.body;
      k.shadow.clear().ellipse(x + 2, y + 8, (side ? bw * 1.2 : bw) * 0.55, bh * 0.35).fill({ color: 0x000000, alpha: 0.25 }); k.shadow.zIndex = k.body.zIndex - 1;
      for (const m of k.mech) m.visible = leg.kind === 'repair';
      // jiskry při opravě
      if (leg.kind === 'repair' && Math.floor(now / 140) % 3 === 0) fxl.rect(x + (Math.floor(now / 50) % 2 ? 10 : -12), y + 4, 2, 2).fill({ color: 0xffe9a8 });
      // prach a výfuk za jízdy
      if (moving && Math.random() < 0.25) k.puffs.push({ x: x + (Math.random() - 0.5) * bw, y: y - k.dir * bh * 0.4, r: 2.5, a: 0.45, c: 0x6b6152 });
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
  return { update, tanks };
}
