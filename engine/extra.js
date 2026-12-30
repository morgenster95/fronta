// Mimořádné vydání (29. 12. 2026, uživatel): theme.extra = [{ id, at, title, blocks: [{ lead?, h, deck?, by, who?, text }] }]. band: false u hlavního bloku = bez pruhu „Extra edition“.
// Vyjde jednou v prvních novinách po čase `at` na začátku vydání (state.announced), ten den se nelosuje zpráva ze světa.
export function extraNews(state, theme, day, now = Date.now()) {
  const x = (theme.extra || []).find((e) => e.id && e.at && now >= Date.parse(e.at) && !(state.announced || []).includes(e.id));
  if (!x) return null;
  state.announced = [...(state.announced || []), x.id];
  return { title: x.title, blocks: x.blocks.map((b) => ({ day, kind: 'extra', lead: b.lead, band: b.band, deck: b.deck, pic: b.pic, cap: b.cap, h: b.h, by: b.by, who: b.who, text: b.text })) };
}
// Vůdce, který teď nemůže mluvit (theme.silent[kdo] = { from, until }): losované zprávy a citáty ho vynechají.
export function isSilent(theme, who, now = Date.now()) {
  const s = theme.silent?.[who];
  return !!s && now >= Date.parse(s.from) && (!s.until || now < Date.parse(s.until));
}
