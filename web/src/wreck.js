// Vrak letadla třetí mocnosti (Kharsun) v zemi nikoho, 3. 12. 2026 (roster.third, engine/third.js): rozbité písčité letadlo s rudým sluncem na křídle, kráter a stoupající kouř.
// Kreslené v kódu (Graphics), bez obrázků. Dev náhled: /?wreck=1
import { Container, Graphics, Sprite } from 'pixi.js';
import { loadTexture } from './assets.js';

export async function initWreck({ world, anchor, roster, map, openX0, openX1, V = '' }) {
  const on = roster.third || (import.meta.env.DEV && new URLSearchParams(location.search).get('wreck'));
  if (!on) return { update() {} };
  const T = map.tile;
  const frontY = (f) => { const ys = map.slots[f].filter((sl) => sl.line === 'front').map((sl) => sl.y); return ys.length ? ys.reduce((a, b) => a + b, 0) / ys.length : map.front[f] * T; };
  const box = new Container(); box.x = Math.round(openX0 + (openX1 - openX0) * 0.58); box.y = Math.round((frontY(0) + frontY(1)) / 2);
  world.addChildAt(box, world.getChildIndex(anchor) + 1);
  if (import.meta.env.DEV) window.__wreck = box;
  const tx = await loadTexture(`/assets/props/wreck_kharsun.png${V}`).catch(() => null); // PixelLab, 3. 12.
  const g = new Sprite(tx); g.anchor.set(0.5, 0.5);
  box.addChild(g);
  const fx = new Graphics(); box.addChild(fx);
  const puffs = []; let next = 0;
  function update(now, dt) {
    next -= dt;
    if (next <= 0) { next = 260 + Math.random() * 220; puffs.push({ x: 32 + Math.random() * 6, y: -8, vx: 0.012 + Math.random() * 0.01, vy: -0.022 - Math.random() * 0.012, age: 0, r: 4 + Math.random() * 3 }); }
    fx.clear();
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i]; p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 0.0035;
      const u = p.age / 5200;
      if (u >= 1) { puffs.splice(i, 1); continue; }
      fx.circle(Math.round(p.x), Math.round(p.y), Math.round(p.r)).fill({ color: u < 0.35 ? 0x1c1a17 : 0x666d70, alpha: 0.95 * (1 - u * 0.8) });
    }
    // doutnající oheň u motoru: dva blikající pixely
    const f = Math.floor(now / 140) % 3;
    fx.rect(33, -5, 2, 2).fill(f === 0 ? 0xd98f3f : 0xa33b2b).rect(35, -7 + f, 2, 2).fill(f === 1 ? 0xc9c26a : 0xd98f3f);
  }
  return { update };
}
