// Kontrola deníků všech zúčastněných proti skutečnosti (engine/diary-audit.js) na kopii dnešního stavu: raid (obou stran i jednostranný, s tankem), drát, běžné dny. Nic neukládá.
//   node tools/audit-diaries.mjs [první=0] [dní=3] [ukázek=2] [sample]
import { loadTheme, stateFromGit, loadMap } from './lib.mjs';
import { createPals, joinPals, leavePals, passLead } from '../engine/pals.js';
import { requestTransfer, applyTransfers, moveToPals, moveToFriend, buildPublic, dailyTick, applyComment } from '../engine/roster.js';
import { openRaid } from '../engine/nightraid.js';
import { openTankCall, addTankApp } from '../engine/tank.js';
import { grantGun } from '../engine/gun.js';
import { grantMine } from '../engine/mine.js';
import { endSupport, grantDog, renameDog } from '../engine/dog.js';
import { openGas } from '../engine/gas.js';
import { openWiring } from '../engine/wiring.js';
import { auditDiaries, auditPairs } from '../engine/diary-audit.js';
import { startTrace, auditRelations, auditPublic, linesToRe } from '../engine/diary-relations.js';
const { theme, story } = loadTheme(), [R0, DAYS, SHOW] = [2, 3, 4].map((i, k) => Number(process.argv[i] ?? [0, 3, 2][k]));
const s = stateFromGit('origin/main'), T = { ...theme, id: `${theme.id}#a${R0}` }, sum = new Map(), MAP = loadMap(theme), seen = {}, themeLines = linesToRe([theme.letters?.lines, Object.values(theme.cards?.entry || {}), theme.battle.wiring?.keptBack]); const facts0 = { gas: 0 }; let n = 0, wounds = 0, tanksLost = 0, planes = 0;
if (process.env.WAR) { // děla, mina, plyn, závod o kótu, denní strop smrtí a málo nosítek: události, které ve hře zrovna neběží
  T.battle = structuredClone(theme.battle); if (process.env.WAR === '2') T.battle.maxDeaths = { min: 40, share: 0.02 };
}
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
  if (process.env.WAR) {
    const v = s.victories.at(-1); if (d === 0) { v.barrageTo = s.day + 1; v.from = s.day; }
    if (d === 1) { v.barrageTo = 0; grantGun(s, 1, 'sim', 'The Sim gun', s.day); grantMine(s, T, 0, 'quarry', 'the Bone Quarry', s.day - 1); }
    if (d === 1) s.race = { ...s.race, idx: 2, base: [0, 0], killsFrom: Object.fromEntries(s.soldiers.map((x) => [x.handle, x.kills || 0])), startDay: s.day, startAt: 0 };
  }
  if (d % 2 || process.env.WAR) { // plyn a drátaři (vlastní vlákna komentářů)
    openGas(s, 'simgas', s.day, '2026-01-01T00:00:00Z'); /* víc než minHours zpátky, jinak by oblak vůbec nepřišel (28. 12.: kontrola plynu do té doby nic nekontrolovala) */ openWiring(s, 'simwire', s.day);
    const fit = s.soldiers.filter((x) => x.status === 'active' && !x.wound && !['tanker', 'pilot'].includes(x.archetype));
    const c = (x, text, mediaId) => applyComment(s, { id: `${mediaId}-${d}-${x.id}`, userId: x.id, username: x.handle, text, mediaId }, theme, story, null);
    fit.filter((_, i) => i % 3 === 0).forEach((x) => c(x, 'MASK', 'simgas')); fit.filter((_, i) => i % 31 === 0).forEach((x) => c(x, 'WIRE', 'simwire'));
  }
  // co se děje mezi novinami: nováčci, převelení, pes, žádost o tank, přesuny (zápisy hned, ne v tahu)
  const snap = () => new Map(s.soldiers.map((x) => [x.handle, { name: x.name, first: x.first, nick: x.nick, f: x.faction, status: x.status, role: x.archetype, gen: x.generation || 1, wound: x.wound ? { ...x.wound } : null, len: x.record.length, tail: x.record.at(-1)?.[1].length ?? 0 }]));
  const b0 = snap(), t0 = startTrace(s);
  for (let i = 0; i < 24; i++) applyComment(s, { id: `new-${d}-${i}`, userId: `new-${R0}-${d}-${i}`, username: `sim.newman${'abcdefghijklmnopqrstuvwx'[i]}${d}`, text: T.factions[i % 2].keyword, mediaId: 'sim0' }, T, story, MAP);
  s.soldiers.filter((x) => x.status === 'active' && !x.wound && !['tanker', 'pilot', 'officer'].includes(x.archetype)).filter((_, i) => i % 90 === d).forEach((x, i) => { if (i % 3 === 0) { x.claimed = true; x.transferDay = null; requestTransfer(s, x, x.archetype === 'cook' ? 'rifleman' : 'cook', T); } else if (i % 3 === 1 && !x.dog) grantDog(s, T, story, x.handle); else if (x.dog) renameDog(s, T, story, x.handle, 'Simka'); });
  applyTransfers(s, T, story);
  if (d % 2 === 0) for (const x of s.soldiers.filter((q) => q.dog).filter((_, i) => i % 3 === 0)) { if (!x.weapon && x.fallen?.length) x.weapon = { variant: 1, since: 1, base: 2, from: x.fallen.length - 1 }; endSupport(s, T, story, x.handle); } // patroni odcházejí
  else for (const x of s.soldiers.filter((q) => q.kept)) grantDog(s, T, story, x.handle); // a vracejí se
  if (d === 0) { openTankCall(s, { mediaId: 'simtank', openedAt: '2026-01-01T00:00:00Z' }); s.soldiers.filter((x) => x.status === 'active' && !x.wound && x.tankWish == null).filter((_, i) => i % 200 === 7).forEach((x) => addTankApp(s, { commentId: `ta-${x.id}`, userId: x.id, handle: x.handle, faction: x.faction, text: 'TANK', theme: T, story })); }
  // Pals a kamarádi: nová družstva, příchody, odchody, předání velení a přesuny vedle kamaráda (jako z karty na webu)
  const moved = [], free = s.soldiers.filter((x) => x.status === 'active' && !x.wound && !x.pals && !['tanker', 'pilot'].includes(x.archetype)), dist = (a, b) => Math.hypot(a.pos[0] - b.pos[0], a.pos[1] - b.pos[1]);
  const told = (x, f, r, n) => { if (!r.ok) return; seen['přesun × kamarád nebo velitel'] = (seen['přesun × kamarád nebo velitel'] || 0) + 1; const e = x.record.at(-1)[1]; if (/moved you to [\w-]+, beside |sergeant made room/.test(e) && dist(x, f) > 70) moved.push({ rule: 'deník tvrdí „vedle“, stojí dál', text: `@${x.handle} ${Math.round(dist(x, f))} px: ${e}` }); if (!e.includes(x.sector)) moved.push({ rule: 'přesun: jiné stanoviště', text: e }); if (dist(x, f) <= 70 && !f.record.at(-1)?.[1].includes(x.name)) moved.push({ rule: 'kamarád o novém sousedovi neví', text: `@${f.handle}: ${f.record.at(-1)?.[1]}` }); };
  for (const f of [0, 1]) { const l = free.filter((x) => x.faction === f).filter((_, i) => i % 23 === d); for (let i = 0; i + 4 < Math.min(l.length, 40); i += 5) { const g = createPals(s, l[i].handle, `Audit ${f}${d}${i} pals`); if (!g.ok) continue; for (const x of l.slice(i + 1, i + 4)) if (joinPals(s, x.handle, { id: g.pals.id }).ok) told(x, l[i], moveToPals(s, T, MAP, x, l[i].handle), false); if (i % 2) passLead(s, l[i].handle, l[i + 1].handle); if (i % 3 === 0) leavePals(s, l[i + 3].handle); told(l[i + 4], l[i], moveToFriend(s, T, MAP, l[i + 4], l[i].handle), true); } }
  const preTrace = t0.stop(), pre = auditRelations(s, preTrace, { facts: [], before: b0, day: s.day, theme: T, story, signed: { raid: new Set(), def: new Set(), wire: new Set(), gas: new Set() }, themeLines, partial: true }, seen);
  const ids = (o, k = 'ids') => new Set(o?.[k] || []), signed = { raid: ids(s.raid?.open), def: ids(s.raid?.open, 'defIds'), wire: ids(s.wiring?.open), gas: ids(s.gas?.open) };
  s.soldiers.forEach((x, i) => { if (i % 40 === d) x.letter = s.day; }); // dopisy z domova
  const before = new Map(s.soldiers.map((x) => [x.handle, { name: x.name, first: x.first, nick: x.nick, f: x.faction, status: x.status, nemesis: x.nemesis ? { ...x.nemesis } : null, gen: x.generation || 1, family: x.family, role: x.archetype, len: x.record.length, kills: x.kills || 0, pals: x.pals, wound: x.wound && x.status !== 'fallen' ? { ...x.wound } : null, tank: x.archetype === 'tanker' && s.tanks?.find((k) => k.crew?.some((c) => c?.handle === x.handle))?.name }])), facts = [];
  const tr = startTrace(s); dailyTick(s, T, story, { facts }); const trace = tr.stop();
  const rc = { facts, before, day: s.day, theme: T, story, signed, trace, themeLines }, relBad = [...auditRelations(s, trace, rc, seen), ...auditPublic(s, buildPublic(s, T), rc, seen)];
  facts0.gas += facts.filter((f) => f.k === 'wound' && f.w.gas).length;
  const bad = [...pre, ...relBad, ...auditDiaries(s, facts, before, s.day, story), ...auditPairs(s, facts, before, s.day, story, seen), ...moved]; tanksLost += facts.filter((f) => f.k === 'tank').length; planes += s.crashes?.filter((c) => c.day === s.day).length || 0;
  wounds += facts.filter((f) => f.k === 'wound').length; n += bad.length;
  for (const b of bad) (sum.get(b.rule) || sum.set(b.rule, []).get(b.rule)).push(`[${mode}] ${b.text}`);
  if (process.argv[5]) { const hs = [...new Set(facts.filter((f) => f.k === 'wound' && f.w.by).map((f) => f.h))]; const care = facts.filter((f) => f.k === 'care' && f.first); for (let i = 0; i < 5; i++) { const c = care[Math.floor((i + 0.5) * care.length / 5)]; const t = (q) => s.soldiers.find((x) => x.handle === q)?.record.slice(before.get(q)?.len ?? 0).map((e) => e[1]).join(' '); console.log(`--- péče ${c.sev} ${c.place} ${c.part}${c.gas ? ' plyn' : ''}\n  MEDIK ${t(c.medic)}\n  RANĚNÝ ${t(c.h)}`); }
    for (let i = 0; i < 6; i++) { const h = hs[Math.floor((i + 0.5) * hs.length / 6)], w = facts.find((f) => f.k === 'wound' && f.h === h), t = (q) => s.soldiers.find((x) => x.handle === q)?.record.slice(before.get(q)?.len ?? 0).map((e) => e[1]).join(' '); console.log(`--- ${w.sev} ${JSON.stringify({ r: w.w.raid, b: w.w.back })}\n  A(${w.w.by.role}) ${t(w.w.by.handle)}\n  V ${t(h)}`); } }
}
console.log(JSON.stringify({ R0, DAYS, wounds, tanksLost, planes, gas: facts0.gas, rozporu: n }));
for (const [k, v] of [...sum].sort((a, b) => b[1].length - a[1].length)) { console.log(`${v.length}× ${k}`); for (const x of v.filter((_, i) => i % Math.ceil(v.length / SHOW) === 0).slice(0, SHOW)) console.log(`     ${x.slice(0, 620)}`); }
if (process.env.PAIRS) for (const [k, v] of Object.entries(seen).sort((a, b) => a[0].localeCompare(b[0]))) console.log(`  ✓ ${k}: ${v}`);
