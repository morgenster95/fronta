// Tank na nočním raidu (28. 12.): přihlášky skutečnými komentáři (RAID, TANK, DEFEND) na kopii stavu, pak denní tah; stejný raid s tankem a bez něj + kontroly pravidel. Nic neukládá.
//   node tools/sim-raid-tank.mjs [běhů=4] [raiderů=150] [první běh=0] [oba|0|1 = kdo útočí]
import { loadTheme, stateFromGit } from './lib.mjs';
import { dailyTick, applyComment } from '../engine/roster.js';
import { openRaid } from '../engine/nightraid.js';
const { theme, story } = loadTheme(), base = stateFromGit('origin/main'), [RUNS, NR, R0] = [2, 3, 4].map((i, k) => Number(process.argv[i] || [4, 150, 0][k])), WHO = process.argv[5] || 'oba';
const sums = { bez: [], s: [] }, bad = [], ex = new Map(), T = { out: 0, dead: 0, kills: 0, crewDead: 0, crewHurt: 0, cov: 0, throwers: 0, nades: 0, nadeHit: 0 };
const sides = WHO === 'oba' ? [0, 1] : [Number(WHO)];
for (let r = R0; r < R0 + RUNS; r++) for (const mode of ['bez', 's']) {
  const s = structuredClone(base); s.tanks = structuredClone(base.tanks);
  openRaid(s, 'sim', s.day, WHO === 'oba' ? null : { attacker: Number(WHO) }); s.day; const say = (x, text) => applyComment(s, { id: `sim-${r}-${x.id}-${text}`, userId: x.id, username: x.handle, text, mediaId: 'sim' }, theme, story, null)?.reason;
  const fit = (f) => s.soldiers.filter((x) => x.faction === f && x.status === 'active' && !x.wound && !['tanker', 'pilot'].includes(x.archetype)).filter((_, i) => i % 7 === r % 7).slice(0, NR);
  for (const f of sides) for (const x of fit(f)) { const q = say(x, 'RAID'); if (q !== 'ok') bad.push(`RAID → ${q}`); }
  if (WHO !== 'oba') for (const x of fit(1 - WHO).slice(0, 80)) say(x, 'DEFEND');
  if (mode === 's') for (const f of [0, 1]) {
    const cmds = s.soldiers.filter((x) => x.archetype === 'tanker' && x.faction === f && x.tank?.pos === 'commander' && x.status === 'active' && !x.wound), oth = s.soldiers.find((x) => x.archetype === 'tanker' && x.faction === f && x.tank?.pos !== 'commander' && x.status === 'active' && !x.wound);
    const got = cmds.map((_, i) => cmds[(i + r) % cmds.length]).map((x) => say(x, r % 2 ? 'TANK' : 'raid')), o = oth && say(oth, 'TANK');
    if (sides.includes(f)) { if (cmds.length && got.filter((x) => x === 'tankOk').length !== 1) bad.push(`tankOk ${got}`); if (oth && o !== 'tankCrew') bad.push(`osádka ${o}`); } else if (got.some((x) => x !== 'defendSide')) bad.push(`obránce ${got}`);
    ex.set(`odpovědi ${f}`, `${got} | osádka: ${o}`);
  }
  const reg = new Set((s.raid.open.tanks || []).map((o) => o.id)), was = new Map(s.tanks.map((t) => [t.id, { ...t, crew: (t.crew || []).map((c) => c?.id).filter(Boolean) }])), day = s.day, ids = new Set(s.raid.open.ids);
  const pre = new Map(s.soldiers.map((x) => [x.id, { len: x.record.length, fallen: (x.fallen || []).length, wounds: x.woundsTaken || 0 }]));
  dailyTick(s, { ...theme, id: `${theme.id}#${r}` }, story);
  const n = s.raid.nights.at(-1).sides, st = s.battle.stats.at(-1).sides, D = s.chronicle.at(-1).day;
  sums[mode].push([0, 1].flatMap((f) => [n[f].n, n[f].kills, n[f].fell, n[f].hurt, Object.values(st[f].deaths).filter(Number.isFinite).reduce((a, b) => a + b, 0)]));
  if (mode === 'bez') continue;
  for (const t of s.tanks) { const w = was.get(t.id); if (!w || !reg.has(t.id)) continue;
    if (t.nightDay !== D) { bad.push(`${t.name} přihlášen, nejel`); continue; }
    if (t.outDay === D) bad.push(`${t.name} jel v noci i ve dne`);
    T.out++; T.kills += (t.kills || 0) - (w.kills || 0); if (t.st !== 'active') T.dead++;
    const near = (x) => x && ids.has(x.id) && x.record.slice(pre.get(x.id).len).some((e) => e[1].includes(t.name));
    T.cov += s.soldiers.filter(near).length;
    for (const id of w.crew) { const x = s.soldiers.find((q) => q.id === id), p = pre.get(id); if ((x.fallen || []).length > p.fallen) T.crewDead++; else if ((x.woundsTaken || 0) > p.wounds) T.crewHurt++; const e = x.record.slice(p.len).map((q) => q[1]).join(' '); if (!e.includes(t.name)) bad.push(`${x.handle}: bez zápisu o tanku`); if (/is waiting|new tank|park/.test(e) && t.st !== 'active' && !/raid/.test(e)) ex.set('čekání', e); ex.set(`${t.kind} ${t.st} ${ex.size % 5}`, e.slice(0, 330)); }
  }
  for (const x of s.soldiers) { const p = pre.get(x.id); if (p) for (const e of x.record.slice(p.len)) { if (/grenade/i.test(e[1]) && ids.has(x.id)) { T.nades++; ex.set(`raider ${T.nades % 6}`, e[1].slice(0, 300)); } if (/grenade/i.test(e[1]) && !ids.has(x.id) && /raider/.test(e[1])) { T.nadeHit++; ex.set(`obránce ${T.nadeHit % 4}`, e[1].slice(0, 300)); } if (/[{}]|undefined|NaN|null/.test(e[1])) bad.push(e[1]); if (/bundle of grenades|threw|grenade/i.test(e[1]) && x.archetype !== 'tanker' && [...reg].some((id) => e[1].includes(was.get(id).name))) T.throwers++; } }
  const N = (s.chronicle.at(-1).blocks || []).filter((b) => b.kind === 'raid' || b.kind === 'tank').map((b) => `${b.h}: ${b.text}`); ex.set(`noviny ${T.dead ? 'zničen' : 'ok'}`, N.join('\n     '));
}
const m = (a, i) => (a.reduce((x, y) => x + y[i], 0) / a.length).toFixed(1);
console.log(JSON.stringify({ WHO, RUNS, bez: sums.bez[0].map((_, i) => +m(sums.bez, i)), s: sums.s[0].map((_, i) => +m(sums.s, i)), T, bad: [...new Set(bad)].slice(0, 6) }));
if (R0 === 0) for (const [k, v] of ex) console.log(` [${k}]`, v);
