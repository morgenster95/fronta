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
// jednostranný plyn (11. 12., uživatel): strana, odkud plyn jde (opts.from), píše VALVE (ženisté u válců = širší oblak), druhá MASK
const sq = (x) => x.replace(/(.)\1+/g, '$1');
export function gasWord(state, theme, comment) {
  const cfg = GS(theme), o = state.gas?.open;
  if (!cfg || !o || !gasMedia(state, comment.mediaId)) return null;
  const words = (String(comment.text || '').toUpperCase().match(/[A-Z]+/g) || []).map(sq);
  const has = (kw) => words.some((x) => x === sq(kw) || x === `${sq(kw)}S`);
  if (has((cfg.keyword || 'MASK').toUpperCase())) return 'MASK';
  if (o.opts?.from != null && has((cfg.valveKeyword || 'VALVE').toUpperCase())) return 'VALVE';
  return null;
}
export const gasCall = (state, theme, comment) => !!gasWord(state, theme, comment);

// oblak u jednostranného plynu: základ + každý ventil, nejvýš maxCover
export function gasCover(o, cfg) {
  const O = o?.opts || {};
  return Math.min(O.maxCover ?? 1, (O.cover ?? cfg.cover ?? 0.5) + (O.perValve ?? 0) * (o?.valves?.length || 0));
}

// přihláška: ok | valve | upwind | wrongSide | already | fallen | captured | closed (ranění si masku nasadit smějí, i oni leží v zákopu)
// word: MASK / VALVE z komentáře; bez slova (tlačítko z webu) podle strany
export function joinGas(state, s, word = null) {
  const o = state.gas?.open;
  if (!o) return 'closed';
  if (s.status === 'fallen') return 'fallen';
  if (s.status === 'captured') return 'captured';
  const from = o.opts?.from;
  if (from != null) {
    const w = word || (s.faction === from ? 'VALVE' : 'MASK');
    if (s.faction === from) {
      if (w !== 'VALVE') return 'upwind'; // jeho strana je proti větru, maska nic nemění: má psát VALVE
      o.valves ??= [];
      if (o.valves.includes(s.id)) return 'already';
      o.valves.push(s.id);
      return 'valve';
    }
    if (w === 'VALVE') return 'wrongSide';
  }
  if (o.ids.includes(s.id)) return 'already';
  o.ids.push(s.id);
  return 'ok';
}

// veřejná data pro web: poplach běží (oblak na mapě + výstraha), do kdy se dá nasadit maska
export function gasPublic(state) {
  const o = state.gas?.open;
  return o ? { open: true, day: o.day, masks: o.ids.length, openedAt: o.openedAt || null, ...(o.opts?.from != null ? { from: o.opts.from, valves: o.valves?.length || 0 } : {}) } : { open: false };
}
