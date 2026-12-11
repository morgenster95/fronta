// Plynový útok (30. 11. 2026, uživatel: „hlasování, aby si dali masku“; docs/MECHANICS.md). Zveřejněný post s `gas: true` otevře poplach:
// komentář s heslem MASK = voják si nasadí plynovou masku (jen ten, kdo ji nasadil, je v bezpečí). V příštím denním tahu (battleTick, krok 0c)
// přes obě fronty přejde oblak: v zasažených úsecích se každý voják bez masky zraní s pravděpodobností cfg.exposure (těžce nebo kriticky),
// s maskou je riziko jen malé (netěsná maska). Historicky: chlór (Ypry 1915), fosgen, yperit; plyn táhl po větru nad zákopy a stékal do krytů.
// state.gas = { open: { day, media, medias?, ids: [], openedAt }, nights: [...] }
export const GS = (theme) => theme.battle?.gas || null;

// opts (11. 12., uživatel): { from: strana, ze které plyn jde (oblak jen u druhé strany), cover, exposure } přepíší theme.battle.gas pro tento útok
export function openGas(state, mediaId, day, openedAt = new Date().toISOString(), opts = null) {
  const o = state.gas?.open;
  if (o && o.day === day) {
    if (!gasMedia(state, mediaId)) o.medias = [...(o.medias || []), mediaId];
    return o;
  }
  state.gas = { ...(state.gas || {}), open: { day, media: mediaId, ids: [], openedAt, ...(opts && typeof opts === 'object' ? { opts } : {}) } };
  return state.gas.open;
}

export function gasMedia(state, mediaId) {
  const o = state.gas?.open;
  return !!o && (o.media === mediaId || (o.medias || []).includes(mediaId));
}

// komentář pod otevřeným postem s heslem (celé slovo MASK / MASKS, protahování „MAAASK“ taky; „gas mask“ platí)
export function gasCall(state, theme, comment) {
  const cfg = GS(theme), o = state.gas?.open;
  if (!cfg || !o || !gasMedia(state, comment.mediaId)) return false;
  const kw = (cfg.keyword || 'MASK').toUpperCase();
  return (String(comment.text || '').toUpperCase().match(/[A-Z]+/g) || []).some((w) => { const x = w.replace(/(.)\1+/g, '$1'); return x === kw.replace(/(.)\1+/g, '$1') || x === `${kw.replace(/(.)\1+/g, '$1')}S`; });
}

// přihláška: ok | already | fallen | captured | closed (ranění si masku nasadit smějí, i oni leží v zákopu)
export function joinGas(state, s) {
  const o = state.gas?.open;
  if (!o) return 'closed';
  if (s.status === 'fallen') return 'fallen';
  if (s.status === 'captured') return 'captured';
  if (o.ids.includes(s.id)) return 'already';
  o.ids.push(s.id);
  return 'ok';
}

// veřejná data pro web: poplach běží (oblak na mapě + výstraha), do kdy se dá nasadit maska
export function gasPublic(state) {
  const o = state.gas?.open;
  return o ? { open: true, day: o.day, masks: o.ids.length, openedAt: o.openedAt || null, ...(o.opts?.from != null ? { from: o.opts.from } : {}) } : { open: false };
}
