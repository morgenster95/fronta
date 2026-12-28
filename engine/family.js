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

// ====== RODOKMEN (28. 12., web/src/family-tree.js) ==========================================================================
// Kým byl každý padlý DNEŠNÍMU vojákovi. Jde se po uložených vztazích od dneška zpět; poloha = [a, b]: a kroků ode mě ke společnému předkovi, b od něj dolů.
// `a` nikdy neklesá a otec / děd (b = 0) vyjde pro každou úroveň nejvýš jednou, takže nikdo nemůže mít dva otce. Nic se nedomýšlí a nic se neukládá.
//   lives = [{ relation }] od zakladatele po dnešního; relation[i] = kým byl (i−1) pro i.  Vrací [{ i, up (o kolik generací výš), kin }]
const up1 = ([a, b]) => (b ? [a, b - 1] : [a + 1, 0]);
const bro1 = ([a, b]) => (b ? [a, b] : [a + 1, 1]);
const kinName = ([a, b]) => {
  const up = a - b;
  if (up >= 3) return 'elder kin'; // jen staré rody z doby, kdy se vztah losoval bez pravidel
  return [[null, 'brother', 'cousin'], ['father', 'uncle', "father's cousin"], ['grandfather', 'great-uncle', "grandfather's cousin"]][up][b];
};
export function familyTree(lives) {
  let p = [0, 0];
  const out = [{ i: lives.length - 1, up: 0, kin: null }];
  for (let i = lives.length - 1; i > 0; i--) {
    const r = lives[i].relation;
    if (BRO.has(r)) p = bro1(p);
    else if (r === 'father') p = up1(p);
    else if (r === 'uncle') p = bro1(up1(p));
    else { const q = bro1(up1(p)); p = [q[0], q[1] + 1]; } // bratranec (i starší zápisy bez vztahu)
    out.push({ i: i - 1, up: p[0] - p[1], kin: kinName(p) });
  }
  return out.reverse();
}
