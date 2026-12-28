// Družstva hráčů („Pals“, NÁVRH 18. 12. 2026, `docs/SQUADS_DESIGN.md`, `docs/MECHANICS.md` 2026-12-19): 2–8 hráčů jedné strany, které spojuje jen název
// a společný deník; bez chatu a bez vlivu na boj. Pole `s.squad` a `s.squadOf` jsou strukturální družstva podle hodnosti (`engine/ranks.js`), tady proto `s.pals`.
// Stav: `state.pals = { next, list: [{ id, name, faction, open, leader, members: [handle], invites: { handle: den }, created, renamed, log: [[den, text]], fallen: [{ name, handle, day }] }], cool: { handle: den } }`.
// Zavřené družstvo = vstup jen na pozvánku: vedoucí napíše jméno kamaráda (`invitePals`), ten pozvánku uvidí na své kartě a přijme ji (`joinPals`) nebo odmítne (`declinePals`);
// pozvánka platí 7 dní. Žádný tajný kód (všechna jména na frontě jsou veřejná). Všechny funkce vrací { ok, reason? } a nic nevypisují.
export const PALS = { min: 3, maxName: 24, maxMembers: 8, cooldownDays: 0, renameDays: 7, inviteDays: 7, maxInvites: 8, logKeep: 80, wallKeep: 200 };
const BANNED = ['fuck', 'shit', 'bitch', 'cunt', 'nazi', 'hitler', 'rape', 'nigg', 'fagg', 'retard', 'kill yourself', 'whore', 'slut', 'mudandiron', 'admin', 'moderator'];

const norm = (h) => String(h || '').toLowerCase().replace(/^@/, '');
const sold = (state, handle) => state.soldiers.find((x) => x.handle === norm(handle));
const root = (state) => (state.pals ??= { next: 1, list: [], cool: {} });
export const findPals = (state, id) => (state.pals?.list || []).find((p) => p.id === id) || null;
export const palsOf = (state, handle) => { const s = sold(state, handle); return s?.pals ? findPals(state, s.pals) : null; };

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

// Založení: voják musí existovat a nesmí být v jiném družstvu ani mít čerstvý odchod. open = veřejné (vstup ze seznamu), jinak zavřené (vstup jen na pozvánku).
// Znak družstva (21. 12.): motiv (52 ikon, web/public/assets/pals/icons) + barva pole (8), uloženo jako „motiv-barva“; hráč si vybere při založení, velitel může změnit
export const EMBLEM_MOTIFS = 'anchor anvil bat bayonet bear bell binoculars boar bolt bugle bull bulldog cog compass crown dagger eagle flame fox hammer hawk helmet horse horseshoe key lantern lion moon mountain oak owl pickaxe plane ram raven rifles rooster sheaf shovels skull snake stag star sun sword tank tower wasp wheel wildcat windmill wire wolf'.split(' ');
export const EMBLEM_FIELDS = ['bone', 'steel', 'olive', 'rust', 'blood', 'dusk', 'sand', 'khaki'];
export const cleanEmblem = (e) => { const [m, f] = String(e || '').split('-'); return EMBLEM_MOTIFS.includes(m) && EMBLEM_FIELDS.includes(f) ? `${m}-${f}` : null; };
export const defaultEmblem = (id) => { let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return `${EMBLEM_MOTIFS[h % EMBLEM_MOTIFS.length]}-${EMBLEM_FIELDS[(h >> 7) % EMBLEM_FIELDS.length]}`; };

export function createPals(state, handle, rawName, { open = true, emblem = null } = {}) {
  const s = sold(state, handle);
  if (!s) return { ok: false, reason: 'nosoldier' };
  if (s.pals) return { ok: false, reason: 'already' };
  if (coolLeft(state, handle) > 0) return { ok: false, reason: 'cooldown', days: coolLeft(state, handle) };
  const n = cleanName(state, s.faction, rawName);
  if (!n.ok) return n;
  const r = root(state);
  const p = { id: `p${r.next++}`, name: n.name, faction: s.faction, open: !!open, leader: s.handle, members: [s.handle], invites: {}, created: state.day, renamed: state.day, log: [], fallen: [] };
  p.emblem = cleanEmblem(emblem) || defaultEmblem(p.id);
  logIt(p, state.day, `${s.name} started ${p.name}.`);
  r.list.push(p); s.pals = p.id;
  return { ok: true, pals: p };
}

// Velitel změní znak družstva (kdykoli, bez lhůty).
export function emblemPals(state, handle, raw) {
  const s = sold(state, handle), p = s?.pals ? root(state).list.find((x) => x.id === s.pals) : null;
  if (!p) return { ok: false, reason: 'notin' };
  if (p.leader !== s.handle) return { ok: false, reason: 'notleader' };
  const e = cleanEmblem(raw); if (!e) return { ok: false, reason: 'format' };
  p.emblem = e; logIt(p, state.day, `${s.name} gave ${p.name} a new badge.`);
  return { ok: true, pals: p };
}

// Platné pozvánky družstva (starší než inviteDays dní propadly).
export const activeInvites = (p, day) => Object.entries(p.invites || {}).filter(([, d]) => day - d < PALS.inviteDays).map(([h]) => h);
const clearInvites = (state, handle) => { for (const q of state.pals?.list || []) if (q.invites) delete q.invites[handle]; };

