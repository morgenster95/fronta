// Družstva hráčů („Pals“, NÁVRH 18. 12. 2026, `docs/SQUADS_DESIGN.md`, `docs/MECHANICS.md` 2026-12-19): 2–8 hráčů jedné strany, které spojuje jen název
// a společný deník; bez chatu a bez vlivu na boj. Pole `s.squad` a `s.squadOf` jsou strukturální družstva podle hodnosti (`engine/ranks.js`), tady proto `s.pals`.
// Stav: `state.pals = { next, list: [{ id, name, faction, open, hash?, leader, members: [handle], created, renamed, log: [[den, text]], fallen: [{ name, handle, day }] }], cool: { handle: den } }`.
// Kód pozvánky (zavřené družstvo) se do stavu nikdy neukládá čitelně (repo je veřejné): ve stavu je jen `hash` (sha256 z `id:kód`), kód dostane jen vedoucí
// (vrací ho createPals / setOpen) a ukládá ho do svého soukromého profilu. Všechny funkce vrací { ok, reason? } a nic nevypisují.
import { createHash, randomInt } from 'node:crypto';

export const PALS = { min: 3, maxName: 24, maxMembers: 8, cooldownDays: 3, renameDays: 7, logKeep: 80, wallKeep: 200 };
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // bez 0/O/1/I
const BANNED = ['fuck', 'shit', 'bitch', 'cunt', 'nazi', 'hitler', 'rape', 'nigg', 'fagg', 'retard', 'kill yourself', 'whore', 'slut', 'mudandiron', 'admin', 'moderator'];

