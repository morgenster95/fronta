// Noční raid na mapě (27. 12. 2026, uživatel: „chtěl bych, aby bylo vizuálně vidět, že jsou venku“): kdo se přihlásil (roster.raidOut), hned zmizí ze zákopu
// je venku přímo před NEPŘÁTELSKÝM zákopem (uživatel: „když je to raid“), dokud raid nevyhodnotí noviny. Skuteční vojáci hráčů: klepnutí, karta, hledání i hvězda je najdou venku.
// Přestřelka (27. 12. odpoledne, uživatel: „jak se plazí, je nudné“): přískok k nepříteli, 2–3 výstřely vstoje, přeběh, granát nebo další výstřely, zpátky,
// zalehnout a kousek se doplazit. Pod světlicí všichni zalehnou a ztuhnou. Jen vzhled: nikdo tu neumírá, raid vyhodnotí noviny.
// Pes čeká na stanovišti v zákopu. Dev náhled /?raidout=0:250,1:250 (tolik vojáků na stranu).
import { Graphics } from 'pixi.js';
import { T } from '../../engine/mapgen.js';

const h32 = (a, b = 0) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
const seedOf = (str) => { let h = 7; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; };
// řady podle vzdálenosti od nepřátelské první linie (px): první je už za jeho drátem, další před ním; [Hegemonie u Concordu, Concord u Hegemonie]
const ROWS = [[84, 148, 182, 216, 250], [64, 126, 160, 194, 228]], STEP = [[16, 10, 16, 18, 18], [6, 10, 16, 18, 18]]; // o kolik nejvýš přiskočí
const CREEP = import.meta.env.DEV; // plazení Concordu zezadu, 3. verze: zatím jen v náhledu, na web až po schválení uživatelem (pak true)
const COL = 60, RUN = 34, CRAWL = 8; // rozestup raiderů v řadě (aby se při běhu nekryli), rychlosti v px/s

// Přesun na místa PŘED vytvořením spritů (stejně jako wire.js): s.x/s.y, s.post = původní stanoviště, s.onWire = { raid }
export function placeRaiders({ soldiers, out = [], map, openX0, openX1, avoid = [] }) {
  const S = map.tile, foeY = (f) => map.front[1 - f] * S + 27;
  const ground = (x, y) => { const t = map.grid[Math.floor(y / S) * map.W + Math.floor(x / S)]; return t !== undefined && t !== T.WATER && t !== T.WIRE; };
  const free = (x, y) => [-20, 0, 20].every((d) => ground(x + d, y)) && !avoid.some((o) => Math.abs(o.x - x) < (o.r || 48) && (o.y == null || (o.y > y - (o.r || 30) && o.y < y + (o.r || 40))));
  const by = new Map(soldiers.map((s) => [s.handle, s])), list = [];
  for (const f of [0, 1]) {
    const sg = f ? -1 : 1, rows = ROWS[f].length;
    const used = new Set();
    for (const h of out) { // pořadí přihlášek: kdo už venku je, toho další přihlášky neposunou
      const s = by.get(h);
      if (!s || s.faction !== f || !s.slot || s.status !== 0 || s.vacant || s.onWire) continue;
      const seed = seedOf(h), c0 = Math.round(s.x / COL), r0 = seed % 2; // nejdřív se plní řady nejblíž zákopu
      let spot = null;
      for (let d = 0; d < 60 && !spot; d++) for (const dc of d ? [-d, d] : [0]) {
        for (let q = 0; q < rows && !spot; q++) {
          const r = (r0 + q) % rows, c = c0 + dc, k = `${c},${r}`; if (used.has(k)) continue;
          const x = c * COL + (r % 2 ? COL / 2 : 0) + (h32(c, r) % 11) - 5, y = foeY(f) - sg * ROWS[f][r] + (r ? (h32(r, c) % 7) - 3 : 0);
          if (x < openX0 + 40 || x > openX1 - 40 || !free(x, y)) continue;
          used.add(k); spot = { x, y, step: STEP[f][r] };
        }
        if (spot) break;
      }
      if (!spot) continue; // nenašlo se místo: zůstane na svém stanovišti
      s.post = { x: s.x, y: s.y };
      s.x = Math.round(spot.x); s.y = Math.round(spot.y);
      s.onWire = { raid: true, step: spot.step, x: s.x, y: s.y, sg, seed, dir: seed & 8 ? 1 : -1 };
      list.push(s);
    }
  }
  return list;
}

