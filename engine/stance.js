// Postoj vojáka (9. 12. 2026, uživatel): majitel ho vybere na kartě a platí, dokud ho nepřepne. Žádná cena, jen výhoda;
// cenou je, že si vybere jednu věc místo ostatních. Dopis domů je zvlášť (denní klik, s.letter). Čísla v theme.battle.stance.
//   aim   = šance trefit ×(1 + fire)             přirozená role (natural) ×naturalMult na bonus
//   digin = šance být zasažen ×(1 − hit)          (kulky i granáty, jako dopis)
//   help  = práce u raněných: nenosič +work, nosič vlastní práce ×medic
//   mend  = oprava drátu v úseku: nenosič +repair (= jeden ženista), ženista ×sapper;
//           spojař místo drátu opravuje telefonní linku k dělům: jeho ochrana okolí ×mend.signaller (9. 12., uživatel)
//   drill = +xp za den
export const STANCES = ['aim', 'digin', 'help', 'mend', 'drill'];
const cfgOf = (theme) => theme.battle?.stance || null;
export const stanceOn = (theme, s, id) => !!cfgOf(theme) && s?.stance === id && s.claimed && s.archetype !== 'pilot' && s.archetype !== 'tanker';
const natural = (C, s, id) => (C.natural?.[id] || []).includes(s.archetype) ? (C.naturalMult ?? 1.5) : 1;
// násobek pro boj: aim → palba, digin → zásahy do vojáka
export function stanceMult(theme, s, id) {
  if (!stanceOn(theme, s, id)) return 1;
  const C = cfgOf(theme);
  if (id === 'aim') return 1 + (C.aim?.fire ?? 0.3) * natural(C, s, 'aim');
  if (id === 'digin') return 1 - (C.digin?.hit ?? 0.35);
  return 1;
}
// práce u raněných navíc od vojáka s postojem HELP (v jednotkách práce mediků; nosič má roles.medic.work 2)
export function helpWork(theme, s, own = 0) {
  if (!stanceOn(theme, s, 'help')) return 0;
  const C = cfgOf(theme);
  return s.archetype === 'medic' ? own * ((C.help?.medic ?? 1.5) - 1) : (C.help?.work ?? 1);
}
// oprava drátu navíc (za den, v úseku vojáka)
export function mendRepair(theme, s, sapperRepair) {
  if (!stanceOn(theme, s, 'mend') || s.archetype === 'signaller') return 0;
  const C = cfgOf(theme);
  return s.archetype === 'sapper' ? sapperRepair * ((C.mend?.sapper ?? 1.5) - 1) : (C.mend?.repair ?? sapperRepair);
}
export const drillXp = (theme, s) => (stanceOn(theme, s, 'drill') ? cfgOf(theme).drill?.xp ?? 2 : 0);
// váha spojaře při výpočtu ochrany okolí (telefon k dělům): s postojem MEND opravuje linku a jeho ochrana je silnější
export const signalWeight = (theme, s) => (s.archetype === 'signaller' && stanceOn(theme, s, 'mend') ? cfgOf(theme).mend?.signaller ?? 1.5 : 1);
