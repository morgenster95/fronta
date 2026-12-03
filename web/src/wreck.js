// Vrak letadla třetí mocnosti (Kharsun) v zemi nikoho, 3. 12. 2026 (roster.third, engine/third.js): rozbité písčité letadlo s rudým sluncem na křídle, kráter a stoupající kouř.
// Kreslené v kódu (Graphics), bez obrázků. Dev náhled: /?wreck=1
import { Container, Graphics } from 'pixi.js';

export function initWreck({ world, anchor, roster, map, openX0, openX1 }) {
  const on = roster.third || (import.meta.env.DEV && new URLSearchParams(location.search).get('wreck'));
  if (!on) return { update() {} };
  const T = map.tile;
  const frontY = (f) => { const ys = map.slots[f].filter((sl) => sl.line === 'front').map((sl) => sl.y); return ys.length ? ys.reduce((a, b) => a + b, 0) / ys.length : map.front[f] * T; };
  const box = new Container(); box.x = Math.round(openX0 + (openX1 - openX0) * 0.58); box.y = Math.round((frontY(0) + frontY(1)) / 2);
  world.addChildAt(box, world.getChildIndex(anchor) + 1);
  if (import.meta.env.DEV) window.__wreck = box;
  const g = new Graphics();
  // kráter a spálená zem
  g.ellipse(0, 4, 34, 14).fill(0x1c1a17).ellipse(0, 3, 28, 11).fill(0x2b2722);
  for (let k = 0; k < 18; k++) g.rect(-36 + ((k * 13) % 72), -8 + ((k * 7) % 24), 3 + (k % 3), 2).fill(k % 2 ? 0x3d3730 : 0x524a3f);
  // trup (písková), zlomený ocas, dolní křídlo zabodnuté do hlíny
  g.rect(-20, -12, 30, 9).fill(0x0e0d0c).rect(-19, -11, 28, 7).fill(0xc4a46a).rect(-19, -8, 28, 2).fill(0x857a68);
  g.rect(10, -9, 13, 5).fill(0x0e0d0c).rect(11, -8, 10, 3).fill(0xa39782).rect(22, -14, 3, 6).fill(0x0e0d0c).rect(23, -13, 1, 5).fill(0xa39782); // zlomený ocas
  g.rect(-34, -6, 44, 7).fill(0x0e0d0c).rect(-33, -5, 42, 5).fill(0xc4a46a).rect(-33, -2, 42, 1).fill(0x857a68); // křídlo
  g.rect(-24, -4, 7, 3).fill(0xa33b2b).rect(-23, -4, 5, 3).fill(0xd98f3f); // rudé slunce na křídle
  g.rect(-24, -17, 3, 9).fill(0x0e0d0c).rect(-23, -16, 1, 7).fill(0x524a3f).rect(-10, -17, 3, 8).fill(0x0e0d0c).rect(-9, -16, 1, 6).fill(0x524a3f); // vzpěry
  g.rect(-26, -19, 22, 3).fill(0x0e0d0c).rect(-25, -18, 20, 1).fill(0xa39782); // horní křídlo
  g.rect(-27, -10, 6, 6).fill(0x0e0d0c).rect(-26, -9, 4, 4).fill(0x524a3f); // zlomená vrtule / motor
  box.addChild(g);
  const fx = new Graphics(); box.addChild(fx);
  const puffs = []; let next = 0;
  function update(now, dt) {
    next -= dt;
    if (next <= 0) { next = 260 + Math.random() * 220; puffs.push({ x: -22 + Math.random() * 6, y: -12, vx: 0.012 + Math.random() * 0.01, vy: -0.022 - Math.random() * 0.012, age: 0, r: 4 + Math.random() * 3 }); }
    fx.clear();
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i]; p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 0.0035;
      const u = p.age / 5200;
      if (u >= 1) { puffs.splice(i, 1); continue; }
      fx.circle(Math.round(p.x), Math.round(p.y), Math.round(p.r)).fill({ color: u < 0.35 ? 0x1c1a17 : 0x666d70, alpha: 0.95 * (1 - u * 0.8) });
    }
    // doutnající oheň u motoru: dva blikající pixely
    const f = Math.floor(now / 140) % 3;
    fx.rect(-27, -12, 2, 2).fill(f === 0 ? 0xd98f3f : 0xa33b2b).rect(-25, -14 + f, 2, 2).fill(f === 1 ? 0xc9c26a : 0xd98f3f);
  }
  return { update };
}
