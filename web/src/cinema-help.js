// Filmové scény reelu „199 of us died yesterday“ (18. 12. 2026): zákop v noci, padlí a noví vojáci, komentář se mění ve vojáka, výběr strany.
// Plátno 90×160 (×12 = 1080×1920), sprity ze hry 1:1 (hegemony/concord idle, fall, walk), pozadí kreslené v kódu paletou Trench-24 s ditheringem. Bez PixelLabu a bez duchů.
import { off } from './cinema.js';
import { loadImage } from './assets.js';

const W = 90, H = 160;
const P = { ink: '#0e0d0c', dark: '#1c1a17', mud0: '#2b2722', mud1: '#3d3730', mud2: '#524a3f', mud3: '#6b6152', sand: '#857a68', bone: '#a39782', pale: '#c4b8a0', white: '#e3d9c3',
  steel: '#666d70', grey: '#8a9295', navy: '#141a2c', dusk: '#4b4560', rust: '#7e3b2a', rust2: '#5c2a22', fire: '#a85a36', gold: '#d98f3f', yellow: '#c9c26a', olive: '#6f7148', olive2: '#52543a' };
const B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const by = (x, y) => (B[y & 3][x & 3] + 0.5) / 16;
const hash = (x, y, s = 0) => { let n = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const at = (a, n) => a[((Math.floor(n) % a.length) + a.length) % a.length];
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const toCanvas = (img) => { const c = off(img.width, img.height); c.getContext('2d').drawImage(img, 0, 0); return c; };
const frames = (name, n) => Promise.all([...Array(n).keys()].map((i) => loadImage(`/assets/soldiers/${name}_${i}.png`).then(toCanvas)));
function footOf(c) {
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  for (let y = c.height - 1; y >= 0; y--) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) return y + 1;
  return c.height;
}

