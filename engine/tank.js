// Tanky (NÁVRH 15. 12., docs/MECHANICS.md „Tanky“; vypnuto, dokud `theme.tanks.enabled` není true).
// Hegemonie: těžké Eisenwurm (Typ H-IV), Concord: lehké Alder-L (Typ V-2); čísla z `node tools/sim-tank.mjs fleet`.
//   state.tanks = [ { id, f, slot, kind, num, name, I, maxI, age, st: 'active'|'wreck'|'wait', t, born, dmgDay: { handle: dmg } } ]
// Tank jezdí každý den: blízký výpad (hody svazkem granátů, přejetí) nebo palba z dálky. Zničení = integrita na 0.
// Poslední zásah dělá hráč → `s.tankFelled` (skrytý achievement, medaile Wormbreaker / Alder Felled se zveřejní až s bojovými medailemi).
import { rngFor } from './rng.js';
import { addEntry } from './soldier.js';
import { eventEntry, traced } from './story.js';

export const tankCfg = (theme) => (theme.tanks?.enabled ? theme.tanks : null);

const poisson = (l, rand) => { if (l <= 0) return 0; const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= rand(); } while (p > L); return k - 1; };
const between = (rand, a, b) => a + rand() * (b - a);
const shuffle = (a, rand) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

function newTank(state, C, f, slot, kind, day) {
  state.tankSeq ??= {};
  const key = `${f}`; state.tankSeq[key] = (state.tankSeq[key] || 0) + 1;
  const K = C.kinds[kind];
  return { id: `T${f}-${slot}-${state.tankSeq[key]}`, f, slot, kind, num: state.tankSeq[key], name: `${C.names[kind]} ${state.tankSeq[key]}`, I: K.integrity, maxI: K.integrity, age: 0, st: 'active', t: 0, born: day, dmgDay: {}, kills: 0, own: 1 };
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
  tanks: (state.tanks || []).map((t) => ({ f: t.f, slot: t.slot, kind: t.kind, name: t.name, st: t.st, hp: Math.round((100 * Math.max(0, t.I)) / (t.maxI || 1)), lane: t.lane ?? null, day: t.outDay ?? null, trips: t.age || 0, ...(t.own || t.num === t.slot ? { kills: t.kills || 0 } : {}), crew: (t.crew || []).map((c) => (c && c.handle ? { pos: c.pos, h: c.handle } : c ? { pos: c.pos } : null)) })),
  wrecks: (state.tankWrecks || []).filter((w) => state.day - w.day <= (tankCfg(theme)?.wreckDays?.[w.kind] ?? 4)),
});

