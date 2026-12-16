// Celkový audit stavu hry (16. 12.): odehraje N dní skutečným enginem na kopii dnešního stavu z gitu a po každém dni zkontroluje,
// že se nic nerozbilo: zápisy (nevyplněné proměnné, undefined/NaN, budoucí dny, dva zápisy v jednom dni, živý voják bez zápisu),
// stavy vojáků (raněný bez zranění, padlý bez příčiny, padlý bez nástupce), místa (dva živí na jednom místě), čísla (NaN),
// lůžka, posádky tanků, noviny a kronika. Nic neukládá.
//   node tools/audit-state.mjs [--days 20] [--tanks] [--show 5]
import { execSync } from 'node:child_process';
import { loadTheme } from './lib.mjs';
import { dailyTick } from '../engine/roster.js';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const DAYS = Number(arg('--days', 20)), SHOW = Number(arg('--show', 5)), TANKS = process.argv.includes('--tanks');
const L = loadTheme();
const theme = structuredClone(L.theme), story = L.story;
if (TANKS) theme.tanks.enabled = true;

// stav z gitu (origin/main), včetně zápisů po částech
function stateFromGit(ref) {
  execSync(`git fetch -q origin main`, { stdio: 'ignore' });
  const st = JSON.parse(execSync(`git show ${ref}:data/state.json`, { maxBuffer: 1 << 30 }).toString());
  const files = execSync(`git ls-tree --name-only ${ref} data/state-records/`).toString().trim().split('\n').filter(Boolean);
  const recs = {};
  for (const f of files) Object.assign(recs, JSON.parse(execSync(`git show ${ref}:${f}`, { maxBuffer: 1 << 30 }).toString()));
  for (const s of st.soldiers) if (!Array.isArray(s.record)) s.record = recs[s.handle] || recs[s.id] || [];
  return st;
}
const state = stateFromGit('origin/main');
const bad = new Map();
const flag = (kind, msg) => { if (!bad.has(kind)) bad.set(kind, []); bad.get(kind).push(msg); };
const BADTXT = /\{[a-zA-Z]+\}|\bundefined\b|\bNaN\b|\[object Object\]|\bnull\b(?! and void)|  +\S|\.\.(?!\.)|\s[,.](?!\.)/;
const num = (v) => v == null || Number.isFinite(v);

for (let d = 0; d < DAYS; d++) {
  const before = new Map(state.soldiers.map((s) => [s.id, { len: s.record.length, gen: s.generation || 1 }]));
  dailyTick(state, theme, story, { now: Date.parse('2026-12-20T13:00:00Z') + d * 864e5 });
  const day = state.day;
  const pos = new Map();
  for (const s of state.soldiers) {
    const tag = `D${day} @${s.handle}`;
    // zápisy
    const today = s.record.filter((r) => r[0] === day);
    if (today.length > ((s.fallen || []).some((p) => p.day === day) ? 2 : 1)) flag('dva zápisy v jednom dni', `${tag}: ${today.length}× | ${today.map((r) => r[1].slice(0, 70)).join(' || ')}`); // padlý + nástupce v jeden den = 2 zápisy (dvě generace)
    for (const r of s.record.slice(before.get(s.id)?.len ?? 0)) {
      if (!Array.isArray(r) || typeof r[1] !== 'string') { flag('zápis není [den, text]', `${tag}: ${JSON.stringify(r).slice(0, 80)}`); continue; }
      if (r[0] > day) flag('zápis z budoucnosti', `${tag}: den ${r[0]}`);
      const m = r[1].match(BADTXT);
      if (m) flag(`text: „${m[0]}“`, `${tag}: …${r[1].slice(Math.max(0, m.index - 70), m.index + 50)}…`);
      if (!r[1].trim()) flag('prázdný zápis', tag);
    }
    for (let i = 1; i < s.record.length; i++) if (s.record[i][0] < s.record[i - 1][0]) { flag('zápisy mimo pořadí', `${tag}: ${s.record[i - 1][0]} → ${s.record[i][0]}`); break; }
    // stav
    if (s.status === 'fallen') flag('padlý bez nástupce po tahu', `${tag} (${s.cause?.kind})`);
    if (s.status === 'wounded' && !s.wound) flag('raněný bez zranění', tag);
    if (s.status === 'active' && s.wound && s.wound.sev !== 'light') flag('aktivní s těžkým zraněním', `${tag} ${s.wound.sev}`);
    if (s.status !== 'fallen' && s.status !== 'captured' && !today.length && s.status !== 'missing') flag('živý voják bez dnešního zápisu', `${tag} (${s.archetype}, ${s.status})`);
    for (const k of ['xp', 'hits', 'kills', 'tankKills', 'treated', 'scars', 'tough', 'rank']) if (!num(s[k])) flag('číslo NaN', `${tag}.${k}=${s[k]}`);
    for (const p of s.fallen || []) if (!p.cause?.kind) flag('padlá generace bez příčiny', `${tag} gen ${p.gen}`);
    if (s.generation > 1 && !(s.fallen || []).length) flag('nástupce bez padlého předka', tag);
    // místa
    if (s.status !== 'fallen' && s.pos) { const k = s.pos.join(','); if (pos.has(k)) flag('dva živí na jednom místě', `${tag} a @${pos.get(k)} (${k})`); else pos.set(k, s.handle); }
    // tankisté
    if ((s.archetype === 'tanker') !== !!s.tank && s.status !== 'fallen') flag('tankista bez tanku / tank bez tankisty', `${tag} ${s.archetype} ${JSON.stringify(s.tank)}`);
    if (s.archetype === 'pilot' && s.tank) flag('pilot i tankista', tag);
  }
  // lůžka
  for (const [f, side] of (state.battle?.sides || []).entries()) {
    const ids = side.beds || [];
    if (new Set(ids).size !== ids.length) flag('lůžko dvakrát', `D${day} strana ${f}`);
    for (const id of ids) { const s = state.soldiers.find((x) => x.id === id); if (!s || s.status === 'fallen' || !s.wound) flag('na lůžku zdravý nebo mrtvý', `D${day} ${id} ${s?.status}`); else if (s.faction !== f) flag('lůžko cizí strany', `D${day} @${s.handle}`); }
  }
  // posádky
  const seats = new Map();
  for (const t of state.tanks || []) for (const c of t.crew || []) if (c) { if (seats.has(c.id)) flag('voják ve dvou místech tanku', `D${day} ${c.handle}`); seats.set(c.id, t.name); }
  // kronika a noviny
  const ch = state.chronicle?.at(-1);
  const walk = (v, path) => { if (typeof v === 'string') { const m = v.match(BADTXT); if (m) flag(`noviny: „${m[0]}“`, `D${day} ${path}: …${v.slice(Math.max(0, m.index - 60), m.index + 40)}…`); } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`)); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`); };
  if (ch) walk(ch, 'kronika');
  process.stdout.write(`D${day}: ${state.soldiers.length} vojáků, padlých dnes ${state.soldiers.filter((s) => (s.fallen || []).some((p) => p.day === day)).length}\n`);
}
const kinds = [...bad.entries()].sort((a, b) => b[1].length - a[1].length);
console.log(`\nProblémy (${kinds.reduce((a, [, l]) => a + l.length, 0)}):`);
for (const [k, l] of kinds) { console.log(`- ${k}: ${l.length}`); for (const m of l.slice(0, SHOW)) console.log(`    ${m}`); }
console.log('DONE');
