// Hřbitovy za frontou a pohřeb (6. 12. 2026, NÁVRH, nic z toho není v živé hře bez dev parametru).
// Jeden kříž za každého padlého strany (roster.fallen[f]), řady za zálohami, nové napravo; pohřeb = skupinka vojáků ze hry u čerstvého hrobu.
// Kresleno v kódu v pixelové mřížce hry (1 px = 5,8 cm: kříž 0,7 m = 12 px, násep 1,5 m = 14 px). Dev náhled: /?graves=0:120,1:90&funeral=0
import { Container, Graphics, Sprite } from 'pixi.js';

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
    const g = new Graphics();
    for (let i = 0; i < n; i++) {
      const col = i % COLS, row = Math.floor(i / COLS);
      const jx = ((i * 7919) % 5) - 2, jy = ((i * 104729) % 3) - 1;
      cross(g, x0 + col * STEP_X + jx, back + dirY * row * STEP_Y + jy, i >= n - 3, i === n - 1);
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