// ctx: { day, story, pool(f) = způsobilí vojáci strany f v linii (able + onGround), X(s), wound(s, sev, extra), ev(s, type, text), entry(kind, s, vars) → text | null, stats }
export function tankDay(state, theme, ctx, night = null) { // night = Map(id tanku → { x }): noční raid, stejná pravidla, jen tma (C.raid)
  const C = ensureTanks(state, theme, ctx.day);
  const out = { news: [], felled: [] };
  if (!C) return out;
  const base = ctx.entry; ctx = { ...ctx, entry: (k, s, v, c) => base(k, s, v, { night: !!night, ...c }) }; // 28. 12.: v noci žádné „do večera“ ani „za soumraku“ (engine/agree.js)
  const { day } = ctx;
  const usedLanes = theme.factions.map(() => new Set()); // nájezdové uzly obsazené dnes (každá strana zvlášť)
  const touched = new Set(); // kdo už dnes s některým tankem něco měl (hodič, oběť, svědek): druhý tank ho nebere
  for (const t of state.tanks) {
    if (night ? !night.has(t.id) : t.nightDay === day) continue; // v noci jen přihlášené tanky; ty pak přes den nejedou (zápis už mají)
    const K = C.kinds[t.kind], N = night ? C.raid : null;
    const seats = seatsOf(C, t);
    const crew = seats.map((pos, i) => ({ pos, s: crewSoldier(state, t.crew[i]) })).filter((c) => c.s && !c.s.wound && c.s.status === 'active'); 
    const tell = crewTeller(state, theme, ctx, t, crew); // 28. 12.: spolubojovníci a skutečné události dne v deníku osádky
    const crewKey = (pos) => `tankCrew${t.kind === 'heavy' ? 'H' : 'L'}_${pos}`;
    if (t.st !== 'active') { // tank je zničený nebo se čeká na nový: posádka v tankovém parku
      for (const { s } of crew) { const text = ctx.entry('tankCrewWait', s, { target: t.name }); if (text) ctx.ev(s, 'tank', text); }
      continue;
    }
    // tank bez posádky stojí v tankovém parku (vyjede, až ho někdo obsadí; vylosovaný ráno jede týž den)
    if (!crew.length) continue;
    t.age++;
    const rand = rngFor(theme.id, N ? 'tankraid' : 'tank', day, t.id);
    const e = 1 - t.f;
    const foes = ctx.pool(e), friends = ctx.pool(t.f);
    const S = ctx.stats[e].tank ??= { kills: 0, crush: 0, hurt: 0, throws: 0, hits: 0 };
    const close = N ? true : rand() < K.pClose;
    // 1) kam jede: jen po pevných nájezdových uzlech (theme.tanks.laneStep, stejné na webu: prkenné přejezdy přes vlastní zákopy).
    //    Uzel se losuje podle počtu nepřátel v první linii kolem něj; dva tanky jedné strany nejedou týž den stejným uzlem a tank nejede dva dny po sobě tamtéž.
    const front = foes.filter((s) => s.line === 'front');
    if (!front.length) continue;
    const c = N ? night.get(t.id).x : pickLane(C, t, front, ctx.X, usedLanes[t.f], rand);
    if (c == null) continue;
    usedLanes[t.f].add(c);
    const cs = front.filter((s) => Math.abs(ctx.X(s) - c) <= C.radius).sort((a, b) => Math.abs(ctx.X(a) - c) - Math.abs(ctx.X(b) - c))[0] || front[0]; // nejbližší voják k uzlu (úsek pro drát a zápisy)
    if (N) { t.nightDay = day; t.nightKills = 0; } else t.outDay = day; // vyjel (noviny počítají jen tanky, které dnes opravdu vyjely)
    t.lane = c; // web: dnešní nájezdový uzel
    t.trail = [...(t.trail || []), { day, x: c }].slice(-20);
    const near = (list, r = C.radius) => list.filter((s) => Math.abs(ctx.X(s) - c) <= r);
    // hodiči se vyberou dřív než oběti (kdo házel, nesmí být zároveň jednou z obětí téhož výpadu)
    const picked = [];
    if (close) {
      const left = near(front).filter((s) => !s.wound && s.status === 'active' && !touched.has(s.id) && (C.throwRoles[s.archetype] || 0) > 0);
      const n = Math.min(left.length, K.throwersMin + Math.floor(rand() * (K.throwersMax - K.throwersMin + 1)));
      for (let i = 0; i < n; i++) {
        const w = left.map((s) => C.throwRoles[s.archetype] * (N && ctx.defIds?.includes(s.id) ? 4 : 1)); // kdo napsal DEFEND, čeká s granáty
        let k = rand() * w.reduce((a, b) => a + b, 0), j = 0;
        while (j < left.length - 1 && (k -= w[j]) > 0) j++;
        picked.push(left.splice(j, 1)[0]);
      }
    }
    picked.forEach((x) => touched.add(x.id));
    let victims = shuffle(near(front).filter((s) => !touched.has(s.id)), rand);
    // lehký tank s otočnou věží si vybírá cíle: kulometčíci a odstřelovači jdou přednostně (K.priority, K.priorityShare)
    if (K.priority?.length) {
      const pri = victims.filter((s) => K.priority.includes(s.archetype)), rest = victims.filter((s) => !K.priority.includes(s.archetype));
      victims = [];
      while (pri.length || rest.length) victims.push((pri.length && (!rest.length || rand() < K.priorityShare) ? pri : rest).shift());
    }
    // 2) palba a přejetí
    const nKill = Math.min(victims.length, poisson((close ? K.closeKills : K.farKills) * (N?.kills ?? 1), rand));
    let crushedN = 0;
    for (const s of victims.slice(0, nKill)) {
      touched.add(s.id);
      const crush = close && rand() < C.crushShare;
      if (crush) crushedN++;
      ctx.wound(s, 'crit', { by: { tank: t.name, tankKind: t.kind, faction: t.f }, outright: 'tank', crush, tankC: { night: !!N } });
      S.kills++; if (crush) S.crush++;
      t.kills = (t.kills || 0) + 1;
    }
    const nHurt = Math.min(victims.length - nKill, poisson((close ? K.closeKills : K.farKills) * C.woundRatio * (N?.kills ?? 1), rand)); // ranění nezávisle na tom, kolik jich dnes padlo
    for (const s of victims.slice(nKill, nKill + nHurt)) {
      touched.add(s.id);
      const r = rand(), sev = r < C.hurtSev.light ? 'light' : r < C.hurtSev.light + C.hurtSev.heavy ? 'heavy' : 'crit';
      ctx.wound(s, sev, { by: { tank: t.name, tankKind: t.kind, faction: t.f } });
      S.hurt++;
      const k = { light: 'tankHitLight', heavy: 'tankHitHeavy', crit: 'tankHitCrit' }[sev];
      const text = ctx.entry(k, s, { target: t.name, side: ctx.short(t.f) });
      if (text) ctx.ev(s, sev === 'light' ? 'hit' : 'wounded', text);
    }
    // těžký tank při blízkém výpadu rozdrtí drát v úseku (bible: „rozdrtí ostnatý drát“); drát se pak musí opravit (wiring party)
    const W = state.battle?.sides?.[e]?.wire;
    if (close && K.wireCut && W && cs.sector && W[cs.sector] != null) {
      W[cs.sector] = Math.max(0, W[cs.sector] - K.wireCut); t.wireCut = (t.wireCut || 0) + 1;
      // 16. 12. (uživatel): Eisenwurm nechá v drátu průchod i v sousedních úsecích (R-F13 → R-F12, R-F14)
      const m = K.wireSide && /^(.*?)(\d+)$/.exec(cs.sector);
      if (m) for (const d of [-1, 1]) { const k = m[1] + (Number(m[2]) + d); if (W[k] != null) W[k] = Math.max(0, W[k] - K.wireSide); }
    }
    // zásluhy posádky podle místa v tanku (zvláštní počítadlo tankKills, ne kills: hlavní žebříčky zůstávají pěchotě)
    if (N) t.nightKills = nKill; // součet osádky ve dne počítá i noc
    const credit = creditCrew(C, t, nKill, crushedN, rand);
    const killsOf = new Map();
    for (const { pos, s } of crew) { const n = credit.get(pos) || 0; if (n) { s.tankKills = (s.tankKills || 0) + n; killsOf.set(s.id, n); } }
    // 3) hody svazkem granátů (jen při blízkém výpadu); roli určuje váha, sapér má větší šanci a škodu
    const hits = [];
    for (const s of picked) {
      const sapper = s.archetype === 'sapper';
      S.throws++;
      if (rand() < (sapper ? K.sapperHit : K.pHit) * (N?.hit ?? 1)) {
        S.hits++;
        const dmg = between(rand, K.dmgMin, K.dmgMax) * (sapper ? K.sapperMul : 1);
        hits.push({ src: 'grenade', dmg, s });
        t.dmgDay[s.handle] = (t.dmgDay[s.handle] || 0) + dmg;
      } else {
        const text = ctx.entry('tankThrowMiss', s, { target: t.name });
        if (text) ctx.ev(s, 'tank', text);
      }
    }
    if (rand() < K.pShell * (N?.shell ?? 1)) hits.push({ src: 'shell', dmg: between(rand, K.shellMin, K.shellMax) });
    if (rand() < K.pStuck) hits.push({ src: 'mud', dmg: K.stuckDmg });
    const rival = state.tanks.find((o) => o.f === e && o.st === 'active' && aliveInTank(state, o).length), duel = !!rival; // tank bez osádky stojí v parku a střílet nemůže
    if (duel && !N && rand() < K.pTank) hits.push({ src: 'tank', dmg: between(rand, K.tankMin, K.tankMax) });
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
    if (order.slice(0, dead ? order.indexOf(dead) + 1 : undefined).some((h) => h.src === 'tank')) { // souboj mají v deníku obě osádky
      const m = aliveInTank(state, rival)[0], text = m && ctx.entry('tankCrewDuelBy', m, { target: rival.name, foe: t.name, side: ctx.short(t.f) });
      if (text) ctx.ev(m, 'tank', text);
    }
    if (dead) { // kdo hodil a trefil, ale tank už hořel dřív (zásahy po zničení se nepočítají)
      for (const h of order.slice(order.indexOf(dead) + 1).filter((x) => x.s)) {
        delete t.dmgDay[h.s.handle];
        const text = ctx.entry('tankThrowAssist', h.s, { target: t.name });
        if (text) ctx.ev(h.s, 'tank', text);
      }
    }
    // 4) vlastní nehoda: tank přejede někoho ze svých (vzácné, většinou lehké zranění)
    if (!N && friends.length && rand() < C.ownIncident) {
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
    if (!N) seen(friends, 'tankWitnessOwn', C.witnessMax);
    if (!N) seen(foes, 'tankWitnessEnemy', C.witnessMax);
    // posádka: zápis dne (podle místa v tanku); když tank zničili, osud každého z posádky
    const fate = C.crewFate[t.kind]; let survivors = null;
    if (dead) {
      const lost = [], out2 = [];
      for (const { s } of crew) { const r = rand(); if (r < fate.killed) lost.push(s); else out2.push({ s, hurt: r < fate.killed + fate.wounded }); }
      const c = { cause: dead.src, out: out2.length }; // čím byl zničen a jestli se někdo dostal ven: všechny deníky osádky říkají totéž
      for (const s of lost) ctx.wound(s, 'crit', { by: { tank: t.name, tankKind: t.kind, faction: e }, outright: 'tank', crew: true, tankC: { ...c, night: !!N } }); // zápis dá smrt (battle.js: tankCrewKilled)
      for (const { s, hurt } of out2) if (hurt) ctx.wound(s, 'heavy', { by: { tank: t.name, tankKind: t.kind, faction: e }, crew: true });
      for (const { s, hurt } of out2) { // kdo přežil, ví, kdo zůstal uvnitř a kdo tank zastavil
        const text = ctx.entry(hurt ? 'tankCrewWounded' : 'tankCrewBailed', s, { target: t.name }, c);
        if (text) ctx.ev(s, hurt ? 'wounded' : 'tank', [text, tell.fate(s, lost, out2.length, dead)].filter(Boolean).join(' '));
      }
      survivors = out2.length;
      ctx.facts?.push({ k: 'tank', name: t.name, cause: dead.src, by: dead.s?.handle, night: !!N, crew: crew.map((x) => x.s.handle), lost: lost.map((x) => x.handle), hurt: out2.filter((x) => x.hurt).map((x) => x.s.handle) });
    } else {
      const pair = N ? new Map() : tell.pair(), facts = tell.facts({ order, nKill: N ? 0 : nKill + (t.nightDay === day ? (t.nightKills || 0) : 0), day });
      for (const { pos, s } of crew) {
        const n = killsOf.get(s.id);
        const text = pair.get(s.id) || ctx.entry(N ? (pos === 'commander' ? 'tankRaidCommander' : t.kind === 'heavy' ? 'tankRaidCrewH' : 'tankRaidCrewL') : crewKey(pos), s, { target: t.name, side: ctx.short(e) });
        if (!text) continue;
        // za větou o práci nejvýš jedna další: vlastní zásahy, jinak skutečná událost dne nebo součet celého tanku
        const more = n ? ctx.entry(pos === 'driver' ? 'tankCrewCrush' : 'tankCrewKills', s, { target: t.name, n: n === 1 ? 'one' : String(n) }) : facts(s);
        ctx.ev(s, 'tank', [text, more].filter(Boolean).join(' ').trim());
      }
    }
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
        const text = ctx.entry(dead.s ? 'tankFelled' : 'tankFelledShare', credit, { target: t.name }, { out: survivors });
        if (text) ctx.ev(credit, 'tank', text);
      }
      const how = { grenade: 'a bundle of grenades', shell: 'a shell', mud: 'the mud and a burning engine', tank: 'an enemy tank' }[dead.src];
      out.news.push({ day, kind: 'tank', h: `${t.name} is knocked out`, text: `The ${ctx.short(t.f)} tank ${t.name} was knocked out ${N ? 'in the night raid' : 'today'} by ${how}. The wreck stays in no man's land. The ${ctx.short(t.f)} will send another.` });
      out.felled.push({ f: t.f, name: t.name, by: dead.src, credit: credit?.handle || null });
    } else {
      t.dmgDay = {};
    }
  }
  if (night) return out; // čísla noci píše zpráva o raidu (battle.js)
  // Gazette: jedno shrnutí za stranu (čísla dne; zničení má vlastní zprávu výš)
  theme.factions.forEach((_, f) => {
    const e = 1 - f, S = ctx.stats[e].tank, n = state.tanks.filter((t) => t.f === f && t.outDay === day).length;
    if (!S || !n || !(S.kills || S.hurt)) return;
    const pl = (k, one, many) => `${k} ${k === 1 ? one : many}`;
    out.news.push({ day, kind: 'tank', h: `${ctx.short(f)} tanks at the front`,
      text: `${pl(n, `${ctx.short(f)} tank`, `${ctx.short(f)} tanks`)} went out today. ${pl(S.kills, `${ctx.short(e)} soldier was`, `${ctx.short(e)} soldiers were`)} killed${S.crush ? ` (${S.crush} run over)` : ''} and ${S.hurt} wounded. The ${ctx.short(e)} threw ${pl(S.throws, 'bundle of grenades', 'bundles of grenades')} at the tanks, and ${S.hits} hit.` });
  });
  return out;
}

