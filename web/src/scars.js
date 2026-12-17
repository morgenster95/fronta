// Jizvy na kartě vojáka (17. 12.): silueta s tečkami tam, kde byl voják zasažen, a seznam „kam, kdy, kým“.
// Data: rec.marks = [[místo, den, druh, závažnost, kdo]] (engine/roster.js); zranění z minulých generací se tu nezobrazují.
const POS = { head: [30, 10], cheek: [34, 15], neck: [30, 23], shoulder: [20, 30], chest: [30, 40], side: [39, 54], arm: [12, 46], hand: [9, 64], leg: [24, 86], foot: [24, 104] };
const KIND = { shot: ['#c0392b', 'shot'], shell: ['#e08a2e', 'shell'], raid: ['#8e5fb0', 'night raid'], tank: ['#7f8c8d', 'tank'], mine: ['#d6c14a', 'mine'], other: ['#b59a6a', 'shrapnel'] };
const LABEL = { head: 'head', cheek: 'face', neck: 'neck', shoulder: 'shoulder', chest: 'chest', side: 'side', arm: 'arm', hand: 'hand', leg: 'leg', foot: 'foot' };
const mirror = (part, i) => ['shoulder', 'arm', 'hand', 'leg', 'foot', 'side', 'cheek'].includes(part) && i % 2 === 1;
export function scarsHtml(marks, { esc, dayLabel, nameOf, nemesis, revenges }) {
  const nem = nemesis ? `<p class="nemesis">⚔ Nemesis: <b>${esc(nemesis[1] || '@' + nemesis[0])}</b> <span class="muted">@${esc(nemesis[0])} · since ${esc(dayLabel(nemesis[2]))}</span></p>` : '';
  const rev = revenges ? `<p class="muted">Revenge taken: ${revenges}×</p>` : '';
  if (!marks?.length) return nem || rev ? `<h3>Scars</h3>${nem}${rev}` : '';
  const dots = marks.map((m, i) => {
    const [x, y] = POS[m[0]] || POS.chest, X = mirror(m[0], i) ? 60 - x : x;
    return `<circle cx="${X}" cy="${y}" r="3.4" fill="${(KIND[m[2]] || KIND.other)[0]}" stroke="#1b1712" stroke-width="1"/>`;
  }).join('');
  const body = '<g fill="#6b6a55" stroke="#1b1712" stroke-width="1.2"><circle cx="30" cy="12" r="8"/><rect x="26" y="19" width="8" height="6"/><rect x="16" y="25" width="28" height="34" rx="4"/><rect x="6" y="27" width="9" height="40" rx="3"/><rect x="45" y="27" width="9" height="40" rx="3"/><rect x="17" y="59" width="11" height="48" rx="3"/><rect x="32" y="59" width="11" height="48" rx="3"/></g>';
  const rows = marks.slice().reverse().map((m) => {
    const k = KIND[m[2]] || KIND.other;
    const by = m[4] ? (m[2] === 'tank' ? ` by ${esc(m[4])}` : ` by ${esc(nameOf?.(m[4]) || '@' + m[4])}`) : '';
    return `<li><span class="scar-dot" style="background:${k[0]}"></span>${esc(LABEL[m[0]] || m[0])} · ${esc(dayLabel(m[1]))} · ${k[1]}${by}</li>`;
  }).join('');
  return `<h3>Scars</h3><div class="scars"><svg viewBox="0 0 60 112" width="72" height="134" aria-label="Where this soldier was hit">${body}${dots}</svg><ul>${rows}</ul></div>${nem}${rev}`;
}
