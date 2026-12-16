import { grantGun } from './gun.js';
import { grantMine } from './mine.js';
import { showDay } from './day.js';
// Závod frakcí o kóty: kdo první naverbuje `need` nových vojáků, dobude kótu.
// Odměna („výšina“): dělostřelectvo na poraženého, nižší nebezpečí pro vítěze / vyšší pro poraženého, stuha, titul hrdiny,
// zápis do záznamu všem vojákům a zpráva do deníku. Pak začíná nový závod o další kótu (počítají se jen noví rekruti).

import { eventEntry } from './story.js';
import { addEntry } from './soldier.js';
import { victoryQuote } from './world.js';

const short = (theme, f) => theme.factions[f].name.replace(/^The /, '');

// kolik nových vojáků je třeba na kótu (objectives[].need, jinak race.need); další kóty můžou být větší
export const raceNeed = (theme, idx) => raceObjective(theme, idx)?.need || theme.race.need;
// věta o cíli závodu („the first side to …“)
export const raceGoal = (theme, idx) => (raceObjective(theme, idx)?.type === 'kills'
  ? `the first side to kill ${raceNeed(theme, idx)} enemy soldiers takes it`
  : `the first side to bring ${raceNeed(theme, idx)} new soldiers takes it`);

export function raceObjective(theme, idx) {
  const list = theme.race?.objectives || [];
  if (!list.length) return null;
  const o = list[idx % list.length];
  const round = Math.floor(idx / list.length);
  return round ? { ...o, id: `${o.id}-${round + 1}`, name: `${o.name} (${round + 1})` } : o;
}

// počty narukovaných podle frakcí (nástupci padlých se nepočítají znovu – jsou to stejní hráči)
const counts = (state, theme) => theme.factions.map((_, f) => state.soldiers.filter((s) => s.faction === f).length);

// zabití: padlí soupeře od začátku závodu (záznamy rodů s.fallen, den padnutí > začátek závodu); recruits: noví vojáci
function killCounts(state, theme) {
  const from = state.race.startDay ?? Infinity;
  // 19. 11.: počítají se i dnešní padlí, kteří ještě nemají nástupce (status 'fallen'; nástupci vznikají až po vyhodnocení závodu),
  // jinak se závod rozhodl o den později a noviny psaly „-20 more“; 16. 12.: koho přejel vlastní tank (cause.own), nepříteli se nepočítá
  return theme.factions.map((_, f) => state.soldiers.reduce((a, s) => a + (s.faction !== f ? (s.fallen || []).filter((r) => (r.day ?? -1) > from && !r.cause?.own).length + (s.status === 'fallen' && (s.fallenDay ?? -1) > from && !s.cause?.own ? 1 : 0) : 0), 0));
}

export function raceStatus(state, theme) {
  if (!theme.race) return null;
  state.race ??= { idx: 0, base: theme.factions.map(() => 0) };
  const o = raceObjective(theme, state.race.idx);
  const type = o.type || 'recruits';
  // pauza po výhře (5. 12., uživatel): další kóta se otevře až po výbuchu miny / po pár dnech; pak se počítadlo vynuluje
  if (o.hold) return { id: o.id, name: o.name, type, need: o.need || theme.race.need, counts: [0, 0], paused: true, hold: true, reward: '', rewardKind: 'barrage' }; // kóta bez vymyšleného závodu (5. 12.): závod neběží
  if (state.race.startAt != null) {
    if (state.day < state.race.startAt) return { id: o.id, name: o.name, type, need: o.need || theme.race.need, counts: [0, 0], paused: true, startAt: state.race.startAt, reward: o.rewardText || theme.race.reward, rewardKind: o.reward || 'barrage' };
    state.race = { idx: state.race.idx, base: counts(state, theme), startDay: state.day, killsFrom: Object.fromEntries(state.soldiers.filter((x) => x.kills).map((x) => [x.handle, x.kills])) };
  }
  const cnt = type === 'kills' ? killCounts(state, theme) : counts(state, theme).map((n, f) => n - state.race.base[f]);
  return { id: o.id, name: o.name, type, need: o.need || theme.race.need, counts: cnt, reward: o.rewardText || theme.race.reward, rewardKind: o.reward || 'barrage' };
}

// Volá se po každém narukování. Vrací vítězství nebo null.
export function checkRace(state, theme, story, recruit) {
  const st = raceStatus(state, theme);
  if (!st || st.paused) return null;
  if (st.type === 'kills') return null; // závod o zabití se vyhodnocuje po boji (checkKillRace)
  const f = recruit.faction;
  if (st.counts[f] < st.need) return null;
  return winRace(state, theme, story, st, f, recruit);
}

