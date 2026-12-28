// Konec a návrat podpory (29. 12. 2026, uživatel: „aby je to moc nenaštvalo, mělo to příběh, ale nezůstalo jim to, co ostatním“).
// lapsePatron: hvězda (a rámeček) zmizí, stužka War Bonds a celý deník zůstanou, pes uteče, rodová puška jde do zbrojnice. Pes i puška se uloží do s.kept.
// restoreKept: volá grantDog (příkaz `dog`), když se patron vrátí: přijde TEN SAMÝ pes a puška jen tomu, kdo ji už měl. s.kept dědí nástupce (soldier.js heir).
import { addEntry } from './soldier.js';
import { eventEntry } from './story.js';

const norm = (h) => String(h || '').toLowerCase().replace(/^@/, '');
const LYING = (s) => s.status === 'wounded' || !!s.wound;
const HEARS = (s) => s.status === 'active' || s.status === 'wounded'; // padlý, nezvěstný a zajatý se o tom nedozví
const say = (state, theme, story, s, key, vars) => { if (HEARS(s) && story[key]?.length) addEntry(s, state.day, eventEntry(key, s, state.day, theme, story, vars)); };

export function lapsePatron(state, theme, story, handle, dogVars) {
  const s = state.soldiers.find((x) => x.handle === norm(handle)), star = theme.support?.star?.medal;
  if (!s) return null;
  const had = { star: (s.medals || []).includes(star), dog: s.dog || null, weapon: s.weapon || null, frame: s.frame || null };
  if (!had.star && !had.dog && !had.weapon && !had.frame) return null;
  const kept = { ...(s.kept || {}), day: state.day };
  if (had.star) s.medals = s.medals.filter((m) => m !== star);
  if (had.dog) { say(state, theme, story, s, LYING(s) ? 'dogLeaveWard' : 'dogLeave', dogVars(theme, s.dog)); kept.dog = s.dog; delete s.dog; }
  if (had.weapon) { // total: zářezy v den odevzdání; kdo střílí dál s jinou puškou, do rodové nic nepřidá
    say(state, theme, story, s, 'weaponStored', {});
    kept.weapon = { ...s.weapon }; delete kept.weapon.base; kept.total = (s.weapon.base || 0) + (s.kills || 0); kept.n = (s.fallen || []).length; delete s.weapon;
  }
  delete s.frame; // rámeček se dává podle délky podpory znovu příkazem frame
  s.kept = kept;
  return { handle: s.handle, name: s.name, had };
}

export function restoreKept(state, theme, story, s, dogVars) {
  const k = s.kept;
  if (!k?.dog) return null;
  s.dog = k.dog;
  say(state, theme, story, s, LYING(s) ? 'dogReturnWard' : 'dogReturn', dogVars(theme, s.dog));
  if (k.weapon && !s.weapon) {
    const n = (s.fallen || []).length;
    s.weapon = { ...k.weapon, base: k.total - (s.kills || 0), ...(n > k.n ? { gaps: [...(k.weapon.gaps || []), [k.n, n]] } : {}) }; // gaps: kdo z rodu padl, když byla puška ve zbrojnici, ten ji nenesl
    say(state, theme, story, s, 'weaponReturn', {});
  }
  delete s.kept;
  return { handle: s.handle, name: s.name, dog: s.dog, back: true };
}
