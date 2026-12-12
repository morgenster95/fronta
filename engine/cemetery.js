// Hřbitov po stranách (12. 12. 2026): každý hráč (handle) má vlastní ohradu, do které přibývají hroby jeho vojáků všech generací.
// Stupeň hrobu podle hodnosti a zkušeností v den smrti (theme.cemetery): kříž < kámen < honosný kámen < hrobka. Bojové medaile se nepoužívají.
export function graveTier(rank = 0, xp = 0, C = {}) {
  const T = { stone: { rank: 1, xp: 40 }, fine: { rank: 3, xp: 90 }, crypt: { rank: 6, xp: 140 }, ...C };
  if (rank >= T.crypt.rank || xp >= T.crypt.xp) return 3;
  if (rank >= T.fine.rank || xp >= T.fine.xp) return 2;
  if (rank >= T.stone.rank || xp >= T.stone.xp) return 1;
  return 0;
}

// { day, sides: [[ohrada…], [ohrada…]] }; ohrada = { h: handle, f: rod, g: [[jméno, generace, den, hodnost, stupeň]] }, nejnověji aktivní napřed.
export function buildCemetery(state, theme) {
  const C = theme.cemetery || {};
  const by = [new Map(), new Map()];
  const add = (s, name, gen, day, rank, xp) => {
    const m = by[s.faction] ?? by[0];
    const e = m.get(s.handle) || { h: s.handle, f: s.family, g: [], last: 0 };
    e.g.push([name, gen || 1, day ?? 0, rank || 0, graveTier(rank || 0, xp || 0, C)]);
    e.last = Math.max(e.last, day ?? 0);
    if (s.candle === state.day) e.l = 1; // zapálená svíčka (úcta majitele, platí do dalšího vydání)
    m.set(s.handle, e);
  };
  for (const s of state.soldiers) {
    for (const p of s.fallen || []) add(s, p.name, p.gen, p.day, p.rank, p.xp);
    if (s.status === 4 || s.status === 'fallen') add(s, s.name, s.generation, s.fallenDay, s.rank, s.xp);
  }
  return {
    day: state.day,
    sides: by.map((m) => [...m.values()].sort((a, b) => b.last - a.last || a.h.localeCompare(b.h)).map(({ last, ...e }) => ({ ...e, g: e.g.sort((a, b) => a[2] - b[2]) }))),
  };
}
