// Jizvy na kartě vojáka (17. 12.): silueta s tečkami tam, kde byl voják zasažen, a seznam „kam, kdy, kým“.
// Data: rec.marks = [[místo, den, druh, závažnost, kdo, jméno tehdejšího vojáka (jen když už slouží nástupce)]] (engine/roster.js); zranění z minulých generací se tu nezobrazují.
// silueta = náš základní voják (sprite hegemony_south, ořez 19×30) přebarvený na černo; místa jizev v pixelech této mřížky
const ENEMY = ['data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABMAAAAeCAYAAADOziUSAAAAm0lEQVR42sWVMQ7AIAwDIWJnYOD/z2Ng4AV0oqpQFAIYyogj6xKH1hrhxOArd59ysdw9GeChWSpJO0MWg68SzXKbGlOuZqvN3pBmoh/Vkbaw1zjdrcys6UOymURVM1sNAb+0u8sKJWswhKKCziwGX7EBaJ/O1TZfMxQdjCzlYglldO/v9Mvb/IbnOPFr3ictaWdnduxLyy2z1PYDrZNLkLqXaXkAAAAASUVORK5CYII=',
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABMAAAAeCAYAAADOziUSAAAAl0lEQVR42tVUMQ6AIAyExt3Bwf8/z8HBF+hE0hiPXptilA3aHtcrXCmJq1oJ6zKfer/tB6wRDxA6M5n1ihDLGgFBgJI5ALGoe9oUJonNEaRXDxDFpsgkWxy26Z0iNQAP6D137NPwLs1OsvT6Xpu6s3xmnv/4L81SwZpM7zNj7UhYQ3yKU06LCqwLx2g2xByj9mOCMaJrwAuXhk9ag6DtPgAAAABJRU5ErkJggg==']; // silueta nepřítele podle jeho strany (přilba Hegemonie / Concordu)
const SIL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABMAAAAeCAYAAADOziUSAAAAnUlEQVR42sWVOw7AIAxDS4TKxAL3PyIsHIBOVAilfA1lxJH1EodWqFtdX8caHbl754Pg7ukCHhqlqml7yKzRsUYz3WaPKVez1GZpSCPRt+qot7DUOF3OzCzpTbKRRLtmNhsCfmlXlxVKlmAIRQWdmTU6YgPofTpH23zNUHQwMueDIJTRub/TL28zD09yYm5eJl3T9s5s25eWW+Za2w/7CEt6nBR4aQAAAABJRU5ErkJggg==';
const POS = { head: [9, 3], cheek: [10, 5], neck: [10, 8], shoulder: [6, 11], chest: [10, 13], side: [13, 18], arm: [14, 14], hand: [15, 20], leg: [6, 26], foot: [6, 29] };
function figure() { return `<image href="${SIL}" x="0" y="0" width="19" height="30"/>`; }
const KIND = { shot: ['#c0392b', 'shot'], shell: ['#e08a2e', 'shell'], raid: ['#8e5fb0', 'night raid'], tank: ['#7f8c8d', 'tank'], mine: ['#d6c14a', 'mine'], other: ['#b59a6a', 'shrapnel'] };
const LABEL = { head: 'head', cheek: 'face', neck: 'neck', shoulder: 'shoulder', chest: 'chest', side: 'side', arm: 'arm', hand: 'hand', leg: 'leg', foot: 'foot' };
const mirror = (part, i) => ['shoulder', 'arm', 'hand', 'leg', 'foot', 'side', 'cheek'].includes(part) && i % 2 === 1;
const MX = 19;
export function scarsHtml(marks, { esc, dayLabel, nameOf, nemesis, revenges, has, first }) {
  const head = first ? `Scars: where ${esc(first)} was hit` : 'Scars'; // 31. 12.: ať se nepletou se zásahy nepřátel níž
  const link = (h, label) => (has?.(h) ? `<a href="#" data-h="${esc(h)}">${esc(label)}</a>` : esc(label)); // klikací jméno střelce / nemesis (karta vojáka)
  const nem = nemesis ? `<p class="nemesis">⚔ Nemesis: <b>${link(nemesis[0], nemesis[1] || '@' + nemesis[0])}</b> <span class="muted">@${esc(nemesis[0])} · since ${esc(dayLabel(nemesis[2]))}</span></p>` : '';
  const rev = revenges ? `<p class="muted">Revenge taken: ${revenges}×</p>` : '';
  if (!marks?.length) return nem || rev ? `<h3>${head}</h3>${nem}${rev}` : '';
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
  return `<h3>${head}</h3><div class="scars"><svg viewBox="0 0 19 30" width="95" height="150" shape-rendering="crispEdges" aria-label="Where this soldier was hit">${body}${dots}</svg><ul>${rows}</ul></div>${nem}${rev}`;
}

// 31. 12. (nápad hráče z Discordu): koho tenhle voják zasáhl, kam a jak to s ním dopadlo. Vlastní rámeček v barvě NEPŘÍTELE a s jeho siluetou, ať se to neplete s jizvami.
// rec.struck = [[místo | null, den, druh, handle, jméno, stav (k zabit, f padl později, w raněný, b uzdravil se), den smrti]] (engine/struck.js)
const FATE = { k: ['#d0402f', 'killed'], f: ['#8a8272', 'fell later'], w: ['#e0a040', 'still wounded'], b: ['#e9dfc4', 'recovered'] };
export function struckHtml(list, { esc, dayLabel, has, first, side, sideName, color }) {
  if (!list?.length) return '';
  const n = (k) => list.filter((x) => x[5] === k).length, seen = {};
  let under = '';
  const dots = list.slice(-6).map(([part, , , , , fate]) => { // jen 6 nejnovějších, stejné jako viditelné řádky
    if (!part) return '';
    const [x, y] = POS[part] || POS.chest, i = (seen[part] = (seen[part] || 0) + 1) - 1, X = mirror(part, i) ? MX - 1 - x : x; // víc zásahů do stejného místa vedle sebe
    const o = Math.floor(i / 2) % 3, r = Math.round(X) - (o === 1 ? 2 : 0) + (o === 2 ? 2 : 0), q = Math.min(28, Math.round(y) + (o ? 1 : 0));
    under += `<rect x="${r - 1}" y="${q - 1}" width="4" height="4" fill="#0e0d0c"/>`; // obrysy pod všemi tečkami, ať se sousední nepřekryjí
    return `<rect x="${r}" y="${q}" width="2" height="2" fill="${(FATE[fate] || FATE.b)[0]}"/>`;
  }).join('');
  const row = ([part, day, kind, h, name, fate, died]) => {
    const who = has?.(h) ? `<a href="#" data-h="${esc(h)}">${esc(name)}</a>` : esc(name), F = FATE[fate] || FATE.b;
    const end = fate === 'k' ? `<b>${died > day ? `died ${esc(dayLabel(died))}` : 'killed'}</b>` : fate === 'f' ? `fell later, ${esc(dayLabel(died))}` : F[1];
    return `<li><span class="scar-dot" style="background:${F[0]}"></span>${who}${part ? ` · ${esc(LABEL[part] || part)}` : ''} · ${esc(dayLabel(day))}${kind === 'raid' ? ' · night raid' : ''} · ${end}</li>`;
  };
  const rows = list.slice().reverse().map(row), top = rows.slice(0, 6).join(''), rest = rows.slice(6).join('');
  const sum = [['k', 'killed'], ['w', 'still wounded'], ['b', 'recovered'], ['f', 'fell later']].filter(([k]) => n(k)).map(([k, l]) => `<span><span class="scar-dot" style="background:${FATE[k][0]}"></span>${n(k)} ${l}</span>`).join('');
  return `<div class="struck" style="--enemy:${color}"><h3>⌖ Enemies hit by ${esc(first)}: ${list.length}</h3><p class="muted">These are ${esc(sideName)} soldiers, not ${esc(first)}'s own wounds.</p><p class="struck-sum">${sum}</p>`
    + `<div class="scars"><svg viewBox="0 0 19 30" width="95" height="150" shape-rendering="crispEdges" aria-label="Where the enemies were hit"><image href="${ENEMY[side] || ENEMY[0]}" x="0" y="0" width="19" height="30"/>${under}${dots}</svg><div><ul>${top}</ul>${rest ? `<details><summary>Show all ${rows.length}</summary><ul>${rest}</ul></details>` : ''}</div></div></div>`;
}
