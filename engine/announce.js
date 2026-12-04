// Jednorázová oznámení v novinách podle času (theme.announce: [{ id, at, h, text }]), 4. 12. 2026.
// Každé se objeví v prvních novinách po svém čase a zapíše se do state.announced, takže podruhé už ne.
export function announceNews(state, theme, day) {
  const out = [];
  for (const a of theme.announce || []) {
    if (!a.id || !a.at || Date.now() < Date.parse(a.at)) continue;
    state.announced = state.announced || [];
    if (state.announced.includes(a.id)) continue;
    state.announced.push(a.id);
    out.push({ day, kind: 'announce', h: a.h, text: a.text });
  }
  return out;
}
