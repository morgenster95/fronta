// Tanky (NÁVRH 15. 12., docs/MECHANICS.md „Tanky“; vypnuto, dokud `theme.tanks.enabled` není true).
// Hegemonie: těžké Eisenwurm (Typ H-IV), Concord: lehké Alder-L (Typ V-2); čísla z `node tools/sim-tank.mjs fleet`.
//   state.tanks = [ { id, f, slot, kind, num, name, I, maxI, age, st: 'active'|'wreck'|'wait', t, born, dmgDay: { handle: dmg } } ]
// Tank jezdí každý den: blízký výpad (hody svazkem granátů, přejetí) nebo palba z dálky. Zničení = integrita na 0.
// Poslední zásah dělá hráč → `s.tankFelled` (skrytý achievement, medaile Wormbreaker / Alder Felled se zveřejní až s bojovými medailemi).
import { rngFor } from './rng.js';

export const tankCfg = (theme) => (theme.tanks?.enabled ? theme.tanks : null);

const poisson = (l, rand) => { if (l <= 0) return 0; const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= rand(); } while (p > L); return k - 1; };
const between = (rand, a, b) => a + rand() * (b - a);
const shuffle = (a, rand) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

function newTank(state, C, f, slot, kind, day) {
  state.tankSeq ??= {};
  const key = `${f}`; state.tankSeq[key] = (state.tankSeq[key] || 0) + 1;
  const K = C.kinds[kind];
  return { id: `T${f}-${slot}-${state.tankSeq[key]}`, f, slot, kind, num: state.tankSeq[key], name: `${C.names[kind]} ${state.tankSeq[key]}`, I: K.integrity, maxI: K.integrity, age: 0, st: 'active', t: 0, born: day, dmgDay: {} };
}

export function ensureTanks(state, theme, day) {
  const C = tankCfg(theme);
  if (!C) return null;
  state.tanks ??= [];
  C.sides.forEach((sd, f) => {
    if (!sd || sd.on === false) return;
    for (let slot = 1; slot <= sd.n; slot++) if (!state.tanks.some((t) => t.f === f && t.slot === slot)) state.tanks.push(newTank(state, C, f, slot, sd.kind, day));
  });
  return C;
}

// veřejný výpis pro web (kde stojí a jaký je tank; mapa ho zatím kreslí jen ve vývojovém náhledu)
export const tanksPublic = (state, theme) => ({
  tanks: (state.tanks || []).map((t) => ({ f: t.f, slot: t.slot, kind: t.kind, name: t.name, st: t.st, hp: Math.round((100 * Math.max(0, t.I)) / (t.maxI || 1)) })),
  wrecks: (state.tankWrecks || []).filter((w) => state.day - w.day <= (tankCfg(theme)?.wreckDays?.[w.kind] ?? 4)),
});

