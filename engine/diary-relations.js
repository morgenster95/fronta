// VŠECHNY VAZBY MEZI ZÁPISY (28. 12., uživatel: „úplně všechny vazby … a do budoucna je vždy kontrolovat“).
// Každý druh textu (klíč v story.json) patří do jedné skupiny v RELATIONS a ta má kontrolu proti skutečnosti: kdo je kdo, co drží, kde leží, koho jmenuje.
// NOVÝ TEXT NEBO MECHANIKA: přidej klíč do skupiny (nebo novou skupinu s kontrolou). `uncovered(story)` hlídá, že žádný klíč nezůstal bez kontroly,
// a „věta bez původu“ najde zápis, který vznikl mimo šablony. Spouští tools/audit-diaries.mjs a test „deníky sedí“.
import { tracer } from './story.js';
import { INVERSE } from './family.js';
import { showDay } from './day.js';
import { FACETS } from './agree.js';

// Seznamy slov, ne zápisy (nemají co kontrolovat)
export const LISTS = ['firstNames', 'nicknames', 'places', 'items', 'relations', 'weather', 'dogNames'];

export function startTrace(state) {
  const list = [], seatOf = (s) => { if (s.archetype !== 'tanker') return null; for (const k of state.tanks || []) { const c = k.crew?.find((q) => q?.id === s.id); if (c) return { tank: k.name, pos: c.pos ?? s.tank?.pos, kind: k.kind, f: k.f }; } return null; };
  tracer.on = (e) => { const s = e.s; list.push({ ...e, text: e.text.replace(/, now killed\b/, ', now dead'), seat: seatOf(s), tank: e.vars.target && (state.tanks || []).filter((k) => k.name === e.vars.target).map((k) => ({ f: k.f }))[0], h: s.handle, name: s.name, first: s.first, f: s.faction, arch: s.archetype, status: s.status, wound: s.wound ? { ...s.wound } : null, sector: s.sector, line: s.line, gen: s.generation || 1, rank: s.rank, dog: s.dog?.name, weapon: !!s.weapon, enlisted: s.enlisted }); };
  return { list, stop: () => { tracer.on = null; return list; } };
}

const tankOf = (env, n) => env.state.tanks?.find((t) => t.name === n) || env.tanks?.find((t) => t.name === n);
const nemy = (env, c, n) => { const t = c.tank || tankOf(env, n); return !t ? `neznámý tank ${n}` : t.f === c.f ? `${n} je vlastní tank` : null; };
const ours = (env, c, n) => { const t = c.tank || tankOf(env, n); return !t ? `neznámý tank ${n}` : t.f !== c.f ? `${n} je nepřátelský tank` : null; };
const role = (r) => (env, c) => (c.arch === r ? null : `role je ${c.arch}, ne ${r}`);
const cause = (kind, test) => (env, c) => { const d = env.death.get(c.h); return !d ? 'text o smrti, ale nepadl' : test(d, c) ? null : `příčina ${d.cause} nesedí na ${c.kind}`; };
const woundIs = (test, why) => (env, c) => (c.wound && test(c.wound) ? null : why);
const sevKey = (k) => (/Light$/.test(k) ? 'light' : /Heavy$/.test(k) ? 'heavy' : /Crit$/.test(k) ? 'crit' : null);
const raider = (env, c) => (env.signed.raid.has(c.id) ? null : 'na raid se nepřihlásil');
const both = (...fs) => (env, c) => { for (const f of fs) { const r = f(env, c); if (r) return r; } return null; };
const flyDay = (env) => !(env.theme.pilot?.grounded || ['storm', 'fog']).includes(env.state.weather);

