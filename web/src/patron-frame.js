// Rámeček portrétu pro patrony (16. 12., návrh `marketing/make_frames_mock.py`): Field Post = železo a stříbro, Officers' Mess = olivová a zlatá.
// Stupeň 1–4 = 1 / 3 / 6 / 12 měsíců podpory; zapisuje ho uživatel příkazem `frame` (data/commands.json) při prodloužení platby.
// Kreslí se pixel po pixelu do plátna FW×FH (portrét 32×32 uvnitř, okraj M = 6 px).
export const FRAME_M = 6;
const C = { ink: '#0e0d0c', iron: '#4a4f52', iron2: '#666d70', silver: '#8a9295', cream: '#e3d9c3', rust2: '#a85a36', olive: '#545639', olive2: '#6f7148', gold: '#d98f3f', yellow: '#c9c26a', red: '#a85a36' };
export const FRAME_NAMES = { field: ['Dispatch Runner', 'Signal Sergeant', 'Staff Courier', 'Keeper of the Wire'], mess: ['Lieutenant', 'Captain', 'Major', 'Colonel'] };
// 28. 12. (uživatel): dvě řady podle úrovně Patreonu (k: 'field' železo, 'mess' olivová a zlatá), stupeň t = 1 / 3 / 6 / 12 měsíců
// 29. 12. (uživatel): War Bonds má dřevěný rámeček (k: 'bonds'), zatím jen stupeň 1
export function drawTierFrame(g, fr, FW = 44, FH = 44) {
  if (fr.k === 'bonds') { drawWoodFrame(g, FW, FH); return; }
  drawPatronFrame(g, fr.k === 'mess' ? 'mess' : 'field', Math.max(1, Math.min(4, fr.t)), FW, FH);
}
function drawWoodFrame(g, FW, FH) {
  const px = (x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
  for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
    const e = Math.min(x, y, FW - 1 - x, FH - 1 - y);
    if (e >= FRAME_M) continue;
    if (e === 0 || e === FRAME_M - 1) { px(x, y, C.ink); continue; }
    const l = Math.min(y, FH - 1 - y) <= Math.min(x, FW - 1 - x) ? x : y; // léta podél prkna
    px(x, y, e === 1 ? '#6e573d' : e === 4 ? '#43331f' : (l * 7 + e * 13) % 11 < 2 ? '#43331f' : '#5a4632');
  }
  for (const x of [3, FW - 4]) for (const y of [3, FH - 4]) px(x, y, C.silver); // hřebíky
}
export const FRAME_MONTHS = [1, 3, 6, 12];

export function drawPatronFrame(g, kind, tier, FW = 44, FH = 44) {
  const M = FRAME_M;
  const px = (x, y, c) => { if (x >= 0 && x < FW && y >= 0 && y < FH) { g.fillStyle = c; g.fillRect(x, y, 1, 1); } };
  const box = (x0, y0, x1, y1, c) => { for (let x = x0; x <= x1; x++) { px(x, y0, c); px(x, y1, c); } for (let y = y0; y <= y1; y++) { px(x0, y, c); px(x1, y, c); } };
  const band = (w, c) => { for (let i = 0; i < w; i++) box(i, i, FW - 1 - i, FH - 1 - i, c); };
  const studs = (pts, c, hi) => { for (const [x, y] of pts) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); if (hi) px(x, y, hi); } };
  const star = (cx, cy, c) => { for (const [dx, dy] of [[0, -2], [0, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [-1, 2], [1, 2]]) px(cx + dx, cy + dy, c); };
  const corners4 = (o) => [[o, o], [FW - 1 - o, o], [o, FH - 1 - o], [FW - 1 - o, FH - 1 - o]];
  if (kind === 'field') {
    const base = C.iron, lite = C.iron2, trim = C.silver;
    band(M - 1, base); box(0, 0, FW - 1, FH - 1, C.ink); box(M - 1, M - 1, FW - M, FH - M, C.ink);
    for (let i = 1; i < M - 2; i++) box(i, i, FW - 1 - i, FH - 1 - i, i % 2 ? base : lite);
    if (tier >= 1) studs([[1, 1], [FW - 3, 1], [1, FH - 3], [FW - 3, FH - 3]], trim, C.cream);
    if (tier >= 2) { box(2, 2, FW - 3, FH - 3, C.rust2); studs([[FW / 2 - 1, 1], [FW / 2 - 1, FH - 3], [1, FH / 2 - 1], [FW - 3, FH / 2 - 1]], trim); }
    if (tier >= 3) {
      for (let k = 6; k < FW - 6; k += 5) studs([[k, 1], [k, FH - 3]], Math.floor(k / 5) % 2 ? C.cream : trim);
      for (let k = 8; k < FH - 8; k += 5) studs([[1, k], [FW - 3, k]], Math.floor(k / 5) % 2 ? C.cream : trim);
    }
    if (tier >= 4) {
      for (let k = M + 1; k < FW - M - 1; k += 2) { px(k, 3 + (Math.floor(k / 2) % 2), C.cream); px(k, FH - 4 - (Math.floor(k / 2) % 2), C.cream); } // ostnatý drát
      for (let k = M + 1; k < FH - M - 1; k += 2) { px(3 + (Math.floor(k / 2) % 2), k, C.cream); px(FW - 4 - (Math.floor(k / 2) % 2), k, C.cream); }
      for (const [cx, cy] of corners4(4)) star(cx, cy, C.rust2);
    }
  } else {
    const base = C.olive, lite = C.olive2, trim = C.gold, acc = C.yellow;
    band(M - 1, base); box(0, 0, FW - 1, FH - 1, C.ink); box(M - 1, M - 1, FW - M, FH - M, C.ink);
    for (let i = 1; i < M - 2; i++) box(i, i, FW - 1 - i, FH - 1 - i, i % 2 ? base : lite);
    if (tier >= 1) box(2, 2, FW - 3, FH - 3, trim);
    if (tier >= 2) { for (let i = 1; i < M - 1; i++) box(i, i, FW - 1 - i, FH - 1 - i, i % 2 ? trim : acc); for (const [cx, cy] of corners4(4)) star(cx, cy, C.cream); }
    if (tier >= 3) {
      for (let k = M; k < FW - M; k += 2) { px(k, 1, C.gold); px(k, FH - 2, C.gold); px(k + 1, 2, C.yellow); px(k + 1, FH - 3, C.yellow); }
      for (let k = M; k < FH - M; k += 2) { px(1, k, C.gold); px(FW - 2, k, C.gold); px(2, k + 1, C.yellow); px(FW - 3, k + 1, C.yellow); }
      star(FW / 2, 3, C.cream);
    }
    if (tier >= 4) {
      for (let k = M + 2; k < FH - M - 2; k += 4) for (const s of [1, -1]) { const x = s === 1 ? 3 : FW - 4; px(x + s, k, C.yellow); px(x + 2 * s, k - 1, C.gold); px(x + 2 * s, k + 1, C.gold); } // vavřín
      for (let x = FW / 2 - 9; x < FW / 2 + 10; x++) { px(x, FH - 2, C.red); px(x, FH - 3, C.rust2); } // stuha dole
      star(FW / 2, FH - 4, C.cream);
      for (const [cx, cy] of corners4(2)) px(cx, cy, C.cream);
    }
  }
  box(0, 0, FW - 1, FH - 1, C.ink);
}
