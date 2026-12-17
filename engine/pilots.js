// Role PILOT (17. 11. 2026, schváleno uživatelem): extrémně vzácná, jeden pilot na stranu. Průzkumné letadlo zlepšuje palbu vlastních puškařů
// (letecký pozorovatel vidí příkopy nepřítele) a nad frontou létá. Historicky letěly průzkumné stroje nízko a dostávaly palbu ze země, takže
// pilot má malou denní šanci sestřelení. Podrobnosti a čísla: docs/MECHANICS.md, theme.pilot.
//   state.pilotCall = { mediaId, openedAt, minHours, apps: { userKey: { f, handle } }, ids: [commentId…] }   přihlášky (komentář PILOT pod příspěvkem)
//   state.pilots    = [ { handle, since, variant } | null, … ]                                             pilot strany (index = frakce)
// Pilot je voják s `archetype: 'pilot'` (nikdy se nelosuje, nejde si ho přát ani převelet); `s.prevRole` = role před povýšením na pilota.
import { rngFor } from './rng.js';
import { findCard } from './cards.js';
import { addEntry } from './soldier.js';
import { eventEntry } from './story.js';

const short = (theme, f) => theme.factions[f].name.replace(/^The /, '');
const alive = (s) => s && s.status !== 'fallen';
const find = (state, handle) => state.soldiers.find((s) => s.handle === handle);
// 9. 12. (uživatel): pilot zůstává pilotem až do smrti; místo drží konkrétní voják (id + generace), ne IG jméno (nástupce s týmž jménem dřív
// „držel“ místo po padlém pilotovi dva dny). Vrací vojáka, nebo null, když pilot padl / místo je neplatné.
export function pilotSoldier(state, p) {
  if (!p) return null;
  const s = p.id ? state.soldiers.find((x) => x.id === p.id) : find(state, p.handle);
  if (!alive(s) || s.archetype !== 'pilot') return null;
  if (p.gen != null && (s.generation || 1) !== p.gen) return null;
  if (p.f != null && s.faction !== p.f) return null; // přestoupil k druhé straně
  return s;
}
// uvolní místa, jejichž pilot padl (nebo ho nahradil nástupce); volá se před losem nového pilota
export function clearDeadPilots(state, theme) {
  state.pilots ??= theme.factions.map(() => null);
  state.pilots.forEach((p, f) => { if (p && !pilotSoldier(state, p)) state.pilots[f] = null; });
}

export function openPilotCall(state, { mediaId, openedAt, minHours = 24 }) {
  if (!mediaId) return null;
  if (state.pilotCall?.mediaId === mediaId) return state.pilotCall;
  state.pilotCall = { mediaId, openedAt: openedAt || new Date().toISOString(), minHours, apps: {}, ids: [] };
  return state.pilotCall;
}

// Komentář s hesly PILOT pod příspěvkem náboru: přihláška za stranu vojáka (bot neodpovídá). Vrací true, když se započítala.
export function addPilotApp(state, { commentId, userId, handle, faction, text }) {
  const C = state.pilotCall;
  if (!C || faction == null || !commentId || !/\bpilots?\b/i.test(text || '')) return false;
  if (C.ids.includes(commentId)) return false;
  C.ids.push(commentId);
  const key = String(userId || handle || '').toLowerCase();
  if (!key) return false;
  C.apps[key] ??= { f: faction, handle: handle ? String(handle).toLowerCase() : null };
  return true;
}

const variantOf = (handle) => [...handle].reduce((a, c) => a + c.charCodeAt(0), 0) % 2;

function makePilot(state, s, f, theme, day) {
  s.prevRole = s.archetype;
  s.archetype = 'pilot';
  s.roleWish = null; s.pendingRole = null;
  s.pilotDay = day; // deník: v den losu zápis pilotChosen (engine/soldier.js)
  state.pilots[f] = { handle: s.handle, id: s.id, gen: s.generation || 1, since: day, variant: variantOf(s.handle) };
}
// Ruční návrat pilota na místo (příkaz restorePilot, 9. 12.): sestřelený pilot, kterému stará pravidla vzala roli, je znovu pilotem své strany.
// Raněný leží na lůžku a létat začne po uzdravení. Neprovede se, když má strana jiného živého pilota.
export function restorePilot(state, theme, handle, since = null) {
  clearDeadPilots(state, theme);
  const s = find(state, String(handle || '').toLowerCase());
  if (!alive(s) || state.pilots[s.faction]) return false;
  if (s.archetype !== 'pilot') { s.prevRole = s.archetype; s.archetype = 'pilot'; }
  s.roleWish = null; s.pendingRole = null;
  state.pilots[s.faction] = { handle: s.handle, id: s.id, gen: s.generation || 1, since: since ?? state.day, variant: variantOf(s.handle) };
  if (s.wound && s.wound.sev !== 'light') { s.wound.place = 'bed'; s.wound.bedDay ??= state.day; s.wound.pilot = true; s.pilotDown = s.wound.day; }
  return true;
}

