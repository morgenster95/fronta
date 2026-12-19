// Družstva hráčů („Pals“, NÁVRH 18. 12. 2026, `docs/SQUADS_DESIGN.md`, `docs/MECHANICS.md` 2026-12-19): 2–8 hráčů jedné strany, které spojuje jen název
// a společný deník; bez chatu a bez vlivu na boj. Pole `s.squad` a `s.squadOf` jsou strukturální družstva podle hodnosti (`engine/ranks.js`), tady proto `s.pals`.
// Stav: `state.pals = { next, list: [{ id, name, faction, open, hash?, leader, members: [handle], created, renamed, log: [[den, text]], fallen: [{ name, handle, day }] }], cool: { handle: den } }`.
// Kód pozvánky (zavřené družstvo) se do stavu nikdy neukládá čitelně (repo je veřejné): ve stavu je jen `hash` (sha256 z `id:kód`), kód dostane jen vedoucí
// (vrací ho createPals / setOpen) a ukládá ho do svého soukromého profilu. Všechny funkce vrací { ok, reason? } a nic nevypisují.
// Žádné `node:crypto`: modul běží i v prohlížeči (zkoušení na kartě), proto vlastní sync sha256 a náhoda z globalThis.crypto.
const K256 = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
function sha256(str) {
  const b = new TextEncoder().encode(str), l = b.length, n = (((l + 9 + 63) >> 6) << 6), m = new Uint8Array(n);
  m.set(b); m[l] = 0x80; const dv = new DataView(m.buffer); dv.setUint32(n - 4, (l * 8) >>> 0); dv.setUint32(n - 8, Math.floor((l * 8) / 4294967296));
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19], w = new Uint32Array(64), r = (x, k) => (x >>> k) | (x << (32 - k));
  for (let o = 0; o < n; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) { const a = r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3), c = r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10); w[i] = (w[i - 16] + a + w[i - 7] + c) | 0; }
    let [a, b2, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K256[i] + w[i]) | 0, t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b2) ^ (a & c) ^ (b2 & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b2; b2 = a; a = (t1 + t2) | 0;
    }
    [a, b2, c, d, e, f, g, h].forEach((v, i) => { H[i] = (H[i] + v) | 0; });
  }
  return H.map((v) => (v >>> 0).toString(16).padStart(8, '0')).join('');
}

export const PALS = { min: 3, maxName: 24, maxMembers: 8, cooldownDays: 3, renameDays: 7, logKeep: 80, wallKeep: 200 };
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // bez 0/O/1/I
const BANNED = ['fuck', 'shit', 'bitch', 'cunt', 'nazi', 'hitler', 'rape', 'nigg', 'fagg', 'retard', 'kill yourself', 'whore', 'slut', 'mudandiron', 'admin', 'moderator'];

const norm = (h) => String(h || '').toLowerCase().replace(/^@/, '');
const sold = (state, handle) => state.soldiers.find((x) => x.handle === norm(handle));
const root = (state) => (state.pals ??= { next: 1, list: [], cool: {} });
export const findPals = (state, id) => (state.pals?.list || []).find((p) => p.id === id) || null;
export const palsOf = (state, handle) => { const s = sold(state, handle); return s?.pals ? findPals(state, s.pals) : null; };
export const hashCode = (id, code) => sha256(`${id}:${String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '')}`);
// Pozvánka pro hráče = „P3-ABCDE12345“ (id družstva + kód); joinPals ji přijme celou v poli `code` spolu s `id`, nebo ji rozloží parseInvite.
export const inviteOf = (id, code) => `${id.toUpperCase()}-${code}`;
export const parseInvite = (str) => { const m = String(str || '').trim().toUpperCase().match(/^(P[0-9]{1,6})[- ]?([A-Z0-9]{10})$/); return m ? { id: m[1].toLowerCase(), code: m[2] } : null; };
const newCode = () => Array.from(globalThis.crypto.getRandomValues(new Uint8Array(10)), (v) => CODE_ALPHABET[v & 31]).join(''); // 32 znaků = rovnoměrně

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
  return { ok: true, pals: p, code, invite: code ? inviteOf(p.id, code) : null };
}

// Vstup: otevřené družstvo podle id, zavřené podle kódu (id + kód). Stejná strana, volné místo (max 8), po odchodu 3 dny čekání.
export function joinPals(state, handle, { id, code = null } = {}) {
  if (!id) { const inv = parseInvite(code); if (!inv) return { ok: false, reason: 'code' }; id = inv.id; code = inv.code; }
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
  return { ok: true, code, invite: code ? inviteOf(p.id, code) : null };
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

// Příkaz z webu (profil `palsCmd`, 19. 12.): „op|arg1|arg2:den“, např. create|Iron Pals|open:42, create|Iron Pals|closed:42, join|p3|:42 (otevřené), join|invite|P3-ABCDE12345:42,
// kick|handle:42, lead|handle:42, open|1:42 (0 = zavřít), rename|Nový název:42, leave:42. Platí jen den, který právě běží, nebo včerejšek; vyřídí se jednou.
// Vrací { op, ok, reason?, invite? }; v deníku vojáka ani ve veřejném stavu po tom nezůstane nic kromě samotného družstva.
export function runCmd(state, handle, cmd) {
  const m = String(cmd || '').match(/^([a-z]+)((?:\|[^|:]*)*):([0-9]{1,5})$/);
  if (!m) return { op: '?', ok: false, reason: 'format' };
  const [, op, rest, dayS] = m, a = rest.split('|').slice(1), d = Number(dayS);
  if (d !== state.day && d !== state.day - 1) return { op, ok: false, reason: 'stale' };
  const r = op === 'create' ? createPals(state, handle, a[0], { open: a[1] !== 'closed' })
    : op === 'join' ? (a[0] === 'invite' ? joinPals(state, handle, { code: a[1] }) : joinPals(state, handle, { id: a[0] }))
    : op === 'leave' ? leavePals(state, handle)
    : op === 'kick' ? kickPals(state, handle, a[0])
    : op === 'lead' ? passLead(state, handle, a[0])
    : op === 'open' ? setOpen(state, handle, a[0] !== '0')
    : op === 'rename' ? renamePals(state, handle, a[0])
    : { ok: false, reason: 'op' };
  return { op, ok: !!r.ok, reason: r.reason, days: r.days, invite: r.invite || null };
}