// ====== PŘÍBĚHY OSÁDKY (28. 12.) ===========================================================================================
// Dvojice z jedné osádky zažije tutéž příhodu a každý ji má v deníku ze svého pohledu (story.tankTogetherH / L: { pa, pb, a, b });
// ostatní dostanou větu o tom, co se s tankem ten den opravdu stalo (granát a kdo ho hodil, dělo, bahno, souboj, součet zabitých, opotřebení).
// Vlastní generátor náhody: boj (rand v tankDay) se tím nemění.
export const TOGETHER = { heavy: ['tankTogetherH', 1], light: ['tankTogetherL', 0.5] };
const at = (list) => (list.length ? ` (${list.map((s) => `@${s.handle}`).join(', ')})` : '');
const names = (l) => (l.length < 2 ? l.map((s) => s.name).join('') : `${l.slice(0, -1).map((s) => s.name).join(', ')} and ${l.at(-1).name}`);
function crewTeller(state, theme, ctx, t, crew) {
  const rand = rngFor(theme.id, 'tankstory', ctx.day, t.id);
  const v = { target: t.name };
  return {
    // Map(id vojáka → text); příhody se v jednom tanku neopakují, dokud nedojdou (t.told)
    pair() {
      const out = new Map(), [key, p] = TOGETHER[t.kind], all = ctx.story?.[key] || [];
      if (rand() >= p) return out;
      const who = (pos) => crew.find((c) => c.pos === pos)?.s;
      const can = all.map((x, i) => ({ ...x, i })).filter((x) => who(x.pa) && who(x.pb));
      let pool = can.filter((x) => !(t.told || []).includes(x.i));
      if (!pool.length) { t.told = []; pool = can; }
      if (!pool.length) return out;
      const x = pool[Math.floor(rand() * pool.length)], A = who(x.pa), B = who(x.pb);
      t.told = [...(t.told || []), x.i];
      out.set(A.id, traced(key, A, ctx.say(x.a, A, { ...v, mate: B.name }), { ...v, mate: B.name }, ctx.day) + at([B]));
      out.set(B.id, traced(key, B, ctx.say(x.b, B, { ...v, mate: A.name }), { ...v, mate: A.name }, ctx.day) + at([A]));
      return out;
    },
    facts({ order, nKill }) {
      const nade = order.find((h) => h.s), has = (src) => order.some((h) => h.src === src);
      const list = [];
      if (nade) list.push((s) => { const x = ctx.entry('tankCrewGrenade', s, { ...v, foe: nade.s.name }); return x && x + at([nade.s]); });
      if (has('shell')) list.push((s) => ctx.entry('tankCrewShell', s, v));
      if (has('mud')) list.push((s) => ctx.entry('tankCrewMud', s, v));
      if (has('tank')) list.push((s) => ctx.entry('tankCrewDuel', s, { ...v, side: ctx.short(1 - t.f) }));
      if (nKill) list.push((s) => ctx.entry('tankCrewTotal', s, { ...v, n: String(nKill) }));
      if (t.age >= 5 && t.age % 5 === 0) list.push((s) => ctx.entry('tankCrewAge', s, { ...v, n: String(t.age) }));
      if (t.I < tankCfg(theme).kinds[t.kind].integrity * 0.35) list.push((s) => ctx.entry('tankCrewWorn', s, v));
      let i = Math.floor(rand() * 97); // střídá události mezi členy osádky, ať nemají všichni stejnou
      return (s) => (list.length ? list[i++ % list.length](s) : null);
    },
    fate(s, lost, saved, dead) {
      const parts = [];
      if (lost.length && lost.length <= 3) parts.push(ctx.entry('tankCrewLost', s, { ...v, mates: names(lost) }) + at(lost));
      else if (lost.length) parts.push(`${['Four', 'Five', 'Six', 'Seven'][lost.length - 4] || lost.length} of the crew did not get out.`);
      else if (saved > 1) parts.push(ctx.entry('tankCrewAllOut', s, v));
      if (dead.src === 'grenade' && dead.s) parts.push(ctx.entry('tankCrewBy', s, { ...v, foe: dead.s.name }) + at([dead.s]));
      return parts.filter(Boolean).join(' ');
    },
  };
}