// ranní vyhodnocení přihlášek (dailyTick, před přechodem dne): losuje se mezi přihlášenými živými vojáky strany bez pilota.
export function resolvePilotCall(state, theme, now = null) {
  state.pilots ??= theme.factions.map(() => null);
  clearDeadPilots(state, theme);
  const C = state.pilotCall;
  if (!C) return null;
  const t = now == null ? Date.now() : typeof now === 'number' ? now : Date.parse(now); // 17. 11.: denní tah posílá číslo (Date.now()), Date.parse(číslo) = NaN → lhůta se přeskočila a losovalo se hned
  if (Number.isFinite(Date.parse(C.openedAt)) && t - Date.parse(C.openedAt) < (C.minHours ?? 24) * 3600e3) return null; // přihlášky ještě běží
  state.pilotCall = null;
  const out = [];
  for (let f = 0; f < theme.factions.length; f++) {
    if (state.pilots[f]) continue;
    const pool = Object.values(C.apps).filter((a) => a.f === f).map((a) => find(state, a.handle)).filter((s) => alive(s) && s.faction === f && s.archetype !== 'officer' && s.archetype !== 'tanker');
    if (!pool.length) continue;
    const s = pool[Math.floor(rngFor(theme.id, 'pilot', state.day, f)() * pool.length)];
    makePilot(state, s, f, theme, state.day);
    const text = `${s.name} (@${s.handle}) of the ${short(theme, f)} is the new pilot. Out of ${pool.length} who stepped forward, one will fly. Their riflemen get a better view of the enemy trench. Keep your head down, pilot.`;
    state.news = [...(state.news || []), { day: state.day, kind: 'pilot', h: theme.pilot?.newsHead || 'A pilot takes the air', text }];
    out.push({ f, handle: s.handle, of: pool.length });
  }
  return out;
}

// Automatický nový pilot (29. 11., uživatel): když strana nemá pilota (padl nebo se vrátil na zem) a neběží žádný nábor komentářem,
// los z NOVĚ narukovaných posledních dnů (první generace, živí, ne poručík). Bez nováčků se čeká na další den. Zpráva do novin jako u náboru.
export function autoPilot(state, theme, day) {
  clearDeadPilots(state, theme);
  if (state.pilotCall) return []; // nábor komentářem má přednost
  const out = [];
  for (let f = 0; f < theme.factions.length; f++) {
    if (state.pilots[f]) continue;
    const pool = state.soldiers.filter((x) => x.faction === f && alive(x) && x.status !== 'wounded' && (x.generation || 1) === 1 && x.archetype !== 'officer' && x.archetype !== 'pilot' && x.archetype !== 'tanker' && (x.enlisted ?? -99) >= day - 2);
    if (!pool.length) continue;
    const s = pool[Math.floor(rngFor(theme.id, 'autopilot', day, f)() * pool.length)];
    makePilot(state, s, f, theme, day);
    const text = `${s.name} (@${s.handle}) of the ${short(theme, f)} came up the line as a recruit and drew the sky. The ${short(theme, f)} have a pilot again. Their riflemen get a better view of the enemy trench. Keep your head down, pilot.`;
    state.news = [...(state.news || []), { day, kind: 'pilot', h: theme.pilot?.newsHead || 'A pilot takes the air', text }];
    out.push({ f, handle: s.handle, of: pool.length });
  }
  return out;
}

export const flyable = (theme, weatherId) => !(theme.pilot?.grounded || ['storm', 'fog']).includes(weatherId);

// palba puškařů strany s pilotem v dnešním dni (násobek) – letadlo ve vzduchu
export function pilotFire(state, theme, faction, weatherId) {
  const p = state.pilots?.[faction];
  if (!p || !flyable(theme, weatherId)) return 1;
  if (p.since != null && state.day <= p.since + 1) return 1; // 18. 11. (uživatel): v den losu pilot teprve nastoupil, letadlo létá, ale do boje jde až v další bitvě
  const s = pilotSoldier(state, p);
  return s && s.status !== 'wounded' ? 1 + (theme.pilot?.rifleman ?? 0.12) : 1;
}

// letadlo střílí (29. 11.): jen v letový den a od druhého dne po losu (stejně jako riziko sestřelení); jinak je pilot jen pasažér
export function pilotShoots(state, theme, s, weatherId) {
  if (!flyable(theme, weatherId)) return 0;
  const p = state.pilots?.[s.faction];
  if (p && p.since != null && state.day <= p.since + 1) return 0;
  return 1;
}

