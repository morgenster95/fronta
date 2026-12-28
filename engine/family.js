// Příbuzní v rodu (28. 12., uživatel: „ověřit logiku rodinných stromů, ať to má posloupnost“).
// relation = kým byl padlý předchůdce pro nástupce („his uncle X never came home“). Dřív náhodně 1 z 5, takže v rodu mohlo být
// i sedm otců po sobě. Teď se vybírá podle toho, co už v rodu je: hlavně bratři a bratranci, o generaci níž nejvýš jednou (válka trvá týdny, víc generací na frontě by nedávalo smysl).
// Beze stavu: počítá jen s tím, co je uložené v `s.fallen[].relation` a `s.relation`.

// nástupce je pro předchůdce:
export const INVERSE = { brother: 'brother', 'older brother': 'younger brother', father: 'son', uncle: 'nephew', cousin: 'cousin' };
export const RULES = { brothers: 6, down: 1 }; // nejvýš 6 bratrů v řadě, 1 generace dolů (otec → syn nebo strýc → synovec)
const DOWN = new Set(['father', 'uncle']), BRO = new Set(['brother', 'older brother']);

// rel = vztahy dosavadních nástupců v pořadí (bez zakladatele), prev = padlý (kvůli povolání: chlapec není otec)
export function relationWeights(rel, prev = null) {
  const down = rel.filter((r) => DOWN.has(r)).length;
  let run = 1; for (let i = rel.length - 1; i >= 0 && BRO.has(rel[i]); i--) run++;
  const young = /boy|apprentice|student|pupil/i.test(prev?.bg?.trade || '');
  const bro = run < RULES.brothers ? 30 : 0;
  return [['brother', bro], ['older brother', bro], ['cousin', 26], ['uncle', down < RULES.down ? 9 : 0], ['father', down < RULES.down && !young ? 5 : 0]];
}
export function pickRelation(rand, rel, prev = null) {
  const w = relationWeights(rel, prev);
  let k = rand() * w.reduce((a, [, x]) => a + x, 0);
  for (const [r, x] of w) if ((k -= x) < 0) return r;
  return 'cousin';
}
