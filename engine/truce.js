// Vánoční příměří (22. 12. 2026, uživatel): dva dny bez střelby. `theme.truce.days` = [od, do] jako state.day během příměří (web kreslí zápas a stání v zemi nikoho);
// denní tah, který příměří uzavírá, nese číslo dne o 1 vyšší, proto `silentTick(day)` = day − 1 leží v rozmezí. Nikdo není zasažen ani nově raněn (na starší rány a v nemocnici se umírá normálně, uživatel 22. 12.), nic se nestřílí, nejde raid,
// plyn ani drát; přihlášky (raid, wiring, plyn) se nepropadnou, vyřídí se první den po příměří. Zotavení raněných a péče běží dál.
import { addEntry } from './soldier.js';
import { rngFor } from './rng.js';
const inDays = (theme, d) => { const t = theme?.truce; return !!(t && t.enabled && Array.isArray(t.days) && d >= t.days[0] && d <= t.days[1]); };
// `truce.from` (ISO): první den začíná příměří až v tuto hodinu (23. 12. 21:00 UTC s reelem); tah, který ten den uzavře, je už celý bez boje
export const truceOn = (theme, stateDay, now = Date.now()) => inDays(theme, stateDay) && !(theme.truce.from && stateDay === theme.truce.days[0] && now < Date.parse(theme.truce.from));
export const silentTick = (theme, tickDay) => inDays(theme, tickDay - 1);

// Fáze tahu: 'before' = vydání v den, kdy příměří začne (varování štábů, boj z předešlé noci běží normálně), 'eve' = první uzavřený den (večer 24. 12.), 'mid' = den mezi prvním a posledním (zákazy štábů), 'day' = poslední uzavřený den (zápas), 'back' = první den po příměří (návrat do boje), jinak null.
export const truceTickPhase = (theme, tickDay) => { const t = theme?.truce; if (!t?.enabled || !Array.isArray(t.days)) return null; const [a, b] = t.days; return tickDay === a ? 'before' : tickDay - 1 === a ? 'eve' : tickDay - 1 === b ? 'day' : tickDay - 1 === b + 1 ? 'back' : tickDay - 1 > a && tickDay - 1 < b ? 'mid' : null; };

// Kdo vyleze ze zákopu (23. 12. 2026, uživatel): přihláška komentářem CHRISTMAS. Výzvu otevře zveřejněný post s `truceCall: true` (ingest/publish.mjs → openTruceCall)
// a platí po celé příměří (oba dny), projeví se hned (roster.truceOut → web/src/truce-fx.js), nečeká na denní tah. Bez rizika a bez herní výhody, jen zápis v deníku a počet v novinách.
export const truceMedia = (state, mediaId) => !!state.truceCall && state.truceCall.medias.includes(mediaId);
export function openTruceCall(state, mediaId, day) {
  const c = (state.truceCall ||= { day, medias: [], ids: [] });
  if (!c.medias.includes(mediaId)) c.medias.push(mediaId);
  return c;
}
// heslo pod otevřeným postem kdekoli v komentáři; pod jiným příspěvkem jen krátký komentář („Merry Christmas“), ať delší hovor nikoho nepřihlásí
export function truceWord(state, theme, comment) {
  const c = state.truceCall, t = comment.text || '';
  if (!c || !theme.truce?.enabled) return false;
  if (!new RegExp(`\\b${theme.truce.keyword || 'CHRISTMAS'}\\b`, 'i').test(t)) return false;
  return truceMedia(state, comment.mediaId) || (truceOn(theme, state.day) && t.trim().split(/\s+/).length <= 3);
}
export const truceFit = (s) => s.status === 'active' && !s.wound;
// ok | returned (nezvěstný se vrátil) | early (příměří ještě nezačalo, voják vyjde hned po jeho začátku) | already | wounded | fallen | captured | closed
export function joinTruce(state, s, theme) {
  const c = state.truceCall;
  if (!c || state.day > theme.truce.days[1]) return 'closed';
  if (s.status === 'fallen') return 'fallen';
  if (s.status === 'captured') return 'captured';
  if (c.ids.includes(s.id)) return 'already';
  c.ids.push(s.id); // přihláška platí i za raněného: vyleze, jakmile ho medici pustí (truceOut); po pádu platí za dědice, který převezme id rodu
  if (s.wound || s.status === 'wounded') return 'wounded';
  if (s.status === 'missing') { s.status = 'active'; delete s.missingDay; addEntry(s, state.day, (theme.truce.out?.returned || '{name} came back.').replaceAll('{name}', s.name)); return 'returned'; }
  return truceOn(theme, state.day) ? 'ok' : 'early';
}
// kdo je teď venku (jen živí a zdraví); web je podle jména postaví do země nikoho
export const truceOut = (state, theme) => { if (!state.truceCall || !truceOn(theme, state.day)) return []; const ids = new Set(state.truceCall.ids); return state.soldiers.filter((s) => ids.has(s.id) && s.status === 'active' && !s.wound); };

