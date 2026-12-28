// Hodnosti podle zásluh (11. 12. 2026, uživatel: „hodnost je nedomyšlená, ať něco dělá, ale jen malé bonusy“; docs/MECHANICS.md).
// Dřív: náhodné povýšení 1,5 % denně, bez účinku. Teď:
// - každá četa (s.unit, ~30 mužů) má místa: Sergeant 1, Corporal 3, Lance Corporal 3; každá rota 1 Staff Sergeant (theme.battle.ranks.slots)
// - uvolněné místo dostane nejzkušenější voják o stupeň níž (XP, přežité raidy), nejvýš jedno povýšení za četu a den
// - četa má 3 družstva (s.squad 0–2); Corporal / Lance Corporal vede své družstvo (malý bonus k palbě), Sergeant celou četu
// - Sergeant v raidu nebo na drátě: o kousek lepší šance pro celou skupinu své strany
// - polní patent: Sergeant a výš s vysokým XP v četě bez poručíka se stane Second Lieutenantem (role officer)
// Nikomu se hodnost nebere (starší náhodní Lance Corporalové zůstávají, jen se nad počet míst nepovyšuje).
import { eventEntry } from './story.js';
import { addEntry } from './soldier.js';
import { silentTick } from './truce.js';

// Během příměří se nebojuje: povýšení nesmí mluvit o palbě ani o padlých (23. 12., zkouška nanečisto: „a message through a barrage“ hned za zápasem)
const FIGHT = /barrage|under fire|lost theirs|did not come back|machine gun|held the line|\bfell\b|steady nerves/i;
export const calmStory = (theme, story, day) => {
  if (!silentTick(theme, day)) return story;
  const calm = (story.promotion || []).filter((t) => !FIGHT.test(typeof t === 'string' ? t : t.text));
  return calm.length ? { ...story, promotion: calm, promotionStripes: undefined } : story;
};

export const RK = (theme) => theme.battle?.ranks || null;
const LC = 1, CPL = 2, SGT = 3, SSGT = 4, LT = 5;
const DEPOT = 'Replacement depot';
const company = (s) => String(s.unit || '').split(', ')[1] || '';
const eligibleRole = (s) => s.archetype !== 'officer' && s.archetype !== 'pilot' && s.archetype !== 'tanker';
const able = (s) => s.status === 'active' && !s.wound;

// družstva: každý voják čety dostane trvale číslo 0–2 (do nejmenšího), přestup do jiné čety ho přidělí znovu
export function assignSquads(state, theme) {
  const n = RK(theme)?.squads ?? 3;
  const by = new Map();
  for (const s of state.soldiers) if (s.status !== 'fallen' && s.unit && s.unit !== DEPOT) {
    const k = `${s.faction}|${s.unit}`;
    if (!by.has(k)) by.set(k, []);
    by.get(k).push(s);
  }
  for (const [k, list] of by) {
    const cnt = Array(n).fill(0);
    for (const s of list) if (s.squadOf === k && s.squad != null && s.squad < n) cnt[s.squad]++;
    for (const s of list.sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0))) {
      if (s.squadOf === k && s.squad != null && s.squad < n) continue;
      const i = cnt.indexOf(Math.min(...cnt));
      s.squad = i; s.squadOf = k; cnt[i]++;
    }
  }
}

// bonus k palbě: velitel družstva (Lance Corporal / Corporal) a sergeant čety, kteří jsou schopní boje
export function leadMap(state, theme) {
  const C = RK(theme);
  if (!C) return () => 0;
  const squad = new Set(), plat = new Set();
  for (const s of state.soldiers) {
    if (!able(s) || !s.rank || s.rank >= LT || !s.squadOf) continue;
    if (s.rank >= SGT) plat.add(s.squadOf);
    else squad.add(`${s.squadOf}|${s.squad}`);
  }
  return (s) => !s.squadOf ? 0 : (squad.has(`${s.squadOf}|${s.squad}`) ? C.squadFire || 0 : 0) + (plat.has(s.squadOf) ? C.sergeantFire || 0 : 0);
}

// má skupina (raid, drát) strany f sergeanta nebo výš (ne poručíka)?
export const groupLed = (group, f) => group.some((s) => s.faction === f && s.rank >= SGT && s.rank < LT);