const norm = (h) => String(h || '').toLowerCase().replace(/^@/, '');
const sold = (state, handle) => state.soldiers.find((x) => x.handle === norm(handle));
const root = (state) => (state.pals ??= { next: 1, list: [], cool: {} });
export const findPals = (state, id) => (state.pals?.list || []).find((p) => p.id === id) || null;
export const palsOf = (state, handle) => { const s = sold(state, handle); return s?.pals ? findPals(state, s.pals) : null; };
export const hashCode = (id, code) => createHash('sha256').update(`${id}:${String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '')}`).digest('hex');
const newCode = () => Array.from({ length: 10 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('');

// Název: 3–24 znaků, písmena, číslice, mezera, apostrof a pomlčka; žádné vulgarity; unikátní v rámci strany. Vrací { ok, name } nebo { ok: false, reason }.
export function cleanName(state, faction, raw, exceptId = null) {
  const name = String(raw ?? '').replace(/\s+/g, ' ').trim();
  if (name.length < 3 || name.length > PALS.maxName) return { ok: false, reason: 'length' };
  if (!/^[A-Za-z0-9][A-Za-z0-9 '\-]*[A-Za-z0-9.!]?$/.test(name)) return { ok: false, reason: 'chars' };
  const flat = name.toLowerCase().replace(/[^a-z]/g, '');
  if (BANNED.some((w) => flat.includes(w.replace(/[^a-z]/g, '')))) return { ok: false, reason: 'banned' };
  if ((state.pals?.list || []).some((p) => p.faction === faction && p.id !== exceptId && p.name.toLowerCase() === name.toLowerCase())) return { ok: false, reason: 'taken' };
  return { ok: true, name };
}

const logIt = (p, day, text) => { p.log.push([day, text]); if (p.log.length > PALS.logKeep) p.log.splice(0, p.log.length - PALS.logKeep); };
const coolLeft = (state, handle) => Math.max(0, PALS.cooldownDays - (state.day - (state.pals?.cool?.[norm(handle)] ?? -99)));

// Založení: voják musí existovat a nesmí být v jiném družstvu ani mít čerstvý odchod. open = veřejné (vstup ze seznamu), jinak zavřené (vstup kódem).
export function createPals(state, handle, rawName, { open = true } = {}) {
  const s = sold(state, handle);
  if (!s) return { ok: false, reason: 'nosoldier' };
  if (s.pals) return { ok: false, reason: 'already' };
  if (coolLeft(state, handle) > 0) return { ok: false, reason: 'cooldown', days: coolLeft(state, handle) };
  const n = cleanName(state, s.faction, rawName);
  if (!n.ok) return n;
  const r = root(state);
  const p = { id: `p${r.next++}`, name: n.name, faction: s.faction, open: !!open, leader: s.handle, members: [s.handle], created: state.day, renamed: state.day, log: [], fallen: [] };
  let code = null;
  if (!p.open) { code = newCode(); p.hash = hashCode(p.id, code); }
  logIt(p, state.day, `${s.name} started ${p.name}.`);
  r.list.push(p); s.pals = p.id;
  return { ok: true, pals: p, code };
}

// Vstup: otevřené družstvo podle id, zavřené podle kódu (id + kód). Stejná strana, volné místo (max 8), po odchodu 3 dny čekání.
export function joinPals(state, handle, { id, code = null } = {}) {
  const s = sold(state, handle), p = findPals(state, id);
  if (!s) return { ok: false, reason: 'nosoldier' };
  if (!p) return { ok: false, reason: 'nopals' };
  if (s.pals) return { ok: false, reason: 'already' };
  if (p.faction !== s.faction) return { ok: false, reason: 'faction' };
  if (coolLeft(state, handle) > 0) return { ok: false, reason: 'cooldown', days: coolLeft(state, handle) };
  if (!p.open && hashCode(p.id, code) !== p.hash) return { ok: false, reason: 'code' };
  if (p.members.length >= PALS.maxMembers) return { ok: false, reason: 'full' };
  p.members.push(s.handle); s.pals = p.id;
  logIt(p, state.day, `${s.name} joined ${p.name}.`);
  return { ok: true, pals: p };
}

function drop(state, s, p, text, cool = true) {
  p.members = p.members.filter((h) => h !== s.handle);
  delete s.pals;
  if (cool) root(state).cool[s.handle] = state.day;
  if (!p.members.length) { root(state).list = root(state).list.filter((q) => q !== p); return; } // prázdné družstvo zaniká
  if (p.leader === s.handle) { p.leader = p.members[0]; const nl = sold(state, p.leader); logIt(p, state.day, `${nl?.name || p.leader} took command of ${p.name}.`); }
  if (text) logIt(p, state.day, text);
}

export function leavePals(state, handle) {
  const s = sold(state, handle), p = s?.pals ? findPals(state, s.pals) : null;
  if (!p) return { ok: false, reason: 'notin' };
  drop(state, s, p, `${s.name} left ${p.name}.`);
  return { ok: true };
}

// Hráč přešel k druhé straně (switchFaction): z družstva odchází bez čekací lhůty a bez řádku do deníku o „odchodu“ (jen neutrální zápis).
export function leaveForSwitch(state, handle) {
  const s = sold(state, handle), p = s?.pals ? findPals(state, s.pals) : null;
  if (!p) return false;
  drop(state, s, p, `${s.name} moved to the other side and left ${p.name}.`, false);
  return true;
}

const asLeader = (state, leaderHandle) => { const s = sold(state, leaderHandle), p = s?.pals ? findPals(state, s.pals) : null; return !p ? { ok: false, reason: 'notin' } : p.leader !== s.handle ? { ok: false, reason: 'notleader' } : { ok: true, s, p }; };

export function kickPals(state, leaderHandle, targetHandle) {
  const L = asLeader(state, leaderHandle); if (!L.ok) return L;
  const t = sold(state, targetHandle);
  if (!t || t.pals !== L.p.id || t.handle === L.s.handle) return { ok: false, reason: 'notmember' };
  drop(state, t, L.p, `${t.name} was sent out of ${L.p.name}.`);
  return { ok: true };
}

export function passLead(state, leaderHandle, targetHandle) {
  const L = asLeader(state, leaderHandle); if (!L.ok) return L;
  const t = sold(state, targetHandle);
  if (!t || t.pals !== L.p.id || t.handle === L.s.handle) return { ok: false, reason: 'notmember' };
  L.p.leader = t.handle; logIt(L.p, state.day, `${t.name} took command of ${L.p.name}.`);
  return { ok: true };
}

// Přepnutí otevřené/zavřené. Zavření vytvoří NOVÝ kód (vrací se jen vedoucímu), otevření kód zruší.
export function setOpen(state, leaderHandle, open) {
  const L = asLeader(state, leaderHandle); if (!L.ok) return L;
  const p = L.p; p.open = !!open;
  let code = null;
  if (p.open) delete p.hash; else { code = newCode(); p.hash = hashCode(p.id, code); }
  return { ok: true, code };
}

export function renamePals(state, leaderHandle, rawName) {
  const L = asLeader(state, leaderHandle); if (!L.ok) return L;
  if (state.day - L.p.renamed < PALS.renameDays) return { ok: false, reason: 'cooldown', days: PALS.renameDays - (state.day - L.p.renamed) };
  const n = cleanName(state, L.p.faction, rawName, L.p.id); if (!n.ok) return n;
  logIt(L.p, state.day, `${L.p.name} is now called ${n.name}.`);
  L.p.name = n.name; L.p.renamed = state.day;
  return { ok: true, pals: L.p };
}

// Zeď padlých: když člen padne (voják je ještě v „fallen“, než přijde nástupce), zapíše se jméno na zeď a řádek do deníku družstva. Nástupce `pals` dědí (soldier.js heir).
export function palsFallen(state, dead, day) {
  const p = dead?.pals ? findPals(state, dead.pals) : null;
  if (!p) return false;
  (p.fallen ||= []).push({ name: dead.name, handle: dead.handle, day });
  if (p.fallen.length > PALS.wallKeep) p.fallen.splice(0, p.fallen.length - PALS.wallKeep);
  logIt(p, day, `${dead.name} fell. The name goes on the wall.`);
  return true;
}

// Veřejný výpis pro web a sdílecí kartu: bez kódu a bez hashe.
export const publicPals = (p) => ({ id: p.id, name: p.name, faction: p.faction, open: p.open, leader: p.leader, members: [...p.members], created: p.created, log: p.log.slice(-20), fallen: (p.fallen || []).slice(-40) });
