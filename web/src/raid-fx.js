// Noční raid na mapě (27. 12. 2026, uživatel: „chtěl bych, aby bylo vizuálně vidět, že jsou venku“): kdo se přihlásil (roster.raidOut), hned zmizí ze zákopu
// a plazí se zemí nikoho před vlastním drátem, dokud raid nevyhodnotí noviny. Skuteční vojáci hráčů: klepnutí, karta, hledání i hvězda je najdou venku.
// Každý přejíždí kousek šikmo k nepříteli a zpátky, vždy hlavou napřed (sprity crawl east/west), mezi tím leží. Pod světlicí všichni ztuhnou.
// Pes čeká na stanovišti v zákopu. Dev náhled /?raidout=0:250,1:250 (tolik vojáků na stranu).
import { T } from '../../engine/mapgen.js';

const h32 = (a, b = 0) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
const seedOf = (str) => { let h = 7; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; };
const COL = 54, ROW = 21, SPEED = 7; // rozestup plazících se (postava je 34 × 16 px + cesta), rychlost v px/s
const CENTER = 0.62; // střed ležícího těla na plátně 64 (řádek 40)

// Přesun na místa PŘED vytvořením spritů (stejně jako wire.js): s.x/s.y, s.post = původní stanoviště, s.onWire = { raid }
export function placeRaiders({ soldiers, out = [], map, openX0, openX1, avoid = [] }) {
  const S = map.tile, [n, m] = map.front, mid = ((n + m) / 2) * S;
  const ground = (x, y) => { const t = map.grid[Math.floor(y / S) * map.W + Math.floor(x / S)]; return t !== undefined && t !== T.WATER && t !== T.WIRE; };
  const free = (x, y) => [-20, 0, 20].every((d) => ground(x + d, y)) && !avoid.some((o) => Math.abs(o.x - x) < (o.r || 38) && (o.y == null || (o.y > y - (o.r || 14) && o.y < y + (o.r || 34))));
  const by = new Map(soldiers.map((s) => [s.handle, s])), list = [];
  for (const f of [0, 1]) {
    const near = f ? (m - 8) * S : (n + 9) * S, sg = f ? -1 : 1, rows = Math.floor((Math.abs(mid - near) - 14) / ROW) + 1; // od vlastního drátu ke středu, středem vede volný pruh
    const used = new Set();
    for (const h of out) { // pořadí přihlášek: kdo už venku je, toho další přihlášky neposunou
      const s = by.get(h);
      if (!s || s.faction !== f || !s.slot || s.status !== 0 || s.vacant || s.onWire) continue;
      const seed = seedOf(h), c0 = Math.round(s.x / COL), r0 = seed % rows;
      let spot = null;
      for (let d = 0; d < 60 && !spot; d++) for (const dc of d ? [-d, d] : [0]) {
        for (let q = 0; q < rows && !spot; q++) {
          const r = (r0 + q) % rows, c = c0 + dc, k = `${c},${r}`; if (used.has(k)) continue;
          const x = c * COL + (r % 2 ? COL / 2 : 0) + (h32(c, r) % 11) - 5, y = near + sg * r * ROW + (h32(r, c) % 7) - 3;
          if (x < openX0 + 40 || x > openX1 - 40 || !free(x, y)) continue;
          used.add(k); spot = { x, y };
        }
        if (spot) break;
      }
      if (!spot) continue; // nenašlo se místo: zůstane na svém stanovišti
      s.post = { x: s.x, y: s.y };
      s.x = Math.round(spot.x); s.y = Math.round(spot.y);
      s.onWire = { raid: true, x: s.x, y: s.y, sg, seed, dir: seed & 8 ? 1 : -1 };
      list.push(s);
    }
  }
  return list;
}

export function initRaid({ raiders, theme, anims }) {
  let last = 0, clock = 0; const flares = [];
  return {
    raiders,
    freeze(x) { flares.push({ x, until: clock + 7 }); },
    update(now) {
      const dt = Math.min(0.1, Math.max(0, last ? (now - last) / 1000 : 0)); last = now; clock += dt;
      while (flares.length && flares[0].until < clock) flares.shift();
      for (const s of raiders) {
        const sp = s.sprite, w = s.onWire; if (!sp?.parent?.visible) continue;
        const set = anims[theme.factions[s.faction].sprite]?.crawl; if (!set?.east) continue;
        w.t ??= (w.seed % 1000) / 60; w.k ??= 0;
        const still = flares.some((q) => Math.abs(q.x - w.x) < 320), D = 9 + (w.seed >> 5) % 6; // délka cesty na jednu stranu
        const go = D / SPEED, hold = 2.5 + ((w.seed >> 9) % 60) / 10, cycle = 2 * (go + hold);
        if (!still) w.t += dt;
        const q = w.t % cycle, moving = q < go || (q >= go + hold && q < 2 * go + hold), back = q >= go + hold;
        const p = q < go ? q / go : q < go + hold ? 1 : back && moving ? 1 - (q - go - hold) / go : 0;
        const head = back ? -w.dir : w.dir, fr = set[head > 0 ? 'east' : 'west'];
        const t = fr[moving && !still ? Math.floor(w.t * 8) % fr.length : 3];
        if (sp.texture !== t) sp.texture = t;
        sp.scale.set(1, 1); sp.anchor.set(0.5, CENTER);
        s.x = sp.x = Math.round(w.x + w.dir * (p - 0.5) * D); sp.y = Math.round(w.y + w.sg * (p - 0.5) * D * 0.4); s.y = sp.y + 8;
      }
    },
  };
}
