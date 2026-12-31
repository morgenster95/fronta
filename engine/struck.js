// Koho voják v tomto životě zasáhl (31. 12., nápad hráče z Discordu): s.struck = [[handle, křestní jméno zasaženého, den, druh, místo]].
// Zapisuje se na konci bojového tahu (místo rány už je podle deníku zasaženého, stejné jako jeho jizva). Co se se zasaženým stalo potom, se neukládá:
// počítá se při exportu ze skutečného stavu (struckPublic). Nástupce začíná s prázdným seznamem (heir() pole nekopíruje). Zásahy z tanku tu nejsou (jizva nese jméno tanku).
import { partFromText } from './parts.js';

const NAMED = /\b(?:in|through|across) (?:the|his|her|their) (?:upper |lower )?(?:head|neck|throat|chest|side|stomach|shoulder|arm|hand|leg|thigh|foot)\b/i;
// místo smrtelné rány jen když ho zápis padlého opravdu jmenuje („The men on either side“ není rána v boku)
export const partOfDeath = (text) => { const m = NAMED.exec(text || ''); return m ? partFromText(m[0]) : null; };
const lifeOn = (q, day) => (q.fallen || []).find((x) => x.day >= day) || null; // padlá generace, která ten den sloužila; null = dnešní voják

// log = [{ by, s, first, part }] z engine/battle.js (wound())
export function noteStruck(state, day, log) {
  const byH = new Map(state.soldiers.map((x) => [x.handle, x]));
  for (const { by, s, first, part } of log) {
    const a = byH.get(by.handle);
    if (!a || a === s) continue;
    const m = (s.marks || []).findLast((q) => q.d === day && q.by === by.handle);
    const dead = s.status === 'fallen' && partOfDeath((s.record || []).findLast((r) => r[0] === day)?.[1]);
    a.struck = [...(a.struck || []), [s.handle, first, day, m?.k || 'shot', dead || m?.p || part]];
  }
}

// Pro kartu: [místo, den, druh, handle, jméno, co s ním je, den smrti]. Stav: k = zabil ho tenhle voják, f = padl později jinak, w = ještě raněný, b = uzdravil se.
export function struckPublic(s, byH) {
  return (s.struck || []).map(([h, first, d, k, part], i, all) => {
    const q = byH.get(h);
    if (!q) return [part, d, k, h, first, 'b'];
    const life = (q.fallen || []).find((x) => x.first === first && x.day >= d) || (q.status === 'fallen' && q.first === first ? { name: q.name, day: q.fallenDay, cause: q.cause } : null);
    if (life) {
      const last = !all.slice(i + 1).some((x) => x[0] === h && x[1] === first);
      return [part, d, k, h, life.name, last && life.cause?.by === s.handle ? 'k' : 'f', life.day];
    }
    const m = q.first === first && (q.marks || []).findLast((x) => x.d === d && x.by === s.handle); // jizva se může později upřesnit z deníku: obě karty musí ukázat totéž
    return [m?.p || part, d, k, h, q.first === first ? q.name : first, q.wound?.day === d ? 'w' : 'b'];
  });
}

// Jednorázově (příkaz backfillStruck): zásahy dnešních životů z jizev zasažených, z jejich deníků („Shot by … (@handle).“) a z příčin smrti. Co se nedá zjistit, se nevymýšlí.
export function backfillStruck(state) {
  const byH = new Map(state.soldiers.map((x) => [x.handle, x])), got = new Map();
  const put = (by, q, d, k, part) => {
    const a = byH.get(by);
    if (!a || a === q || a.faction === q.faction || a.status === 'fallen' || d < a.enlisted || lifeOn(a, d)) return;
    const first = lifeOn(q, d)?.first || q.first, L = got.get(a) || got.set(a, new Map()).get(a), key = `${q.handle}|${first}|${d}`;
    const old = L.get(key);
    if (!old) L.set(key, [q.handle, first, d, k, part || null]); else if (!old[4] && part) old[4] = part;
  };
  for (const q of state.soldiers) {
    for (const m of q.marks || []) if (m.by) put(m.by, q, m.d, m.k, m.p);
    for (const [d, text] of q.record || []) for (const m of String(text).matchAll(/([^.!?]*[.!?]+['"]?\s+[^.!?]*[.!?]+['"]?\s+)?(Shot by|Killed in the night raid by) [^()]*\(@([\w.]+)\)/g)) {
      const dead = (q.fallen || []).some((x) => x.day === d && x.cause?.by === m[3]);
      put(m[3], q, d, m[2] === 'Shot by' ? 'shot' : 'raid', dead ? partOfDeath(m[1]) : partFromText(m[1] || ''));
    }
    for (const f of q.fallen || []) if (f.cause?.by && f.cause.kind === 'shot' && !(got.get(byH.get(f.cause.by)) ? [...got.get(byH.get(f.cause.by)).values()] : []).some((x) => x[0] === q.handle && x[1] === f.first)) put(f.cause.by, q, f.day, 'shot', null);
  }
  let n = 0, hits = 0;
  for (const [a, L] of got) { if (a.struck?.length) continue; a.struck = [...L.values()].sort((x, y) => x[2] - y[2]); n++; hits += a.struck.length; }
  return { soldiers: n, hits };
}
