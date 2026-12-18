// Družstva (Pals), NÁVRH 18. 12. 2026: odznak nad skupinou vojáků stojících vedle sebe, vlajka při plném počtu.
// Zatím jen DEV náhled (/?palsdemo=1), v živé hře nic. Kreslí se NAD hlavami (nikdy přes obličeje), v režimu natáčení (?reel=) a s ?pals=0 je vypnuto.
// Obrázky: web/public/assets/pals (tools/pals-emblem.py). Odznak 29×33 px hry, vlajka 33×58 (stožár stojí těsně nad helmami).
import { Container, Sprite } from 'pixi.js';
import { loadTexture } from './assets.js';

const HEAD = 31;   // voják je 30 px vysoký od chodidel (slot.y) po temeno
const GAP = 4;     // mezera mezi helmou a spodkem odznaku
const REEL_OFF = () => new URLSearchParams(location.search).has('reel') || new URLSearchParams(location.search).get('pals') === '0';

export async function initPalsFx({ world, soldiers }) {
  const q = import.meta.env.DEV ? new URLSearchParams(location.search) : null;
  if (!q || !q.get('palsdemo') || REEL_OFF()) return { update() {} };
  const layer = new Container(); world.addChild(layer);
  // demo: souvislé skupiny vojáků v první linii každé strany (řazeno podle x); velikost 3–5, pátý je „plný počet“
  const sizes = [5, 3, 4, 5, 3, 4, 5, 3];
  const squads = [];
  let n = 0;
  for (const f of [0, 1]) {
    const line = soldiers.filter((s) => s.faction === f && s.slot && s.status === 0).sort((a, b) => a.y - b.y || a.x - b.x);
    const front = line.filter((s) => Math.abs(s.y - line[0].y) < 4).sort((a, b) => a.x - b.x);
    // souvislé úseky (rozestup ≤ 45 px) a z nich skupiny dané velikosti
    const runs = []; let cur = [];
    for (const s of front) { if (cur.length && s.x - cur[cur.length - 1].x > 45) { runs.push(cur); cur = []; } cur.push(s); }
    runs.push(cur);
    let k = 0;
    for (const r of runs) {
      let i = 0;
      while (i + 3 <= r.length && k < 8) { const sz = Math.min(sizes[k % sizes.length], r.length - i); squads.push({ g: r.slice(i, i + sz), full: sz === 5, id: n++ % 10 }); i += sz + 1; k++; }
    }
  }
  for (const sq of squads) {
    const b = new Sprite(await loadTexture(`/assets/pals/demo_b${sq.id}.png`)); b.anchor.set(0.5, 1);
    const fl = new Sprite(await loadTexture(`/assets/pals/demo_f${sq.id}.png`)); fl.anchor.set(0.03, 1);
    sq.b = b; sq.f = fl; layer.addChild(b, fl);
  }
  window.__pals = squads;
  return {
    update(now, showSprites) {
      layer.visible = !!showSprites;
      if (!showSprites) return;
      for (const sq of squads) {
        const xs = sq.g.map((s) => s.x), top = Math.min(...sq.g.map((s) => s.y)) - HEAD - GAP;
        const cx = Math.round((Math.min(...xs) + Math.max(...xs)) / 2);
        sq.b.visible = !sq.full; sq.f.visible = sq.full;
        if (sq.full) { sq.f.x = cx - 1; sq.f.y = top + 2 + Math.round(Math.sin(now / 700 + sq.id)); }
        else { sq.b.x = cx; sq.b.y = top; }
      }
    },
  };
}