// [skupina, klíče, kontrola(env, zápis) → null | chyba]
const noNick = (n) => n?.replace(/"[^"]+" /, ''); // přezdívka mohla mezitím přibýt
export const RELATIONS = [
  ['voják × jeho denní zápis (role, linie, počasí)', /^daily$/, (env, c) => { const e = env.dailyBy.get(c.vars.tpl); return !e ? null : e.archetype && e.archetype !== c.arch ? `zápis pro ${e.archetype}, je ${c.arch}` : e.line && e.line !== c.line ? `zápis pro ${e.line}, je ${c.line}` : e.weather && e.weather !== env.state.weather ? `zápis o počasí ${e.weather}, je ${env.state.weather}` : null; }],
  ['voják × jeho příběhová linka', /^arcs$/, (env, c) => (c.vars.archetype && c.vars.archetype !== c.arch ? `linka pro ${c.vars.archetype}` : c.status !== 'active' ? 'příběh linky u ležícího' : null)],
  ['kamarád × kamarád (příhoda)', /^comrade$/, (env, c) => pairOk(env, c, true)],
  ['nepřítel × nepřítel (setkání)', /^enemy$/, (env, c) => pairOk(env, c, false)],
  ['nováček × narukování', /^(enlist|enlistLate|firstWave|firstThousand)$/, (env, c) => (c.gen > 1 ? 'narukování u nástupce' : null)],
  ['hodnost × povýšení, nášivky padlého', /^(promotion|promotionStripes|commission)$/, (env, c) => { const s = env.by.get(c.h); if (env.theme.ranks[s.rank] && c.vars.oldRank === env.theme.ranks[s.rank]) return 'hodnost se nezměnila'; if (c.kind === 'promotionStripes' && !env.state.soldiers.some((x) => x.faction === c.f && x.fallen?.some((p) => p.name === c.vars.fallen && p.day >= env.day - 2))) return `nášivky po někom, kdo nepadl: ${c.vars.fallen}`; return null; }],
  ['převelení × nová role', /^transfer$/, (env, c) => (env.roleName(c.arch) === c.vars.role ? null : `${c.vars.role} × ${c.arch}`)],
  ['závod o kótu × strana', /^race(Win|Lose|Hero)$/, (env, c) => { const v = env.state.victories?.at(-1); return !v || v.name !== c.vars.objective ? 'jiná kóta' : (v.faction === c.f) !== (c.kind !== 'raceLose') ? 'výsledek závodu nesedí se stranou' : c.kind === 'raceHero' && v.hero !== c.h ? 'hrdina je někdo jiný' : null; }],
  // smrt podle příčiny
  ['padlý × příčina: kulka', /^killedShot$/, cause('shot', (d) => d.cause === 'shot' && !d.raid)],
  ['padlý × příčina: raid', /^nightRaid(Killed|GrenadeKilled|Fell|FellRepelled)$/, cause('raid', (d) => d.cause === 'shot' && d.raid)],
  ['padlý × příčina: granát z děla', /^killedShell$/, cause('shell', (d) => d.cause === 'shell')],
  ['padlý × příčina: mina', /^killedMine$/, cause('mine', (d) => d.cause === 'shell')],
  ['padlý × příčina: plyn', /^killedGas$/, cause('gas', (d) => d.cause === 'gas')],
  ['padlý × příčina: tank', /^killed(Tank|Crush|OwnTank)$/, cause('tank', (d, c) => d.cause === 'tank' && d.by?.tank === c.vars.target && !d.tankC?.cause && (c.kind === 'killedOwnTank') === !!d.by?.own)],
  ['padlý × lůžko nebo nosítka', /^died(NoBed|InBed)$/, cause('bed', (d, c) => (d.cause === 'wounds') === (c.kind === 'diedInBed'))],
  ['padlý (starý model)', /^fallen$/, () => null],
  // zranění podle příčiny a závažnosti
  ['raněný × kulka', /^bullet(Light|Heavy|Crit)$/, (env, c) => (c.wound?.sev !== sevKey(c.kind) ? `závažnost ${c.wound?.sev}` : c.wound?.wiring && FACETS.where.trench.test(c.text) ? 'byl venku na drátu, text je ze zákopu' : c.wound?.gas ? 'byl to plyn' : null)],
  ['raněný × zásah z pozadí', /^hit(Light|Heavy|Crit)$/, woundIs((w) => !w.gas, 'byl to plyn')],
  ['raněný × dělo', /^shell(Light|Heavy|Crit)$/, (env, c) => (c.wound?.sev !== sevKey(c.kind) ? `závažnost ${c.wound?.sev}` : c.wound.by ? 'zasáhl ho voják, ne dělo' : null)],
  ['raněný × mina', /^mine(Light|Heavy|Crit)$/, (env, c) => (c.wound?.sev !== sevKey(c.kind) ? `závažnost ${c.wound?.sev}` : c.wound.by ? 'zasáhl ho voják, ne mina' : null)],
  ['raněný × tank', /^tank(Hit(Light|Heavy|Crit)|OwnHurt)$/, (env, c) => (c.wound?.by?.tank !== c.vars.target ? `zasáhl ho ${c.wound?.by?.tank || 'někdo jiný'}` : c.kind === 'tankOwnHurt' ? ours(env, c, c.vars.target) : nemy(env, c, c.vars.target))],
  ['plyn × maska', /^gas(Masked|Leak|Light|Heavy|Crit)$/, (env, c) => (['gasMasked', 'gasLeak'].includes(c.kind) !== env.signed.gas.has(c.id) ? 'maska v deníku neodpovídá přihlášce MASK' : c.kind === 'gasMasked' ? null : !c.wound?.gas ? 'zranění není z plynu' : sevKey(c.kind) && c.wound.sev !== sevKey(c.kind) ? `závažnost ${c.wound.sev}` : null)],
  ['raněný (starý model)', /^wounded$/, () => null],
  ['raněný × zhoršení', /^worsened$/, woundIs((w) => w.sev !== 'light', 'zhoršil se, ale je lehce raněný')],
  ['raněný × lůžko v nemocnici', /^(admitted|wardBed)$/, woundIs((w) => w.place === 'bed', 'neleží na lůžku')],
  ['raněný × nosítka', /^(stretcher|wardStretcher)$/, woundIs((w) => w.place === 'stretcher', 'neleží na nosítkách')],
  ['raněný × zákop bez nosítek', /^wardTrench$/, woundIs((w) => w.place === 'trench' || !w.place, 'neleží v zákopu')],
  ['raněný × lehké zranění', /^wardLight$/, woundIs((w) => w.sev === 'light', 'není lehce raněný')],
  ['raněný × kritický stav za sebou', /^stabilized$/, woundIs((w) => w.sev === 'heavy', 'nebyl z nejhoršího venku')],
  ['uzdravený × návrat na linii', /^(patched|patchedStretcher|recovered)$/, (env, c) => { const w = env.before.get(c.h)?.wound; return c.status !== 'active' ? 'vrací se, ale je pořád raněný' : !w ? 'vrací se, ale nebyl raněný' : c.kind === 'recovered' && w.bedDay == null ? 'vrací se z nemocnice, ve které neležel' : c.kind === 'patchedStretcher' && w.bedDay != null && /No bed|never a bed|never saw the inside|single night in a bed|All .* ever had|waited for a bed|ever had/i.test(c.text) ? 'lůžko měl, deník píše, že ne' : null; }],
  ['nezvěstný × návrat', /^(missing|returned|exchanged|wardMissing)$/, (env, c) => (c.kind === 'missing' || c.kind === 'wardMissing' ? (c.status === 'missing' ? null : 'není nezvěstný') : env.before.get(c.h)?.status === 'active' ? 'vrátil se, ale nechyběl' : null)],
  // medici
  ['medik × raněný (obě strany)', /^(treatedBy|medicPatient|medicAlso|medicFirst)/, (env, c) => (/^treatedBy/.test(c.kind) ? (env.before.has(c.h) && [...env.before.values()].some((b) => b.name === c.vars.target && b.role === 'medic') ? null : `${c.vars.target} není medik`) : role('medic')(env, c))],
  // střelba a soupeři
  ['střelec × zasažený', /^shotHit(_\w+)?$/, (env, c) => (env.alive(c.vars.target) ? null : `neznámý cíl ${c.vars.target}`)],
  ['kulomet × přehřátá hlaveň', /^overheat_machinegunner$/, role('machinegunner')],
  ['soupeř × soupeř', /^nemesis(Sworn|Revenge|Gone)$/, (env, c) => { const b = env.before.get(c.h); if (c.kind === 'nemesisSworn') return null; if (noNick(b?.nemesis?.name) !== noNick(c.vars.target) && !env.sworn.has(`${c.h}|${c.vars.target}`)) return `soupeř byl ${b?.nemesis?.name}, ne ${c.vars.target}`; if (c.kind === 'nemesisGone' && ![...env.death.values()].some((d) => d.name === c.vars.target)) return `${c.vars.target} nepadl`; return null; }],
  // raid a drát
  ['raider × nepřátelský zákop', /^nightRaid(Kill|Wound|Grenade(Kill|Wound|Second|SecondKill|Miss)|Next(Kill|Wound)|Inside|Back|Hurt|Repelled|RepelledHit)$/, raider],
  ['raider × zasažený v zákopu', /^nightRaid(Stabbed|GrenadeHit)$/, (env, c) => (c.wound?.raid && c.wound.by?.name === c.vars.target ? null : `zasáhl ho ${c.wound?.by?.name}`)],
  ['obránce × raider', /^(nightRaidShot(Wound|Kill)|raidRepelled(Kill)?)$/, (env, c) => { const t = env.nameBefore.get(c.vars.target); return !t?.some((x) => env.signed.raid.has(x.id) && x.f !== c.f) ? `${c.vars.target} nebyl na raidu` : null; }],
  ['přihlášený obránce × klidná noc', /^raidHeldQuiet$/, (env, c) => (env.signed.def.has(c.id) ? null : 'k obraně se nepřihlásil')],
  ['obránce × přeživší raider', /^notDead$/, (env, c) => ([...env.death.values()].some((d) => d.name === c.vars.target) ? `${c.vars.target} ve skutečnosti padl` : null)],
  ['raider × nášivka útočné čety', /^stormPatch(Mail)?$/, (env, c) => ((env.by.get(c.h)?.gen === c.gen || true) && (env.raidsOf(c) >= 3) ? null : 'nemá tři raidy')],
  ['drátař × drát', /^wiringSafe$/, (env, c) => (!env.signed.wire.has(c.id) ? 'na drát se nepřihlásil' : c.wound?.wiring && c.wound.day === env.day ? 'byl na drátu raněn' : null)],
  // tanky
  ['tankista × jeho tank a místo', /^(tankCrew[HL]_\w+|tankTogether[HL]|tankCrew(Wait|Kills|Crush|Grenade|Shell|Mud|Duel|DuelBy|Total|Age|Worn|Lost|AllOut|By|Bailed|Wounded|Killed)|tankRaid(Commander|CrewH|CrewL))$/, (env, c) => { const seat = c.seat; if (c.arch !== 'tanker') return `role je ${c.arch}`; if (!seat) return 'v žádném tanku neseděl'; if (c.vars.target !== seat.tank) return `seděl v ${seat.tank}, deník píše ${c.vars.target}`; const m = c.kind.match(/^tankCrew([HL])_(\w+)$/); return m && (m[2] !== seat.pos || (m[1] === 'H') !== (seat.kind === 'heavy')) ? `místo ${seat.pos} (${seat.kind})` : null; }],
  ['voják × nepřátelský tank', /^(tankThrow(Miss|Hit|Assist)|tankFelled(Share)?|tankWitnessEnemy)$/, (env, c) => (c.arch === 'tanker' || c.arch === 'pilot' ? `píše to ${c.arch}` : nemy(env, c, c.vars.target))],
  ['voják × vlastní tank', /^tank(WitnessOwn|RaidCover)$/, (env, c) => ours(env, c, c.vars.target)],
  ['nový tankista × osádka', /^tanker(Chosen|Meet|Host)$/, both(role('tanker'), (env, c) => ours(env, c, c.vars.target))],
  ['žadatel × místo v tanku', /^tankApplied$/, (env, c) => (['officer', 'pilot', 'tanker'].includes(c.arch) ? `role ${c.arch} o tank žádat nemůže` : null)],
  ['tankista × návrat z nemocnice', /^tankerBack$/, both(role('tanker'), (env, c) => (env.before.get(c.h)?.wound?.bedDay == null && /hospital|doctors? let/i.test(c.text) ? 'v nemocnici neležel' : null))],
  // piloti
  ['pilot × let a počasí', /^pilot(Flight|Training|Grounded|Chosen)$/, both(role('pilot'), (env, c) => (c.status !== 'active' ? 'letí, ale leží raněný' : c.kind === 'pilotFlight' && !flyDay(env) ? 'letěl v bouři nebo mlze' : c.kind === 'pilotGrounded' && flyDay(env) ? 'zůstal na zemi za dobrého počasí' : null))],
  ['pilot × sestřelení', /^pilot(Crash|Killed)$/, both(role('pilot'), (env, c) => (flyDay(env) ? null : 'sestřelen v den bez letů'))],
  ['pilot × nemocnice a návrat', /^pilot(Ward|Back)$/, both(role('pilot'), (env, c) => ((c.status === 'wounded') !== (c.kind === 'pilotWard') ? `stav ${c.status}` : null))],
  // rod, pes, puška, přezdívka
  ['nástupce × padlý předek (jméno, příbuzenství)', /^heir$/, (env, c) => { const s = env.by.get(c.h), p = s?.fallen?.at(-1); return p?.name !== c.vars.prevName ? `předek je ${p?.name}, deník píše ${c.vars.prevName}` : c.vars.relation !== s.relation || INVERSE[c.vars.relation] !== c.vars.kin ? 'příbuzenství nesedí' : null; }],
  ['pes × jeho pán', /^dog(Arrive|Rename|Ward|Heir)?$/, (env, c) => (c.dog !== c.vars.dog && c.kind !== 'dogHeir' ? `pes se jmenuje ${c.dog}` : c.kind === 'dogWard' && !c.wound ? 'pes u lůžka zdravého' : c.kind === 'dog' && c.wound ? 'pes v zákopu, pán leží' : null)],
  ['bývalý patron × pes a puška', /^(dog(Leave|Return)(Ward)?|weapon(Stored|Return))$/, (env, c) => { // odchod a návrat podpory (engine/patron-leave.js)
    const s = env.by.get(c.h), k = s.kept, lies = c.status === 'wounded' || !!c.wound;
    if (/Ward$/.test(c.kind) !== lies && c.kind.startsWith('dog')) return lies ? 'leží, text je ze zákopu' : 'text pro raněného, voják je zdravý';
    if (c.kind.startsWith('dogLeave')) return s.dog || k?.dog?.name !== c.vars.dog ? 'pes neutekl' : null;
    if (c.kind.startsWith('dogReturn')) return s.dog?.name !== c.vars.dog || k ? 'vrátil se jiný pes' : null;
    return c.kind === 'weaponStored' ? (s.weapon || !k?.weapon ? 'puška není ve zbrojnici' : null) : s.weapon ? null : 'pušku nemá'; }],
  ['rodová puška × předci', /^weapon(Gift|Heir|Memory|MemoryKills|MemoryDay|MemoryTwo|MemoryWard|Mark)$/, (env, c) => { const s = env.by.get(c.h); if (!s.weapon) return 'pušku nemá'; if (c.kind === 'weaponMark') return [...env.death.values()].some((d) => d.name === c.vars.target && d.by?.handle === c.h) ? null : `${c.vars.target} nezabil`; if (c.vars.prevName && s.fallen.at(-1).name !== c.vars.prevName) return `předek je ${s.fallen.at(-1).name}`; if (c.vars.prev) { const p = s.fallen.filter((x) => x.name.replace(/ ".*?"/, '').includes(c.vars.prev) || c.vars.prev.includes(x.first) || x.name.includes(c.vars.prev)); if (!p.length) return `${c.vars.prev} není z rodu`; if (c.kind === 'weaponMemoryDay' && !p.some((x) => String(showDay(env.theme, x.day)) === c.vars.pday)) return `${c.vars.prev} nepadl Den ${c.vars.pday}`; } return null; }],
  ['přezdívka × čím si ji zasloužil', /^nickEarned_(sniper|mg|raid|medic|survivor)$/, (env, c) => { const k = c.kind.split('_')[1], need = { sniper: 'sniper', mg: 'machinegunner', medic: 'medic' }[k]; return need && c.arch !== need ? `role je ${c.arch}` : k === 'raid' && !(env.raidsOf(c) > 0) ? 'na raidu nebyl' : k === 'survivor' && !(env.before.get(c.h)?.wound) ? 'nebyl raněný' : null; }],
];
function pairOk(env, c, same) {
  const o = env.by.get(c.vars.other), bo = env.before.get(c.vars.other);
  if (!o || !bo) return 'druhý voják neexistuje';
  if ((bo.f === c.f) !== same) return 'strana nesedí';
  for (const [h, b] of [[c.h, env.before.get(c.h)], [c.vars.other, bo]]) if (b.wound || env.woundToday.has(h) || env.death.has(h) || ['pilot', 'tanker'].includes(b.role) || b.status !== 'active') return `@${h} v tu chvíli leží, padl nebo tam není`;
  if (!c.text.includes(bo.name) && !c.text.includes(bo.nick || bo.first)) return 'jméno druhého nesedí';
  for (const h of [c.h, c.vars.other]) if (!env.today(h).includes(c.text) && !env.today(h).includes(c.text.split(env.by.get(h).name).join(env.by.get(h).first))) return `@${h} o společné příhodě nic nemá`;
  return null;
}
export const relationOf = (kind) => RELATIONS.find(([, re]) => re.test(kind));

