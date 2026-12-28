import { refusal } from './refuse.js';
import { aliveInTank } from './tank.js';
// Noční raid (theme.battle.raid, 18. 11. 2026, uživatel): dobrovolníci obou stran v noci přeběhnou zemi nikoho a vpadnou do nepřátelského zákopu.
// Otevře ho zveřejněný post s `raid: true` (ingest/publish.mjs → openRaid); přihláška = komentář s heslem (RAID) pod tím postem;
// vyhodnocení v příštím denním tahu (battleTick, krok 0b): každý raider zkusí zasáhnout jednoho obránce poblíž svého úseku,
// riziko podle drátu a kulometů nepřítele. Zabití se počítají do závodu o zabití (padlý s `by` raidera).
// Stejný tvar jako wiring party (engine/wiring.js): state.raid = { open: { day, media, medias?, ids }, nights: [...] }
export const RD = (theme) => theme.battle?.raid || null;

export function openRaid(state, mediaId, day, opts = null) {
  const o = state.raid?.open;
  if (o && o.day === day) {
    if (!raidMedia(state, mediaId)) o.medias = [...(o.medias || []), mediaId];
    if (opts?.attacker != null && o.attacker == null) { o.attacker = opts.attacker; o.defIds = o.defIds || []; }
    return o;
  }
  // jednostranný útok (12. 12.): `attacker` = strana, která útočí; druhá strana se brání (heslo DEFEND, `defIds`)
  state.raid = { ...(state.raid || {}), open: { day, media: mediaId, ids: [], ...(opts?.attacker != null ? { attacker: opts.attacker, defIds: [] } : {}) } };
  return state.raid.open;
}

export function raidMedia(state, mediaId) {
  const o = state.raid?.open;
  return !!o && (o.media === mediaId || (o.medias || []).includes(mediaId));
}

// komentář pod otevřeným postem s heslem (celé slovo; protahování „RAAAID“ taky)
export function raidCall(state, theme, comment) {
  const cfg = RD(theme), o = state.raid?.open;
  if (!cfg || !o || !raidMedia(state, comment.mediaId)) return false;
  const kw = (cfg.keyword || 'RAID').toUpperCase();
  if (refusal(comment.text, kw)) return false; // „I don't want to raid“ ani „when is the next raid?“ není přihláška (28. 12.)
  return (String(comment.text || '').toUpperCase().match(/[A-Z]+/g) || []).some((w) => w.replace(/(.)\1+/g, '$1') === kw.replace(/(.)\1+/g, '$1'));
}

// „I don't want to raid“ pod otevřeným postem: kdo už na seznamu je, vrátí se do zákopu
export const raidRefuse = (state, theme, comment) => !!RD(theme) && !!state.raid?.open && raidMedia(state, comment.mediaId) && refusal(comment.text, RD(theme).keyword || 'RAID') === 'refuse';
export function leaveRaid(state, s) {
  const o = state.raid?.open; if (!o) return 'closed';
  if (s.archetype === 'tanker') return leaveRaidTank(state, s);
  const i = o.ids.indexOf(s.id); if (i < 0) return 'notIn';
  o.ids.splice(i, 1); return 'left';
}

// přihláška: ok | already | wounded | fallen | captured | pilot | closed | defendSide (jednostranný útok: tuhle noc útočí druhá strana)
export function joinRaid(state, s) {
  const o = state.raid?.open;
  if (!o) return 'closed';
  if (o.attacker != null && s.faction !== o.attacker) return 'defendSide';
  if (s.status === 'fallen') return 'fallen';
  if (s.status === 'captured') return 'captured';
  if (s.archetype === 'pilot') return 'pilot';
  if (s.archetype === 'tanker') return joinRaidTank(state, s); // 28. 12.: velitel vezme na raid celý tank
  if (s.wound) return 'wounded'; // na raid jen zdraví
  if (o.ids.includes(s.id)) return 'already';
  o.ids.push(s.id);
  return 'ok';
}

