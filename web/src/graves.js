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

