// Kontrola deníků proti skutečnosti (28. 12., hráč: „these reports don't line up“). Engine při `ctx.facts` zapisuje, co se opravdu stalo
// (zranění, smrt, kdo za to může); tady se s tím porovnají deníky VŠECH zúčastněných. Dřívější testy četly každý deník zvlášť.
import { tplKey } from './story.js';
import { FACETS, facetOf } from './agree.js';
import { partFromText } from './parts.js';

// klíč šablony → jméno sady (nightRaidStabbed, shotHit…)
export function tplIndex(story) {
  const m = new Map();
  for (const [k, v] of Object.entries(story)) if (Array.isArray(v)) for (const t of v) if (typeof t === 'string') m.set(tplKey(t), k);
  return m;
}
const DEADWORDS = /\b(killed|did not get up|was dead|died|never moved again|on the spot)\b/;

// before: Map handle → { name, len } před tahem. Vrací [{ rule, text }].
export function auditDiaries(state, facts, before, day, story) {
  const bad = [], add = (rule, text) => bad.push({ rule, text }), idx = tplIndex(story);
  const by = new Map(state.soldiers.map((s) => [s.handle, s]));
  const dayText = (h) => { const s = by.get(h), b = before.get(h); return s ? s.record.slice(b?.len ?? 0).filter((e) => e[0] === day).map((e) => e[1]).join(' ') : ''; };
  const has = (text, name) => text.includes(name) || text.includes(name.replace(/^(\S+) "[^"]+" /, '$1 '));
  const W = facts.filter((f) => f.k === 'wound'), D = facts.filter((f) => f.k === 'death'), T = facts.filter((f) => f.k === 'text');
  const dead = new Map(D.map((d) => [d.h, d]));
  const texts = new Map(); for (const t of T) (texts.get(t.h) || texts.set(t.h, []).get(t.h)).push({ ...t, set: idx.get(t.tpl) });

  // 1) kdo koho zasáhl, mají v deníku OBA
  for (const f of W) {
    const b = f.w.by; if (!b?.handle) continue;
    const src = f.w.raid ? (f.w.back ? (f.w.repelled ? 'raid odražen' : 'raid cesta zpět') : f.w.nade ? 'granát' : 'raid') : 'výstřel';
    if (!has(dayText(b.handle), f.name)) add(`útočník o zásahu neví (${src})`, `@${b.handle} zasáhl ${f.name}: ${dayText(b.handle).slice(0, 260) || '—'}`);
    if (!has(dayText(f.h), b.name)) add(`zasažený neví, kdo ho zasáhl (${src})`, `@${f.h} od ${b.name}: ${dayText(f.h).slice(0, 260) || '—'}`);
  }
  // 2) kdo přežil, o tom útočník nepíše jako o mrtvém; kdo padl na místě, není u útočníka jen „raněný“
  for (const f of W) {
    const b = f.w.by; if (!b?.handle) continue;
    const seg = (texts.get(b.handle) || []).filter((t) => has(t.text, f.name) && !/^nemesis|weaponMark|^killed|Fell|Killed$/.test(t.set || ''));
    for (const t of seg) {
      const i = t.text.indexOf(f.name), says = DEADWORDS.test(t.text.replace(/The line was dead/, '')) || /Kill$/.test(t.set || '');
      if (says && !dead.has(f.h) && i >= 0) add('útočník píše „zabit“, voják žije', `${t.set}: ${t.text}  || @${f.h}: ${dayText(f.h).slice(0, 220)}`);
    }
  }
  // 3) kdo je těžce raněný nebo mrtvý, už ten den nic nepodniká
  for (const [h, list] of texts) {
    let down = null;
    for (const t of list) {
      const act = ['shot', 'wiring'].includes(t.type) || (t.type === 'raid' && !/^stormPatch|nightRaidInside|nightRaidGrenadeMiss/.test(t.set || '')) || (t.type === 'patient');
      if (down && act) add('po těžkém zranění nebo smrti ještě bojuje', `@${h} po „${down.set}“ → ${t.set}: ${t.text}`);
      if (t.type === 'wounded' || t.type === 'fallen') down = t;
      if (t.type === 'fallen' && list.indexOf(t) < list.length - 1) add('zápis po smrti', `@${h}: ${list.slice(list.indexOf(t)).map((x) => `${x.set}: ${x.text}`).join(' | ')}`);
    }
  }
  // 4) dvojice textů o téže události mluví o stejné zbrani, místě a denní době
  for (const f of W) {
    const b = f.w.by; if (!b?.handle) continue;
    const a = (texts.get(b.handle) || []).filter((t) => has(t.text, f.name) && !/^nemesis/.test(t.set || '')), v = (texts.get(f.h) || []).filter((t) => has(t.text, b.name) && !/^nemesis/.test(t.set || ''));
    for (const x of a) for (const y of v) if (['shot', 'raid'].includes(x.type) !== ['shot', 'raid'].includes(y.type)) for (const k of Object.keys(FACETS)) {
      const p = facetOf(k, x.text), q = facetOf(k, y.text);
      if (p && q && p !== q) add(`neshoda: ${k}`, `${x.set} [${p}] ${x.text}  || ${y.set} [${q}] ${y.text}`);
    }
  }
  // 5) místo zranění se v jednom dni nemění
  const PART = { head: 'head', cheek: 'head', neck: 'neck', shoulder: 'arm', arm: 'arm', hand: 'arm', chest: 'body', side: 'body', leg: 'leg', foot: 'leg' };
  for (const [h, list] of texts) {
    const f = W.filter((x) => x.h === h).at(-1), hit = list.find((t) => t.type === 'hit' || t.type === 'wounded');
    if (!f || !hit) continue;
    const s = by.get(h), m = s?.marks?.findLast?.((q) => q.d === day);
    if (m && s.name === f.name && f.w.part && m.p !== f.w.part) add('jizva má jiné místo než zranění', `@${h} ${m.p} × ${f.w.part}`);
    const tr = dayText(h).match(/(?:wrapped the|bandaged the) (\w+)/)?.[1];
    if (tr && f.w.part && PART[tr] && PART[tr] !== PART[f.w.part]) add('obvaz na jiném místě než rána', `@${h} rána ${f.w.part}: ${dayText(h).slice(0, 300)}`);
  }
  // 6) jméno u @účtu patří tomu, kdo ten den sloužil
  for (const [h, b] of before) for (const m of dayText(h).matchAll(/ (?:by|Raider:) ([A-Z][^()@]{2,60}?) of the (?:Hegemony|Concord) \(@([\w.]+)\)/g)) {
    const ok = [before.get(m[2])?.name, by.get(m[2])?.name]; if (!ok.includes(m[1])) add('jméno nepatří k účtu', `@${h}: ${m[0]} (má být ${ok[0]})`);
  }
  // 7) raněný nebo zabitý vždy ví, co se mu stalo
  for (const f of W) if (!(texts.get(f.h) || []).some((t) => ['hit', 'wounded', 'fallen', 'gas', 'tank'].includes(t.type))) add('zraněn, ale deník o tom mlčí', `@${f.h} ${f.sev} ${JSON.stringify({ ...f.w, by: f.w.by?.name }).slice(0, 160)}: ${dayText(f.h).slice(0, 200)}`);
  for (const d of facts.filter((f) => f.k === 'capped')) if (!(texts.get(d.h) || []).some((t) => ['hit', 'wounded'].includes(t.type))) add('denní strop smrtí: přežil bez zápisu', `@${d.h}: ${dayText(d.h).slice(0, 200)}`);
  // 8) kdo padl na místě, nemá zároveň zápis o zranění; medik a raněný se shodnou
  for (const o of facts.filter((f) => f.k === 'outright')) if (dead.has(o.h) && (texts.get(o.h) || []).some((t) => ['hit', 'wounded'].includes(t.type))) add('dvě verze smrti', `@${o.h} (${o.how}): ${(texts.get(o.h)).map((t) => t.text).join(' | ').slice(0, 400)}`);
  // 9) MEDICI: komu medik píše, toho opravdu ošetřoval; raněný jmenuje toho, komu se ošetření počítá; o mrtvém nepíše, že bude v pořádku; místo a plyn sedí
  const care = facts.filter((f) => f.k === 'care'), careOf = new Map(care.map((c) => [c.h, c]));
  for (const t of T.filter((x) => x.type === 'patient')) {
    const p = t.text.match(/\(@([\w.]+)\)$/)?.[1], c = careOf.get(p), q = dayText(p);
    if (!c) { add('medik píše o někom, koho neošetřoval', `@${t.h}: ${t.text}`); continue; }
    if (c.first && !dead.has(p) && !q.includes(t.name)) add('medik a raněný si odporují', `@${t.h}: ${t.text} || @${p}: ${q.slice(0, 260)}`);
    if (dead.has(p) !== (idx.get(t.tpl) === 'medicPatientLost')) add('medik píše o mrtvém jako o živém (nebo naopak)', `${t.text} || @${p}: ${q.slice(0, 260)}`);
    if (c.place === 'trench' && /aid post|onto the stretcher|on the stretcher|cart came/.test(t.text)) add('medik píše o jiném místě, než kde raněný leží', `${t.text} || @${p}: ${q.slice(0, 260)}`);
    if (c.gas && !/Lost|Gas/.test(idx.get(t.tpl))) add('plyn ošetřený jako rána', t.text);
  }
  for (const t of T.filter((x) => x.type === 'treated')) {
    const c = careOf.get(t.h), m = by.get(c?.medic);
    if (!m || !t.text.includes(before.get(m.handle)?.name ?? m.name)) add('raněný jmenuje jiného medika, než komu se ošetření počítá', `@${t.h}: ${t.text} (počítá se ${m?.name})`);
    if (m && m.name === before.get(m.handle)?.name && !dayText(m.handle).includes(before.get(t.h)?.name ?? t.name) && !/\d more/.test(dayText(m.handle))) add('raněný děkuje medikovi, medik o tom nic nemá', `@${t.h}: ${t.text} || @${m.handle}: ${dayText(m.handle).slice(0, 260)}`);
    if (c && c.medic === t.h) add('medik ošetřil sám sebe', t.text);
    if (dead.has(t.h)) add('zemřel, ale deník medikovi děkuje za život', `@${t.h}: ${dayText(t.h).slice(0, 300)}`);
    if (c?.gas && idx.get(t.tpl) !== 'treatedByGas') add('plyn ošetřený jako rána', t.text);
  }
  // 10) SMRT RANĚNÉHO: kde ležel a jak dlouho
  for (const d of D) {
    const t = (texts.get(d.h) || []).find((x) => x.type === 'fallen'), set = idx.get(t?.tpl) || '';
    if (set === 'diedNoBed' && d.place === 'trench' && /stretcher|aid post/.test(t.text)) add('zemřel v zákopu, deník píše nosítka nebo obvaziště', t.text);
    if (set === 'diedNoBed' && d.place === 'stretcher' && /in the (open )?trench at/.test(t.text)) add('zemřel na nosítkách, deník píše zákop', t.text);
    if (/^died/.test(set) && (set === 'diedInBed' ? d.bedDays : d.days) < 2 && /three days|two nights|third night|for days/i.test(t.text)) add('smrt po víc dnech, než ležel', `${d.days} dní: ${t.text}`);
    if (set === 'killedShot' && d.lying && !/already hurt|The wounded at|lying hurt|lay wounded/.test(t.text)) add('ležel raněný, deník ho popisuje jako zdravého', t.text);
  }
  // 11) ROLE STŘELCE sedí na zbraň v deníku zasaženého
  for (const f of W) {
    const r = f.w.by?.role; if (!r || f.w.raid) continue;
    for (const t of (texts.get(f.h) || []).filter((x) => ['hit', 'wounded', 'fallen'].includes(x.type))) {
      if (/\bsniper|sharpshooter/i.test(t.text.replace(/Shot by.*$/, '')) && r !== 'sniper') add('zasažený píše o odstřelovači, střílel někdo jiný', `${r}: ${t.text}`);
      if (/machine[- ]gun fire/i.test(t.text) && !['machinegunner', 'pilot'].includes(r)) add('zasažený píše o kulometu, střílel někdo jiný', `${r}: ${t.text}`);
      if (/single (shot|bullet)|One (shot|bullet)|A rifle/.test(t.text) && ['machinegunner', 'pilot'].includes(r)) add('zasažený píše o jedné ráně z pušky, střílel kulomet nebo letadlo', `${r}: ${t.text}`);
    }
  }
  // 11b) LEHCE raněný z raidu nejde na nosítka, těžce raněný neodejde po svých
  for (const f of W) if (f.w.raid) for (const t of (texts.get(f.h) || []).filter((x) => ['hit', 'wounded'].includes(x.type) && /^nightRaid/.test(idx.get(x.tpl) || ''))) {
    if (f.sev === 'light' && /on a stretcher|dragged|crawled|hit hard|nothing but pain/.test(t.text)) add('lehké zranění popsané jako těžké', t.text);
    if (f.sev !== 'light' && /only grazed|only a graze|a cut\b|bruised/.test(t.text)) add('těžké zranění popsané jako lehké', `${f.sev}: ${t.text}`);
  }
  // 12) TANKY: osádka i hodič se shodnou, čím byl zničen, kdo zůstal uvnitř; v noci žádný den; počty zabitých sedí
  for (const k of facts.filter((f) => f.k === 'tank')) {
    const all = [...k.crew, ...(k.by ? [k.by] : [])].flatMap((h) => (texts.get(h) || []).filter((t) => t.text.includes(k.name)).map((t) => ({ ...t, set: idx.get(t.tpl) || t.type })));
    for (const t of all) {
      if (/^tankCrew(Killed|Wounded|Bailed)/.test(t.set) || t.type === 'fallen') {
        if (/grenades/.test(t.text) && k.cause !== 'grenade') add('tank: jiná příčina zničení', `${k.cause}: ${t.text}`);
        if (/did not open the hatch/.test(t.text) && k.lost.length < k.crew.length) add('tank: „poklop neotevřeli“, ale část osádky vylezla', t.text);
      }
      if (/watched the crew climb out/.test(t.text) && k.lost.length === k.crew.length) add('tank: „osádka vylezla“, ale všichni zůstali uvnitř', t.text);
      if (/whole crew got out|Everybody got out|Nobody was missing/.test(t.text) && k.lost.length) add('tank: „všichni venku“, ale někdo zůstal uvnitř', t.text);
    }
    for (const h of k.crew) if (!(texts.get(h) || []).length) add('tank: člen osádky nemá zápis o zničení', `@${h} ${k.name}`);
  }
  for (const t of T.filter((x) => /^tankRaid(Commander|Crew)/.test(idx.get(x.tpl) || ''))) if (/\b(noon|supper|until dark|at dusk|all day)\b/.test(dayText(t.h))) add('tank v nočním raidu, deník mluví o dni', dayText(t.h).slice(0, 300));
  // 13) PILOTI nejsou v zákopu a v zákopu je nikdo nepotká
  for (const s of state.soldiers) if (s.archetype === 'pilot' && before.get(s.handle)?.name === s.name && before.get(s.handle)?.role === 'pilot') { const x = dayText(s.handle); if (/\b(fire step|parapet at|in the trench|dugout)\b/.test(x)) add('pilot má zápis ze zákopu', `@${s.handle}: ${x.slice(0, 260)}`); }
  // 14) ošetření i uzdravení jmenují stejné místo jako rána
  for (const t of T) { const c = careOf.get(t.h); if (t.type !== 'treated' || !c) continue; const m = t.text.match(/wrapped the (\w+) wound|bandaged the (\w+)\./), p = m && partFromText(m[1] || m[2]), w = (texts.get(t.h) || []).find((x) => ['hit', 'wounded'].includes(x.type) && idx.get(x.tpl) !== 'worsened'), q = w && partFromText(w.text); if (p && q && p !== q) add('obvaz jinde než rána', `${w.text} || ${t.text}`); }
  // 15) VZÁJEMNOST: kdo má v deníku setkání s jiným hráčem, toho má ve svém i ten druhý
  const byName = new Map(); for (const [h, b] of before) if (b.first) byName.set(`${b.first} ${b.family}`, byName.has(`${b.first} ${b.family}`) ? null : h);
  for (const [h, b] of before) {
    const x = dayText(h).replace(/ (Shot|Killed in the night raid) by [^()]*\(@[\w.]+\)\./g, ''); if (!x) continue;
    const mine = new Set((texts.get(h) || []).flatMap((t) => (/^(nemesis|weapon|treated|tankCrew|medic)/.test(idx.get(t.tpl) || t.type) ? [t.text] : [])));
    for (const m of x.replaceAll(/"[^"]+" /g, '').matchAll(/([A-Z][\w'-]+) ([A-Z][\w'-]+)/g)) {
      const o = byName.get(`${m[1]} ${m[2]}`); if (!o || o === h || dead.has(o) || (dead.has(h) && m[2] === b.family) || [...dead.values()].some((d) => d.name.replace(/"[^"]+" /, '') === m[0]) || /stripes/.test(x.slice(Math.max(0, x.replaceAll(/"[^"]+" /g, '').indexOf(m[0]) - 60))) || [...mine].some((q) => q.includes(m[2]))) continue;
      const y = dayText(o); if (!y.includes(b.name) && !y.includes(b.first)) add('setkání má v deníku jen jeden z dvojice', `@${h}: ${x.slice(0, 220)} || @${o}: ${y.slice(0, 160) || '—'}`);
    }
  }
  return bad;
}