// ctx: { day, story, pool(f) = způsobilí vojáci strany f v linii (able + onGround), X(s), wound(s, sev, extra), ev(s, type, text), entry(kind, s, vars) → text | null, stats }
export function tankDay(state, theme, ctx) {
  const C = ensureTanks(state, theme, ctx.day);
  const out = { news: [], felled: [] };
  if (!C) return out;
  const { day } = ctx;
  const touched = new Set(); // kdo už dnes s některým tankem něco měl (hodič, oběť, svědek): druhý tank ho nebere
  for (const t of state.tanks) {
    const K = C.kinds[t.kind];
    if (t.st !== 'active') continue;
    t.age++;
    const rand = rngFor(theme.id, 'tank', day, t.id);
    const e = 1 - t.f;
    const foes = ctx.pool(e), friends = ctx.pool(t.f);
    const S = ctx.stats[e].tank ??= { kills: 0, crush: 0, hurt: 0, throws: 0, hits: 0 };
    const close = rand() < K.pClose;
    // 1) kam jede: střed = náhodný nepřátelský voják v první linii (hustší úseky se losují častěji)
    const front = foes.filter((s) => s.line === 'front');
    if (!front.length) continue;
    const c = ctx.X(front[Math.floor(rand() * front.length)]);
    t.trail = [...(t.trail || []), { day, x: Math.round(c) }].slice(-20); // kam tank jel (web: nejbližší z cest na mapě)
    const near = (list, r = C.radius) => list.filter((s) => Math.abs(ctx.X(s) - c) <= r);
    // hodiči se vyberou dřív než oběti (kdo házel, nesmí být zároveň jednou z obětí téhož výpadu)
    const picked = [];
    if (close) {
      const left = near(front).filter((s) => !s.wound && s.status === 'active' && !touched.has(s.id) && (C.throwRoles[s.archetype] || 0) > 0);
      const n = Math.min(left.length, K.throwersMin + Math.floor(rand() * (K.throwersMax - K.throwersMin + 1)));
      for (let i = 0; i < n; i++) {
        const w = left.map((s) => C.throwRoles[s.archetype]);
        let k = rand() * w.reduce((a, b) => a + b, 0), j = 0;
        while (j < left.length - 1 && (k -= w[j]) > 0) j++;
        picked.push(left.splice(j, 1)[0]);
      }
    }
    picked.forEach((x) => touched.add(x.id));
    const victims = shuffle(near(front).filter((s) => !touched.has(s.id)), rand);
    // 2) palba a přejetí
    const nKill = Math.min(victims.length, poisson(close ? K.closeKills : K.farKills, rand));
    for (const s of victims.slice(0, nKill)) {
      touched.add(s.id);
      const crush = close && rand() < C.crushShare;
      ctx.wound(s, 'crit', { by: { tank: t.name, tankKind: t.kind, faction: t.f }, outright: 'tank', crush });
      S.kills++; if (crush) S.crush++;
      t.kills = (t.kills || 0) + 1;
    }
    const nHurt = Math.min(victims.length - nKill, poisson((close ? K.closeKills : K.farKills) * C.woundRatio, rand)); // ranění nezávisle na tom, kolik jich dnes padlo
    for (const s of victims.slice(nKill, nKill + nHurt)) {
      touched.add(s.id);
      const r = rand(), sev = r < C.hurtSev.light ? 'light' : r < C.hurtSev.light + C.hurtSev.heavy ? 'heavy' : 'crit';
      ctx.wound(s, sev, { by: { tank: t.name, tankKind: t.kind, faction: t.f } });
      S.hurt++;
      const k = { light: 'tankHitLight', heavy: 'tankHitHeavy', crit: 'tankHitCrit' }[sev];
      const text = ctx.entry(k, s, { target: t.name, side: ctx.short(t.f) });
      if (text) ctx.ev(s, sev === 'light' ? 'hit' : 'wounded', text);
    }
    // 3) hody svazkem granátů (jen při blízkém výpadu); roli určuje váha, sapér má větší šanci a škodu
    const hits = [];
    for (const s of picked) {
      const sapper = s.archetype === 'sapper';
      S.throws++;
      if (rand() < (sapper ? K.sapperHit : K.pHit)) {
        S.hits++;
        const dmg = between(rand, K.dmgMin, K.dmgMax) * (sapper ? K.sapperMul : 1);
        hits.push({ src: 'grenade', dmg, s });
        t.dmgDay[s.handle] = (t.dmgDay[s.handle] || 0) + dmg;
      } else {
        const text = ctx.entry('tankThrowMiss', s, { target: t.name });
        if (text) ctx.ev(s, 'tank', text);
      }
    }
    if (rand() < K.pShell) hits.push({ src: 'shell', dmg: between(rand, K.shellMin, K.shellMax) });
    if (rand() < K.pStuck) hits.push({ src: 'mud', dmg: K.stuckDmg });
    const duel = state.tanks.some((o) => o.f === e && o.st === 'active');
    if (duel && rand() < K.pTank) hits.push({ src: 'tank', dmg: between(rand, K.tankMin, K.tankMax) });
    // zásahy dne v náhodném pořadí; poslední, který srazí integritu na 0, tank zničí
    const order = shuffle(hits, rand);
    let dead = null;
    for (const h of order) {
      t.I -= h.dmg;
      if (t.I < K.integrity * K.fireBelow && rand() < K.pFire) t.I = 0; // výbuch munice
      if (t.age <= K.immuneDays && t.I < 10) t.I = 10;
      if (h.s && t.I > 0) { const text = ctx.entry('tankThrowHit', h.s, { target: t.name }); if (text) ctx.ev(h.s, 'tank', text); }
      if (t.I <= 0) { dead = h; break; }
    }
    if (dead) { // kdo hodil a trefil, ale tank už hořel dřív (zásahy po zničení se nepočítají)
      for (const h of order.slice(order.indexOf(dead) + 1).filter((x) => x.s)) {
        delete t.dmgDay[h.s.handle];
        const text = ctx.entry('tankThrowAssist', h.s, { target: t.name });
        if (text) ctx.ev(h.s, 'tank', text);
      }
    }
    // 4) vlastní nehoda: tank přejede někoho ze svých (vzácné, většinou lehké zranění)
    if (friends.length && rand() < C.ownIncident) {
      const near0 = near(friends.filter((x) => x.line === 'front' && !x.wound && !touched.has(x.id))); // jen vlastní vojáci u dnešní cesty tanku
      const s = near0[Math.floor(rand() * near0.length)];
      if (s) {
        touched.add(s.id);
        const dies = rand() < C.ownDeathShare;
        ctx.wound(s, dies ? 'crit' : 'light', { by: { tank: t.name, tankKind: t.kind, faction: t.f, own: true }, ...(dies ? { outright: 'tank', crush: true, own: true } : {}) });
        if (!dies) { const text = ctx.entry('tankOwnHurt', s, { target: t.name }); if (text) ctx.ev(s, 'hit', text); }
      }
    }
    // 5) svědci: jen pár vojáků z úseku, nejvýš jeden zápis o tanku za `witnessGap` dní
    const seen = (list, key, max) => {
      const cand = near(list, C.radius * 1.5).filter((s) => !s.wound && !touched.has(s.id) && (day - (s.tankSeen ?? -99)) >= C.witnessGap && !s.record.some((r) => r[0] === day));
      for (const s of shuffle(cand, rand).slice(0, Math.min(max, Math.floor(cand.length * C.witnessShare)))) {
        const text = ctx.entry(key, s, { target: t.name, side: ctx.short(t.f) });
        if (text) { s.tankSeen = day; touched.add(s.id); ctx.ev(s, 'tank', text); }
      }
    };
    seen(friends, 'tankWitnessOwn', C.witnessMax);
    seen(foes, 'tankWitnessEnemy', C.witnessMax);
    // zničení: kdo ho dorazil
    if (dead) {
      t.st = 'wreck'; t.t = 0; t.destroyedDay = day; t.by = dead.src;
      let credit = dead.s || null;
      if (!credit) { // dělostřelectvo / bahno / tank: zásluha tomu, kdo ten den způsobil aspoň 30 % škod (jen hráč s granátem)
        const tot = Object.values(t.dmgDay).reduce((a, b) => a + b, 0), top = Object.entries(t.dmgDay).sort((a, b) => b[1] - a[1])[0];
        if (top && top[1] / (tot + order.filter((x) => !x.s).reduce((a, b) => a + b.dmg, 0)) >= 0.3) credit = state.soldiers.find((x) => x.handle === top[0] && x.faction === e && x.status !== 'fallen') || null;
      }
      if (credit) {
        credit.tankFelled = [...(credit.tankFelled || []), { day, tank: t.name, kind: t.kind }];
        const text = ctx.entry(dead.s ? 'tankFelled' : 'tankFelledShare', credit, { target: t.name });
        if (text) ctx.ev(credit, 'tank', text);
      }
      const how = { grenade: 'a bundle of grenades', shell: 'a shell', mud: 'the mud and a burning engine', tank: 'an enemy tank' }[dead.src];
      out.news.push({ day, kind: 'tank', h: `${t.name} is knocked out`, text: `The ${ctx.short(t.f)} tank ${t.name} was knocked out today by ${how}. The wreck stays in no man's land. The ${ctx.short(t.f)} will send another.` });
      out.felled.push({ f: t.f, name: t.name, by: dead.src, credit: credit?.handle || null });
    } else {
      t.dmgDay = {};
    }
  }
  return out;
}

// noc: oprava, opotřebení, vrak, náhrada po `replaceDays` dnech výpadku
export function tankNight(state, theme, day) {
  const C = tankCfg(theme);
  if (!C || !state.tanks) return;
  for (const t of state.tanks) {
    const K = C.kinds[t.kind];
    if (t.st === 'active') {
      t.maxI = Math.max(t.maxI - K.integrity * K.wear, K.integrity * 0.2);
      t.I = Math.min(t.maxI, t.I + K.repair);
      t.dmgDay = {};
      continue;
    }
    t.t++;
    if (t.t >= C.replaceDays + 1) { // zničen v den D, výpadek D+1 (replaceDays = 1), nový tank jezdí od D+2; vrak zůstává na mapě `wreckDays`
      state.tankWrecks = [...(state.tankWrecks || []), { f: t.f, kind: t.kind, name: t.name, day: t.destroyedDay }].slice(-30);
      Object.assign(t, newTank(state, C, t.f, t.slot, t.kind, day));
    }
  }
}
