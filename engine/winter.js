// Zimní závod o zásoby (20. 12., uživatel): jednorázová výzva do Štědrého dne. Noví vojáci strany = bedny na jejím voze (stejně jako nábor, nástupci padlých se nepočítají).
// Na konci (tah 24. 12.) dostane každá strana bonus na přežití na týden podle toho, kolik beden naplnila (plný bonus = need beden), vítěz navíc medaili „Winter Supply“.
// Všem vojákům přijde zápis do deníku. Spuštění: příkaz { cmd: 'winterStart', end: '2026-12-24' }; bez příkazu (state.winter) je modul nečinný.
import { addEntry } from './soldier.js';
import { rngFor } from './rng.js';

const side = (theme, f) => theme.factions[f].name.replace(/^The /, '');
const counts = (state, theme) => theme.factions.map((_, f) => state.soldiers.filter((s) => s.faction === f).length);

export function winterStart(state, theme, endDate) {
  const W = theme.winterSupply || {};
  state.winter = { base: counts(state, theme), need: W.need || 100, endMs: Date.parse(`${endDate}T12:00:00Z`), startDay: state.day, done: false };
  return state.winter;
}

// beden po stranách a stav; null, když závod neběží
export function winterStatus(state, theme) {
  const w = state.winter;
  if (!w) return null;
  const crates = w.done ? w.crates : counts(state, theme).map((n, f) => Math.max(0, n - w.base[f]));
  return { need: w.need, crates, done: !!w.done, ...(w.done ? { winner: w.winner, bonus: w.bonus } : {}) };
}

// násobek rizika smrti raněného (kritický −cut.crit, těžký −cut.heavy, vynásobeno naplněním vozů strany) po dobu bonusu
export function winterDie(state, theme, s, day) {
  const b = state.winter?.bonus;
  if (!b || day < b.from || day > b.to) return 1;
  const cut = theme.winterSupply?.cut || { crit: 0.1, heavy: 0.05 };
  const c = s.wound?.sev === 'crit' ? cut.crit : s.wound?.sev === 'heavy' ? cut.heavy : 0;
  return 1 - c * (b.fill[s.faction] ?? 0);
}

const LINES = [
  [ // Hegemonie
    '{n} got a parcel from home: dark rye bread, wool socks and a tin of boot grease. The squad shared it on an ammo box and nobody counted slices.',
    'A parcel for {n} came up with the supply wagons. Inside: wool, tobacco and a note that said only "Hold on." {n} kept the note.',
    'Parcels from home reached the trench. {n} got dark bread and boot grease and spent the evening oiling the boots of the whole squad.',
  ],
  [ // Concord
    'A parcel for {n} came up the line: white bread and hard cheese from Oakhaven. The squad cut it into equal shares on an ammo box.',
    '{n} got a parcel from home: dried fruit from Larkspur and hard biscuits. It was not eaten alone. Nothing here is.',
    'Parcels from the League reached the trench. {n} got an olive wool coat from Reedbrook and sewed a yellow thread on the top button.',
  ],
];

// tah dne: zpráva do novin a (při konci) vyhodnocení. Vrací pole zpráv.
export function winterTick(state, theme, day, now) {
  const w = state.winter;
  if (!w) return [];
  const st = winterStatus(state, theme);
  if (w.done) return [];
  const over = now != null ? now >= w.endMs : false;
  if (!over) {
    const tally = st.crates.map((n, f) => `${side(theme, f)} ${n} ${n === 1 ? 'crate' : 'crates'}`).join(', ');
    if (!w.announced) { // první vydání: velká zpráva dne a titulek novin (lead zařadí roster na začátek)
      w.announced = true;
      return [{ day, h: 'Thin stores, hard winter', kind: 'winter', lead: true,
        text: `Parcel wagons are loading on both sides of Blackwater Basin. Every new soldier who joins a side puts one crate on its wagons. ${tally}. The wagons close on Christmas Eve.` }];
    }
    return [{ day, h: 'The parcel wagons', kind: 'winter', routine: true, text: `${tally}. The wagons close on Christmas Eve.` }];
  }
  const fill = st.crates.map((n) => Math.min(1, n / w.need));
  const win = st.crates[0] === st.crates[1] ? null : st.crates[0] > st.crates[1] ? 0 : 1;
  const days = theme.winterSupply?.days || 7;
  Object.assign(w, { done: true, crates: st.crates, winner: win, bonus: { from: day + 1, to: day + days, fill } });
  for (const s of state.soldiers) {
    if (s.status === 'fallen') continue;
    const L = LINES[s.faction];
    let t = L[Math.floor(rngFor(s.id, 'winter', day)() * L.length)].replaceAll('{n}', s.name);
    if (win === s.faction) { t += ` The ${side(theme, s.faction)} wagons were full first. The Winter Supply ribbon came pinned to the parcel.`; (s.medals ??= []).includes('winter-supply') || s.medals.push('winter-supply'); }
    addEntry(s, day, t);
  }
  const first = win == null ? 'Both armies filled their wagons together.' : `The ${side(theme, win)} filled their wagons first.`;
  return [{ day, h: 'The parcel wagons are full', kind: 'winter',
    text: `${first} ${st.crates.map((n, f) => `${side(theme, f)}: ${n} ${n === 1 ? 'crate' : 'crates'}`).join('. ')}. Wool, bread and boot grease are on the line, and the wounded will have a better chance to see the new year. It lasts ${days} days.` }];
}
