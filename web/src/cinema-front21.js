// Filmové scény Day reelu Day 21 (30. 11. 2026): nový pilot Nils Koalaman a křídlo záplatované tabulí. Kreslené v kódu, sprity ze hry 1:1, žádná okna.
//  • road       – zamrzlá cesta k frontě za úsvitu: nováčci přicházejí, první nese plechovku tabáku, seržant zapisuje
//  • blackboard – polní dílna ve sněhu: mechanik přibíjí školní tabuli na roztržené křídlo, křída na ní ještě je
import { off } from './cinema.js';
import { P, hash, by, clamp, sprite, loadAny } from './cinema-leaders.js';

export async function makeFront21Scenes(tex = {}, anims = {}) {
  const canvas = off(90, 160);
  let g = canvas.getContext('2d'), W = 90, H = 160;
  const size = (w, h) => { if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } W = w; H = h; g = canvas.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; };
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const glow = (x, y, r, a, rgb) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const field = (x0, y0, x1, y1, cols, f) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const v = clamp(f(x, y)) * 0.999, u = v * (cols.length - 1), i = Math.floor(u); px(u - i > by(x, y) ? cols[Math.min(cols.length - 1, i + 1)] : cols[i], x, y); } };
  const vignette = (a) => { const gr = g.createRadialGradient(W / 2, H * 0.55, W * 0.35, W / 2, H * 0.55, W * 1.15); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
  const floorPlanks = (y0, c0, c1, c2, seed) => { for (let y = y0; y < H; y++) for (let x = 0; x < W; x++) { const pl = (x / 9) | 0, n = hash(pl, (y >> 4) + pl, seed); px(x % 9 === 0 ? P.ink : n < 0.33 ? c0 : n < 0.66 ? c1 : c2, x, y); } };
  const A = (k, a, d) => (anims[k]?.[a]?.[d] || []).map((t) => sprite(t, null)).filter(Boolean);
  const S = (k, d) => sprite(tex[k]?.[d], null);
  const feet = new Map();
  const footOf = (c) => { if (!feet.has(c)) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let f = c.height; for (let y = c.height - 1; y >= 0; y--) { let hit = false; for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 0) { hit = true; break; } if (hit) { f = y + 1; break; } } feet.set(c, f); } return feet.get(c); };
  const put = (c, cx, foot, flip = false) => { if (!c) return; const x = Math.round(cx - c.width / 2), y = Math.round(foot - footOf(c)); if (flip) { g.save(); g.translate(x + c.width, y); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore(); } else g.drawImage(c, x, y); };
  const at = (arr, t, fps) => (arr?.length ? arr[Math.floor(t * fps) % arr.length] : null);
  const planeImg = { a: await loadAny('/assets/props/plane_con_0.png'), b: await loadAny('/assets/props/plane_con_0_pilot.png') };
  const N = { walkE: A('concord', 'walk', 'east'), walkN: A('concord', 'walk', 'north'), salute: A('concord', 'salute', 'north'), work: A('concord', 'work', 'west'), workE: A('concord', 'work', 'east'), kneel: A('concord', 'kneel', 'east'), pilotWalk: A('concord_pilot', 'walk', 'east'), crawl: A('concord', 'crawl', 'east') };
  const stand = (k, d) => S(k, d) || S('concord', d);
  const tiny = (k, d) => S(k, d);

  const scenes = {
    // ---- zamrzlá cesta (135×240) ----
    road(t) {
      size(135, 240);
      field(0, 0, W, 110, [P.navy, P.dusk, P.rust2, P.gold], (x, y) => 0.05 + 0.9 * (y / 110) ** 1.5 + 0.05 * hash(x >> 2, y >> 1, 3));
      for (let x = 0; x < W; x++) { const h = 6 + Math.floor(hash(x >> 2, 2, 7) * 9); px(P.ink, x, 110 - h, 1, h); }                 // les na obzoru
      field(0, 108, W, H, [P.white, P.pale, P.bone, P.sand], (x, y) => 0.1 + 0.45 * ((y - 108) / 132) + 0.18 * hash(x >> 1, y >> 1, 9)); // sníh
      // cesta s vyjetými kolejemi (zmrzlé bahno) vede šikmo k frontě
      for (let y = 112; y < H; y++) { const w = 10 + (y - 112) * 0.5, cx = 70 - (y - 112) * 0.12; for (let x = Math.floor(cx - w / 2); x < cx + w / 2; x++) px(hash(x, y, 4) > 0.75 ? P.mud3 : P.mud2, x, y); px(P.mud1, Math.round(cx - w / 4), y, 2, 1); px(P.mud1, Math.round(cx + w / 4), y, 2, 1); }
      // ukazatel FRONT a telegrafní sloupy
      px(P.ink, 104, 132, 2, 40); px(P.ink, 92, 128, 26, 8); px(P.pale, 93, 129, 24, 6); for (let k = 0; k < 5; k++) px(P.ink, 96 + k * 4, 131, 2, 2);
      for (let k = 0; k < 4; k++) { const x = 18 + k * 9, h = 34 - k * 6; px(P.ink, x, 118 - h + 10, 1, h); px(P.ink, x - 2, 118 - h + 11, 5, 1); }
      // seržant u cesty zapisuje příchozí
      put(S('concord_officer', 'south') || stand('concord', 'south'), 104, 206);
      px(P.white, 108, 192, 4, 5); px(P.ink, 108, 194, 4, 1);
      // nováčci jdou po cestě (chůze ze hry, posouvají se), první nese plechovku tabáku
      for (let k = 0; k < 3; k++) {
        const x = -16 + ((t * 9 + k * 22) % 160) * 0.55 + k * 4, foot = 214 - k * 10;
        put(at(N.walkE, t + k * 0.3, 6) || stand('concord', 'east'), x, foot);
        if (k === 0) { px(P.ink, Math.round(x + 5), foot - 15, 4, 3); px(P.gold, Math.round(x + 6), foot - 14, 2, 1); }
      }
      for (let k = 0; k < 70; k++) { const sx = (hash(k, 1, 5) * W + t * 5) % W, sy = (hash(k, 2, 5) * H + t * (14 + (k % 4) * 4)) % H; px(P.white, Math.round(sx), Math.round(sy), 1, 1); }
      vignette(0.45);
    },
    // ---- polní dílna shora (135×240, perspektiva hry): letadlo na sněhu, na horním křídle přibitá školní tabule ----
    blackboard(t) {
      size(135, 240);
      field(0, 0, W, H, [P.white, P.pale, P.bone, P.sand], (x, y) => 0.15 + 0.25 * hash(x >> 2, y >> 2, 5) + 0.15 * hash(x >> 4, y >> 4, 6)); // ušlapaný sníh
      for (let y = 0; y < H; y += 2) { px(P.bone, 18 + Math.round(Math.sin(y / 13) * 3), y, 2, 1); px(P.bone, 112 + Math.round(Math.sin(y / 11) * 3), y, 2, 1); } // stopy kol
      for (let k = 0; k < 40; k++) { const x = Math.floor(hash(k, 1, 7) * W), y = Math.floor(hash(k, 2, 7) * H); px(P.sand, x, y, 2, 1); }
      // bedna s nářadím a plechovky
      px(P.ink, 96, 170, 20, 12); px(P.mud3, 97, 171, 18, 10); px(P.mud2, 97, 176, 18, 1); px(P.steel, 100, 168, 3, 3); px(P.steel, 106, 167, 2, 4);
      px(P.ink, 20, 186, 7, 8); px(P.rust, 21, 187, 5, 6); px(P.ink, 28, 188, 6, 6); px(P.olive, 29, 189, 4, 4);
      // letadlo ze hry (shora), uprostřed
      g.fillStyle = 'rgba(0,0,0,0.22)'; g.beginPath(); g.ellipse(72, 132, 42, 16, 0, 0, Math.PI * 2); g.fill();
      if (planeImg.a) g.drawImage(planeImg.a, 20, 66);
      // školní tabule přibitá přes díru v horním křídle (dřevěný rám, břidlice, zbytky křídy z hodiny)
      const bx = 68, by = 86;                     // horní křídlo letadla: x 66–87, nad trupem
      px(P.ink, bx - 1, by - 1, 18, 16); px(P.mud3, bx, by, 16, 14); px(P.dark, bx + 1, by + 1, 14, 12);
      px(P.white, bx + 3, by + 3, 5, 1); px(P.white, bx + 3, by + 5, 3, 1); px(P.white, bx + 9, by + 4, 4, 1); px(P.white, bx + 3, by + 9, 9, 1); px(P.pale, bx + 11, by + 8, 2, 2);
      for (const [x, y] of [[bx, by], [bx + 15, by], [bx, by + 13], [bx + 15, by + 13]]) px(P.steel, x, y, 1, 1);
      // mechanik u křídla zatlouká hřebík (kladivo se zvedá), druhý drží tabuli; nikdo nestojí na letadle
      const hit = (t * 2.2) % 1 < 0.25;
      put(stand('concord', 'west'), 100, 100);   // stojí vedle křídla (mimo letadlo), sahá kladivem na tabuli
      px(P.mud3, 88, hit ? 90 : 85, 5, 1); px(P.steel, 86, hit ? 89 : 84, 2, 3);
      if (hit) { px(P.white, 85, 91, 1, 1); px(P.gold, 84, 89, 1, 1); }
      put(stand('concord', 'north'), 76, 192);   // druhý mechanik pod letadlem, dívá se na práci
      put(stand('concord', 'north'), 104, 214);
      for (let k = 0; k < 50; k++) px(P.white, Math.round((hash(k, 1, 8) * W + t * 3) % W), Math.round((hash(k, 2, 8) * H + t * 18) % H), 1, 1);
      vignette(0.4);
    },
  };
  return { canvas, draw(name, t) { scenes[name]?.(Math.max(0, t)); } };
}