// Vedoucí pozve kamaráda ze stejné strany, který ještě není v družstvu (jméno jako na Instagramu).
export function invitePals(state, leaderHandle, targetHandle) {
  const L = asLeader(state, leaderHandle); if (!L.ok) return L;
  const t = sold(state, targetHandle);
  if (!t) return { ok: false, reason: 'nosoldier' };
  if (t.faction !== L.p.faction) return { ok: false, reason: 'faction' };
  if (t.pals) return { ok: false, reason: 'already' };
  if (L.p.members.length >= PALS.maxMembers) return { ok: false, reason: 'full' };
  const act = activeInvites(L.p, state.day);
  if (act.includes(t.handle)) return { ok: false, reason: 'invited' };
  if (act.length >= PALS.maxInvites) return { ok: false, reason: 'toomany' };
  (L.p.invites ||= {})[t.handle] = state.day;
  logIt(L.p, state.day, `${L.s.name} invited ${t.name}.`);
  return { ok: true };
}

// Odmítnutí pozvánky (nic se nezapisuje do deníku, jen pozvánka zmizí).
export function declinePals(state, handle, id) {
  const p = findPals(state, id), h = norm(handle);
  if (!p?.invites?.[h]) return { ok: false, reason: 'noinvite' };
  delete p.invites[h];
  return { ok: true };
}

// Vstup: otevřené družstvo podle id, zavřené jen s platnou pozvánkou. Stejná strana, volné místo (max 8), po odchodu 3 dny čekání.
export function joinPals(state, handle, { id } = {}) {
  const s = sold(state, handle), p = findPals(state, id);
  if (!s) return { ok: false, reason: 'nosoldier' };
  if (!p) return { ok: false, reason: 'nopals' };
  if (s.pals) return { ok: false, reason: 'already' };
  if (p.faction !== s.faction) return { ok: false, reason: 'faction' };
  if (coolLeft(state, handle) > 0) return { ok: false, reason: 'cooldown', days: coolLeft(state, handle) };
  if (!p.open && !activeInvites(p, state.day).includes(s.handle)) return { ok: false, reason: 'noinvite' };
  if (p.members.length >= PALS.maxMembers) return { ok: false, reason: 'full' };
  p.members.push(s.handle); s.pals = p.id; clearInvites(state, s.handle);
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

// Přepnutí otevřené (vstup z veřejného seznamu) / zavřené (jen na pozvánku).
export function setOpen(state, leaderHandle, open) {
  const L = asLeader(state, leaderHandle); if (!L.ok) return L;
  L.p.open = !!open;
  return { ok: true };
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

// Nástupce převzal místo padlého: dopíše se k řádku o jeho smrti.
export function palsHeir(state, s) {
  const p = s?.pals ? findPals(state, s.pals) : null, last = p?.log.at(-1);
  if (last) last[1] += ` ${s.name} took the place in the squad.`;
}

// Veřejný výpis pro web a sdílecí kartu (včetně platných pozvánek podle jmen: jména na frontě jsou veřejná).
export const publicPals = (p, day = 0) => ({ id: p.id, name: p.name, faction: p.faction, open: p.open, leader: p.leader, emblem: p.emblem || defaultEmblem(p.id), members: [...p.members], invites: activeInvites(p, day), created: p.created, renamed: p.renamed, log: p.log.slice(-20), fallen: (p.fallen || []).slice(-40) });

// Příkaz z webu (profil `palsCmd`, 19. 12.): „op|arg1|arg2:den“: create|Název|open (nebo closed), join|id, invite|handle, decline|id, kick|handle, lead|handle,
// open|1 (0 = zavřít), rename|Nový název, leave. Platí jen den, který právě běží, nebo včerejšek; vyřídí se jednou. Vrací { op, ok, reason?, days? }.
export function runCmd(state, handle, cmd) {
  const m = String(cmd || '').match(/^([a-z]+)((?:\|[^|:]*)*):([0-9]{1,5})$/);
  if (!m) return { op: '?', ok: false, reason: 'format' };
  const [, op, rest, dayS] = m, a = rest.split('|').slice(1), d = Number(dayS);
  if (d !== state.day && d !== state.day - 1) return { op, ok: false, reason: 'stale' };
  const r = op === 'create' ? createPals(state, handle, a[0], { open: String(a[1] || '').split('.')[0] !== 'closed', emblem: String(a[1] || '').split('.')[1] })
    : op === 'emblem' ? emblemPals(state, handle, a[0])
    : op === 'join' ? joinPals(state, handle, { id: a[0] })
    : op === 'invite' ? invitePals(state, handle, a[0])
    : op === 'decline' ? declinePals(state, handle, a[0])
    : op === 'leave' ? leavePals(state, handle)
    : op === 'kick' ? kickPals(state, handle, a[0])
    : op === 'lead' ? passLead(state, handle, a[0])
    : op === 'open' ? setOpen(state, handle, a[0] !== '0')
    : op === 'rename' ? renamePals(state, handle, a[0])
    : { ok: false, reason: 'op' };
  return { op, ok: !!r.ok, reason: r.reason, days: r.days };
}