// nájezdové uzly: x = (k + 0.5) · laneStep; použijí se jen ty, kde v okruhu `radius` stojí nepřátelé v první linii
export const laneXs = (C, x0, x1) => { const st = C.laneStep || 3200, out = []; for (let k = Math.floor(x0 / st); k * st <= x1; k++) { const x = Math.round((k + 0.5) * st); if (x >= x0 - st / 2 && x <= x1 + st / 2) out.push(x); } return out; };
function pickLane(C, t, front, X, used, rand) {
  const xs = front.map(X), lanes = laneXs(C, Math.min(...xs), Math.max(...xs));
  const yesterday = t.trail?.at(-1)?.x;
  const all = lanes.map((x) => [x, xs.filter((v) => Math.abs(v - x) <= C.radius).length]).filter(([, n]) => n > 0);
  const free = all.filter(([x]) => !used.has(x)), cand = free.length ? free : all; // uzlů méně než tanků (malá fronta): smí jet i obsazeným
  const fresh = cand.filter(([x]) => x !== yesterday);
  const pool = fresh.length ? fresh : cand;
  if (!pool.length) return null;
  let k = rand() * pool.reduce((a, [, n]) => a + n, 0);
  for (const [x, n] of pool) if ((k -= n) <= 0) return x;
  return pool.at(-1)[0];
}

