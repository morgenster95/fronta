// Hřbitovy za frontou a pohřeb (6. 12. 2026, NÁVRH, nic z toho není v živé hře bez dev parametru).
// Jeden kříž za každého padlého strany (roster.fallen[f]), řady za zálohami, nové napravo; pohřeb = skupinka vojáků ze hry u čerstvého hrobu.
// Kresleno v kódu v pixelové mřížce hry (1 px = 5,8 cm: kříž 0,7 m = 12 px, násep 1,5 m = 14 px). Dev náhled: /?graves=0:120,1:90&funeral=0
import { Container, Graphics, Sprite } from 'pixi.js';
import { loadTexture } from './assets.js';

const COLS = 12, STEP_X = 24, STEP_Y = 24;

function cross(g, x, y, fresh, flag) {
  g.rect(x - 7, y, 14, 5).fill(fresh ? 0x6b5a3f : 0x4a4137); // násep
  g.rect(x - 7, y, 14, 1).fill(fresh ? 0x8d7a58 : 0x6b6152);
  g.rect(x - 1, y - 11, 3, 13).fill(0xa39782); // svislé dřevo
  g.rect(x - 4, y - 8, 9, 2).fill(0xa39782); // příčné dřevo
  g.rect(x + 1, y - 11, 1, 13).fill(0x857a68);
  if (flag) g.rect(x - 7, y - 3, 3, 3).fill(0xd98f3f); // čepice nebo věnec na čerstvém hrobu
}

export async function initGraves({ world, anchor, roster, map, anims, theme, openX0, openX1 }) {
  const q = import.meta.env.DEV ? new URLSearchParams(location.search) : null;
  const dev = q?.get('graves');
  const counts = dev ? dev.split(',').reduce((a, p) => { const [f, n] = p.split(':'); a[+f] = +n; return a; }, [0, 0]) : (roster.fallen || [0, 0]);
  const funeral = q?.get('funeral');
  if (!dev && !funeral && !(counts[0] || counts[1])) return { update() {}, boxes: [] };
  if (!dev) return { update() {}, boxes: [] }; // zatím jen dev náhled
  // hroby z PixelLabu (12. 12.): kříž / kámen / honosný kámen / hrobka podle stupně; dev náhled míchá stupně (kříže 60 %, kameny 25 %, honosné 12 %, hrobka 3 %)
  const T = {};
  const names = ['cross0', 'cross1', 'cross2', 'cross3', 'stone0', 'stone1', 'stone2', 'fine0', 'fine1', 'fine2', 'fine3', 'crypt0'];
  for (const sd of ['heg', 'con']) for (const n of names) T[`${sd}_${n}`] = await loadTexture(`/assets/graves/${sd}_${n}.png`).catch(() => null);
  const layer = new Container();
  world.addChildAt(layer, world.getChildIndex(anchor) + 1);
  const ys = (f) => map.slots[f].map((sl) => sl.y);
  const boxes = [];
  [0, 1].forEach((f) => {
    const n = Math.min(counts[f] || 0, 420);
    if (!n) return;
    const back = f === 0 ? Math.min(...ys(f)) - 150 : Math.max(...ys(f)) + 150; // za cestou kolony
    const dirY = f === 0 ? -1 : 1;
    const x0 = Math.round(openX0 + (openX1 - openX0) * 0.06);
    const g = new Container(); g.sortableChildren = true;
    const sd = f === 0 ? 'heg' : 'con';
    const tier = (i) => { const r = ((i * 2654435761) >>> 0) % 100; return r < 60 ? ['cross', 4] : r < 85 ? ['stone', 3] : r < 97 ? ['fine', f === 0 ? 4 : 3] : ['crypt', 1]; };
    for (let i = 0; i < n; i++) {
      const col = i % COLS, row = Math.floor(i / COLS);
      const jx = ((i * 7919) % 5) - 2, jy = ((i * 104729) % 3) - 1;
      const [kind, cnt] = tier(i), tx = T[`${sd}_${kind}${((i * 40503) >>> 0) % cnt}`];
      if (!tx) continue;
      const sp = new Sprite(tx); sp.anchor.set(0.5, 1); sp.x = x0 + col * STEP_X + jx + (kind === 'crypt' ? 6 : 0); sp.y = back + dirY * row * STEP_Y + jy + 12; sp.zIndex = sp.y; g.addChild(sp);
    }
    layer.addChild(g);
    boxes.push({ f, x: x0, y: back, w: COLS * STEP_X, n });
    if (funeral != null && +funeral === f) { // pohřební průvod u posledního hrobu
      const key = theme.factions[f].sprite, a = anims[key];
      const lastI = n - 1, gx = x0 + (lastI % COLS) * STEP_X, gy = back + dirY * Math.floor(lastI / COLS) * STEP_Y;
      const put = (anim, dir, dx, dy) => {
        const fr = a?.[anim]?.[dir]; if (!fr) return;
        const sp = new Sprite(fr[0]); sp.anchor.set(0.5, 30 / 32); sp.x = gx + dx; sp.y = gy + dy; layer.addChild(sp);
        let i = 0, t = 0; sp.__tick = (dt) => { t += dt; if (t > 160) { t = 0; i = (i + 1) % fr.length; sp.texture = fr[i]; } };
        boxes.push({ sp });
      };
      put('kneel', 'east', 24, 6); put('salute', 'west', 46, -2); put('salute', 'west', 64, 8); put('salute', 'west', 82, -2);
    }
  });
  function update(now, dt) { for (const b of boxes) b.sp?.__tick?.(dt); }
  return { update, boxes };
}