// Závod „kdo první zabije N nepřátel“ (objectives[].type = 'kills'): po denním boji. Při shodě vyhrává ten, kdo má víc.
// Hrdina = voják vítězné strany, který od začátku závodu zabil nejvíc (s.kills; při shodě kdo střílel naposled).
export function checkKillRace(state, theme, story) {
  const st = raceStatus(state, theme);
  if (!st || st.paused || st.type !== 'kills') return null;
  const ok = st.counts.map((n) => n >= st.need);
  if (!ok.some(Boolean)) return null;
  // obě strany přes N týž den: vyhrává ta, která zabila víc; při přesné shodě nikdo, závod běží dál (19. 11., uživatel)
  if (ok[0] && ok[1] && st.counts[0] === st.counts[1]) return null;
  const f = ok[0] && ok[1] ? (st.counts[0] > st.counts[1] ? 0 : 1) : ok[0] ? 0 : 1;
  const from = state.race.killsFrom || {};
  const alive = state.soldiers.filter((s) => s.faction === f && s.status !== 'fallen');
  const hero = alive.sort((a, b) => ((b.kills || 0) - (from[b.handle] || 0)) - ((a.kills || 0) - (from[a.handle] || 0)) || (b.order || 0) - (a.order || 0))[0];
  return hero ? winRace(state, theme, story, st, f, hero) : null;
}

function winRace(state, theme, story, st, f, recruit) {
  const R = theme.race;
  const day = state.day;
  let mineAt = null;
  const v = {
    id: st.id, name: st.name, faction: f, day, hero: recruit.handle,
    from: day + 1, to: day + R.days, counts: st.counts,
    reward: st.rewardKind || 'barrage',
  };
  // odměna kóty: dělostřelectvo (výchozí) nebo pozorovatelna (theme.race.observation) na pár dní
  if (v.reward === 'observation') v.obsTo = day + (R.observation?.days || 3);
  else if (v.reward === 'logistics') { v.logTo = day + (R.logistics?.days || 3); v.to = day; } // lepší zásobování (19. 11.): jen zásoby, žádná výšina ani bezpečnější týden
  else if (v.reward === 'gun') { v.to = day; grantGun(state, f, st.id, (R.gun?.name || 'The {objective} gun').replace('{objective}', st.name), day); } // těžké dělo natrvalo (20. 11.), žádný bezpečnější týden
  else if (v.reward === 'mine') { v.to = day; mineAt = grantMine(state, theme, f, st.id, st.name, day); } // mina pod frontou (21. 11.): den kopání, pak výbuch, žádný bezpečnější týden
  else v.barrageTo = day + R.barrageDays;
  Object.assign(v, victoryQuote(theme, story, v) || {}); // citát vůdce (29. 11.)
  state.victories = [...(state.victories || []), v];
  // stuha všem vojákům vítězné strany, titul hrdinovi, zápis každému vojákovi obou stran
  const vars = (s) => ({ objective: st.name, us: short(theme, s.faction), them: short(theme, 1 - s.faction), day: String(showDay(theme, day)) });
  for (const s of state.soldiers) {
    if (s.status === 'fallen') continue;
    const won = s.faction === f;
    if (won) {
      s.medals ??= [];
      s.medals.push(`obj:${st.id}`);
    }
    const kind = s === recruit ? 'raceHero' : won ? 'raceWin' : 'raceLose';
    addEntry(s, day, eventEntry(kind, s, day, theme, story, vars(s)));
  }
  recruit.titles = [...(recruit.titles || []), `Hero of ${st.name}`];
  recruit.medals ??= [];
  recruit.medals.push(`hero:${st.id}`); // medaile za statečnost: jen pro hráče, který kótu rozhodl (ostatní vítězové dostanou stuhu obj:)
  state.news = [...(state.news || []), {
    day,
    h: `${short(theme, f)} took ${st.name}`,
    text: (st.type === 'kills'
      ? `The ${short(theme, f)} killed ${st.need} enemy soldiers first (${st.counts[f]} against ${st.counts[1 - f]}) and took ${st.name}. The deadliest rifle belonged to @${recruit.handle}. `
      : `The ${short(theme, f)} reached ${st.need} soldiers first (${st.counts[f]} against ${st.counts[1 - f]}) and took ${st.name}. The deciding rifle belonged to @${recruit.handle}. `) + `${v.reward === 'observation'
        ? `${(R.observation?.victory || '').replace('{days}', R.observation?.days || 3).replace('{objective}', st.name).replace('{them}', short(theme, 1 - f)).replace('{us}', short(theme, f))}, `
        : v.reward === 'logistics' ? `${logisticsText(R, st.name, short(theme, f))}. `
        : v.reward === 'mine' ? `${(R.mine?.victory || '').replaceAll('{objective}', st.name).replaceAll('{us}', short(theme, f)).replaceAll('{them}', short(theme, 1 - f))} `
        : v.reward === 'gun' ? `${(R.gun?.victory || '').replaceAll('{objective}', st.name).replaceAll('{us}', short(theme, f)).replaceAll('{them}', short(theme, 1 - f))} `
      : `For ${R.barrageDays} days the guns on the heights will pound the ${short(theme, 1 - f)} lines, `}` +
      `${v.reward === 'logistics' || v.reward === 'gun' || v.reward === 'mine' ? '' : `and for ${R.days} days the high ground keeps the ${short(theme, f)} safer. `}${raceObjective(theme, state.race.idx + 1).hold ? '' : `The race for ${raceObjective(theme, state.race.idx + 1).name} ${mineAt ? 'opens after the blast' : 'begins in ' + (R.pauseDays ?? 2) + ' days'}: ${raceGoal(theme, state.race.idx + 1)}.`}`,
  }];
  if (v.quote) { const nw = state.news.at(-1); nw.text = `\u201c${v.quote}\u201d \u2014 ${v.quoteBy}. ${nw.text}`; } // citát vůdce hned v hlášení
  state.race = { idx: state.race.idx + 1, startAt: mineAt?.at ?? day + (R.pauseDays ?? 2), base: counts(state, theme), startDay: day, killsFrom: Object.fromEntries(state.soldiers.filter((s) => s.kills).map((s) => [s.handle, s.kills])) };
  return v;
}