// NOČNÍ RAID (28. 12.): tank jede s raidery své strany místo denního výjezdu, k uzlu, kolem kterého jich jde nejvíc. Platí pravidla fronty (tankDay): drát, palba,
// svazky granátů, zničení a osud osádky; tma mění jen násobky C.raid (kills, hit, shell). Krytí raiderů (radius/win/hurt) řeší battle.js.
export const aliveInTank = (state, t) => (t.crew || []).map((c) => crewSoldier(state, c)).filter((s) => s && s.status === 'active' && !s.wound);
export function tankRaid(state, theme, ctx, raiders) {
  const C = ensureTanks(state, theme, ctx.day), R = C?.raid, night = new Map(), out = [];
  if (!R) return { tanks: out, news: [] };
  for (const o of state.raid?.open?.tanks || []) {
    const t = state.tanks.find((x) => x.id === o.id), mine = raiders.filter((s) => s.faction === o.f);
    if (!t || t.st !== 'active' || !mine.length) continue;
    const i = seatsOf(C, t).indexOf('commander'), cmd = crewSoldier(state, t.crew[i]);
    if (!cmd || cmd.wound || cmd.status !== 'active') continue; // velitel mezitím padl nebo je raněný: tank s raidery nejede
    const foes = ctx.pool(1 - o.f).filter((s) => s.line === 'front'); if (!foes.length) continue;
    const xs = foes.map(ctx.X), n = (l, x, r) => l.filter((s) => Math.abs(ctx.X(s) - x) <= r).length;
    const x = laneXs(C, Math.min(...xs), Math.max(...xs)).filter((q) => n(foes, q, C.radius)).sort((a, b) => n(mine, b, R.radius) - n(mine, a, R.radius) || a - b)[0];
    if (x != null) night.set(t.id, { x, kills: t.kills || 0 });
  }
  if (!night.size) return { tanks: out, news: [] };
  const { news } = tankDay(state, theme, { ...ctx, stats: [{}, {}] }, night);
  for (const t of state.tanks) { const q = night.get(t.id); if (q && t.nightDay === ctx.day) out.push({ f: t.f, name: t.name, x: q.x, kills: (t.kills || 0) - q.kills, dead: t.st !== 'active' }); }
  return { tanks: out, news };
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
    if (t.t >= (K.replaceDays ?? C.replaceDays) + 1) { // zničen v den D, výpadek D+1 (replaceDays = 1), nový tank jezdí od D+2; vrak zůstává na mapě `wreckDays`
      state.tankWrecks = [...(state.tankWrecks || []), { f: t.f, kind: t.kind, name: t.name, day: t.destroyedDay, x: t.lane ?? null }].slice(-30);
      Object.assign(t, newTank(state, C, t.f, t.slot, t.kind, day));
    }
  }
}

