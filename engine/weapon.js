// Rodová puška (21. 12. 2026, uživatel): patron Field Post / Officers' Mess (kdo má psa) dostane po 5 padlých v rodu pušku po 5. předkovi.
// s.weapon = { variant: 0–3 (pažba), since: den, base: kills předků, které puška nese }. Zobrazené kills = base + kills živého vojáka.
// Čistý modul (jen rng): zápis do deníku dělá volající (soldier.js heir, dog.js grantDog). Bez bonusu k boji, jen vzhled a příběh.
import { rngFor } from './rng.js';

export const weaponOn = (theme) => !!theme.weapon?.enabled;
export const needFallen = (theme) => theme.weapon?.needFallen ?? 5;
export const weaponKills = (s) => (s.weapon ? (s.weapon.base || 0) + (s.kills || 0) : 0);

// má dostat pušku? (patron se psem, 5+ padlých v rodu, ještě ji nemá) → nový s.weapon, jinak null
export function dueWeapon(s, theme, day) {
  if (!weaponOn(theme) || s.weapon || !s.dog) return null;
  const need = needFallen(theme);
  const dead = s.fallen || [];
  if (dead.length < need) return null;
  const base = dead.slice(need - 1).reduce((a, f) => a + (f.kills || 0), 0); // kills 5. padlého (a pozdějších) se přepíšou do zbraně
  return { variant: Math.floor(rngFor(s.handle, 'weapon', 0)() * 4), since: day, base };
}

// nástupce zdědí pušku; kills padlého se k ní připočtou
export function inheritWeapon(prev, prevKills) {
  return prev.weapon ? { ...prev.weapon, base: (prev.weapon.base || 0) + (prevKills || 0) } : null;
}