// TANK NA RAIDU (28. 12., uživatel: „at tank jezdí na raidy“, píše velitel): velitel tanku napíše pod raid RAID nebo TANK, jeho tank jede s raidery
// své strany (nejvýš jeden za stranu). tankOk | tankAlready | tankTaken | tankCrew (není velitel) | tankDown (vrak, bez posádky) | defendSide | wounded
export function joinRaidTank(state, s) {
  const o = state.raid?.open;
  if (!o) return 'closed';
  if (o.attacker != null && s.faction !== o.attacker) return 'defendSide';
  if (s.wound || s.status !== 'active') return 'wounded';
  if (s.tank?.pos !== 'commander') return 'tankCrew';
  const t = (state.tanks || []).find((x) => x.f === s.faction && x.slot === s.tank.slot);
  if (!t || t.st !== 'active' || !aliveInTank(state, t).length) return 'tankDown';
  o.tanks ??= [];
  const mine = o.tanks.find((x) => x.f === s.faction);
  if (mine) return mine.id === t.id ? 'tankAlready' : 'tankTaken';
  o.tanks.push({ f: s.faction, id: t.id, by: s.id });
  return 'tankOk';
}
// tankista pod raidem smí napsat i TANK
export const raidTankCall = (state, theme, comment, s) => !!RD(theme) && !!state.raid?.open && s?.archetype === 'tanker' && raidMedia(state, comment.mediaId) && !refusal(comment.text, 'TANK') && /\btanks?\b/i.test(comment.text || '');
export const raidWordTank = (state, theme, comment) => !!RD(theme) && !!state.raid?.open && !comment.parentId && raidMedia(state, comment.mediaId) && /^\W*tanks?\W*$/i.test(comment.text || '');
export function leaveRaidTank(state, s) {
  const o = state.raid?.open, n = o?.tanks?.length || 0; if (!n) return 'notIn';
  o.tanks = o.tanks.filter((x) => x.by !== s.id); return o.tanks.length < n ? 'left' : 'notIn';
}

// kdo je dnes v noci venku (na mapě se plazí zemí nikoho, web/src/raid-fx.js), v pořadí přihlášek
export const raidOut = (state) => { const m = new Map(state.soldiers.map((s) => [s.id, s])); return (state.raid?.open?.ids || []).map((id) => m.get(id)).filter((s) => s && s.status === 'active' && !s.wound); };

// obrana (12. 12., jen u jednostranného útoku): heslo DEFEND (cfg.defend.keyword) od strany, která se brání
export function defendCall(state, theme, comment) {
  const cfg = RD(theme)?.defend, o = state.raid?.open;
  if (!cfg || !o || o.attacker == null || !raidMedia(state, comment.mediaId)) return false;
  const kw = (cfg.keyword || 'DEFEND').toUpperCase();
  if (refusal(comment.text, kw)) return false;
  return (String(comment.text || '').toUpperCase().match(/[A-Z]+/g) || []).some((w) => w.replace(/(.)\1+/g, '$1') === kw.replace(/(.)\1+/g, '$1'));
}

// ok | already | attackerSide | wounded | fallen | captured | pilot | closed
export function joinDefend(state, s) {
  const o = state.raid?.open;
  if (!o || o.attacker == null) return 'closed';
  if (s.faction === o.attacker) return 'attackerSide';
  if (s.status === 'fallen') return 'fallen';
  if (s.status === 'captured') return 'captured';
  if (s.archetype === 'pilot') return 'pilot';
  if (s.archetype === 'tanker') return 'pilot'; // tankista je v tanku, na raid nejde (stejná odpověď jako pilot)
  if (s.wound) return 'wounded';
  o.defIds = o.defIds || [];
  if (o.defIds.includes(s.id)) return 'already';
  o.defIds.push(s.id);
  return 'ok';
}