// denní vzlet: bouře a mlha pilota drží na zemi; jinak malá šance sestřelení, roste s počtem nepřátelských kulometčíků.
// 9. 12. (uživatel, varianta A): pilot NIKDY nemění roli. Smrt (deathShare) = padlý pilot, místo se uvolní. Kdo pád přežije, leží těžce raněný
// na lůžku v nemocnici, nelétá a po uzdravení létá dál (místo zůstává jeho). Raněný pilot nevzlétá. Vrací pole { f, handle, id, dies }.
export function pilotSortie(state, theme, day, weatherId, fall, wound, story = null) {
  state.pilots ??= theme.factions.map(() => null);
  const out = [];
  const entry = (s, kind, extra = {}) => { if (story?.[kind]) addEntry(s, day, eventEntry(kind, s, day, theme, story, extra)); };
  for (let f = 0; f < theme.factions.length; f++) {
    const p = state.pilots[f];
    if (!p) continue;
    const s = pilotSoldier(state, p);
    if (!s) { state.pilots[f] = null; continue; } // padl (dřív než letěl) / nahrazen nástupcem
    if (s.status !== 'active' || s.wound) continue; // raněný pilot nelétá
    if (!flyable(theme, weatherId)) continue;
    if (p.since != null && day <= p.since + 1) continue; // první den po losu: zatím jen zalétává za linií, žádné riziko sestřelení
    const cfg = theme.pilot || {};
    const mgs = state.soldiers.filter((x) => x.faction === 1 - f && x.archetype === 'machinegunner' && x.status === 'active').length;
    const risk = (cfg.shotDown ?? 0.05) + (cfg.perTenMG ?? 0.01) * Math.floor(mgs / 10);
    const r = rngFor(theme.id, 'sortie', day, f);
    if (r() >= risk) { findCard(state, theme, s, 'pilot', day); continue; } // vrátil se z letu: kartička (engine/cards.js, strop cards.cap.pilot)
    const dies = r() < (cfg.deathShare ?? 0.5);
    const name = s.name, handle = s.handle;
    if (dies) {
      entry(s, 'pilotKilled');
      state.pilots[f] = null;
      fall(s, day, 'pilot');
    } else {
      entry(s, 'pilotCrash');
      wound(s, 'heavy');
      if (s.wound) { s.wound.place = 'bed'; s.wound.bedDay = day; s.wound.pilot = true; } // rovnou do nemocnice (letiště je v týlu)
      s.pilotDown = day;
    }
    const text = dies
      ? `The ${short(theme, f)} plane was hit from the ground and went down in flames behind the lines. ${name} (@${handle}) did not get out. The aviation post is open again.`
      : `The ${short(theme, f)} plane was hit from the ground and crash-landed behind the lines. ${name} (@${handle}) was pulled out alive, badly hurt, and taken to the hospital. The plane is lost, but the pilot will fly again when the doctors allow it.`;
    state.news = [...(state.news || []), { day, kind: 'pilotDown', h: cfg.downHead || 'Plane down', text }];
    state.crashes = [...(state.crashes || []).filter((c) => day - c.day < 3), { f, day }]; // vrak na mapě pár dní
    out.push({ f, handle, id: s.id, dies });
  }
  return out;
}

export function pilotsPublic(state) {
  return (state.pilots || []).map((p) => (p ? { handle: p.handle, variant: p.variant } : null));
}

// Oprava 17. 11. (pokyn uživatele): los pilotů proběhl o den dřív (chyba s časem). Vrátí vybraným pilotům předchozí roli,
// uvolní místa pilotů, smaže zprávy „A pilot takes the air“ z novin daného dne (výjimka z nedotknutelné kroniky na výslovný pokyn)
// a obnoví nábor s přihláškami ze stavu před losem (`call`), aby se losovalo až v dalších novinách. Vrací počet vrácených rolí.
export function undoPilots(state, theme, { day, call } = {}) {
  let n = 0;
  for (const p of state.pilots || []) {
    const s = p && state.soldiers.find((x) => x.handle === p.handle);
    if (s && s.archetype === 'pilot') { s.archetype = s.prevRole || 'rifleman'; delete s.prevRole; n++; }
  }
  state.pilots = theme.factions.map(() => null);
  for (const ch of state.chronicle || []) if (day == null || ch.day === day) ch.blocks = (ch.blocks || []).filter((b) => b.kind !== 'pilot');
  state.news = (state.news || []).filter((x) => x.kind !== 'pilot');
  if (call && !state.pilotCall) state.pilotCall = { ...call, apps: { ...call.apps }, ids: [...(call.ids || [])] };
  return n;
}
