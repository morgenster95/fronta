// Vánoční příměří na mapě (22. 12. 2026, uživatel): v zemi nikoho se napříč frontou tvoří skupiny vojáků obou stran. Některé hrají fotbal (míč s vlastní fyzikou,
// kopnutí = animace `kick` se synchronizovaným okamžikem dotyku), jiné stojí v kroužku a mluví, smějí se, ukazují, podávají si dárky a oslavují.
// Míč NENÍ ve spritech: je to zvláštní rekvizita 4×4 px kreslená v kódu a řízená kopnutím. Postavy jsou 1:1 jako ve hře. Žádní duchové (plné krytí).
// Zapíná theme.truce.enabled + rozmezí dnů (engine/truce.js), dev náhled /?truce=1.
import { Container, Sprite, Graphics } from 'pixi.js';
import { T } from '../../engine/mapgen.js';

const h32 = (a, b = 0) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
const FPS = 9, KICK_CONTACT = 0.38; // dotek nohy s míčem ve 38 % animace kopnutí (snímek ~3 z 9)

export function initTruce({ world, anchor, map, theme, anims, openX0, openX1, soldiers = [] }) {
  const S = map.tile;
  const keyOf = (f) => theme.factions[f].sprite;
  const layer = new Container(); layer.sortableChildren = true;
  world.addChildAt(layer, world.getChildIndex(anchor) + 2);
  const open = (tx, ty) => tx >= 0 && ty >= 0 && tx < map.W && ty < map.H && map.grid[ty * map.W + tx] === T.NML;
  // střed země nikoho po sloupcích: mezi nejnižší přední linií Hegemonie a nejvyšší Concordu
  const front = (f) => map.slots[f].filter((sl) => sl.line === 'front' && sl.x >= openX0 && sl.x <= openX1);
  const fh = front(0), fc = front(1);
  const around = (arr, x, pick) => { const n = arr.filter((s) => Math.abs(s.x - x) < 120).map((s) => s.y); return n.length ? pick(...n) : null; };
  const men = (f) => soldiers.filter((s) => s.faction === f && !s.vacant && s.slot).length;
  const groups = [];
  const count = Math.max(3, Math.min(14, Math.round(Math.min(men(0), men(1)) / 70))); // víc hráčů = víc skupin
  const span = (openX1 - openX0) / count;
  for (let i = 0; i < count; i++) {
    const x = openX0 + span * (i + 0.5) + ((h32(i, 3) % 40) - 20);
    const yh = around(fh, x, Math.max), yc = around(fc, x, Math.min);
    if (yh == null || yc == null || yc - yh < 60) continue;
    // volné místo v zemi nikoho (6 × 3 dlaždice bez drátu a kráterů), nejblíž středu
    const mid = (yh + yc) / 2, tx0 = Math.floor(x / S);
    let spot = null;
    for (let r = 0; r < 14 && !spot; r++) for (const dy of r ? [-r, r] : [0]) for (let dx = -3; dx <= 3 && !spot; dx++) {
      const ty = Math.floor(mid / S) + dy;
      if ([0, 1, 2, 3, 4, 5].every((a) => [0, 1, 2].every((b) => open(tx0 + dx + a, ty + b)))) spot = { x: (tx0 + dx + 3) * S, y: (ty + 1.5) * S };
    }
    if (!spot) continue;
    groups.push({ ...spot, kind: i % 3 === 1 ? 'chat' : 'match', seed: i });
  }
  const frames = (key, anim, dir) => anims[key]?.[anim]?.[dir] || null;
  const ball = new Graphics(); ball.zIndex = 5;
  const actors = [], balls = [];
  const mk = (f, x, y, role, g) => {
    const sp = new Sprite(); sp.anchor.set(0.5, 30 / 64); sp.zIndex = y; // chodidla na řádku 30 plátna 64 (import-anim)
    layer.addChild(sp);
    const a = { f, sp, x, y, hx: x, hy: y, role, g, anim: 'talk', dir: f === 0 ? 'east' : 'west', t0: 0, cool: 0, kickT: -9, seed: h32(Math.round(x), Math.round(y)) };
    actors.push(a); return a;
  };
  for (const g of groups) {
    if (g.kind === 'match') {
      g.ball = { x: g.x, y: g.y, vx: 0, vy: 0 };
      balls.push(g);
      for (let k = 0; k < 6; k++) { const f = k % 2; mk(f, g.x + (f ? 24 : -24) + ((k >> 1) % 2) * (f ? 8 : -8), g.y + ((k >> 1) - 1) * 15, 'play', g); }
    } else {
      const n = 4 + (g.seed % 2);
      for (let k = 0; k < n; k++) { const f = k % 2, a = mk(f, g.x + (f ? 13 : -13) + ((k >> 1) % 2) * (f ? 11 : -11), g.y + ((k >> 1) - 0.5) * 14, 'chat', g); a.anim = ['talk', 'laugh', 'point', 'give', 'cheer', 'talk'][(k + g.seed) % 6]; a.t0 = (h32(k, g.seed) % 100) / 30; }
    }
  }
  layer.addChild(ball);
  const SIDE = { w: 44, h: 18 }; // pole zápasu kolem středu skupiny
  let last = 0;
  function update(now) {
    const t = now / 1000, dt = Math.min(0.1, last ? t - last : 0.016); last = t;
    for (const g of balls) {
      const b = g.ball;
      b.x += b.vx * dt; b.y += b.vy * dt; const fr = Math.pow(0.35, dt); b.vx *= fr; b.vy *= fr;
      if (Math.abs(b.x - g.x) > SIDE.w) { b.x = g.x + Math.sign(b.x - g.x) * SIDE.w; b.vx *= -0.6; }
      if (Math.abs(b.y - g.y) > SIDE.h) { b.y = g.y + Math.sign(b.y - g.y) * SIDE.h; b.vy *= -0.6; }
    }
    for (const a of actors) {
      let anim = a.anim, dir = a.dir, loopT = t - a.t0;
      if (a.role === 'play') {
        const b = a.g.ball, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        const kicking = t - a.kickT < 0.9;
        if (kicking) {
          anim = 'kick'; loopT = t - a.kickT;
          if (!a.hit && loopT >= KICK_CONTACT * 0.9 && Math.hypot(b.x - a.x, b.y - a.y) < 14) { // dotek: míč dostane rychlost k soupeřově straně s odchylkou
            a.hit = true; const to = a.f === 0 ? 1 : -1, sp = 38 + (h32(a.seed, Math.floor(t * 3)) % 34);
            b.vx = to * sp + (h32(a.seed, 7) % 9 - 4); b.vy = ((h32(a.seed, Math.floor(t * 2)) % 21) - 10) * 1.6;
          }
        } else {
          a.hit = false;
          if (d > 6) { // běží k míči (jen hráč nejblíž ho honí, ostatní drží pozici podle míče)
            const near = actors.filter((o) => o.role === 'play' && o.g === a.g).sort((p, q) => Math.hypot(b.x - p.x, b.y - p.y) - Math.hypot(b.x - q.x, b.y - q.y))[0] === a;
            const tx = near ? b.x : a.hx + (b.x - a.g.x) * 0.5, ty = near ? b.y : a.hy + (b.y - a.g.y) * 0.4, ddx = tx - a.x, ddy = ty - a.y, dd = Math.hypot(ddx, ddy) || 1;
            if (dd > 2) { const sp = near ? 26 : 12; a.x += (ddx / dd) * sp * dt; a.y += (ddy / dd) * sp * dt; anim = 'walk'; dir = ddx >= 0 ? 'east' : 'west'; loopT = t * 1.4; }
            else { anim = 'talk'; dir = a.f === 0 ? 'east' : 'west'; }
          } else if (a.cool <= t) { a.kickT = t; a.cool = t + 1.8 + (h32(a.seed, Math.floor(t)) % 12) / 10; dir = b.x >= a.x ? 'east' : 'west'; a.dir = dir; }
          else { anim = 'talk'; dir = dx >= 0 ? 'east' : 'west'; }
        }
        a.dir = dir;
      } else { dir = a.f === 0 ? 'east' : 'west'; }
      const fr = frames(keyOf(a.f), anim, dir) || frames(keyOf(a.f), 'talk', dir);
      if (fr?.length) { const i = Math.floor(loopT * FPS) % fr.length; a.sp.texture = fr[a.role === 'play' && anim === 'kick' ? Math.min(fr.length - 1, Math.floor((loopT / 0.9) * fr.length)) : i]; }
      a.sp.x = Math.round(a.x); a.sp.y = Math.round(a.y); a.sp.zIndex = a.y;
    }
    ball.clear();
    for (const g of balls) { const b = g.ball, x = Math.round(b.x), y = Math.round(b.y); ball.ellipse(x, y + 1, 2.5, 1).fill({ color: 0x000000, alpha: 0.3 }); ball.rect(x - 2, y - 3, 4, 4).fill(0xe3d9c3); ball.rect(x - 1, y - 2, 2, 2).fill(0x1c1a17); ball.rect(x - 2, y - 3, 1, 1).fill(0x1c1a17); }
    ball.zIndex = 1e6;
  }
  return { update, groups, actors };
}