// ---------- HŘBITOV NA MAPĚ (12. 12., NÁVRH, vypnuto: theme.cemetery.enabled / dev /?mapcem=1) ----------
// Každý rod má ohrádku (plot) s hroby všech generací; stupeň hrobu podle hodnosti/XP (kříž, kámen, honosný kámen, hrobka).
// Hegemonie: pás na severu za nemocnicemi, Concord: pás na jihu. Ohrádka je rezervovaná po krocích (2/4/8/12 hrobů), rozšíří se, až se zaplní.
const SPR = { heg: { cross: 4, stone: 3, fine: 4, crypt: 1 }, con: { cross: 4, stone: 3, fine: 3, crypt: 1 } };
const PITCH = [17, 24, 28, 50], ROW = [26, 28, 34, 54];
export async function initMapCemetery({ world, anchor, map, theme, openX0, openX1, openHouse }) {
  const q = import.meta.env.DEV ? new URLSearchParams(location.search) : null;
  if (!(theme.cemetery?.enabled || q?.has('mapcem'))) return null;
  const data = await fetch('/data/cemetery.json').then((r) => r.json()).catch(() => null);
  if (!data) return null;
  const T = {};
  for (const sd of ['heg', 'con']) for (const [k, n] of Object.entries(SPR[sd])) for (let i = 0; i < n; i++) T[`${sd}_${k}${i}`] = await loadTexture(`/assets/graves/${sd}_${k}${i}.png`).catch(() => null);
  const kinds = ['cross', 'stone', 'fine', 'crypt'];
  const layer = new Container(); layer.sortableChildren = true;
  world.addChildAt(layer, world.getChildIndex(anchor) + 1);
  const plots = {};
  [0, 1].forEach((f) => {
    const sd = f === 0 ? 'heg' : 'con';
    const ys = map.slots[f].map((sl) => sl.y);
    const bandTop = f === 0 ? 14 : Math.max(...ys) + 295; // Concord: až za nemocnicemi
    const bandBot = f === 0 ? Math.min(...ys) - 250 : map.H * 16 - 14;
    const PLOTH = 80, R = Math.max(1, Math.floor((bandBot - bandTop) / PLOTH));
    const xs = new Array(R).fill(openX0 + 40);
    const HT = [23, 28, 34, 54]; // výšky spritů podle stupně
    const list = [...data.sides[f]].sort((a, b) => a.g[0][2] - b.g[0][2]);
    for (const e of list) {
      const n = e.g.length, hasCrypt = e.g.some((g) => g[4] === 3);
      const cap = n <= 2 ? 2 : n <= 4 ? 4 : n <= 8 ? 8 : 12;
      const top = Math.max(...e.g.map((g) => g[4] === 3 ? 0 : g[4]));
      const pitch = PITCH[top], cols = cap / 2 + (hasCrypt ? 2 : 0);
      const w = cols * pitch + 14;
      let r = 0; for (let i = 1; i < R; i++) if (xs[i] < xs[r]) r = i;
      const px = xs[r], py = bandTop + r * PLOTH; xs[r] += w + 8;
      const pc = new Container(); pc.x = px; pc.y = py; pc.zIndex = py;
      const g = new Graphics();
      g.rect(0, 0, w, PLOTH - 8).fill({ color: 0x5b4c36, alpha: 0.35 });
      g.rect(0, 0, w, 1).fill(0x9a835a); g.rect(0, PLOTH - 9, w, 1).fill(0x9a835a); g.rect(0, 4, w, 1).fill(0x7a6644); g.rect(0, PLOTH - 13, w, 1).fill(0x7a6644);
      for (let x = 0; x <= w - 2; x += 6) { g.rect(x, 0, 2, 7).fill(0x7a6644); g.rect(x, PLOTH - 15, 2, 7).fill(0x7a6644); }
      g.rect(0, 0, 2, PLOTH - 8).fill(0x7a6644); g.rect(w - 2, 0, 2, PLOTH - 8).fill(0x7a6644);
      pc.addChild(g);
      const IN0 = 9, ROWH = 27; // vnitřek mezi horním a dolním plotem: y 9..(PLOTH-16)
      let cell = 0;
      e.g.slice().sort((a, b) => b[4] - a[4]).forEach((gr) => {
        const k = kinds[gr[4]];
        const tx = T[`${sd}_${k}${(gr[1] + e.h.length) % SPR[sd][k]}`]; if (!tx) return;
        const sp = new Sprite(tx); sp.anchor.set(0.5, 1);
        if (gr[4] === 3) { sp.x = 7 + pitch; sp.y = IN0 + 54; } // hrobka vlevo přes obě řady
        else {
          const c0 = hasCrypt ? 2 : 0, ncols = cap / 2;
          const c = c0 + (cell % ncols), rw = Math.floor(cell / ncols); cell++;
          sp.x = 7 + c * pitch + pitch / 2; sp.y = IN0 + 2 + HT[gr[4]] + rw * (HT[Math.max(top, 0)] + 2);
        }
        pc.addChild(sp);
      });
      pc.eventMode = 'static'; pc.cursor = 'pointer'; pc.hitArea = { contains: (x, y) => x >= 0 && x <= w && y >= 0 && y <= PLOTH - 8 };
      pc.on('pointertap', () => openHouse?.(e.h));
      layer.addChild(pc); plots[e.h] = { x: px + w / 2, y: py + PLOTH / 2, w, side: f, f: e.f };
    }
  });
  const mark = new Graphics(); mark.zIndex = 1e9; layer.addChild(mark);
  let markT = 0;
  const search = (q) => { q = q.toLowerCase(); const out = []; [0, 1].forEach((f) => { for (const e of data.sides[f]) { if (out.length >= 4) return; if (e.h.toLowerCase().includes(q) || (e.f || '').toLowerCase().includes(q)) out.push({ h: e.h, f: e.f, side: f, n: e.g.length }); } }); return out; };
  const flash = (h) => { const p = plots[h]; if (!p) return null; markT = 0; mark.clear(); mark.rect(p.x - p.w / 2 - 3, p.y - 43, p.w + 6, 78).stroke({ width: 3, color: 0xffd34a }); mark.visible = true; const tick = () => { markT += 1; mark.alpha = 0.5 + 0.5 * Math.sin(markT / 6); if (markT < 600) requestAnimationFrame(tick); else mark.visible = false; }; tick(); return p; };
  return { layer, plots, search, flash, focus: (h) => plots[h] };
}
