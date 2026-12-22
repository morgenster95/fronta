// Rodová puška (21. 12. 2026, uživatel): patron Field Post / Officers' Mess (kdo má psa) může dostat pušku po předkovi při KAŽDÉ smrti, už od první (22. 12., uživatel; dřív omylem až od 5. padlého);
// při každé další smrti je šance 20 % (někdo ji dostane hned, jiný později).
// s.weapon = { variant: 0–3 (pažba), since: den, base: kills předků, které puška nese }. Zobrazené kills = base + kills živého vojáka.
// Čistý modul (jen rng): zápis do deníku dělá volající (soldier.js heir, dog.js grantDog). Bez bonusu k boji, jen vzhled a příběh.
import { rngFor } from './rng.js';

export const weaponOn = (theme) => !!theme.weapon?.enabled;
export const needFallen = (theme) => theme.weapon?.needFallen ?? 1;
export const weaponKills = (s) => (s.weapon ? (s.weapon.base || 0) + (s.kills || 0) : 0);

// při smrti předchůdce (volá heir): patron se psem (rod má aspoň needFallen padlých, teď 1 = při každé smrti) dostane pušku s pravděpodobností theme.weapon.chance (20 %);
// kdo ji nedostane, má další šanci při další smrti. Losuje se stálým rng podle rodu a generace. Kills padlého se přepíšou do pušky (base).
export function dueWeapon(n, theme, day, prevKills = 0) {
  if (!weaponOn(theme) || n.weapon || !n.dog) return null;
  if ((n.fallen || []).length < needFallen(theme)) return null;
  if (rngFor(n.handle, 'weaponroll', n.generation || 0)() >= (theme.weapon.chance ?? 0.2)) return null;
  return { variant: Math.floor(rngFor(n.handle, 'weapon', 0)() * 4), since: day, base: prevKills || 0 };
}

// nástupce zdědí pušku; kills padlého se k ní připočtou
export function inheritWeapon(prev, prevKills) {
  return prev.weapon ? { ...prev.weapon, base: (prev.weapon.base || 0) + (prevKills || 0) } : null;
}
