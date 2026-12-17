// Jizvy na kartě vojáka (17. 12.): silueta s tečkami tam, kde byl voják zasažen, a seznam „kam, kdy, kým“.
// Data: rec.marks = [[místo, den, druh, závažnost, kdo]] (engine/roster.js); zranění z minulých generací se tu nezobrazují.
// pixel-art silueta 24×40 (světlo zleva shora, obrys Trench-24 „ink“); místa jizev v pixelech této mřížky
const POS = { head: [12, 3], cheek: [13, 8], neck: [12, 11], shoulder: [7, 14], chest: [12, 18], side: [16, 23], arm: [4, 20], hand: [4, 29], leg: [9, 33], foot: [9, 38] };
const SHAPE = [ // [x0, y0, x1, y1] (včetně)
  [8, 1, 15, 3], [7, 3, 16, 5], [9, 6, 14, 10], [10, 11, 13, 12], // přilba, hlava, krk
  [6, 13, 17, 27], [4, 14, 6, 27], [17, 14, 19, 27], [3, 27, 5, 29], [18, 27, 20, 29], // trup, paže, ruce
  [7, 28, 11, 38], [12, 28, 16, 38], [6, 38, 11, 39], [12, 38, 17, 39], // nohy a boty
];
const FILL = ['#8a9295', '#666d70', '#4a4f52']; // světlá, střední, stín
const SKIN = '#db9b71';
function figure() {
  const g = new Map();
  for (const [x0, y0, x1, y1] of SHAPE) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g.set(`${x},${y}`, [x, y, y >= 6 && y <= 10 && x >= 9 && x <= 14]);
  const px = [];
  for (const [k, [x, y, face]] of g) {
    const edge = !g.has(`${x - 1},${y}`) || !g.has(`${x + 1},${y}`) || !g.has(`${x},${y - 1}`) || !g.has(`${x},${y + 1}`);
    const c = edge ? '#0e0d0c' : face ? SKIN : !g.has(`${x - 1},${y}`) || !g.has(`${x - 2},${y}`) ? FILL[0] : !g.has(`${x + 2},${y}`) || !g.has(`${x + 1},${y}`) ? FILL[2] : FILL[1];
    px.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${c}"/>`);
  }
  return px.join('');
}
const KIND = { shot: ['#c0392b', 'shot'], shell: ['#e08a2e', 'shell'], raid: ['#8e5fb0', 'night raid'], tank: ['#7f8c8d', 'tank'], mine: ['#d6c14a', 'mine'], other: ['#b59a6a', 'shrapnel'] };
const LABEL = { head: 'head', cheek: 'face', neck: 'neck', shoulder: 'shoulder', chest: 'chest', side: 'side', arm: 'arm', hand: 'hand', leg: 'leg', foot: 'foot' };
const mirror = (part, i) => ['shoulder', 'arm', 'hand', 'leg', 'foot', 'side', 'cheek'].includes(part) && i % 2 === 1;
const MX = 24;
export function scarsHtml(marks, { esc, dayLabel, nameOf, nemesis, revenges }) {
  const nem = nemesis ? `<p class="nemesis">⚔ Nemesis: <b>${esc(nemesis[1] || '@' + nemesis[0])}</b> <span class="muted">@${esc(nemesis[0])} · since ${esc(dayLabel(nemesis[2]))}</span></p>` : '';
  const rev = revenges ? `<p class="muted">Revenge taken: ${revenges}×</p>` : '';
  if (!marks?.length) return nem || rev ? `<h3>Scars</h3>${nem}${rev}` : '';
  const dots = marks.map((m, i) => {
    const [x, y] = POS[m[0]] || POS.chest, X = mirror(m[0], i) ? MX - 1 - x : x;
    const c = (KIND[m[2]] || KIND.other)[0], r = Math.round(X), q = Math.round(y);
    return `<rect x="${r - 1}" y="${q - 1}" width="4" height="4" fill="#0e0d0c"/><rect x="${r}" y="${q}" width="2" height="2" fill="${c}"/>`;
  }).join('');
  const body = figure();
  const rows = marks.slice().reverse().map((m) => {
    const k = KIND[m[2]] || KIND.other;
    const by = m[4] ? (m[2] === 'tank' ? ` by ${esc(m[4])}` : ` by ${esc(nameOf?.(m[4]) || '@' + m[4])}`) : '';
    return `<li><span class="scar-dot" style="background:${k[0]}"></span>${esc(LABEL[m[0]] || m[0])} · ${esc(dayLabel(m[1]))} · ${k[1]}${by}</li>`;
  }).join('');
  return `<h3>Scars</h3><div class="scars"><svg viewBox="0 0 24 40" width="96" height="160" shape-rendering="crispEdges" aria-label="Where this soldier was hit">${body}${dots}</svg><ul>${rows}</ul></div>${nem}${rev}`;
}