// ====== POSÁDKY (16. 12., NÁVRH) ==========================================================================================
// Eisenwurm: 8 míst (bible kap. 6: velitel, řidič, přední střelec, 2× sponson, 2× nabíječ, mechanik), Alder: 2 (řidič, velitel/střelec ve věži).
//   t.crew = [ { pos, id, gen, handle } | null, … ]  (pořadí = theme.tanks.crew[kind]); prázdné místo obsadí vojáci bez jména (tank jezdí dál)
// Tankista je voják s `archetype: 'tanker'` (nelosuje se, nejde si ho přát ani převelet), `s.tank = { f, slot, pos }`, `s.prevRole` = role předtím.
// Nábor: komentář TANK pod náborovým příspěvkem (`state.tankCall`, jako piloti); přednost mají noví hráči. Los končí v prvních ranních novinách po lhůtě (`minHours`);
// vybraní dostanou roli a zápis hned a jedou týž den, ostatní přihlášení mají jen zápis o přihlášce a zůstávají v původní roli (žádná záloha, žádné automatické doplňování).
const aliveS = (s) => s && s.status !== 'fallen';
export function crewSoldier(state, c) {
  if (!c) return null;
  const s = state.soldiers.find((x) => x.id === c.id);
  if (!aliveS(s) || s.archetype !== 'tanker' || (c.gen != null && (s.generation || 1) !== c.gen) || (s.tank && c.f != null && s.tank.f !== c.f)) return null;
  return s;
}
function seatsOf(C, t) { const pos = C.crew[t.kind]; t.crew ??= pos.map(() => null); if (t.crew.length !== pos.length) t.crew = pos.map((p, i) => t.crew[i] || null); return pos; }
function clearCrew(state, C) {
  for (const t of state.tanks || []) { seatsOf(C, t); t.crew = t.crew.map((c) => (crewSoldier(state, c) ? c : null)); }
}
function makeTanker(s, t, pos, day) {
  if (s.archetype !== 'tanker') s.prevRole = s.archetype;
  s.archetype = 'tanker';
  s.roleWish = null; s.pendingRole = null; s.stance = null;
  s.tank = { f: t.f, slot: t.slot, pos };
  s.tankerDay = day;
  delete s.tankWish; // splněná žádost
  return { pos, id: s.id, gen: s.generation || 1, handle: s.handle };
}
const fitForSeat = (s, f) => aliveS(s) && s.faction === f && s.status === 'active' && !s.wound && !['officer', 'pilot', 'tanker'].includes(s.archetype);

