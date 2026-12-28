// Rodová puška (21. 12. 2026, uživatel): patron Field Post / Officers' Mess (kdo má psa) může dostat pušku po předkovi při KAŽDÉ smrti, už od první (22. 12., uživatel; dřív omylem až od 5. padlého);
// při každé další smrti je šance 20 % (někdo ji dostane hned, jiný později).
// weaponStories: občas (theme.weapon.memoryChance) si držitel vzpomene na předka, který pušku opravdu nosil; jméno, den a zářezy jsou z historie rodu.
// s.weapon = { variant: 0–3 (pažba), since: den, base: kills předků, které puška nese }. Zobrazené kills = base + kills živého vojáka.
// Čistý modul (jen rng): zápis do deníku dělá volající (soldier.js heir, dog.js grantDog). Bez bonusu k boji, jen vzhled a příběh.
import { rngFor, pick } from './rng.js';
import { eventEntry } from './story.js';
import { showDay } from './day.js';

export const weaponOn = (theme) => !!theme.weapon?.enabled;
export const needFallen = (theme) => theme.weapon?.needFallen ?? 1;
export const weaponKills = (s) => (s.weapon ? (s.weapon.base || 0) + (s.kills || 0) : 0);

// při smrti předchůdce (volá heir): patron se psem (rod má aspoň needFallen padlých, teď 1 = při každé smrti) dostane pušku s pravděpodobností theme.weapon.chance (20 %);
// kdo ji nedostane, má další šanci při další smrti. Losuje se stálým rng podle rodu a generace. Kills padlého se přepíšou do pušky (base).
export function dueWeapon(n, theme, day, prevKills = 0) {
  if (!weaponOn(theme) || n.weapon || !n.dog) return null;
  if ((n.fallen || []).length < needFallen(theme)) return null;
  if (rngFor(n.handle, 'weaponroll', n.generation || 0)() >= (theme.weapon.chance ?? 0.2)) return null;
  return { variant: Math.floor(rngFor(n.handle, 'weapon', 0)() * 4), since: day, base: prevKills || 0, from: n.fallen.length - 1 }; // from: od kterého padlého rodu puška putuje
}

// nástupce zdědí pušku; kills padlého se k ní připočtou
export function inheritWeapon(prev, prevKills) {
  return prev.weapon ? { ...prev.weapon, base: (prev.weapon.base || 0) + (prevKills || 0) } : null;
}

const NUM = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
const plain = (p, s) => (p.first && s.family ? `${p.first} ${s.family}` : p.name); // bez přezdívky: v přímé řeči by byly uvozovky v uvozovkách
// denní vzpomínky (volá roster.js po tahu): vrací [voják, text]
export function weaponStories(state, theme, story, day, today = null) {
  const out = [];
  if (!weaponOn(theme)) return out;
  for (const s of state.soldiers) {
    if (!s.weapon || !['active', 'wounded'].includes(s.status) || s.weapon.since === day || s.enlisted === day || (s.wound && s.wound.sev === 'light')) continue; // lehce raněný chodí: ani lůžko, ani hlídka
    const rand = rngFor(s.id, 'weaponday', day);
    if (rand() >= (theme.weapon.memoryChance ?? 0.15)) continue;
    const had = (s.fallen || []).filter((p, i, a) => i >= (s.weapon.from ?? a.length - 1) && !(s.weapon.gaps || []).some(([x, y]) => i >= x && i < y));
    if (!had.length) continue;
    const p = pick(rand, had), other = had.filter((x) => x !== p);
    const kinds = s.status === 'wounded' || s.wound ? ['weaponMemoryWard']
      : ['weaponMemory', 'weaponMemory', ...(p.kills && weaponKills(s) > 1 ? ['weaponMemoryKills'] : []), ...(p.day != null ? ['weaponMemoryDay'] : []), ...(other.length ? ['weaponMemoryTwo'] : [])];
    const kind = pick(rand, kinds.filter((k) => story[k]?.length).length ? kinds.filter((k) => story[k]?.length) : [null]);
    if (!kind) continue;
    out.push([s, eventEntry(kind, s, day, theme, story, { prev: plain(p, s), prev2: other.length ? plain(pick(rand, other), s) : '', pday: String(showDay(theme, p.day ?? day)), pmarks: p.kills === 1 ? 'One of them is' : `${NUM[p.kills] || p.kills} of them are` }, today)]);
  }
  return out;
}