// denní povyšování: vrací počet povýšení (do novin jen číslo)
export function promoteTick(state, theme, story, day, today = null) {
  const C = RK(theme);
  if (!C) return 0;
  story = calmStory(theme, story, day);
  assignSquads(state, theme);
  const slots = C.slots || { 1: 3, 2: 3, 3: 1 }, xpNeed = C.xp || { 1: 20, 2: 50, 3: 110, 4: 200 };
  const minDays = C.minDays ?? 3;
  const plat = new Map(), comp = new Map();
  for (const s of state.soldiers) {
    if (s.status === 'fallen' || !s.unit || s.unit === DEPOT) continue;
    const k = `${s.faction}|${s.unit}`, c = `${s.faction}|${company(s)}`;
    if (!plat.has(k)) plat.set(k, []);
    plat.get(k).push(s);
    if (!comp.has(c)) comp.set(c, []);
    comp.get(c).push(s);
  }
  const score = (s) => (s.xp || 0) + 5 * (s.raids || 0) + 2 * (s.wiring || 0);
  const can = (s, from) => eligibleRole(s) && able(s) && (s.rank || 0) === from && day - (s.enlisted ?? day) >= minDays && (s.xp || 0) >= (xpNeed[from + 1] ?? Infinity) && s.promotedDay !== day;
  // kdo z dané hodnosti v jednotce nedávno padl (jeho nášivky dostane nový)
  const fallenOf = (list, rank) => {
    for (const s of list) { const f = s.fallen?.at(-1); if (f && f.rank === rank && f.day >= day - 2 && !f.stripesTaken) return f; }
    return null;
  };
  let n = 0;
  const promote = (s, to, list) => {
    const old = theme.ranks[s.rank || 0];
    const f = fallenOf(list, to);
    s.rank = to; s.promotedDay = day;
    if (f) f.stripesTaken = true;
    const kind = f && story.promotionStripes ? 'promotionStripes' : 'promotion';
    addEntry(s, day, eventEntry(kind, s, day, theme, story, { oldRank: old, fallen: f?.name || '' }, today));
    n++;
  };
  // rota: Staff Sergeant z nejlepšího Sergeanta
  for (const [, list] of comp) {
    if (list.some((s) => s.promotedDay === day && s.rank === SSGT)) continue;
    const have = list.filter((s) => s.rank === SSGT).length;
    if (have >= (slots[SSGT] ?? 1)) continue;
    const c = list.filter((s) => can(s, SGT)).sort((a, b) => score(b) - score(a))[0];
    if (c) promote(c, SSGT, list);
  }
  // četa: nejvýš jedno povýšení denně, od nejvyšší volné hodnosti
  for (const [, list] of plat) {
    if (list.some((s) => s.promotedDay === day)) continue; // nejvýš jedno povýšení za četu a den (i když tah běží znovu)
    for (const to of [SGT, CPL, LC]) {
      const have = list.filter((s) => s.rank === to).length;
      if (have >= (slots[to] ?? 0)) continue;
      const c = list.filter((s) => can(s, to - 1)).sort((a, b) => score(b) - score(a))[0];
      if (c) { promote(c, to, list); break; }
    }
  }
  // polní patent: četa bez živého poručíka, sergeant a výš s vysokým XP → Second Lieutenant (nejvýš C.commissionMax za den)
  let com = 0;
  for (const [, list] of plat) {
    if (com >= (C.commissionMax ?? 1)) break;
    if (list.some((s) => s.archetype === 'officer')) continue;
    const c = list.filter((s) => eligibleRole(s) && able(s) && s.rank >= SGT && s.rank < LT && (s.xp || 0) >= (C.commissionXp ?? 350) && s.promotedDay !== day).sort((a, b) => score(b) - score(a))[0];
    if (!c) continue;
    c.archetype = 'officer'; c.rank = LT; c.promotedDay = day; c.transferDay = day; c.arc = null; c.pendingRole = null;
    addEntry(c, day, eventEntry(story.commission ? 'commission' : 'promotion', c, day, theme, story, { oldRank: theme.ranks[SGT] }, today));
    n++; com++;
  }
  return n;
}

// muži velitele pro jeho kartu (28. 12., Discord: „no idea who is under me“): Lance Corporal a Corporal své družstvo, Sergeant velitele družstev čety.
// byUnit = Map klíč squadOf → vojáci (předpočítaná v buildRoster); vrací handle
export function menOf(s, byUnit) {
  if (!s.squadOf || !s.rank || s.rank > SGT || s.status === 'fallen') return [];
  const list = (byUnit.get(s.squadOf) || []).filter((o) => o !== s && o.status !== 'fallen');
  return list.filter((o) => (s.rank === SGT ? o.rank === LC || o.rank === CPL : o.squad === s.squad)).sort((a, b) => (b.rank || 0) - (a.rank || 0)).map((o) => o.handle);
}

// popis pro kartu vojáka
export function leadText(s) {
  if (!s.squadOf || !s.rank || s.rank >= LT) return null;
  const sq = ['1st', '2nd', '3rd', '4th'][s.squad] || `${(s.squad || 0) + 1}th`;
  return s.rank === CPL ? `leads the ${sq} Squad` : s.rank === LC ? `second in the ${sq} Squad` : s.rank === SGT ? 'platoon sergeant' : 'company sergeant';
}