// Deníky těch venku (24. 12. 2026, uživatel): delší zápis a v něm skutečný hráč z druhé strany, který má ve svém deníku tutéž scénu. Dvojice (state.truceCall.pairs, id ↔ id) drží celé příměří;
// když je na jedné straně víc lidí, může mít jeden voják i několik známých (scéna se mu zapíše jen s prvním). Poslední den loučení, první den boje ('back') krátká vzpomínka.
export function truceDiary(state, theme, day, phase) {
  const D = theme.truce?.out?.diary?.[phase], c = state.truceCall;
  if (!D || !c) return 0;
  const ids = new Set(c.ids), fit = state.soldiers.filter((s) => ids.has(s.id) && truceFit(s)), byId = new Map(fit.map((s) => [s.id, s]));
  const pairs = (c.pairs ||= {}), known = new Set(fit.filter((s) => byId.has(pairs[s.id])).map((s) => s.id));
  if (phase !== 'back') { // noví (nebo ti, komu druhý vypadl) dostanou nejbližšího volného naproti, potom kohokoli nejbližšího
    const x = (s) => s.pos?.[0] ?? 0, need = fit.filter((s) => !known.has(s.id)).sort((a, b) => x(a) - x(b)), nearest = (s, list) => list.reduce((m, o) => (!m || Math.abs(x(o) - x(s)) < Math.abs(x(m) - x(s)) ? o : m), null);
    const free = new Set(need);
    for (const s of need) { if (!free.has(s)) continue; const o = nearest(s, [...free].filter((q) => q.faction !== s.faction)); if (o) { pairs[s.id] = o.id; pairs[o.id] = s.id; free.delete(s); free.delete(o); } }
    for (const s of free) { const o = nearest(s, fit.filter((q) => q.faction !== s.faction)); if (o) pairs[s.id] = o.id; else delete pairs[s.id]; }
  }
  const pick = (list, ...k) => list[Math.floor(rngFor(...k)() * list.length)], an = (t) => (t ? `${/^[aeiou]/i.test(t) ? 'an' : 'a'} ${t}` : 'a soldier');
  let n = 0;
  for (const s of fit) {
    if (phase === 'back' && s.record.at(-1)?.[0] === day) continue; // kdo byl dnes v boji, má zápis o boji
    const foe = byId.get(pairs[s.id]), text = [];
    if (D.open) text.push(pick(D.open, s.id, 'truceOpen', day));
    if (foe) { const list = D.again && (known.has(s.id) || phase === 'back') ? D.again : theme.truce.out.diary.eve.meet; text.push(phase === 'back' ? pick(list, s.id, 'truceBack') : pick(list, [s.id, foe.id].sort().join('|'), 'truceMeet', day)); } // stejný klíč = oba mají tutéž scénu
    if (D.act) text.push(pick(D.act, s.id, 'truceAct', day));
    if (!text.length || (phase === 'back' && !foe)) continue;
    const v = { name: s.name, home: s.bg?.home || 'home', foe: foe?.name, foeSide: foe && theme.factions[foe.faction].name.replace(/^The /, ''), foeHome: foe?.bg?.home || 'home', foeTrade: an(foe?.bg?.trade) };
    addEntry(s, day, text.join(' ').replace(/\{(\w+)\}/g, (m, q) => v[q] ?? m)); n++;
  }
  return n;
}
