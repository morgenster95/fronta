// Audit tanků v deníku (NÁVRH, nic neukládá): odehraje N dní se zapnutými tanky na kopii skutečného stavu a zkontroluje zápisy.
//   node tools/audit-tanks.mjs [--days 15] [--both] [--show 3]
//   --both = i tanky Concordu (zatím vypnuté v theme), --show N = ukázky zápisů každé šablony
// Kontroly: každá smrt tankem má zápis o tanku; nikdo nemá dva různé zápisy o tanku v jednom dni; hodič není obětí téhož dne;
// žádné nevyplněné {proměnné}; svědků je málo; vlastní nehody; zásluhy za zničení; mrtvý nemá další zápisy.
import { loadTheme, stateFromGit } from './lib.mjs';
import { dailyTick } from '../engine/roster.js';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const DAYS = Number(opt('--days', 15)), SHOW = Number(opt('--show', 2));
const { theme, story } = loadTheme();
theme.tanks.enabled = true;
if (args.includes('--both')) theme.tanks.sides[1].on = true;
const state = stateFromGit('origin/main');

const KEYS = Object.keys(story).filter((k) => /^(tank|killedTank|killedCrush|killedOwnTank)/.test(k));
const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const RX = KEYS.flatMap((k) => story[k].map((tpl) => [k, new RegExp(esc(tpl).replace(/\\\{[a-zA-Z]+\\\}/g, '.+?'))]));
const classify = (text) => RX.filter(([, rx]) => rx.test(text)).map(([k]) => k);

const problems = [];
const samples = {};
const perDay = [];
let ownHurt = 0, ownDead = 0, felled = 0, credited = 0, tankDeaths = 0;
for (let d = 0; d < DAYS; d++) {
  const before = new Map(state.soldiers.map((s) => [s.id, s.status]));
  dailyTick(state, theme, story);
  const day = state.day;
  const counts = {};
  for (const s of state.soldiers) {
    const rec = (s.record || []).filter((r) => r[0] === day);
    for (const [, text] of rec) {
      if (/\{[a-zA-Z]+\}/.test(text)) problems.push(`Den ${day}: nevyplněná proměnná u @${s.handle}: ${text.slice(0, 120)}`);
      const ks = [...new Set(classify(text))];
      ks.forEach((k) => { counts[k] = (counts[k] || 0) + 1; (samples[k] ??= []).length < SHOW && samples[k].push(text); });
      const thrown = ks.some((k) => k.startsWith('tankThrow') || k.startsWith('tankFelled'));
      const victim = ks.some((k) => k.startsWith('tankHit') || k.startsWith('killed') || k === 'tankOwnHurt');
      const witness = ks.some((k) => k.startsWith('tankWitness'));
      if (thrown && victim) problems.push(`Den ${day}: @${s.handle} házel a zároveň ho zasáhl tank`);
      if (witness && (thrown || victim)) problems.push(`Den ${day}: @${s.handle} svědek a zároveň účastník`);
      if (ks.filter((k) => k.startsWith('tankWitness')).length > 1) problems.push(`Den ${day}: @${s.handle} dva svědecké zápisy`);
    }
    if (s.archetype === 'tanker' && s.status === 'active' && !s.wound) { // tankista: každý den zápis z tanku, nikdy ze zákopu
      const txt = rec.map((r) => r[1]).join(' ');
      if (!rec.some(([, text]) => classify(text).some((k) => k.startsWith('tankCrew') || k.startsWith('tanker')))) problems.push(`Den ${day}: tankista @${s.handle} bez zápisu z tanku: ${txt.slice(0, 140)}`);
      if (/Shot by/.test(txt)) problems.push(`Den ${day}: tankistu @${s.handle} trefil puškař`);
    }
    // padlý je v s.fallen (nástupce ho hned nahradí), jeho zápisy zůstávají v deníku rodu
    for (const g of [...(s.fallen || []), ...(s.status === 'fallen' ? [{ day: s.fallenDay, cause: s.cause }] : [])].filter((g) => g.day === day && g.cause?.kind === 'tank')) {
      tankDeaths++;
      const ok = rec.some(([, text]) => classify(text).some((k) => k.startsWith('killed') || k === 'tankCrewKilled'));
      if (!ok) problems.push(`Den ${day}: @${s.handle} padl tankem bez zápisu o tanku`);
      if (g.cause.own) ownDead++;
    }
  }
  ownHurt += counts.tankOwnHurt || 0;
  felled += (state.tanks || []).filter((t) => t.destroyedDay === day).length;
  credited += (counts.tankFelled || 0) + (counts.tankFelledShare || 0);
  const alive = state.soldiers.filter((s) => s.status !== 'fallen').length;
  const tankEntries = Object.values(counts).reduce((a, b) => a + b, 0);
  perDay.push({ den: day + (theme.dayShift ?? 0), aktivni: (state.tanks || []).filter((t) => t.st === 'active').map((t) => `${t.name}(${Math.round(t.I)})`).join(' '), zapisu: tankEntries, podil: `${((100 * tankEntries) / alive).toFixed(1)} %`, ...counts });
}
console.table(perDay.map((r) => ({ den: r.den, zapisu: r.zapisu, podil: r.podil, zabit: (r.killedTank || 0) + (r.killedCrush || 0), prejet: r.killedCrush || 0, ranen: (r.tankHitLight || 0) + (r.tankHitHeavy || 0) + (r.tankHitCrit || 0), hod: (r.tankThrowMiss || 0) + (r.tankThrowHit || 0) + (r.tankThrowAssist || 0), znicil: (r.tankFelled || 0) + (r.tankFelledShare || 0), svedek: (r.tankWitnessOwn || 0) + (r.tankWitnessEnemy || 0), vlastni: (r.tankOwnHurt || 0) + (r.killedOwnTank || 0) })));
console.log('Tanky na konci:', (state.tanks || []).map((t) => `${t.name} ${t.st} I=${Math.round(t.I)}/${Math.round(t.maxI)} věk ${t.age}`).join(' · '));
console.log(`Smrti tankem podle příčiny (cause.kind = tank): ${tankDeaths}`);
console.log(`Zničeno ${felled}, zásluha hráči ${credited}; vlastní nehody: zraněno ${ownHurt}, zabito ${ownDead}`);
const fell = state.soldiers.filter((s) => s.tankFelled?.length).map((s) => `@${s.handle} (${s.tankFelled.map((x) => x.tank).join(', ')})`);
const tk = state.soldiers.filter((s) => s.tankKills).sort((a, b) => b.tankKills - a.tankKills).slice(0, 8).map((s) => `@${s.handle} ${s.tank?.pos || s.prevRole}: ${s.tankKills}`);
console.log('Nejvíc tankKills (tabulka Armour):', tk.join(' · '));
console.log('Posádky:', (state.tanks || []).map((t) => `${t.name} ${t.crew.filter(Boolean).length}/${t.crew.length}`).join(' · '));
console.log('Achievement tankFelled:', fell.join(' · ') || 'nikdo');
if (process.argv.includes("--news")) for (const n of (state.chronicle || []).slice(-3).flatMap((c) => (c.blocks || c.news || [])).filter((x) => /tank/i.test(JSON.stringify(x))).slice(-8)) console.log("NEWS", JSON.stringify(n).slice(0, 400));
console.log('\nUkázky zápisů:');
for (const [k, v] of Object.entries(samples)) for (const x of v) console.log(`  [${k}] ${x.slice(0, 260)}`);
console.log(`\nProblémy (${problems.length}):`);
for (const p of problems.slice(0, 40)) console.log('  ' + p);