// jedno kolo: seznam kroků podle vojáka a čísla kola, začíná i končí na jeho místě
const round = (w, n) => {
  const h = h32(w.seed, n), side = h & 1 ? 1 : -1, fwd = w.step * (0.6 + ((h >> 1) % 5) / 10), lat = 12 + ((h >> 5) % 8), A = [w.x, w.y + w.sg * fwd], B = [w.x + side * lat, w.y + w.sg * fwd * 0.5], C = [w.x, w.y - w.sg * w.step * 0.6]; // zpátky za své místo, odtud se připlíží dopředu
  const shots = { k: 'fire', n: 2 + ((h >> 9) & 1) }, nade = (h >> 10) % 8 === 0;
  return [{ k: 'run', to: A }, shots, { k: 'run', to: B }, nade ? { k: 'grenade' } : { k: 'fire', n: 1 + ((h >> 13) & 1) }, { k: 'run', to: C }, { k: 'lie', d: 1.5 + ((h >> 15) % 30) / 10 }, { k: 'crawl', to: [w.x, w.y] }, { k: 'lie', d: 0.6 }];
};

export function initRaid({ raiders, soldiers = [], theme, anims, aims = () => ({}), map, layer }) {
  let last = 0, clock = 0, soundAt = 0; const flares = [], bombs = [];
  const foeY = (f) => map.front[1 - f] * map.tile + 27, g = new Graphics();
  let defendAt = 1, guards = null; // obránci zákopu střílejí zpátky layer.addChild(g);
  const show = (sp, fr, i) => { const t = fr?.[Math.max(0, Math.min(fr.length - 1, i))]; if (!t) return; if (sp.texture !== t) sp.texture = t; sp.scale.set(1, 1); sp.anchor.set(0.5, (30 + (t.width - 32) / 2) / t.height); };
  return {
    raiders,
    freeze(x) { flares.push({ x, until: clock + 4 }); },
    update(now, life, sfx) {
      const dt = Math.min(0.1, Math.max(0, last ? (now - last) / 1000 : 0)); last = now; clock += dt;
      while (flares.length && flares[0].until < clock) flares.shift();
      for (const s of raiders) {
        const sp = s.sprite, w = s.onWire; if (!sp?.parent?.visible) continue;
        const key = theme.factions[s.faction].sprite, A = anims[key]; if (!A?.crawl) continue;
        // u země vždy čelem k nepříteli (uživatel: plazení do strany je divné): Hegemonie se plazí zepředu, Concord zezadu klečí nebo se plazí `creep_north` (CREEP)
        const foe = s.faction ? 'north' : 'south', lie = !s.faction ? A.crawl.south : CREEP ? A.creep?.north : A.kneel?.north, low = s.faction && !CREEP ? 7 : 0;
        if (!w.steps) { sp.parent.sortableChildren = true; w.n = 0; w.steps = round(w, 0); w.i = w.seed % 8; w.t = 0; w.from = null; w.px = w.x; w.py = w.y; }
        if (flares.some((q) => Math.abs(q.x - w.x) < 320)) { show(sp, lie, low); continue; } // světlice: k zemi a ani hnout
        w.t += dt;
        const st = w.steps[w.i]; let done = false;
        if (st.k === 'run' || st.k === 'crawl') {
          w.from ??= [w.px, w.py];
          const dx = st.to[0] - w.from[0], dy = st.to[1] - w.from[1], d = Math.hypot(dx, dy), p = d < 1 ? 1 : Math.min(1, (w.t * (st.k === 'run' ? RUN : CRAWL)) / d);
          w.px = w.from[0] + dx * p; w.py = w.from[1] + dy * p; done = p >= 1;
          if (st.k === 'crawl') { const fr = s.faction && !CREEP ? A.walk?.north : lie; show(sp, fr, Math.floor(w.t * 8) % (fr?.length || 1)); }
          else { const dir = Math.abs(dx) > Math.abs(dy) * 1.2 ? (dx > 0 ? 'east' : 'west') : dy > 0 ? 'south' : 'north', fr = A.run?.[dir]; show(sp, fr, Math.floor(w.t * 11) % (fr?.length || 1)); }
        } else if (st.k === 'fire') {
          // pozvednout zbraň (0–4), každá rána 1,3 s (výstřel, kouř, nabít), sklonit
          const q = w.t - 0.5, r = q / 1.3, shot = Math.floor(r), f = (r - shot) * 1.3, fr = A.fire?.[foe];
          show(sp, fr, q < 0 ? Math.floor(w.t * 10) : shot >= st.n ? 3 : f < 0.12 ? 5 : f < 0.26 ? 6 : f < 0.4 ? 7 : 4);
          if (q >= 0 && shot < st.n && w.shot !== shot) {
            w.shot = shot; const a = aims()[key]?.[foe], mx = Math.round(w.px + (s.faction ? a?.mx ?? 6 : 13)), my = Math.round(w.py + (s.faction ? a?.my ?? -24 : -20)); // Hegemonie drží pušku k pravé straně obrazu, záblesk patří na konec hlavně
            const loud = clock > soundAt; if (loud) soundAt = clock + 0.12;
            life?.combat?.shot(mx, my, w.sg, loud);
          }
          done = shot >= st.n && f > 0.25;
        } else if (st.k === 'grenade') {
          const fr = A.grenade?.[foe]; show(sp, fr, Math.floor(w.t * 7));
          if (w.t > 0.55 && w.shot !== 0) { w.shot = 0; bombs.push({ x0: w.px + 4, y0: w.py - 24, x1: w.px + (w.dir * (w.seed % 14)), y1: foeY(s.faction) - w.sg * 36, t: 0 }); }
          done = w.t > 1.15;
        } else { show(sp, lie, s.faction && !CREEP ? Math.floor(w.t * 10) : low); done = w.t > st.d; }
        if (done) { w.i++; w.t = 0; w.from = null; w.shot = null; if (w.i >= w.steps.length) { w.i = 0; w.steps = round(w, ++w.n); } }
        s.x = sp.x = Math.round(w.px); s.y = sp.y = Math.round(w.py); sp.zIndex = w.py;
      }
      if (clock > defendAt && raiders.length) {
        defendAt = clock + 0.35;
        const near = raiders.filter((q) => q.sprite?.parent?.visible), t = near[Math.floor(Math.random() * near.length)];
        guards ??= soldiers.filter((q) => q.slot?.line === 'front' && !q.onWire && q.status === 0 && !q.vacant);
        const men = t ? guards.filter((q) => q.faction !== t.faction && Math.abs(q.x - t.x) < 110 && q.aim && !q.action) : [];
        if (men.length) life?.combat?.defend(men[Math.floor(Math.random() * men.length)]);
      }
      g.clear();
      for (let i = bombs.length - 1; i >= 0; i--) { // granát letí obloukem před násep nepřítele
        const b = bombs[i]; b.t += dt; const p = b.t / 0.9;
        if (p >= 1) { bombs.splice(i, 1); life?.combat?.blast(b.x1, b.y1); continue; }
        const x = Math.round(b.x0 + (b.x1 - b.x0) * p), y = Math.round(b.y0 + (b.y1 - b.y0) * p - Math.sin(p * Math.PI) * 26);
        g.rect(x - 1, y - 1, 3, 3).fill(0x1c1a17); g.rect(x, y, 1, 1).fill(0x9a8f78);
      }
    },
  };
}