export function openTankCall(state, { mediaId, openedAt, minHours = 24 }) {
  if (!mediaId) return null;
  if (state.tankCall?.mediaId === mediaId) return state.tankCall;
  state.tankCall = { mediaId, openedAt: openedAt || new Date().toISOString(), openDay: state.day, minHours, apps: {}, ids: [] };
  return state.tankCall;
}
// komentář s heslem TANK pod náborovým příspěvkem (i nováček, který tím zároveň narukoval) = přihláška za stranu vojáka
export function addTankApp(state, { commentId, userId, handle, faction, text, theme = null, story = null }) {
  const C = state.tankCall;
  if (!C || faction == null || !commentId || !/\btanks?\b/i.test(text || '')) return false;
  if (C.ids.includes(commentId)) return false;
  C.ids.push(commentId);
  const key = String(userId || handle || '').toLowerCase();
  if (!key) return false;
  if (C.apps[key]) return false;
  C.apps[key] = { f: faction, handle: handle ? String(handle).toLowerCase() : null };
  const s = C.apps[key].handle ? state.soldiers.find((x) => x.handle === C.apps[key].handle) : null;
  if (s && canWish(s)) s.tankWish ??= state.day; // 16. 12.: komentář = stejná žádost jako tlačítko na kartě (čekárna tankistů)
  if (s && canWish(s) && theme && story?.tankApplied) addEntry(s, state.day, eventEntry('tankApplied', s, state.day, theme, story, {})); // zápis „přihlásil se, čeká na rozhodnutí štábu“
  return true;
}

// Čekárna tankistů (16. 12., uživatel): žádost z karty (tlačítko) i komentář TANK. Voják slouží dál ve své roli;
// když v tanku jeho strany padne tankista (místo se uvolní jen smrtí), ráno se losuje z čekárny. Vybraný jde do tanku, ostatní čekají dál.
// Tankista se zpět převelet nedá. Žádost dědí nástupce z rodu, při přechodu ke druhé straně zaniká.
export const canWish = (s) => aliveS(s) && !['officer', 'pilot', 'tanker'].includes(s.archetype);
export function wishTank(state, s, on) {
  if (!on) { const had = s.tankWish != null; delete s.tankWish; return had ? 'cancelled' : 'none'; }
  if (!canWish(s)) return s.archetype === 'tanker' ? 'tanker' : 'role';
  if (s.tankWish != null) return 'already';
  s.tankWish = state.day;
  return 'ok';
}

