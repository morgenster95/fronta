// Tank na nočním raidu (28. 12.): stejný raid nanečisto s tankem a bez něj, na kopii skutečného stavu. Nic neukládá.   node tools/sim-raid-tank.mjs [běhů=12] [raiderů na stranu=150] [první běh=0]
import { loadTheme, stateFromGit } from './lib.mjs';
import { dailyTick } from '../engine/roster.js';
const { theme, story } = loadTheme(), base = stateFromGit('origin/main'), RUNS = Number(process.argv[2] || 12), N = Number(process.argv[3] || 150), R0 = Number(process.argv[4] || 0);
const A = { bez: [], s: [] }; let bad = 0; const ex = new Map();
for (let r = R0; r < R0 + RUNS; r++) for (const mode of ['bez', 's']) {
  const s = structuredClone(base); for (const x of s.soldiers) x.id = `${x.id}#${r}`; for (const t of s.tanks) for (const c of t.crew || []) if (c?.id) c.id = `${c.id}#${r}`;
  const fit = (f) => s.soldiers.filter((x) => x.faction === f && x.status === 'active' && !x.wound && !['tanker', 'pilot', 'officer'].includes(x.archetype)).sort((a, b) => (a.id < b.id ? -1 : 1)).filter((_, i) => i % 5 === r % 5).slice(0, N);
  const pick = (f) => s.tanks.filter((t) => t.f === f && t.st === 'active')[r % Math.max(1, s.tanks.filter((t) => t.f === f && t.st === 'active').length)];
  s.raid = { ...s.raid, open: { day: s.day, media: 'sim', ids: [0, 1].flatMap((f) => fit(f).map((x) => x.id)), ...(mode === 's' ? { tanks: [0, 1].map((f) => ({ f, id: pick(f)?.id })) } : {}) } };
  const len = new Map(s.soldiers.map((x) => [x.id, x.record.length])), rec = new Set(s.soldiers.map((x) => x.id));
  dailyTick(s, { ...theme, id: `${theme.id}#${r}` }, story);
  const n = s.raid.nights.at(-1).sides, st = s.battle.stats.at(-1).sides;
  A[mode].push([0, 1].flatMap((f) => [n[f].n, n[f].kills, n[f].fell, n[f].hurt, (Object.values(st[f].deaths).filter(Number.isFinite).reduce((a, b) => a + b, 0))]).concat(s.tanks.filter((t) => t.nightDay === s.day - 1 || t.nightDay === s.day).length));
  if (mode === 's') { for (const x of s.soldiers) if (rec.has(x.id)) for (const e of x.record.slice(len.get(x.id))) { if (/[{}]|undefined|NaN/.test(e[1])) { bad++; console.log('BAD', e[1]); } if (x.tank && !ex.has(x.tank.pos) && /raid|night|dark/i.test(e[1])) ex.set(x.tank.pos, `${x.name}: ${e[1]}`); } if (!r) console.log(JSON.stringify((s.chronicle.at(-1).blocks || s.chronicle.at(-1).news || []).filter((b) => /raid/i.test(b.h || '')).map((b) => b.text))); }
}
const m = (a, i) => (a.reduce((x, y) => x + y[i], 0) / a.length).toFixed(1);
for (const k of ['bez', 's']) console.log(k.padEnd(4), ['Heg', 'Con'].map((nm, f) => `${nm}: raiderů ${m(A[k], f * 5)}, zabili ${m(A[k], f * 5 + 1)}, nevrátilo se ${m(A[k], f * 5 + 2)}, raněno ${m(A[k], f * 5 + 3)}, padlých celkem za den ${m(A[k], f * 5 + 4)}`).join(' | '), 'tanků venku', m(A[k], 10));
console.log('chybných textů', bad); for (const v of [...ex.values()].slice(0, 5)) console.log(' -', v);