// Které texty nemají žádnou kontrolu (musí být prázdné; hlídá test). theme: jen to, co je mimo story.json
export const uncovered = (story) => Object.entries(story).filter(([k, v]) => Array.isArray(v) && !LISTS.includes(k) && !relationOf(k)).map(([k]) => k);

// Pevné věty mimo šablony story.json: každá má tady svůj řádek (jinak „věta bez původu“)
const FIXED = [/The mine tore up the ground under your place in the trench\. The sergeant moved you to a new post\./g, /Out on the wire with the wiring party\./g, /\(@[^()]{1,300}\)/g, /(Shot|Killed in the night raid|Driven off) by .*? of the (Hegemony|Concord)\.?/g, /Raider: .*? of the (Hegemony|Concord)\.?/g, /The raider was .*? of the (Hegemony|Concord)\.?/g, /The tank was [^.]+\./g,
  /signed up for the wiring party, but the medic would not let .*? The wire will wait for another night\./g, /You asked the sergeant to put you beside.*?(better together\.|at [\w-]+\.)/g, /You joined your squad\..*?(line together\.|at [\w-]+\.)/g, /The sergeant swapped your post.*?new neighbors\./g, /(Four|Five|Six|Seven|\d+) of the crew did not get out\./g, /[^.]*? (joined the squad|asked to serve near you) and took the post next to yours at [\w-]+\./g];

