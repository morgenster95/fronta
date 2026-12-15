// Simulace životnosti tanků (NÁVRH, nezapojeno do enginu). Spuštění:
//   node tools/sim-tank.mjs [heavy|light|both] [--runs 5000] [--set klíč=hodnota ...]
// Model: každý den jeden výjezd. Integrita I klesá zásahy, v noci se opravuje, max. integrita klesá opotřebením.
import { argv } from 'node:process';

function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export const DEFAULTS = {
  heavy: {
    integrity: 100, immuneDays: 2,
    pClose: 0.8,           // podíl výjezdů, kdy tank dojede na dosah granátu k nepřátelskému zákopu
    throwersMin: 2, throwersMax: 4,
    pHit: 0.35, dmgMin: 12, dmgMax: 18,
    sapperShare: 0.2, sapperHit: 0.5, sapperMul: 1.5,
    pShell: 0.15, shellMin: 15, shellMax: 35,   // dělostřelectvo (za den)
    pStuck: 0.03, stuckDmg: 10,                 // zapadnutí v močálu
    pTank: 0.04, tankMin: 8, tankMax: 12,       // tank proti tanku (jen když je soupeřův tank aktivní)
    repair: 10, wear: 0.02, pFire: 0.08, fireBelow: 0.4,
  },
  light: {
    integrity: 60, immuneDays: 0,
    pClose: 0.8,
    throwersMin: 2, throwersMax: 4,
    pHit: 0.35, dmgMin: 12, dmgMax: 18,
    sapperShare: 0.2, sapperHit: 0.5, sapperMul: 1.5,
    pShell: 0.14, shellMin: 12, shellMax: 25,
    pStuck: 0.02, stuckDmg: 6,
    pTank: 0.04, tankMin: 20, tankMax: 30,
    repair: 5, wear: 0.03, pFire: 0.08, fireBelow: 0.4,
  },
};

export function runTank(kind, p, rand) {
  let maxI = p.integrity, I = p.integrity;
  const log = { day: 0, cause: null, medal: null, throws: 0, throwHits: 0, tankFights: 0, hurt: 0, immuneSaves: 0 };
  for (let day = 1; day <= 60; day++) {
    log.day = day;
    const hits = []; // {src, dmg}
    if (rand() < p.pClose) {
      const n = p.throwersMin + Math.floor(rand() * (p.throwersMax - p.throwersMin + 1));
      for (let i = 0; i < n; i++) {
        const sapper = rand() < p.sapperShare;
        log.throws++;
        if (rand() < (sapper ? p.sapperHit : p.pHit)) {
          log.throwHits++;
          const d = (p.dmgMin + rand() * (p.dmgMax - p.dmgMin)) * (sapper ? p.sapperMul : 1);
          hits.push({ src: 'grenade', dmg: d });
        }
      }
    }
    if (rand() < p.pShell) hits.push({ src: 'shell', dmg: p.shellMin + rand() * (p.shellMax - p.shellMin) });
    if (rand() < p.pStuck) hits.push({ src: 'mud', dmg: p.stuckDmg });
    if (rand() < p.pTank) { log.tankFights++; hits.push({ src: 'tank', dmg: p.tankMin + rand() * (p.tankMax - p.tankMin) }); }
    // zásahy v náhodném pořadí
    for (let i = hits.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [hits[i], hits[j]] = [hits[j], hits[i]]; }
    let dayDmg = { grenade: 0, shell: 0, mud: 0, tank: 0 };
    for (const h of hits) {
      const before = I;
      I -= h.dmg;
      dayDmg[h.src] += h.dmg;
      if (I < p.integrity * p.fireBelow && before >= p.integrity * p.fireBelow * 0 && rand() < p.pFire) I = 0; // výbuch munice
      if (day <= p.immuneDays && I < 10) { I = Math.max(I, 10); log.immuneSaves++; }
      if (I <= 0) {
        log.cause = h.src;
        // medaile: poslední zásah hráče (granát), jinak největší podíl dne ≥ 30 %
        if (h.src === 'grenade') log.medal = 'last';
        else {
          const tot = Object.values(dayDmg).reduce((a, b) => a + b, 0);
          log.medal = dayDmg.grenade / Math.max(tot, 1) >= 0.3 ? 'top' : 'none';
        }
        return log;
      }
    }
    // noc
    maxI = Math.max(maxI - p.integrity * p.wear, p.integrity * 0.2);
    I = Math.min(maxI, I + p.repair);
  }
  log.cause = 'survived';
  return log;
}

