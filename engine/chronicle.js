import { showDay } from './day.js';
import { raceStatus } from './race.js';
// Kronika dne: automatický zápis do Deníku fronty po každém denním tahu.
// Jmenuje skutečné hráče (@handle → na webu odkaz na kartu vojáka). Deterministická: stejný stav + den = stejný text.

import { rngFor, pick } from './rng.js';
import { fill } from './story.js';

// Pořadí důležitosti událostí do kroniky (nejvýš = nejdřív)
const PRIORITY = { nick: 7, raid: -1, captured: 6, fallen: 9, heir: 8, 'arc-end': 7, missing: 6, enemy: 6, returned: 5, promotion: 5, wounded: 4, comrade: 4, 'arc-start': 3, recovered: 2, arc: 1 };
const MAX_HIGHLIGHTS = 5;

const list = (handles, max = 8) => {
  const shown = handles.slice(0, max).map((h) => `@${h}`);
  const rest = handles.length - shown.length;
  if (rest > 0) shown.push(`${rest} more`);
  return shown.length > 1 ? `${shown.slice(0, -1).join(', ')} and ${shown.at(-1)}` : shown[0] || '';
};

// Týdenní přehled (17. 12., přání hráčů z Discordu: „jednou týdně v Gazette, kolik lidí plní kterou roli, ať strany vědí, co je nejvíc potřeba“):
// každý 7. zobrazený den. Počty rolí po stranách, role, kterých má strana nejméně proti druhé straně, a nejlepší na frontě (celoživotní čísla této generace).
function weeklyBlocks(state, theme, day) {
  if (showDay(theme, day) % 7 !== 0) return [];
  const short = (f) => theme.factions[f].name.replace(/^The /, '');
  const special = new Set(['pilot', 'tanker', 'officer', 'rifleman']);
  const live = state.soldiers.filter((s) => s.status !== 'fallen');
  const side = (f) => live.filter((s) => s.faction === f);
  const cnt = theme.factions.map((_, f) => { const o = {}; for (const s of side(f)) o[s.archetype] = (o[s.archetype] || 0) + 1; return o; });
  const tot = theme.factions.map((_, f) => Math.max(1, side(f).length));
  const name = (id) => theme.archetypes.find((a) => a.id === id)?.name || id;
  const roles = theme.archetypes.map((a) => a.id).filter((id) => cnt.some((c) => c[id]));
  const out = [{
    h: 'The week by role',
    items: theme.factions.map((_, f) => `${short(f)}: ${roles.filter((id) => cnt[f][id]).map((id) => `${name(id)} ${cnt[f][id]}`).join(', ')}.`),
  }];
  // „nejvíc potřeba“: role (mimo speciální), kde má strana nejmenší podíl oproti druhé straně
  const need = theme.factions.map((_, f) => roles.filter((id) => !special.has(id)).map((id) => ({ id, gap: (cnt[1 - f][id] || 0) / tot[1 - f] - (cnt[f][id] || 0) / tot[f] })).filter((x) => x.gap > 0.004).sort((a, b) => b.gap - a.gap).slice(0, 2).map((x) => name(x.id)));
  const needLine = need.map((n, f) => (n.length ? `${short(f)}: ${n.join(' and ')}` : null)).filter(Boolean);
  if (needLine.length) out[0].items.push(`Fewest compared with the enemy: ${needLine.join('. ')}.`);
  const wounded = theme.factions.map((_, f) => side(f).filter((s) => s.status === 'wounded').length);
  out[0].items.push(`Wounded waiting for care: ${theme.factions.map((_, f) => `${short(f)} ${wounded[f]} (stretcher bearers ${cnt[f].medic || 0})`).join(' · ')}.`);
  const top = (fn, label, unit) => {
    const best = [...live].sort((a, b) => fn(b) - fn(a))[0];
    return best && fn(best) > 0 ? `${label}: ${best.name} (@${best.handle}), ${short(best.faction)}, ${fn(best)} ${unit}.` : null;
  };
  const best = [top((s) => s.hits || 0, 'Best shot', 'hits'), top((s) => s.treated || 0, 'Most patients treated', 'treated'), top((s) => s.kills || 0, 'Most kills', 'kills'), top((s) => s.raids || 0, 'Most night raids', 'raids')].filter(Boolean);
  if (best.length) out.push({ h: 'Best on the line', items: best });
  return out;
}