function background() {
  const c = off(W, H), g = c.getContext('2d');
  const px = (col, x, y, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const cols = [P.navy, P.dusk, P.rust2, P.fire];
  for (let y = 0; y < 78; y++) for (let x = 0; x < W; x++) { const v = Math.min(0.999, (y / 78) ** 1.7 * 0.95), u = v * 3, i = Math.floor(u); px(cols[Math.min(3, i + (u - i > by(x, y) ? 1 : 0))], x, y); }
  for (let x = 0; x < W; x++) { const hy = 70 + Math.round(3 * Math.sin(x / 9) + 2 * Math.sin(x / 4 + 1)); px(P.ink, x, hy, 1, 12); }
  for (const tx of [6, 21, 47, 66, 83]) { const th = 7 + Math.round(hash(tx, 1) * 6); px(P.ink, tx, 76 - th, 1, th); px(P.ink, tx - 2, 76 - th + 3, 2, 1); px(P.ink, tx + 1, 76 - th + 5, 2, 1); }
  // zadní stěna zákopu: svislá prkna a trámy
  px(P.mud0, 0, 80, W, 50);
  for (let x = 0; x < W; x += 5) { px(P.mud1, x, 82, 4, 48); px(P.ink, x + 4, 82, 1, 48); px(P.mud2, x, 82, 1, 48); }
  px(P.ink, 0, 80, W, 1); px(P.mud3, 0, 81, W, 2); px(P.ink, 0, 83, W, 1);
  for (const bx of [0, 28, 57, 86]) { px(P.ink, bx - 1, 80, 5, 50); px(P.mud2, bx, 80, 3, 50); px(P.mud3, bx, 80, 1, 50); }
  // podlaha: prkna, 2 řady
  for (let y = 130; y < 156; y++) for (let x = 0; x < W; x++) px(((x >> 3) + (y >> 3)) & 1 ? P.mud2 : P.mud1, x, y);
  for (let y = 130; y < 156; y += 8) px(P.ink, 0, y, W, 1);
  for (let x = 0; x < W; x += 8) for (let y = 130; y < 156; y += 8) px(P.ink, x + ((y >> 3) & 1) * 4, y, 1, 8);
  return c;
}
function frontWall() { // pytle v popředí před nohama druhé řady
  const c = off(W, H), g = c.getContext('2d');
  const bag = (x, y, w, h) => { g.fillStyle = P.ink; g.fillRect(x, y, w, h); g.fillStyle = P.sand; g.fillRect(x + 1, y + 1, w - 2, h - 2); g.fillStyle = P.pale; g.fillRect(x + 1, y + 1, w - 2, 1); g.fillStyle = P.mud3; g.fillRect(x + 1, y + h - 2, w - 2, 1); };
  for (let r = 0; r < 3; r++) for (let k = -1; k < 8; k++) bag(k * 12 + (r & 1) * 6, 154 + r * 5 - 2, 11, 6);
  return c;
}

export async function makeHelpScenes() {
  const canvas = off(W, H), g = canvas.getContext('2d');
  const bg = background(), fw = frontWall();
  // zákop v kresleném záběru je zákop Concordu (na mapě v úvodu padají vojáci Concordu): padlí i příchozí jsou Concord; Hegemonie je jen v závěrečném výběru strany
  const hegS = { idle: await frames('hegemony@idle_south', 4) };
  const heg = { idle: await frames('concord@idle_south', 8), fall: await frames('concord@fall_south', 7), walk: await frames('concord@walk_west', 6) };
  const con = { idle: await frames('concord@idle_south', 8) };
  const feet = new Map();
  const put = (c, cx, foot) => { if (!feet.has(c)) feet.set(c, footOf(c)); g.drawImage(c, Math.round(cx - c.width / 2), Math.round(foot - feet.get(c))); };
  const px = (col, x, y, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const plate = (x, dead) => { px(P.ink, x - 7, 88, 15, 7); px(dead ? P.mud0 : P.mud3, x - 6, 89, 13, 5); if (!dead) { px(P.pale, x - 4, 90, 9, 1); px(P.bone, x - 4, 92, 6, 1); } else { px(P.mud1, x - 4, 91, 9, 1); } };
  const flash = (x, y, a) => { if (a <= 0) return; const r = 3 + Math.round(10 * (1 - a)); for (let k = 0; k < 8; k++) { const ang = k * Math.PI / 4; px(k % 2 ? P.pale : P.white, Math.round(x + Math.cos(ang) * r) - 1, Math.round(y - 14 + Math.sin(ang) * r), 2, 2); } };
  const flag = (x, y, col) => { px(P.ink, x - 1, y, 3, 48); px(P.pale, x, y, 1, 48); px(P.ink, x + 2, y, 19, 13); px(col, x + 3, y + 1, 17, 11); px(P.pale, x + 9, y + 3, 5, 7); px(P.ink, x + 11, y + 4, 1, 5); };

  // tt = časy ukazatelů hlasu; t = sekundy od začátku
  const draw = (t, tt, END) => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.globalAlpha = 1; feet.clear();
    g.fillStyle = P.dark; g.fillRect(0, 0, W, H);
    g.setTransform(1, 0, 0, 1, 0, -18);   // celé dění o 18 px výš: vojáci jsou v bezpečné zóně Instagramu (nad spodními 20 %)
    g.drawImage(bg, 0, 0);
    const slots = [12, 29, 46, 63, 80], dieAt = { 1: -20, 2: -20, 4: -20 };   // padli už na mapě v úvodu; v zákopě leží
    const duo = t >= tt.send;
    if (!duo) {
      // zadní řada: pět vojáků, tři padnou (animace fall ze hry), místo zůstane prázdné s ležícím tělem a tmavou jmenovkou
      slots.forEach((x, i) => {
        const d = dieAt[i], f = d == null ? -1 : Math.floor((t - d) * 9), dead = f >= 7 || (d != null && f >= 5);
        plate(x, d != null && t >= d + 0.4);
        if (d == null || f < 0) put(at(heg.idle, t * 4 + i), x, 128);
        else put(heg.fall[Math.max(0, Math.min(6, f))], x, 128);
        void dead;
      });
      // druhá řada: příchod nových vojáků (chůze ze hry zprava) a potom komentáře, které je vytvoří
      const walkers = [[52, tt.need + 0.4], [70, tt.need + 0.9]];
      for (const [x, s] of walkers) {
        if (t < s) continue;
        const dur = 1.3, p = clamp01((t - s) / dur), cx = 100 - (100 - x) * p;
        put(p < 1 ? at(heg.walk, t * 8) : at(heg.idle, t * 4), cx, 148);
      }
      const spawns = [[16, tt.comment + 0.7], [34, tt.comment + 1.35], [78, tt.comment + 2.0]];
      for (const [x, s] of spawns) { if (t < s) continue; put(at(heg.idle, t * 4 + x), x, 148); flash(x, 130, 1 - (t - s) / 0.35); }
    } else {
      // dvojice: „ty“ vlevo (jmenovka), prázdné místo vedle něj, letí zpráva
      const a = 26, b = 62; plate(a, false);
      const here = t >= tt.pick - 0.2;
      put(here ? at(hegS.idle, t * 4) : at(heg.idle, t * 4), a, 128);
      if (!here) {
        px(P.ink, b - 8, 96, 17, 1); px(P.ink, b - 8, 128, 17, 1); for (let y = 96; y < 128; y += 3) { px(P.mud3, b - 8, y, 1, 2); px(P.mud3, b + 8, y, 1, 2); }
        px(P.mud3, b - 3, 110, 7, 2); px(P.mud3, b, 106, 1, 10);
        const p = clamp01((t - (tt.send + 0.5)) / 1.4), mx = a + (b - a) * p, my = 112 - Math.round(14 * Math.sin(p * Math.PI));
        px(P.ink, mx - 4, my - 3, 9, 7); px(P.white, mx - 3, my - 2, 7, 5); px(P.pale, mx - 3, my - 2, 7, 1); px(P.dusk, mx - 1, my, 3, 1);
      }
      if (here) {
        const k = clamp01((t - (tt.pick - 0.2)) / 0.4);
        px(P.mud1, 44, 82, 1, 74);   // dělicí svislá lišta
        put(at(con.idle, t * 4), 66, 128); plate(66, false);
        flag(a - 12, 72, P.steel); flag(58, 72, P.olive);
        void k;
      }
    }
    g.drawImage(fw, 0, 0);
    // světlo od lucerny nahoře: jemné ztmavení okrajů (dither, žádná průhlednost vojáků)
    g.setTransform(1, 0, 0, 1, 0, 0);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((x - 45) / 60, (y - 80) / 100); if (d > 0.75 && by(x, y) < (d - 0.75) * 1.1) px(P.ink, x, y); }
  };
  return { canvas, draw };
}