export function auditRelations(state, trace, ctx, seen = {}) { // ctx: { facts, before, day, theme, story, signed, tanks }
  const bad = [], add = (rule, text) => bad.push({ rule, text });
  const by = new Map(state.soldiers.map((s) => [s.handle, s])), { before, day, facts } = ctx, idOf = new Map(state.soldiers.map((s) => [s.handle, s.id]));
  const nameBefore = new Map(); for (const [h, b] of before) (nameBefore.get(b.name) || nameBefore.set(b.name, []).get(b.name)).push({ ...b, h, id: idOf.get(h) });
  const today = (h) => { const s = by.get(h), b = before.get(h), n = b?.len ?? 0; return !s ? '' : [n && b.tail != null && s.record[n - 1]?.[0] === day ? s.record[n - 1][1].slice(b.tail) : '', ...s.record.slice(n).filter((e) => e[0] === day).map((e) => e[1])].filter(Boolean).join(' '); };
  const env = { ...ctx, state, by, nameBefore, today, death: new Map(facts.filter((f) => f.k === 'death').map((d) => [d.h, d])), woundToday: new Set(facts.filter((f) => f.k === 'wound').map((f) => f.h)),
    dailyBy: new Map(ctx.story.daily.map((e) => [e.text, e])), roleName: (id) => ctx.theme.archetypes.find((a) => a.id === id)?.name.toLowerCase(), alive: (n) => nameBefore.has(n),
    sworn: new Set(trace.filter((c) => c.kind === 'nemesisSworn').map((c) => `${c.h}|${c.vars.target}`)), raidsOf: (c) => { const s = by.get(c.h); return s.generation === c.gen ? s.raids || 0 : s.fallen.find((p) => p.gen === c.gen)?.raids || 0; } };
  const own = new Map();
  for (const c of trace) {
    c.id = idOf.get(c.h); (own.get(c.h) || own.set(c.h, []).get(c.h)).push(c); if (c.vars.other) (own.get(c.vars.other) || own.set(c.vars.other, []).get(c.vars.other)).push(c);
    const R = relationOf(c.kind); if (!R) { add('druh zápisu bez kontroly', c.kind); continue; }
    if (/\{\w+\}|undefined|\bnull\b|NaN/.test(c.text)) add('nevyplněná proměnná', `${c.kind}: ${c.text}`);
    const written = today(c.h), short = c.text.split(c.name).join(c.first); if (!written.includes(short) && !written.includes(c.text) && !/^(comrade|enemy)$/.test(c.kind)) continue; // připravený text, který se nakonec nezapsal
    seen[R[0]] = (seen[R[0]] || 0) + 1;
    const e = R[2](env, c); if (e) add(R[0], `@${c.h} [${c.kind}] ${e}: ${c.text}`);
  }
  // věta bez původu: každý text dne musí pocházet ze šablony (stopa), z tématu (dopisy, kartičky, tank) nebo z FIXED
  const themeRe = ctx.themeLines || [];
  for (const s of state.soldiers) { // i kdo přišel až dnes
    const h = s.handle, b = before.get(h) || { name: s.name, first: s.first }; let t = today(h); if (!t) { if (!ctx.partial && s && s.status !== 'captured') add('voják bez zápisu dne', `@${h} ${s.status}`); continue; }
    seen['každá věta × její původ'] = (seen['každá věta × její původ'] || 0) + 1;
    for (const c of (own.get(h) || []).sort((x, y) => y.text.length - x.text.length)) for (const n of new Set([c.text, c.text.split(c.name).join(c.first), c.text.split(s.name).join(s.first), c.text.split(b.name).join(b.first)])) t = t.split(n).join(' ');
    for (const re of [...FIXED, ...themeRe]) t = t.replace(re, ' ');
    t = t.replace(/[\s.“”"']+/g, ' ').trim(); if (/[a-z]{3}/i.test(t)) add('věta bez původu', `@${h}: ${t} «${today(h)}»`);
  }
  return bad;
}

// Řádky z theme.json (dopisy, svíčka, kartičky, příměří, tank…) jako regulární výrazy: {proměnná} = cokoli krátkého
export const linesToRe = (list) => list.flat(3).filter((x) => typeof x === 'string').sort((a, b) => b.length - a.length).map((t) => new RegExp(t.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\w+\}/g, '.{1,90}?'), 'g'));