export function simulate(kind, p, runs = 5000, seed = 42) {
  const rand = rng(seed);
  const days = [], causes = {}, medals = {};
  let throws = 0, hits = 0, fights = 0;
  for (let i = 0; i < runs; i++) {
    const l = runTank(kind, p, rand);
    days.push(l.day);
    causes[l.cause] = (causes[l.cause] || 0) + 1;
    medals[l.medal] = (medals[l.medal] || 0) + 1;
    throws += l.throws; hits += l.throwHits; fights += l.tankFights;
  }
  days.sort((a, b) => a - b);
  const q = x => days[Math.floor(x * (runs - 1))];
  const mean = days.reduce((a, b) => a + b, 0) / runs;
  return { mean, p10: q(0.1), p25: q(0.25), median: q(0.5), p75: q(0.75), p90: q(0.9), min: days[0], max: days[runs - 1], causes, medals, throwsPerDay: throws / days.reduce((a, b) => a + b, 0), hitsPerDay: hits / days.reduce((a, b) => a + b, 0) };
}

const isMain = process.argv[1]?.endsWith('sim-tank.mjs');
if (isMain) {
  const which = argv[2] && !argv[2].startsWith('--') ? argv[2] : 'both';
  let runs = 5000;
  const sets = { heavy: {}, light: {} };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--runs') runs = +argv[++i];
    if (argv[i] === '--set') { const [k, v] = argv[++i].split('='); const [side, key] = k.split('.'); sets[side][key] = +v; }
  }
  for (const kind of ['heavy', 'light']) {
    if (which !== 'both' && which !== kind) continue;
    const p = { ...DEFAULTS[kind], ...sets[kind] };
    const r = simulate(kind, p, runs);
    const pct = o => Object.entries(o).map(([k, v]) => `${k} ${(100 * v / runs).toFixed(0)} %`).join(', ');
    console.log(`\n== ${kind} ==`);
    console.log(`životnost (dny): průměr ${r.mean.toFixed(1)}, medián ${r.median}, p10 ${r.p10}, p25 ${r.p25}, p75 ${r.p75}, p90 ${r.p90}, min ${r.min}, max ${r.max}`);
    console.log(`příčina zničení: ${pct(r.causes)}`);
    console.log(`medaile: ${pct(r.medals)}`);
    console.log(`hody za den: ${r.throwsPerDay.toFixed(2)}, zásahy granátem za den: ${r.hitsPerDay.toFixed(2)}`);
  }
}

// ====== FLOTILA: dlouhý běh (stovky dní), náhrady, ztráty pěchoty od tanků =====================================
// node tools/sim-tank.mjs fleet [--days 365] [--runs 300] [--heavy 3] [--light 5]
// Hegemonie = těžké tanky (zabíjejí vojáky Concordu), Concord = lehké (zabíjejí vojáky Hegemonie).
export const FLEET = {
  heavy: { closeKills: 8, farKills: 3, wreckDays: 4, delay: 5, woundRatio: 1.5 },
  light: { closeKills: 4, farKills: 1.5, wreckDays: 2, delay: 3, woundRatio: 1.5 },
  crushShare: 0.08,       // podíl přejetých z obětí při blízkém výpadu (u střelby z dálky 0)
  ownIncidentPerTankDay: 0.1, ownDeathShare: 0.15,
  baselineDeathsPerSide: 85,  // padlí na stranu za den bez tanků (tools/sim-edition.mjs, Den 36)
};
function poisson(l, rand) { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= rand(); } while (p > L); return k - 1; }

