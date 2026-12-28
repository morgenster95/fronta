// Kontrola deníků všech zúčastněných proti skutečnosti (engine/diary-audit.js) na kopii dnešního stavu: raid (obou stran i jednostranný, s tankem), drát, běžné dny. Nic neukládá.
//   node tools/audit-diaries.mjs [první=0] [dní=3] [ukázek=2] [sample]
import { loadTheme, stateFromGit } from './lib.mjs';
import { dailyTick, applyComment } from '../engine/roster.js';
import { openRaid } from '../engine/nightraid.js';
import { openGas } from '../engine/gas.js';
import { openWiring } from '../engine/wiring.js';
import { auditDiaries } from '../engine/diary-audit.js';
const { theme, story } = loadTheme(), [R0, DAYS, SHOW] = [2, 3, 4].map((i, k) => Number(process.argv[i] ?? [0, 3, 2][k]));
const s = stateFromGit('origin/main'), T = { ...theme, id: `${theme.id}#a${R0}` }, sum = new Map(); let n = 0, wounds = 0, tanksLost = 0, planes = 0;
if (process.env.STRESS) { // vzácné události natvrdo: každý den sestřelený pilot, tanky se ničí často
  T.pilot = { ...theme.pilot, shotDown: 1 }; T.tanks = structuredClone(theme.tanks); for (const k of Object.values(T.tanks.kinds)) { k.pHit = 0.8; k.sapperHit = 0.9; k.pClose = 1; k.pTank = 0.6; k.immuneDays = 0; }
}
for (let d = 0; d < DAYS; d++) {
  const mode = ['oba', 0, 1, 'klid'][(d + R0) % 4];
  if (mode !== 'klid') {
    openRaid(s, 'sim', s.day, mode === 'oba' ? null : { attacker: mode });
    const say = (x, text) => applyComment(s, { id: `a-${d}-${x.id}`, userId: x.id, username: x.handle, text, mediaId: 'sim' }, theme, story, null);
    const fit = s.soldiers.filter((x) => x.status === 'active' && !x.wound && !['tanker', 'pilot'].includes(x.archetype)).filter((_, i) => i % 7 === (d + R0) % 7);
    for (const f of [0, 1]) for (const x of fit.filter((q) => q.faction === f).slice(0, 170)) say(x, mode === 'oba' || mode === f ? 'RAID' : 'DEFEND');
    for (const f of [0, 1]) for (const x of s.soldiers.filter((q) => q.faction === f && q.archetype === 'tanker' && q.tank?.pos === 'commander' && q.status === 'active' && !q.wound)) say(x, 'TANK');
  }
  if (d % 2) { // plyn a drátaři (vlastní vlákna komentářů)
    openGas(s, 'simgas', s.day); openWiring(s, 'simwire', s.day);
    const fit = s.soldiers.filter((x) => x.status === 'active' && !x.wound && !['tanker', 'pilot'].includes(x.archetype));
    const c = (x, text, mediaId) => applyComment(s, { id: `${mediaId}-${d}-${x.id}`, userId: x.id, username: x.handle, text, mediaId }, theme, story, null);
    fit.filter((_, i) => i % 3 === 0).forEach((x) => c(x, 'MASK', 'simgas')); fit.filter((_, i) => i % 31 === 0).forEach((x) => c(x, 'WIRE', 'simwire'));
  }
  const before = new Map(s.soldiers.map((x) => [x.handle, { name: x.name, first: x.first, family: x.family, role: x.archetype, len: x.record.length }])), facts = [];
  dailyTick(s, T, story, { facts });
  const bad = auditDiaries(s, facts, before, s.day, story); tanksLost += facts.filter((f) => f.k === 'tank').length; planes += s.crashes?.filter((c) => c.day === s.day).length || 0;
  wounds += facts.filter((f) => f.k === 'wound').length; n += bad.length;
  for (const b of bad) (sum.get(b.rule) || sum.set(b.rule, []).get(b.rule)).push(`[${mode}] ${b.text}`);
  if (process.argv[5]) { const hs = [...new Set(facts.filter((f) => f.k === 'wound' && f.w.by).map((f) => f.h))]; const care = facts.filter((f) => f.k === 'care' && f.first); for (let i = 0; i < 5; i++) { const c = care[Math.floor((i + 0.5) * care.length / 5)]; const t = (q) => s.soldiers.find((x) => x.handle === q)?.record.slice(before.get(q)?.len ?? 0).map((e) => e[1]).join(' '); console.log(`--- péče ${c.sev} ${c.place} ${c.part}${c.gas ? ' plyn' : ''}\n  MEDIK ${t(c.medic)}\n  RANĚNÝ ${t(c.h)}`); }
    for (let i = 0; i < 6; i++) { const h = hs[Math.floor((i + 0.5) * hs.length / 6)], w = facts.find((f) => f.k === 'wound' && f.h === h), t = (q) => s.soldiers.find((x) => x.handle === q)?.record.slice(before.get(q)?.len ?? 0).map((e) => e[1]).join(' '); console.log(`--- ${w.sev} ${JSON.stringify({ r: w.w.raid, b: w.w.back })}\n  A(${w.w.by.role}) ${t(w.w.by.handle)}\n  V ${t(h)}`); } }
}
console.log(JSON.stringify({ R0, DAYS, wounds, tanksLost, planes, rozporu: n }));
for (const [k, v] of [...sum].sort((a, b) => b[1].length - a[1].length)) { console.log(`${v.length}× ${k}`); for (const x of v.filter((_, i) => i % Math.ceil(v.length / SHOW) === 0).slice(0, SHOW)) console.log(`     ${x.slice(0, 620)}`); }