// násobek nebezpečí pro frakci v daný den podle platných vítězství
export function raceDanger(state, theme, faction, day) {
  let m = 1;
  for (const v of state.victories || []) {
    if (day < v.from || day > v.to) continue;
    m *= v.faction === faction ? theme.race.winDanger : theme.race.loseDanger;
  }
  return m;
}

// aktivní dělostřelectvo: cílová frakce, nebo null. visual = pro web už v den dobytí (palba je vidět hned, zásahy počítá boj až od dalšího dne)
// lepší logistika (odměna kóty, 19. 11.): dny from..logTo vítěz střílí theme.race.logistics.shots× denně
export function activeLogistics(state, day) {
  const v = (state.victories || []).filter((x) => x.logTo != null && day >= x.from && day <= x.logTo).at(-1);
  return v ? { by: v.faction, name: v.name, to: v.logTo } : null;
}
export const logisticsText = (R, objective, us) => (R.logistics?.victory || 'For {days} days better supplies come up {objective} to the {us} line')
  .replace('{days}', R.logistics?.days || 3).replace('{objective}', objective).replace('{us}', us).replace('{shots}', R.logistics?.shots || 2);

// Oprava odměny už vyhlášené kóty (příkaz convertReward): bombardování → logistika. Vrací text opravy do novin nebo null.
export function convertReward(state, theme, id, reward) {
  const v = (state.victories || []).find((x) => x.id === id);
  if (!v || reward !== 'logistics') return null;
  delete v.barrageTo; v.reward = 'logistics'; v.logTo = v.day + (theme.race.logistics?.days || 3); v.to = v.day; // jen zásoby, žádný bezpečnější týden
  const us = theme.factions[v.faction].name.replace(/^The /, '');
  return `Correction from headquarters: ${v.name} brought no guns. It brought better supplies. ${logisticsText(theme.race, v.name, us)}.`;
}

export function activeBarrage(state, day, visual = false) {
  // boj: dny from..barrageTo (poslední noc je tah dne barrageTo); web (visual): od dne dobytí do dne PŘED posledním tahem,
  // po posledním tahu už děla mlčí i na mapě (pokyn uživatele 14. 11.)
  const v = (state.victories || []).filter((x) => x.barrageTo != null && (visual ? day >= x.day && day < x.barrageTo : day >= x.from && day <= x.barrageTo)).at(-1);
  return v ? { target: 1 - v.faction, by: v.faction, name: v.name, since: v.day } : null;
}

// aktivní pozorovatelna (odměna kóty 'observation'): kdo vidí do zákopů soupeře, nebo null. visual = pro web už v den dobytí
export function activeObservation(state, day, visual = false) {
  const v = (state.victories || []).filter((x) => x.obsTo != null && day >= (visual ? x.day : x.from) && day <= x.obsTo).at(-1);
  return v ? { by: v.faction, target: 1 - v.faction, name: v.name, since: v.day, to: v.obsTo } : null;
}

// Čestné tituly: první narukovaný každé frakce + ruční tituly z tématu (theme.honors: { handle: "titul" }).
export function awardHonors(state, theme) {
  theme.factions.forEach((fac, f) => {
    const first = state.soldiers.find((s) => s.faction === f);
    const t = `First of the ${short(theme, f)}`;
    if (first && !(first.titles || []).includes(t)) first.titles = [...(first.titles || []), t];
  });
  for (const [handle, t] of Object.entries(theme.honors || {})) {
    const s = state.soldiers.find((x) => x.handle === handle);
    if (s && !(s.titles || []).includes(t)) s.titles = [...(s.titles || []), t];
  }
}
