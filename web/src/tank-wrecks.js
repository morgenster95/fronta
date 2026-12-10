// Fronta po příchodu tanků (10. 12. 2026, NÁVRH, jen dev náhled /?wrecks=1, spolu s /?orders=0:TANK,1:TANK):
// vraky tanků v zemi nikoho (sprity tanků ze hry ztmavené a ohořelé, spadlý pás, opálená zem, stoupající kouř)
// a stopy pásů od vlastní linie do země nikoho. Hegemonie útočí na jih (vrak zepředu), Concord na sever (vrak zezadu).
// Nic se nekreslí poloprůhledně na vojácích; kouř je efekt (jako u děl a letadel).
import { Container, Graphics, Sprite } from 'pixi.js';
import { loadTexture } from './assets.js';

export async function initTankWrecks({ world, anchor, map, openX0, openX1, V = '', count = 3 }) {
  const load = (n) => loadTexture(`/assets/props/${n}.png${V}`).catch(() => null);
  const [heg, con] = await Promise.all([load('tank_heg_front'), load('tank_con_back')]);
  if (!heg || !con) return { update() {} };
  const T = map.tile, yH = map.front[0] * T, yC = map.front[1] * T, gap = yC - yH;
  const layer = new Container(); layer.sortableChildren = true;
  world.addChildAt(layer, world.getChildIndex(anchor) + 1);
  const g = new Graphics(); g.zIndex = -1; layer.addChild(g);
  const smokes = [], spots = [];
  const span = openX1 - openX0;
  for (let i = 0; i < count * 2; i++) {
    const f = i % 2, k = Math.floor(i / 2);
    const x = Math.round(openX0 + span * ((k + 0.5) / count) + (f ? 180 : -140));
    // vrak uvízl v zemi nikoho blíž nepříteli (útočil a dostal zásah)
    const y = Math.round(f === 0 ? yH + gap * 0.66 : yC - gap * 0.62);
    // stopy pásů od vlastní linie k vraku (dvě řady otisků)
    const y0 = f === 0 ? yH + 30 : yC - 10, y1 = f === 0 ? y - 50 : y + 10;
    for (let yy = Math.min(y0, y1); yy < Math.max(y0, y1); yy += 4) {
      const w = Math.round(Math.sin(yy / 60 + i) * 3);
      g.rect(x - 19 + w, yy, 5, 2).fill({ color: 0x1c1a17, alpha: 0.5 }).rect(x + 14 + w, yy, 5, 2).fill({ color: 0x1c1a17, alpha: 0.5 });
    }
    // opálená zem kolem vraku
    for (let yy = -20; yy < 20; yy += 2) for (let xx = -44; xx < 44; xx += 2) {
      const d = (xx / 44) ** 2 + (yy / 20) ** 2, h = ((xx + 99) * 73856093 ^ (yy + 99) * 19349663 ^ i) >>> 0;
      if (d < 1 - (h % 100) / 300) g.rect(x + xx, y + yy - (f === 0 ? 4 : 14), 2, 2).fill({ color: h % 4 ? 0x1c1a17 : 0x2b2722, alpha: 0.8 * (1 - d * 0.4) });
    }
    spots.push({ x, y, f });
    const sp = new Sprite(f === 0 ? heg : con); sp.anchor.set(0.5, 1); sp.x = x; sp.y = y; sp.zIndex = y;
    sp.tint = 0x6a5f55; // ohořelý kov (tint, ne průhlednost)
    layer.addChild(sp);
    // spálené skvrny a díra po zásahu, spadlý článek pásu vedle
    const burn = new Graphics(); burn.x = x; burn.y = y; burn.zIndex = y + 1;
    const top = f === 0 ? -sp.height : -sp.height;
    burn.rect(-6, top + 14, 6, 5).fill(0x0e0d0c).rect(-5, top + 13, 4, 1).fill(0x3d3730).rect(4, top + 24, 4, 3).fill(0x1c1a17).rect(-12, top + 30, 3, 6).fill(0x1c1a17);
    for (let j = 0; j < 7; j++) burn.rect(24 + (j % 2), -10 + j * 3, 5, 2).fill(j % 2 ? 0x3d3730 : 0x524a3f).rect(24 + (j % 2), -10 + j * 3, 5, 1).fill(0x6b6152);
    layer.addChild(burn);
    smokes.push({ x: x - 3, y: y + top + 14, puffs: [], next: Math.random() * 600 });
  }
  const fx = new Graphics(); fx.zIndex = 1e6; layer.addChild(fx);
  function update(now, dt) {
    fx.clear();
    for (const s of smokes) {
      s.next -= dt;
      if (s.next <= 0) { s.next = 380 + Math.random() * 300; s.puffs.push({ x: (Math.random() - 0.5) * 4, y: 0, r: 2, a: 0.6 }); }
      for (const p of s.puffs) { p.y -= 0.012 * dt; p.x += 0.004 * dt; p.r += 0.005 * dt; p.a -= 0.00022 * dt; if (p.a > 0) fx.circle(s.x + p.x, s.y + p.y, p.r).fill({ color: 0x3d3730, alpha: p.a }); }
      s.puffs = s.puffs.filter((p) => p.a > 0);
    }
  }
  return { update, spots };
}