// ranní obsazení míst: los z přihlášek (po lhůtě; noví hráči dřív) (nevybraní nic). Vrací počet obsazených míst.
export function fillCrews(state, theme, day, now = null, story = null) {
  const C = tankCfg(theme);
  if (!C || !state.tanks) return 0;
  clearCrew(state, C);
  const T = state.tankCall;
  const t0 = now == null ? Date.now() : typeof now === 'number' ? now : Date.parse(now);
  const callDue = T && (!Number.isFinite(Date.parse(T.openedAt)) || t0 - Date.parse(T.openedAt) >= (T.minHours ?? 24) * 3600e3);
  const find = (h) => state.soldiers.find((x) => x.handle === h);
  const named = [];
  for (let f = 0; f < theme.factions.length; f++) {
    const seats = state.tanks.filter((t) => t.f === f).flatMap((t) => seatsOf(C, t).map((pos, i) => ({ t, i, pos })).filter(({ t, i }) => !t.crew[i]));
    if (!seats.length) continue;
    const r = rngFor(theme.id, 'crew', day, f);
    const wishers = state.soldiers.filter((s) => s.tankWish != null && fitForSeat(s, f));
    let pool = [];
    if (callDue) { // první los: přihlášky z komentářů i z karty; noví hráči (narukovali od otevření náboru, první generace) mají přednost, ostatní po nich
      const apps = [...new Set([...Object.values(T.apps).filter((a) => a.f === f).map((a) => find(a.handle)).filter((s) => s && fitForSeat(s, f)), ...wishers])];
      const fresh = apps.filter((s) => (s.generation || 1) === 1 && (s.enlisted ?? -99) >= (T.openDay ?? day) - 1);
      const rest = apps.filter((s) => !fresh.includes(s));
      pool = [...shuffle(fresh, r), ...shuffle(rest, r)];
    } else if (state.tankDrawn != null && !T) pool = shuffle(wishers, r); // po prvním losu: uvolněné místo (padlý tankista) doplní los z čekárny; dokud běží nábor, čeká se na něj

    for (const seat of seats) {
      const s = pool.shift();
      if (!s) break;
      seat.t.crew[seat.i] = makeTanker(s, seat.t, seat.pos, day);
      if (story?.tankerChosen) {
        const host = seat.t.crew.filter((c, i) => c && i !== seat.i).map((c) => crewSoldier(state, c)).filter((x) => x && !x.wound && x.tankerDay !== day)[0]; // kdo už v osádce je (velitel dřív), nováčka přivítá
        const hello = host && story.tankerMeet ? ` ${eventEntry('tankerMeet', s, day, theme, story, { target: seat.t.name, mate: host.name })} (@${host.handle})` : '';
        addEntry(s, day, eventEntry('tankerChosen', s, day, theme, story, { target: seat.t.name }) + hello);
        if (hello && story.tankerHost) addEntry(host, day, eventEntry('tankerHost', host, day, theme, story, { target: seat.t.name, mate: s.name }) + ` (@${s.handle})`); // přivítání mají v deníku oba
      }
      named.push({ f, s, t: seat.t, pos: seat.pos });
    }
  }
  if (callDue) { state.tankCall = null; state.tankDrawn ??= day; }
  for (let f = 0; f < theme.factions.length; f++) {
    const n = named.filter((x) => x.f === f);
    if (!n.length) continue;
    const short = theme.factions[f].name.replace(/^The /, '');
    const tanks = [...new Set(n.map((x) => x.t.name))].join(', ');
    state.news = [...(state.news || []), { day, kind: 'tankCrew', h: C.crewHead || 'New tank crews', text: `${n.length} ${short} ${n.length === 1 ? 'soldier was' : 'soldiers were'} picked for the tanks (${tanks}). They leave the trench for the tank park today.` }];
  }
  return named.length;
}

// zásluhy: kdo v tanku zabil (podle místa); přejetí řidiči. Vrací Map(pos → počet).
export function creditCrew(C, t, kills, crushed, rand) {
  const out = new Map();
  const shares = Object.entries(C.credit[t.kind] || {});
  for (let i = 0; i < kills - crushed; i++) {
    let k = rand(), pos = shares[0]?.[0];
    for (const [p, w] of shares) { k -= w; if (k <= 0) { pos = p; break; } }
    if (pos) out.set(pos, (out.get(pos) || 0) + 1);
  }
  if (crushed) out.set('driver', (out.get('driver') || 0) + crushed);
  return out;
}