export function simulateFleet({ days = 365, runs = 300, nHeavy = 3, nLight = 5, seed = 7 } = {}) {
  const rand = rng(seed);
  const sides = { heavy: { kind: 'heavy', n: nHeavy, killsOn: 'Concord' }, light: { kind: 'light', n: nLight, killsOn: 'Hegemony' } };
  const res = {};
  for (const key of ['heavy', 'light']) res[key] = { activeDays: 0, kills: 0, shot: 0, crush: 0, wounded: 0, throws: 0, hits: 0, destroyed: 0, ownDeaths: 0, ownInc: 0, medals: 0, noneDays: 0, killsPerDay: [], medalsList: 0 };
  for (let r = 0; r < runs; r++) {
    for (const key of ['heavy', 'light']) {
      const S = sides[key], P = DEFAULTS[key], F = FLEET[key];
      // stav slotů: { state: 'active'|'wreck'|'wait', t, tank }
      const slots = Array.from({ length: S.n }, () => ({ state: 'active', t: 0, tank: newTank(P) }));
      for (let d = 1; d <= days; d++) {
        let dayKills = 0, active = 0;
        for (const sl of slots) {
          if (sl.state === 'wreck' || sl.state === 'wait') {
            sl.t++;
            if (sl.state === 'wreck' && sl.t >= F.wreckDays) sl.state = 'wait';
            if (sl.t >= F.delay) { sl.state = 'active'; sl.tank = newTank(P); }
            continue;
          }
          active++;
          const t = sl.tank; t.age++;
          const close = rand() < P.pClose;
          const k = poisson(close ? F.closeKills : F.farKills, rand);
          const crushed = close ? Array.from({ length: k }).filter(() => rand() < FLEET.crushShare).length : 0;
          dayKills += k; res[key].kills += k; res[key].crush += crushed; res[key].shot += k - crushed;
          res[key].wounded += poisson(k * F.woundRatio, rand);
          if (rand() < FLEET.ownIncidentPerTankDay) { res[key].ownInc++; if (rand() < FLEET.ownDeathShare) res[key].ownDeaths++; }
          // poškození tanku (stejná logika jako runTank, jen jeden den)
          const hits = []; let thrown = 0, hit = 0;
          if (close) { const n = P.throwersMin + Math.floor(rand() * (P.throwersMax - P.throwersMin + 1)); for (let i = 0; i < n; i++) { const sap = rand() < P.sapperShare; thrown++; if (rand() < (sap ? P.sapperHit : P.pHit)) { hit++; hits.push({ src: 'grenade', dmg: (P.dmgMin + rand() * (P.dmgMax - P.dmgMin)) * (sap ? P.sapperMul : 1) }); } } }
          if (rand() < P.pShell) hits.push({ src: 'shell', dmg: P.shellMin + rand() * (P.shellMax - P.shellMin) });
          if (rand() < P.pStuck) hits.push({ src: 'mud', dmg: P.stuckDmg });
          if (rand() < P.pTank) hits.push({ src: 'tank', dmg: P.tankMin + rand() * (P.tankMax - P.tankMin) });
          res[key].throws += thrown; res[key].hits += hit;
          for (let i = hits.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [hits[i], hits[j]] = [hits[j], hits[i]]; }
          let dead = false, dayDmg = { grenade: 0, shell: 0, mud: 0, tank: 0 };
          for (const h of hits) {
            const before = t.I; t.I -= h.dmg; dayDmg[h.src] += h.dmg;
            if (t.I < P.integrity * P.fireBelow && rand() < P.pFire) t.I = 0;
            if (t.age <= P.immuneDays && t.I < 10) t.I = 10;
            if (t.I <= 0) { dead = true; res[key].destroyed++; if (h.src === 'grenade' || dayDmg.grenade / Math.max(1, Object.values(dayDmg).reduce((a, b) => a + b, 0)) >= 0.3) res[key].medals++; break; }
          }
          if (dead) { sl.state = 'wreck'; sl.t = 0; continue; }
          t.maxI = Math.max(t.maxI - P.integrity * P.wear, P.integrity * 0.2); t.I = Math.min(t.maxI, t.I + P.repair);
        }
        res[key].activeDays += active; if (active === 0) res[key].noneDays++;
        res[key].killsPerDay.push(dayKills);
      }
    }
  }
  const totalDays = days * runs;
  const out = {};
  for (const key of ['heavy', 'light']) {
    const R = res[key], S = sides[key];
    const kpd = R.kills / totalDays;
    const kd = R.killsPerDay.slice().sort((a, b) => a - b);
    out[key] = {
      tanks: S.n, avgActive: R.activeDays / totalDays, zeroActiveDaysPct: 100 * R.noneDays / totalDays,
      killsPerDay: kpd, killsP90: kd[Math.floor(kd.length * 0.9)], killsMax: kd.at(-1),
      pctOfEnemyDeaths: 100 * kpd / FLEET.baselineDeathsPerSide,
      crushPerDay: R.crush / totalDays, woundedPerDay: R.wounded / totalDays,
      destroyedPer30d: 30 * R.destroyed / totalDays, medalsPer30d: 30 * R.medals / totalDays,
      throwsPerDay: R.throws / totalDays, ownIncPer30d: 30 * R.ownInc / totalDays, ownDeathsPer30d: 30 * R.ownDeaths / totalDays,
    };
  }
  return out;
}
function newTank(P) { return { I: P.integrity, maxI: P.integrity, age: 0 }; }

if (isMain && argv[2] === 'fleet') {
  const get = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? +argv[i + 1] : d; };
  const o = simulateFleet({ days: get('--days', 365), runs: get('--runs', 300), nHeavy: get('--heavy', 3), nLight: get('--light', 5) });
  for (const [k, v] of Object.entries(o)) {
    console.log(`\n== flotila ${k} (${v.tanks} tanků) ==`);
    console.log(`  aktivních v průměru ${v.avgActive.toFixed(2)}/${v.tanks}, dny bez aktivního tanku ${v.zeroActiveDaysPct.toFixed(1)} %`);
    console.log(`  zabití pěšáci/den ${v.killsPerDay.toFixed(1)} (90. percentil ${v.killsP90}, max ${v.killsMax}) = ${v.pctOfEnemyDeaths.toFixed(0)} % denních padlých nepřítele (~${FLEET.baselineDeathsPerSide}/den)`);
    console.log(`  z toho přejetí/den ${v.crushPerDay.toFixed(2)}, raněných tankem/den ${v.woundedPerDay.toFixed(1)}`);
    console.log(`  zničených tanků za 30 dní ${v.destroyedPer30d.toFixed(2)}, medailí za 30 dní ${v.medalsPer30d.toFixed(2)}, hody/den ${v.throwsPerDay.toFixed(1)}`);
    console.log(`  nehody vlastního tanku za 30 dní ${v.ownIncPer30d.toFixed(1)}, z toho smrt ${v.ownDeathsPer30d.toFixed(2)}`);
  }
}
