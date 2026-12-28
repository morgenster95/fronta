// Jizvy na kartě vojáka (17. 12.): silueta s tečkami tam, kde byl voják zasažen, a seznam „kam, kdy, kým“.
// Data: rec.marks = [[místo, den, druh, závažnost, kdo, jméno tehdejšího vojáka (jen když už slouží nástupce)]] (engine/roster.js); zranění z minulých generací se tu nezobrazují.
// silueta = náš základní voják (sprite hegemony_south, ořez 19×30) přebarvený na černo; místa jizev v pixelech této mřížky
const SIL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABMAAAAeCAYAAADOziUSAAAAnUlEQVR42sWVOw7AIAxDS4TKxAL3PyIsHIBOVAilfA1lxJH1EodWqFtdX8caHbl754Pg7ukCHhqlqml7yKzRsUYz3WaPKVez1GZpSCPRt+qot7DUOF3OzCzpTbKRRLtmNhsCfmlXlxVKlmAIRQWdmTU6YgPofTpH23zNUHQwMueDIJTRub/TL28zD09yYm5eJl3T9s5s25eWW+Za2w/7CEt6nBR4aQAAAABJRU5ErkJggg==';
const POS = { head: [9, 3], cheek: [10, 5], neck: [10, 8], shoulder: [6, 11], chest: [10, 13], side: [13, 18], arm: [14, 14], hand: [15, 20], leg: [6, 26], foot: [6, 29] };
function figure() { return `<image href="${SIL}" x="0" y="0" width="19" height="30"/>`; }
const KIND = { shot: ['#c0392b', 'shot'], shell: ['#e08a2e', 'shell'], raid: ['#8e5fb0', 'night raid'], tank: ['#7f8c8d', 'tank'], mine: ['#d6c14a', 'mine'], other: ['#b59a6a', 'shrapnel'] };
const LABEL = { head: 'head', cheek: 'face', neck: 'neck', shoulder: 'shoulder', chest: 'chest', side: 'side', arm: 'arm', hand: 'hand', leg: 'leg', foot: 'foot' };
const mirror = (part, i) => ['shoulder', 'arm', 'hand', 'leg', 'foot', 'side', 'cheek'].includes(part) && i % 2 === 1;
const MX = 19;
export function scarsHtml(marks, { esc, dayLabel, nameOf, nemesis, revenges, has }) {
  const link = (h, label) => (has?.(h) ? `<a href="#" data-h="${esc(h)}">${esc(label)}</a>` : esc(label)); // klikací jméno střelce / nemesis (karta vojáka)
  const nem = nemesis ? `<p class="nemesis">⚔ Nemesis: <b>${link(nemesis[0], nemesis[1] || '@' + nemesis[0])}</b> <span class="muted">@${esc(nemesis[0])} · since ${esc(dayLabel(nemesis[2]))}</span></p>` : '';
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
    const by = m[4] ? (m[2] === 'tank' ? ` by ${esc(m[4])}` : ` by ${link(m[4], m[5] || nameOf?.(m[4]) || '@' + m[4])}`) : '';
    return `<li><span class="scar-dot" style="background:${k[0]}"></span>${esc(LABEL[m[0]] || m[0])} · ${esc(dayLabel(m[1]))} · ${k[1]}${by}</li>`;
  }).join('');
  return `<h3>Scars</h3><div class="scars"><svg viewBox="0 0 19 30" width="95" height="150" shape-rendering="crispEdges" aria-label="Where this soldier was hit">${body}${dots}</svg><ul>${rows}</ul></div>${nem}${rev}`;
}