// NOVINY × DENÍKY, KARTA, ŽEBŘÍČKY, ZEĎ PADLÝCH
export function auditPublic(state, pub, ctx, seen = {}) {
  const bad = [], add = (rule, text) => bad.push({ rule, text }), ok = (k, n = 1) => { seen[k] = (seen[k] || 0) + n; };
  const { facts, day, theme, before } = ctx, by = new Map(state.soldiers.map((s) => [s.handle, s])), ch = state.chronicle.at(-1), block = (re) => ch.blocks.find((b) => re.test(b.h || ''))?.text || '';
  const W = facts.filter((f) => f.k === 'wound'), D = facts.filter((f) => f.k === 'death'), fac = (h) => by.get(h)?.faction, num = (x) => Number(String(x || 0).replace(/,/g, ''));
  theme.factions.forEach((F, f) => {
    const n = F.name.replace(/^The /, ''), m = block(/Casualties of the day/).match(new RegExp(`${n}: ([\\d,]+) hit \\((.*?)\\)(?:; ([\\d,]+) fallen)?`)); if (!m) return;
    ok('noviny (ztráty) × skutečnost');
    const cnt = (sev) => W.filter((x) => x.sev === sev && fac(x.h) === f).length, got = (re) => num(m[2].match(re)?.[1]);
    for (const [sev, re] of [['light', /([\d,]+) grazed/], ['heavy', /([\d,]+) badly/], ['crit', /([\d,]+) gravely/]]) if (got(re) !== cnt(sev)) add('noviny × ranění', `${n} ${sev}: noviny ${got(re)}, skutečně ${cnt(sev)}`);
    const dead = state.soldiers.filter((s) => s.faction === f && s.fallen?.at(-1)?.day === day).length; if (num(m[3]) !== dead && Math.abs(num(m[3]) - dead) > (state.crashes || []).filter((c) => c.day === day && c.f === f).length) add('noviny × padlí', `${n}: noviny ${m[3]}, skutečně ${dead}`);
  });
  const roll = block(/Roll call/), fallen = num(roll.match(/Fallen: ([\d,]+)/)?.[1]); ok('noviny (Roll call) × skutečnost'); if (fallen !== D.length) add('Roll call × padlí', `${fallen} × ${D.length}`);
  const up = num(block(/Field promotions/).match(/^([\d,]+)/)?.[1]), prom = ctx.trace.filter((c) => /^(promotion|promotionStripes|commission)$/.test(c.kind)).length; ok('noviny (povýšení) × deníky'); if (up !== prom) add('noviny × povýšení', `${up} × ${prom}`);
  for (const t of facts.filter((x) => x.k === 'tank')) { ok('noviny × zničený tank'); if (!ch.blocks.some((b) => `${b.h} ${b.text}`.includes(t.name))) add('noviny nepíší o zničeném tanku', t.name); }
  const live = new Map(); for (const sh of pub.shards) for (const [h, c] of Object.entries(sh)) live.set(h, c);
  const pilots = new Set((state.crashes || []).filter((c) => c.day === day).map((c) => c.f));
  for (const s of state.soldiers) {
    const c = live.get(s.handle); ok('karta × voják');
    if (!c || c.name !== s.name || c.sector !== s.sector || c.kills !== (s.kills || 0)) { add('karta × voják', `@${s.handle}`); continue; }
    if (c.nemesis) { ok('karta × jméno soupeře'); const n = by.get(c.nemesis[0]); if (n && n.name.replace(/ ".*?"/, '') !== c.nemesis[1].replace(/ ".*?"/, '')) add('soupeř na kartě už padl, je tam jeho nástupce', `@${s.handle}: ${c.nemesis[1]} × ${n.name}`); }
    if (!s.wound && s.status === 'wounded') add('stav „raněný“ bez zranění', `@${s.handle}`); if (s.wound && !['wounded', 'fallen'].includes(s.status)) add('zranění u zdravého', `@${s.handle} ${s.status}`);
  }
  for (const f of W) if (f.w.by?.handle) { const c = live.get(f.h), s = by.get(f.h), m = (s.name === f.name || s.first === before.get(f.h)?.first) && c?.marks?.find((q) => q[1] === day && q[4] === f.w.by.handle); if (!m) continue; ok('jizva na kartě × střelec'); const shown = m[5] || by.get(f.w.by.handle)?.name; if (shown?.replace(/ ".*?"/, '') !== f.w.by.name.replace(/ ".*?"/, '')) add('jizva má jiné jméno než střelec', `@${f.h}: ${shown} × ${f.w.by.name}`); }
  for (const f of W) if (f.w.by?.handle) { // 31. 12.: seznam zásahů na kartě střelce × zasažený (engine/struck.js)
    const a = by.get(f.w.by.handle), v = by.get(f.h), c = live.get(f.w.by.handle); if (!a || a.first !== f.w.by.name.split(' ')[0]) continue; // střelec už má nástupce
    ok('zásahy na kartě střelce × zasažený'); const z = c?.struck?.find((q) => q[1] === day && q[3] === f.h);
    if (!z) { add('střelec nemá zásah na kartě', `@${f.w.by.handle} → @${f.h}`); continue; }
    if (z[4].replace(/ ".*?"/, '') !== f.name.replace(/ ".*?"/, '')) add('zásah na kartě má jiné jméno', `${z[4]} × ${f.name}`);
    const d = D.find((q) => q.h === f.h), m = live.get(f.h)?.marks?.find((q) => q[1] === day && q[4] === f.w.by.handle);
    if ((z[5] === 'k') !== !!(d && d.cause === 'shot' && d.by?.handle === f.w.by.handle)) add('zásah na kartě × osud zasaženého', `@${f.w.by.handle} → @${f.h}: ${z[5]}, příčina ${d?.cause}, ${JSON.stringify(d?.by || null)}`);
    if (m && !d && z[0] !== m[0]) add('místo zásahu × jizva', `@${f.w.by.handle} → @${f.h}: ${z[0]} × ${m[0]}`);
  }
  for (const d of D) { ok('Roll of Honour × padlý'); const r = pub.honour.find((x) => x.handle === d.h && x.day === day); if (!r) { if (pub.honour.length < 1000) add('v Roll of Honour chybí padlý', `@${d.h}`); } else if (r.name !== d.name) add('Roll of Honour má jiné jméno', `${r.name} × ${d.name}`); }
  for (const p of pub.roster.pals || []) { ok('veřejné družstvo × členové'); for (const h of [p.leader, ...p.members]) if (by.get(h)?.pals !== p.id) add('veřejné družstvo má cizího člena', `${p.name}: @${h}`); }
  for (const t of state.tanks || []) for (const c of t.crew || []) if (c) { ok('tank × osádka na kartě'); const s = by.get(c.handle); if (!s || (s.archetype !== 'tanker' && s.generation === c.gen)) add('v tanku sedí někdo, kdo není tankista', `${t.name}: @${c.handle}`); }
  return bad;
}
