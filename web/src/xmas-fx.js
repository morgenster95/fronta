// Vánoční výzdoba zákopů (21. 12., uživatel): malé stromky se svíčkami, lucerna na bedně a plechovka se svíčkou stojí JEN na sněhu těsně
// za zákopem (ne v něm), 1 stromek na ~50 vojáků; Sprity v cílové velikosti 1:1
// (art/xmas/tiny → web/public/assets/xmas). Zapíná theme.xmas.enabled, dev náhled /?xmas=1. Svíčky blikají jen teplým světlem (žádná průhlednost vojáků).
import { Container, Sprite, Graphics } from 'pixi.js';
import { loadTexture } from './assets.js';
import { T } from '../../engine/mapgen.js';
import { paintOverview } from './terrain.js';

const NAMES = ['tree1', 'tree2', 'tree3', 'tree_box', 'lantern_crate', 'candle_tin', 'wreath', 'garland'];
const h32 = (a, b = 0) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return (h ^ (h >>> 16)) >>> 0; };

export async function initXmas({ world, anchor, map, theme, openX0, openX1, snow = 1, soldiers = [], V = '' }) {
  const tex = {};
  await Promise.all(NAMES.map(async (n) => { tex[n] = await loadTexture(`/assets/xmas/${n}.png${V}`).catch(() => null); }));
  if (!tex.tree1) return null;
  const S = map.tile;
  // sníh = světlý pixel přehledu mapy (1 px = 1 dlaždice)
  const ov = paintOverview(map, snow);
  const od = ov.getContext('2d').getImageData(0, 0, ov.width, ov.height).data;
  const R = map.rear || 0;
  const snowy = (tx, ty) => { if (tx < 0 || ty < 0 || tx >= map.W || ty >= map.H) return false; const i = ((ty + R) * map.W + tx) * 4; return od[i] > 190 && od[i + 1] > 190 && od[i + 2] > 190; };
  const free = (tx, ty) => snowy(tx, ty) && map.grid[ty * map.W + tx] === T.MUD;
  const layer = new Container();
  const glow = new Graphics();
  const lights = [];
  world.addChildAt(layer, world.getChildIndex(anchor) + 1);
  const spots = [];
  theme.factions.forEach((_, f) => {
    const rd = f === 0 ? -1 : 1; // týl Hegemonie nahoře, Concordu dole
    const slots = map.slots[f].filter((sl) => sl.x >= openX0 && sl.x <= openX1).sort((a, b) => a.x - b.x);
    const men = soldiers.filter((x) => x.faction === f && !x.vacant && x.slot && x.slot.x >= openX0 && x.slot.x <= openX1).length;
    const n = Math.max(1, Math.round(men / 50)); // jeden stromek na 50 vojáků (uživatel 21. 12.)
    // stromky a svíčky (lucerna, plechovka) se rozhazují zvlášť, cik cak: jinak daleko od sebe, různě hluboko za zákopem
    const frontSlots = slots.filter((x) => x.line === 'front');
    const used = [];
    const hard = (tx, ty) => tx >= 0 && ty >= 0 && tx < map.W && ty < map.H && [T.TRENCH, T.PARAPET, T.DUGOUT].includes(map.grid[ty * map.W + tx]);
    const gap = (x, y) => { let best = 99; for (let dy = -6; dy <= 6; dy++) for (let dx = -3; dx <= 3; dx++) if (hard(Math.floor(x / S) + dx, Math.floor(y / S) + dy)) best = Math.min(best, Math.hypot(dx, dy)); return best; };
    const place = (kind, count, minGap, seed) => {
      let got = 0;
      for (let k = 0; k < count * 12 && got < count; k++) {
        const pool = k % 3 === 0 && frontSlots.length ? frontSlots : slots; // třetina výzdoby přímo u přední linie
        const sl = pool[h32(k, seed + f) % pool.length];
        if (used.some((u) => Math.abs(u.x - sl.x) < minGap)) continue;
        const dir = h32(k, seed + 3) % 2 ? 1 : -1;
        const skip = 0; // první volná dlaždice hned za zákopem
        const off = dir * (h32(k, seed + 9) % 22), tx = Math.floor((sl.x + off) / S);
        let seen = -1;
        for (let d = 0; d <= 8; d++) {
          const ty = Math.floor(sl.y / S) + rd * d;
          if (![-1, 0, 1].every((o) => free(tx + o, ty))) { if (seen >= 0) break; continue; }
          if (++seen < skip) continue;
          const px = sl.x + off, py = rd < 0 ? (ty + 1) * S - 2 : ty * S + 12; // základna u dlaždice blíž k zákopu (Concord je dole, Hegemonie nahoře)
          if (map.slots[f].some((o) => Math.abs(o.x - px) < 12 && o.y > py - 22 && o.y < py + 8)) continue; // žádný voják pod stromkem ani v jeho kresbě
          if (gap(px, py - 4) > 1.5) continue; // stromek smí stát jen u hrany zákopu (nejvýš o dlaždici dál)
          used.push({ x: sl.x, px, py, kind });
          got++;
          break;
        }
      }
    };
    place('tree', n, 160, 17);
    place('light', Math.max(1, Math.round(n * 0.6)), 110, 71);
    used.forEach((u) => {
      const variant = h32(Math.round(u.x), 5);
      const add = (n2, x, y) => { const sp = new Sprite(tex[n2]); sp.anchor.set(0.5, 1); sp.x = Math.round(x); sp.y = Math.round(y); layer.addChild(sp); return sp; };
      if (u.kind === 'tree') {
        const name = variant % 4 === 0 ? 'tree_box' : ['tree1', 'tree2', 'tree3'][variant % 3];
        const t = add(name, u.px, u.py);
        lights.push({ x: t.x, y: t.y - t.height + 2, ph: variant % 97, r: 14 });
        spots.push({ name, f, x: t.x, y: t.y, gap: gap(t.x, t.y - 4) });
      } else if (variant % 2) {
        const l = add('lantern_crate', u.px, u.py); lights.push({ x: l.x, y: l.y - l.height + 4, ph: variant % 31, r: 18 }); spots.push({ name: 'lantern_crate', f, x: l.x, y: l.y });
      } else {
        const c = add('candle_tin', u.px, u.py); lights.push({ x: c.x, y: c.y - c.height + 1, ph: variant % 53, r: 10 }); spots.push({ name: 'candle_tin', f, x: c.x, y: c.y });
      }
    });
  });
  layer.addChild(glow);
  let acc = 0;
  return {
    spots,
    update(now) {
      acc++;
      if (acc % 3) return;
      glow.clear();
      for (const L of lights) {
        const fl = 0.55 + 0.25 * Math.sin(now / 130 + L.ph) + 0.2 * Math.sin(now / 53 + L.ph * 3);
        glow.circle(L.x, L.y, L.r).fill({ color: 0xffb347, alpha: 0.10 * fl });
        glow.circle(L.x, L.y, L.r * 0.5).fill({ color: 0xffd27a, alpha: 0.16 * fl });
        glow.rect(L.x, L.y - 1, 1, 1).fill({ color: 0xfff1b0, alpha: 0.5 + 0.5 * fl });
      }
    },
  };
}
