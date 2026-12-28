// Hráč si na Instagramu změnil jméno (28. 12.): voják, deník, stužky, pes, družstvo i zásluhy zůstanou, změní se jen handle.
// Komentáře se párují podle čísla účtu (s.id), proto fungují i s novým jménem. Přepíše se každé místo ve stavu, kde je handle celou hodnotou
// nebo klíčem (družstvo, posádka tanku, jizvy, „kdo zabil“, soupeř…). Psaný text (deníky, kronika) zůstává, jak byl.
// Staré odkazy ?s=staré_jméno vede web na nové přes state.renamed. Účet na webu (Firestore claims) přepisuje ingest/poll-comments.mjs.
const KEEP = new Set(['record', 'chronicle', 'commandsDone', 'renamed']);
export const cleanHandle = (h) => String(h || '').trim().toLowerCase().replace(/^@/, '');
export function renameHandle(state, from, to) {
  const a = cleanHandle(from), b = cleanHandle(to), s = state.soldiers.find((x) => x.handle === a);
  if (!s) return { ok: false, reason: 'nosoldier' };
  if (!/^[a-z0-9._]{1,30}$/.test(b) || a === b) return { ok: false, reason: 'format' };
  if (state.soldiers.some((x) => x.handle === b)) return { ok: false, reason: 'taken' };
  let n = 0;
  const walk = (v) => {
    for (const k of Object.keys(v)) {
      if (KEEP.has(k)) continue;
      if (v[k] === a) { v[k] = b; n++; } else if (v[k] && typeof v[k] === 'object') walk(v[k]);
      if (k === a && !Array.isArray(v)) { v[b] = v[a]; delete v[a]; n++; }
    }
  };
  walk(state);
  const R = (state.renamed ??= {}); for (const k of Object.keys(R)) if (R[k] === a) R[k] = b;
  R[a] = b; delete R[b];
  return { ok: true, soldier: s, places: n };
}