export function writeChronicle(state, day, { theme, story, weather, events = [], decided = null, news = [], title: fixedTitle = null }) {
  const rand = rngFor(theme.id, 'chronicle', day);
  const short = (f) => theme.factions[f].name.replace(/^The /, '');
  const place = pick(rand, story.places);
  const blocks = [];

  if (weather) blocks.push({ text: pick(rand, weather.diary) });

  // velké zprávy (dobytí kóty) jdou na začátek
  blocks.unshift(...[...news.filter((n) => !n.routine), ...news.filter((n) => n.routine)].map((n) => ({ h: n.h, text: n.text, kind: n.kind, ...(n.kind === 'world' ? { who: n.who, by: n.by, topic: n.topic } : n.kind === 'extra' ? { who: n.who, by: n.by, lead: n.lead, band: n.band, deck: n.deck, pic: n.pic, cap: n.cap } : n.kind === 'truce' ? { who: n.who, by: n.by } : {}) })));

  // noví vojáci: narukovali během včerejška (state.day byl day-1)
  const fresh = state.soldiers.filter((s) => s.enlisted === day - 1 && s.generation === 1);
  if (fresh.length) {
    const by = theme.factions.map((_, f) => fresh.filter((s) => s.faction === f).length);
    const parts = by.map((n, f) => (n ? `${short(f)} ${n}` : null)).filter(Boolean); // 18. 11. (uživatel): jen počty, bez jmen
    blocks.push({
      h: 'New on the line',
      text: `${fresh.length === 1 ? 'One new soldier' : `${fresh.length} new soldiers`} came up the line: ${parts.join(', ')}.`,
    });
  }

  if (decided) {
    // po frakcích: „The Hegemony chose HOSPITAL (14 to 10).“; strana bez hlasů je popsaná ve výsledku (decided.text)
    const tally = (f) => Object.values(decided.counts[f]).sort((x, y) => y - x).join(' to ');
    const answer = decided.perFaction
      ? decided.winners.map((kw, f) => (kw ? `The ${short(f)} chose ${kw} (${tally(f)}).` : '')).filter(Boolean).join(' ')
      : `The answer was ${decided.winner}.`;
    blocks.push({ h: 'The front decided', text: `${decided.question} ${answer} ${decided.text || ''}`.replace(/\s+/g, ' ').trim() });
  }

  // nejzajímavější zápisy dne, každý hráč nejvýš jednou
  // 29. 11. (uživatel: „stejná věta o padlém včera i dnes“): šablona, která byla v Gazette v posledních 8 vydáních, se vybírá jen když není z čeho
  const recentTpl = new Set((state.chronicle || []).slice(-8).flatMap((c) => (c.blocks || []).flatMap((b) => b.tpls || [])));
  const ranked = events
    .filter((e) => !e.raid) // výprava má vlastní článek
    .map((e, i) => ({ ...e, i, p: (PRIORITY[e.type] ?? 0) + (state.soldiers.find((s) => s.handle === e.handle)?.claimed ? 0.5 : 0) + rngFor(e.handle, day)() * 0.4 }))
    .sort((a, b) => b.p - a.p || a.i - b.i);
  const top = [];
  const seen = new Set();
  const take = (fresh) => {
    for (const e of ranked) {
      if (top.length >= MAX_HIGHLIGHTS) return;
      if (top.includes(e)) continue;
      if (fresh && e.tpl && recentTpl.has(e.tpl)) continue;
      // každý hráč i každá šablona nejvýš jednou (ať se v jednom dni neopakuje stejná historka)
      if (seen.has(e.handle) || (e.other && seen.has(e.other)) || (e.tpl && seen.has(e.tpl))) continue;
      seen.add(e.handle);
      if (e.tpl) seen.add(e.tpl);
      if (e.other) seen.add(e.other);
      top.push(e);
    }
  };
  take(true); take(false);
  top.sort((a, b) => b.p - a.p || a.i - b.i);
  if (top.length) {
    blocks.push({
      h: 'From the service records',
      items: top.map((e) => `${e.text} (@${e.handle}${e.other ? `, @${e.other}` : ''})`),
      tpls: top.map((e) => e.tpl).filter(Boolean),
    });
  }

  // ztráty a síla
  const count = (st) => events.filter((e) => e.type === st).map((e) => e.handle);
  const losses = [
    ['Wounded', count('wounded')],
    ['Missing', count('missing')],
    ['Taken prisoner', count('captured')],
    ['Fallen', count('fallen')],
  ].filter(([, h]) => h.length);
  const alive = theme.factions.map((_, f) => state.soldiers.filter((s) => s.faction === f && s.status !== 'fallen').length);
  blocks.push({
    h: 'Roll call',
    text:
      (losses.length ? losses.map(([k, h]) => `${k}: ${h.length}.`).join(' ') + ' ' : 'No losses reported. ') + // 18. 11. (uživatel): jen čísla
      `Strength on the line: ${theme.factions.map((_, f) => `${short(f)} ${alive[f]}`).join(' · ')}.`,
  });

  blocks.splice(blocks.length - 1, 0, ...weeklyBlocks(state, theme, day)); // týdenní přehled rolí a nejlepších (před Roll call)

  // stav závodu o kótu
  const race = theme.race && state.race ? (() => {
    const st = raceStatus(state, theme), need = st.need, c = st.counts, name = st.name;
    if (st.paused) return null; // pauza mezi závody / další závod ještě není vymyšlený: žádný náhled (uživatel 5. 12.)
    const lead = c[0] === c[1] ? null : c[0] > c[1] ? 0 : 1;
    const unit = st.type === 'kills' ? ' enemy dead' : '';
    return { h: `The race for ${name}`, text: `${theme.factions.map((_, f) => `${short(f)} ${c[f]}/${need}${unit}`).join(' · ')}. ` +
      (lead == null ? (st.type === 'kills' ? 'Dead level.' : 'Dead level. One recruit could change everything.') : `The ${short(lead)} lead by ${Math.abs(c[0] - c[1])}. ${need - c[lead]} more and the heights are theirs.`) };
  })() : null;
  if (race) blocks.splice(blocks.length - 1, 0, race);

  // titulek: velká zpráva dne (dobytí kóty, bombardování, výprava). Každodenní rubriky (routine: palba přes drát, obvaziště)
  // titulkem být nesmí, jinak se noviny každý den jmenují stejně; bez velké zprávy rozhoduje počasí a místo.
  // titulek se neopakuje ani u velkých zpráv: bere se první, který v posledních pěti vydáních nebyl
  const recent = new Set((state.chronicle || []).slice(-5).map((c) => c.title));
  const lead = news.filter((n) => !n.routine).find((n) => !recent.has(n.h));
  // stejné počasí dva dny po sobě nesmí dát stejný titulek: vybírá se z titulků, které v posledních pěti vydáních nebyly
  const fromWeather = () => {
    const all = weather.titles.map((t) => fill(t, { place }, rand));
    const fresh = all.filter((t) => !recent.has(t));
    return pick(rand, fresh.length ? fresh : all);
  };
  const title = fixedTitle || (lead ? lead.h : weather ? fromWeather() : `Day ${showDay(theme, day)}`);
  return { day, kind: 'chronicle', by: 'Field Telegraph', title, weather: weather?.id ?? null, blocks };
}
