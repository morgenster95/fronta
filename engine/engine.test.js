import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { generateFront } from './mapgen.js';
import { findCard } from './cards.js';
import { emptyState, applyComment, parseComment, dailyTick, parseRole, roleReply } from './roster.js';

const theme = JSON.parse(fs.readFileSync(new URL('../themes/front-ww1/theme.json', import.meta.url)));
theme.tanks.enabled = false; // ostatní testy běží bez tanků (testy tanků si je zapínají samy na vlastní kopii tématu)
const story = JSON.parse(fs.readFileSync(new URL('../themes/front-ww1/story.json', import.meta.url)));
const map = generateFront(theme.map);
// tanky: otevři nábor a přihlas všechny voják(y) (los proběhne v nejbližším dailyTick / fillCrews)
const applyAllTanks = async (st, th) => { const T = await import('./tank.js'); T.openTankCall(st, { mediaId: 'mt', openedAt: '2026-01-01T00:00:00Z', minHours: 0 }); for (const x of st.soldiers) T.addTankApp(st, { commentId: `ta${x.id}`, userId: x.id, handle: x.handle, faction: x.faction, text: 'TANK' }); };

test('mapa je deterministická a má místa pro obě frakce', () => {
  const again = generateFront(theme.map);
  assert.equal(Buffer.compare(Buffer.from(map.grid), Buffer.from(again.grid)), 0);
  assert.ok(map.slots[0].length > 1500 && map.slots[1].length > 1500);
});

test('komentář s klíčovým slovem narukuje, podruhé ne', () => {
  const s = emptyState(theme);
  const r = applyComment(s, { id: 'c1', userId: 'u1', username: 'Jan.Novak', text: 'concord!!' }, theme, story, map);
  assert.equal(r.type, 'enlist');
  assert.equal(r.soldier.faction, 1);
  assert.equal(r.soldier.family, 'Novak');
  assert.ok(r.soldier.record[0][1].length > 20);
  assert.equal(applyComment(s, { id: 'c2', userId: 'u1', username: 'jan.novak', text: 'HEGEMONY' }, theme, story, map), null);
  assert.equal(applyComment(s, { id: 'c1', userId: 'u1', username: 'jan.novak', text: 'concord' }, theme, story, map), null);
});

test('kód pro převzetí se rozpozná', () => {
  assert.deepEqual(parseComment('here: enlist-7kq2 :)', theme), { type: 'claim', code: 'ENLIST-7KQ2' });
  assert.equal(parseComment('nice reel', theme), null);
});

test('převzetí patří IG účtu, ne jménu (uvolněné @jméno nic nepřebírá)', () => {
  const s = emptyState(theme);
  applyComment(s, { id: 'c1', userId: 'u1', username: 'bob', text: 'CONCORD' }, theme, story, map);
  // Bob se přejmenoval na bob2, jméno „bob“ si vzal jiný účet u2
  assert.equal(applyComment(s, { id: 'c2', userId: 'u2', username: 'bob', text: 'ENLIST-AB12' }, theme, story, map), null);
  assert.equal(applyComment(s, { id: 'c3', userId: 'u2', username: 'bob', text: 'HEGEMONY' }, theme, story, map), null);
  assert.equal(s.soldiers.length, 1);
  // Bob pod novým jménem převzetí dokončí (kód na webu je vystavený na původní jméno vojáka)
  const r = applyComment(s, { id: 'c4', userId: 'u1', username: 'bob2', text: 'ENLIST-AB12' }, theme, story, map);
  assert.equal(r.type, 'claim');
  assert.equal(r.handle, 'bob');
  assert.equal(r.soldier.id, 'u1');
});

test('denní tah přidá zápisy a v textech nezůstanou zástupné znaky', () => {
  const s = emptyState(theme);
  for (let i = 0; i < 300; i++) applyComment(s, { id: `c${i}`, userId: `u${i}`, username: `user${i}`, text: i % 2 ? 'CONCORD' : 'HEGEMONY' }, theme, story, map);
  for (let d = 0; d < 30; d++) dailyTick(s, theme, story);
  const all = s.soldiers.flatMap((x) => x.record.map((r) => r[1]));
  assert.ok(all.length > 300);
  assert.ok(!all.some((t) => /\{\w+\}/.test(t)), all.find((t) => /\{\w+\}/.test(t)));
});

test('při zaplnění se otevřou další sektory a nikdo se nepřesune', () => {
  const s = emptyState(theme);
  const first = [];
  for (let i = 0; i < 2600; i++) {
    const r = applyComment(s, { id: `c${i}`, userId: `u${i}`, username: `p${i}`, text: 'CONCORD' }, theme, story, map);
    if (i < 50) first.push([r.soldier, r.soldier.slot]);
  }
  assert.ok(s.openSectors > 8);
  for (const [sol, slot] of first) assert.equal(sol.slot, slot);
  const slots = s.soldiers.map((x) => x.pos.join(','));
  assert.equal(new Set(slots).size, slots.length, 'dva vojáci na jednom místě');
});

import { openVote } from './roster.js';
test('hlasování: jeden hlas na účet, platí poslední, vyhodnotí denní tah', () => {
  const s = emptyState(theme);
  openVote(s, { mediaId: 'm1', question: 'Attack?', options: [
    { kw: 'HOLD', label: 'Hold', danger: 0.5, outcome: 'held' },
    { kw: 'ATTACK', label: 'Attack', danger: 2, outcome: 'attacked' },
  ] });
  const c = (id, u, text, mediaId = 'm1') => applyComment(s, { id, userId: u, username: u, text, mediaId }, theme, story, map);
  c('1', 'a', 'attack!'); c('2', 'b', 'ATTACK'); c('3', 'c', 'hold'); c('4', 'b', 'hold now'); c('5', 'd', 'ATTACK', 'other');
  dailyTick(s, theme, story);
  const ev = s.events.at(-1);
  assert.equal(ev.winner, 'HOLD');
  assert.deepEqual(ev.counts, { HOLD: 2, ATTACK: 1 });
  assert.equal(s.vote, null);
});

import { requestTransfer, applyTransfers, buildPublic } from './roster.js';
import { raceDanger } from './race.js';
test('First Wave: medaili má prvních 100 rekrutů, 101. už ne', () => {
  const s = emptyState(theme);
  for (let i = 0; i < 101; i++) applyComment(s, { id: `c${i}`, userId: `u${i}`, username: `fw${i}`, text: i % 2 ? 'CONCORD' : 'HEGEMONY' }, theme, story, map);
  assert.ok(s.soldiers[0].medals.includes('first-wave'));
  assert.ok(s.soldiers[99].medals.includes('first-wave'));
  assert.ok(!(s.soldiers[100].medals || []).includes('first-wave'));
});

test('příběhové linky, dvojice, počasí a kronika dne', () => {
  const s = emptyState(theme);
  for (let i = 0; i < 200; i++) applyComment(s, { id: `c${i}`, userId: `u${i}`, username: `user${i}`, text: i % 2 ? 'CONCORD' : 'HEGEMONY' }, theme, story, map);
  for (let d = 0; d < 40; d++) dailyTick(s, theme, story, { activeIds: s.soldiers.slice(0, 50).map((x) => x.id) });
  const all = s.soldiers.flatMap((x) => x.record.map((r) => r[1]));
  assert.ok(!all.some((t) => /\{\w+\}|\[[^\]]*\|/.test(t)), all.find((t) => /\{\w+\}|\[[^\]]*\|/.test(t)));
  assert.ok(s.soldiers.some((x) => (x.arcsDone || []).length), 'aspoň jedna dokončená linka');
  assert.equal(s.chronicle.length, 40);
  const txt = JSON.stringify(s.chronicle);
  assert.ok(!/\{\w+\}/.test(txt), txt.match(/.{40}\{\w+\}.{20}/)?.[0]);
  assert.ok(/@user\d+/.test(txt));
  assert.ok(s.chronicle.every((c) => c.title && c.blocks.length >= 2));
});

test('rozmanitost: nováčci ani vojáci v jednom dni nemají stejné zápisy, voják neopakuje své', () => {
  const s = emptyState(theme);
  for (let i = 0; i < 60; i++) applyComment(s, { id: `c${i}`, userId: `u${i}`, username: `user${i}`, text: i % 2 ? 'CONCORD' : 'HEGEMONY' }, theme, story, map);
  const strip = (x, t) => t.split(x.name).join('#');
  // úvody: v každé skupině po sobě jdoucích nováčků se neopakují
  const intros = s.soldiers.map((x) => strip(x, x.record[0][1]).replace(/at [A-Z]-F\d+|in [A-Z]-F\d+/g, ''));
  for (let i = 0; i + story.enlist.length <= intros.length; i += story.enlist.length) {
    const grp = intros.slice(i, i + story.enlist.length).map((t) => t.slice(0, 25));
    assert.ok(new Set(grp).size >= grp.length - 2, grp.join('\n'));
  }
  for (let d = 0; d < 20; d++) dailyTick(s, theme, story, { activeIds: s.soldiers.map((x) => x.id) });
  for (let d = 2; d <= 20; d++) {
    const texts = s.soldiers.flatMap((x) => x.record.filter((r) => r[0] === d).map((r) => strip(x, r[1]).slice(0, 30)));
    const uniq = new Set(texts).size;
    assert.ok(uniq / texts.length > 0.7, `den ${d}: ${uniq}/${texts.length} různých`);
  }
  for (const x of s.soldiers) {
    const own = x.record.map((r) => strip(x, r[1]).slice(0, 30));
    assert.ok(new Set(own).size >= own.length - 4, own.join('\n')); // od 15. 11. víc zásahů: krátké denní zápisy raněného se mohou opakovat
  }
});

test('pozdní nováček dostane úvod náhradníka a každý má vlastní minulost', () => {
  const s = emptyState(theme);
  s.day = 7;
  const intros = [];
  for (let i = 0; i < 30; i++) {
    const r = applyComment(s, { id: `l${i}`, userId: `lu${i}`, username: `late${i}`, text: 'CONCORD' }, theme, story, map);
    intros.push(r.soldier.record[0][1]);
    assert.ok(r.soldier.bg?.trade && r.soldier.bg?.home);
  }
  // zobrazený den = state.day + theme.dayShift (−1, 15. 11.)
  assert.ok(intros.filter((t) => /Day 6|6 days/.test(t)).length >= 10, intros.join('\n'));
  assert.ok(!intros.some((t) => /\{\w+\}/.test(t)));
  const bgs = new Set(s.soldiers.map((x) => JSON.stringify(x.bg)));
  assert.equal(bgs.size, 30);
});

test('závod o kótu: první na 100 vyhraje, dostane výhodu, začne nový závod', () => {
  const s = emptyState(theme);
  let v = null;
  for (let i = 0; i < 260 && !v; i++) {
    // Hegemonie naverbuje 2 na každého z Concordu
    const r = applyComment(s, { id: `c${i}`, userId: `u${i}`, username: `user${i}`, text: i % 3 === 2 ? 'CONCORD' : 'HEGEMONY' }, theme, story, map);
    v = r.victory;
  }
  assert.ok(v, 'někdo vyhrál');
  assert.equal(v.faction, 0);
  assert.equal(s.soldiers.filter((x) => x.faction === 0).length, 100);
  const hero = s.soldiers.find((x) => x.handle === v.hero);
  assert.ok(hero.titles.some((t) => t.startsWith('Hero of')));
  assert.ok(hero.medals.includes(`hero:${v.id}`), 'hrdina dostane medaili za statečnost');
  assert.equal(s.soldiers.filter((x) => (x.medals || []).some((m) => m.startsWith("hero:"))).length, 1);
  assert.ok(s.soldiers.filter((x) => x.faction === 0).every((x) => x.medals.includes(`obj:${v.id}`)));
  assert.ok(s.soldiers.every((x) => x.record.some((r) => /Verdel Ridge/.test(r[1]))));
  assert.ok(s.soldiers.find((x) => x.faction === 0).titles.includes('First of the Hegemony'));
  assert.ok(raceDanger(s, theme, 0, s.day + 1) < 1 && raceDanger(s, theme, 1, s.day + 1) > 1);
  assert.equal(raceDanger(s, theme, 0, s.day), 1, 'výhoda platí až od dalšího dne');
  const pub = buildPublic(s, theme).roster;
  assert.deepEqual(pub.race.counts, [0, 0]);
  assert.equal(pub.race.name, 'Hill 304');
  dailyTick(s, theme, story);
  assert.match(JSON.stringify(s.chronicle.at(-1)), /took Verdel Ridge/);
  assert.ok(buildPublic(s, theme).roster.barrage?.target === 1);
});

test('převelení: jen převzatý voják, jednou za 3 dny, ne na důstojníka', () => {
  const s = emptyState(theme);
  const x = applyComment(s, { id: 'c1', userId: 'u1', username: 'jan', text: 'CONCORD' }, theme, story, map).soldier;
  assert.equal(requestTransfer(s, x, 'medic', theme), false, 'nepřevzatý');
  x.claimed = true;
  x.archetype = 'rifleman';
  assert.equal(requestTransfer(s, x, 'officer', theme), false);
  assert.ok(requestTransfer(s, x, 'medic', theme));
  assert.equal(applyTransfers(s, theme, story).length, 1);
  assert.equal(x.archetype, 'medic');
  assert.match(x.record.at(-1)[1], /stretcher bearer/);
  requestTransfer(s, x, 'sniper', theme);
  assert.equal(applyTransfers(s, theme, story).length, 0, 'lhůta 7 dní');
  s.day += 7;
  assert.equal(applyTransfers(s, theme, story).length, 1);
  assert.equal(x.archetype, 'sniper');
});

// výpravy jsou ve hře zatím vypnuté (theme.valley.enabled = false), mechanika se testuje zapnutá
const raidsOn = { ...theme, valley: { ...theme.valley, enabled: true } };
test('90 dní války s výpravami: žádný text nemá nedoplněnou proměnnou ani [volbu]', () => {
  const theme = raidsOn;
  const s = emptyState(theme);
  const bad = /\{\w+\}|undefined|NaN|\[|\]|\||\(\)| [.,]/;
  let n = 0;
  for (let i = 0; i < 400; i++) applyComment(s, { id: `c${i}`, userId: `u${i}`, username: `user${i}`, text: i % 3 ? 'CONCORD' : 'HEGEMONY' }, theme, story, map);
  s.soldiers.slice(0, 40).forEach((x) => (x.claimed = true));
  for (let d = 0; d < 90; d++) {
    if (s.valley?.open) {
      const kw = theme.valley.locations.find((l) => l.id === s.valley.open.loc).keyword;
      for (let i = 0; i < 30; i++) applyComment(s, { id: `r${d}-${i}`, userId: `u${(d * 7 + i * 13) % 400}`, username: `user${(d * 7 + i * 13) % 400}`, text: kw }, theme, story, map);
    }
    dailyTick(s, theme, story);
  }
  for (const x of s.soldiers) for (const [, t] of x.record) { n++; assert.ok(!bad.test(t), `@${x.handle}: ${t}`); }
  for (const c of s.chronicle) for (const b of c.blocks) for (const t of [b.h, b.text, ...(b.items || [])]) if (t) assert.ok(!bad.test(t), `den ${c.day}: ${t}`);
  assert.ok(s.valley.history.length >= 20, 'výpravy proběhly');
  assert.ok(n > 3000, `zápisů ${n}`);
  console.log(`simulace: ${n} zápisů, ${s.valley.history.length} výprav`);
});

test('výpravy: vyhlášení, přihlášky komentářem, vyhodnocení, převzatí nepadnou', async () => {
  const theme = { ...raidsOn, extra: [] }; // bez mimořádných vydání (ta by byla na prvním místě)
  const { resolveExpedition } = await import('./valley.js');
  const s = emptyState(theme);
  for (let i = 0; i < 40; i++) applyComment(s, { id: `c${i}`, userId: `u${i}`, username: `user${i}`, text: i % 2 ? 'CONCORD' : 'HEGEMONY' }, theme, story, map);
  s.soldiers.forEach((x) => (x.claimed = true));
  s.day = 1;
  dailyTick(s, theme, story); // den 2: vyhlášení (theme.valley.firstDay)
  assert.ok(s.valley.open, 'výprava vyhlášena');
  const kw = theme.valley.locations.find((l) => l.id === s.valley.open.loc).keyword;
  const r = applyComment(s, { id: 'v1', userId: 'u3', username: 'user3', text: `${kw.toLowerCase()}!` }, theme, story, map);
  assert.equal(r.type, 'volunteer');
  assert.equal(r.ok, true);
  assert.equal(applyComment(s, { id: 'v2', userId: 'u3', username: 'user3', text: kw }, theme, story, map).reason, 'already');
  for (let i = 0; i < 20; i++) applyComment(s, { id: `w${i}`, userId: `u${i}`, username: `user${i}`, text: kw }, theme, story, map);
  assert.equal(s.valley.open.volunteers.filter((v) => v.f === 1).length, theme.valley.slots);
  const copy = JSON.parse(JSON.stringify(s));
  dailyTick(s, theme, story); // den 3: vyhodnocení
  dailyTick(copy, theme, story);
  assert.deepEqual(s.valley.history, copy.valley.history, 'deterministické');
  const h = s.valley.history[0];
  assert.ok(['take', 'hold', 'stalemate'].includes(h.outcome));
  assert.ok(!s.soldiers.some((x) => x.status === 'fallen'), 'převzatí hráči na výpravě nepadnou');
  const ch = s.chronicle.at(-1);
  assert.equal(ch.blocks[0].kind, 'expedition');
  assert.ok(!JSON.stringify(ch).match(/\{\w+\}|undefined/));
  assert.ok(resolveExpedition);
});

test('přání role v komentáři: rozpoznání, první volba zdarma, důstojník ne', () => {
  const r = (t) => parseRole(t, theme);
  assert.equal(r('CONCORD I want to be a machine gunner'), 'machinegunner');
  assert.equal(r('HEGEMONY MG'), 'machinegunner');
  assert.equal(r('Concord! doctor please 🙏'), 'medic');
  assert.equal(r('can I be a medic?'), 'medic');
  assert.equal(r('HEGEMONY sniper rifle'), 'sniper');
  assert.equal(r('let him cook 🔥'), null);
  assert.equal(r('medic or sniper?'), null);
  assert.equal(r('HEGEMONY I am a nurse irl so medic for me'), 'medic');
  assert.equal(r('CONCORD'), null);
  assert.equal(r('make me a lieutenant'), 'officer');

  const s = emptyState(theme);
  const a = applyComment(s, { id: 'c1', userId: 'u1', username: 'jan', text: 'CONCORD, I wanna be a medic' }, theme, story, map);
  assert.equal(a.type, 'enlist');
  assert.equal(a.soldier.archetype, 'medic');
  assert.equal(a.roleWish.reason, a.roleWish.reason === 'same' ? 'same' : 'granted');
  const b = applyComment(s, { id: 'c2', userId: 'u2', username: 'eva', text: 'HEGEMONY' }, theme, story, map).soldier;
  const was = b.archetype;
  const want = was === 'sniper' ? 'cook' : 'sniper';
  // 17. 11.: kdo už vojáka má, tomu komentář roli nemění a bot mlčí (role jen při náboru, jinak převelení z karty)
  const c = applyComment(s, { id: 'c3', userId: 'u2', username: 'eva', text: `I want to be a ${want}` }, theme, story, map);
  assert.equal(c, null);
  assert.equal(b.archetype, was);
  assert.equal(applyComment(s, { id: 'c4', userId: 'u2', username: 'eva', text: 'what does a lieutenant do' }, theme, story, map), null);
  const e = applyComment(s, { id: 'c5', userId: 'u9', username: 'nobody', text: 'can I be a doctor?' }, theme, story, map);
  assert.equal(e.reason, 'notEnlisted');
  assert.equal(s.soldiers.length, 2);
  const f = applyComment(s, { id: 'c6', userId: 'u7', username: 'boss', text: 'CONCORD make me captain' }, theme, story, map);
  assert.equal(f.roleWish.reason, 'officer');
  for (const x of [a, e, f]) {
    const w = x.type === 'enlist' ? x.roleWish : x;
    const t = roleReply(theme, x.soldier, w.role, w.reason);
    if (t) assert.doesNotMatch(t, /undefined|\{/);
  }
});

test('deník se nemaže: nástupce pokračuje v zápisech rodu, web má starší zápisy v archivu', async () => {
  const { heir } = await import('./soldier.js');
  const { buildPublic, shardOf } = await import('./roster.js');
  const s = emptyState(theme);
  const x = applyComment(s, { id: 'c1', userId: 'u1', username: 'jan', text: 'CONCORD' }, theme, story, map).soldier;
  for (let d = 1; d <= 60; d++) x.record.push([d, `entry ${d}`]);
  const before = x.record.map((r) => r[1]);
  x.status = 'fallen'; x.fallenDay = 60;
  const n = heir(x, 61, theme, story);
  assert.deepEqual(n.record.slice(0, before.length).map((r) => r[1]), before, 'zápisy padlého zůstanou');
  assert.equal(n.record.length, before.length + 1);
  s.soldiers[0] = n;
  const pub = buildPublic(s, theme);
  const k = shardOf('jan');
  const card = pub.shards[k].jan;
  assert.equal(card.record.length + card.older, n.record.length);
  assert.deepEqual([...pub.older[k].jan, ...card.record], n.record, 'archiv + karta = celý deník');
});

import { orderDanger, orderRecover } from './orders.js';
import { fireTriggers, openItemVote } from '../ingest/triggers.mjs';
test('hlasování po frakcích: hlas se páruje s vojákem, každá strana má vlastní výsledek a rozkaz', () => {
  const s = emptyState(theme);
  const c = (id, u, text, mediaId) => applyComment(s, { id, userId: u, username: u, text, mediaId }, theme, story, map);
  c('e1', 'h1', 'HEGEMONY'); c('e2', 'h2', 'HEGEMONY'); c('e3', 'k1', 'CONCORD'); c('e4', 'k2', 'CONCORD'); c('e5', 'k3', 'CONCORD');
  openVote(s, { mediaId: 'v1', perFaction: true, question: 'Orders?', options: [
    { kw: 'FORTIFY', label: 'f', danger: 0.7, days: 3, outcome: 'The {side} dug in.' },
    { kw: 'HOSPITAL', label: 'h', recover: 0.6, days: 3, outcome: 'The {side} built a hospital.' },
  ] });
  assert.equal(c('v1', 'h1', 'fortify', 'v1').faction, 0);
  c('v2', 'h2', 'FORTIFY!', 'v1');
  c('v3', 'k1', 'hospital', 'v1'); c('v4', 'k2', 'HOSPITAL', 'v1'); c('v5', 'k3', 'fortify', 'v1');
  c('v6', 'k3', 'hospital pls', 'v1'); // platí poslední
  assert.equal(c('v7', 'nobody', 'FORTIFY', 'v1').reason, 'notEnlisted'); // bez vojáka se nepočítá
  const r = c('v8', 'newbie', 'HEGEMONY hospital', 'v1'); // narukuje a rovnou hlasuje
  assert.equal(r.type, 'enlist');
  assert.equal(r.vote.kw, 'HOSPITAL');
  assert.equal(c('v9', 'h1', 'HOSPITAL', 'other'), null); // pod jiným postem se nehlasuje (už narukovaný)
  dailyTick(s, theme, story);
  const ev = s.events.at(-1);
  assert.equal(ev.perFaction, true);
  assert.deepEqual(ev.winners, ['FORTIFY', 'HOSPITAL']);
  assert.deepEqual(ev.counts, [{ FORTIFY: 2, HOSPITAL: 1 }, { FORTIFY: 0, HOSPITAL: 3 }]);
  assert.match(ev.text, /The Hegemony dug in\. The Concord built a hospital\./);
  assert.equal(s.vote, null);
  // rozkazy platí od dnešního dne (tah už proběhl) 3 dny
  assert.equal(orderDanger(s, 0, s.day), 1); // 16. 11.: rozkaz platí až od příští bitvy
  assert.equal(orderDanger(s, 0, s.day + 1), 0.7);
  assert.equal(orderDanger(s, 1, s.day + 1), 1);
  assert.equal(orderDanger(s, 0, s.day + 4), 1);
  assert.equal(orderRecover(s, 1, s.day + 3, 0.35), 0.6);
  assert.equal(orderRecover(s, 0, s.day, 0.35), 0.35);
  assert.match(s.chronicle.at(-1).blocks?.map((b) => b.text).join(' ') ?? JSON.stringify(s.chronicle.at(-1)), /The Hegemony chose FORTIFY \(2 to 1\)/);
});

test('hlasování s minHours počká na další vydání', () => {
  const s = emptyState(theme);
  openVote(s, { mediaId: 'm', perFaction: true, minHours: 8, openedAt: '2026-11-09T10:00:00Z', question: 'q', options: [{ kw: 'A', label: 'a' }, { kw: 'B', label: 'b' }] });
  dailyTick(s, theme, story, { now: Date.parse('2026-11-09T13:00:00Z') });
  assert.ok(s.vote);
  dailyTick(s, theme, story, { now: Date.parse('2026-11-10T13:00:00Z') });
  assert.equal(s.vote, null);
});

test('příspěvek s triggerem vyjde při dobytí kóty ve variantě vítěze a otevře hlasování', () => {
  const s = emptyState(theme);
  const q = { items: [{ id: 'win', type: 'carousel', trigger: { race: 'ridge' }, files: [], caption: '',
    variants: [{ files: ['h.jpg'], caption: 'H @{hero} {win}-{lose} next {next}' }, { files: ['c.jpg'], caption: 'C @{hero} {win}-{lose} next {next}' }],
    vote: { question: 'q', perFaction: true, options: [{ kw: 'FORTIFY', label: 'f' }, { kw: 'HOSPITAL', label: 'h' }] } }] };
  assert.equal(fireTriggers(q, s, theme).length, 0);
  const need = theme.race.objectives[0].need ?? theme.race.need; // první kóta (Verdel Ridge) měla 100
  for (let i = 0; i < need; i++) applyComment(s, { id: `k${i}`, userId: `k${i}`, username: `k${i}`, text: 'CONCORD' }, theme, story, map);
  for (let i = 0; i < 3; i++) applyComment(s, { id: `h${i}`, userId: `h${i}`, username: `h${i}`, text: 'HEGEMONY' }, theme, story, map);
  assert.equal(s.victories.length, 1);
  const [item] = fireTriggers(q, s, theme);
  assert.deepEqual(item.files, ['c.jpg']);
  assert.equal(item.caption, `C @k${need - 1} ${need}-0 next Hill 304`);
  assert.equal(fireTriggers(q, s, theme).length, 1); // čeká na zveřejnění, nepřepočítává se
  item.published = { id: 'm42', at: new Date().toISOString() };
  assert.ok(openItemVote(s, item));
  assert.equal(s.vote.mediaId, 'm42');
  assert.equal(s.vote.perFaction, true);
  assert.equal(fireTriggers(q, s, theme).length, 0);
});

import { calmStory } from './ranks.js';
import { battleTick, build, hospital, medicCover, battlePublic, levelOf, share } from './battle.js';
const enlist = (s, n, tag = 'b') => {
  for (let i = 0; i < n; i++) applyComment(s, { id: `${tag}${i}`, userId: `${tag}${i}`, username: `${tag}${i}`, text: i % 2 ? 'CONCORD' : 'HEGEMONY' }, theme, story, map);
};

test('boj: polní nemocnice (10 lůžek) se přidá k zemnicím a jde postavit jen jednou', () => {
  const s = emptyState(theme);
  build(s, theme, 0, 'dugout'); build(s, theme, 0, 'dugout');
  assert.equal(hospital(s, theme, 0).beds, 8);
  assert.ok(build(s, theme, 0, 'hospital'));
  const H = hospital(s, theme, 0);
  assert.equal(H.beds, 38); assert.equal(H.big, true); assert.equal(H.dugouts, 2);
  assert.equal(build(s, theme, 0, 'hospital'), null, 'jen jedna');
});

test('boj: stavby jen hlasováním, obvaziště 2 lůžka, každá nemocnice má 4 lůžka, další se dá odhlasovat', () => {
  const s = emptyState(theme);
  assert.equal(hospital(s, theme, 0).beds, 2);
  assert.equal(hospital(s, theme, 0).dugout, false);
  assert.ok(build(s, theme, 0, 'dugout'));
  assert.equal(hospital(s, theme, 0).beds, 4);
  assert.ok(build(s, theme, 0, 'dugout'), 'druhá nemocnice (další hlasování)');
  assert.equal(hospital(s, theme, 0).beds, 8);
  assert.equal(hospital(s, theme, 0).dugouts, 2);
  assert.equal(hospital(s, theme, 1).beds, 2, 'druhá strana má pořád obvaziště');
  for (let i = 0; i < 20; i++) build(s, theme, 0, 'dugout');
  assert.equal(hospital(s, theme, 0).dugouts, theme.battle.buildings.dugout.max, 'nejvýš max nemocnic');
});

test('boj: bombardování po výhře udělá paseku v několika sektorech poražené strany (theme.battle.shell.sectors), nováčky nešetří, roztrhá drát', () => {
  const s = emptyState(theme);
  enlist(s, 120, 'sh');
  s.day = 2; // všichni jsou nováčci
  s.victories = [{ id: 'ridge', name: 'Verdel Ridge', faction: 0, day: 2, hero: 'sh0', from: 3, to: 9, barrageTo: 5, counts: [60, 60] }];
  const pre = JSON.parse(JSON.stringify(s));
  const out = battleTick(s, theme, story, 3);
  const news = out.news.find((n) => n.kind === 'barrage');
  assert.ok(news, 'Gazette hlásí bombardování');
  const secs = news.sectors;
  const SH = theme.battle.shell, nSecs = new Set(s.soldiers.filter((x) => x.faction === 1 && x.sector).map((x) => x.sector)).size;
  assert.equal(secs.length, Math.min(nSecs, Math.max(SH.sectors || 0, Math.round(nSecs * (SH.share || 0)))), 'počet úseků roste s frontou');
  const there = s.soldiers.filter((x) => x.faction === 1 && secs.includes(x.sector));
  const elsewhere = s.soldiers.filter((x) => x.faction === 1 && !secs.includes(x.sector));
  const rate = (l) => l.filter((x) => x.wound).length / l.length;
  assert.ok(rate(there) > rate(elsewhere) * 1.8, `pod granáty ${rate(there)} vs jinde ${rate(elsewhere)}`);
  assert.ok(!s.soldiers.some((x) => x.faction === 0 && x.wound?.shell), 'vítěz granáty nedostává');
  for (const sec of secs) assert.ok(s.battle.sides[1].wire[sec] <= theme.battle.wire.start - theme.battle.shell.wire + 1e-9, 'drát v sektoru roztrhaný');
  // tři dny bombardování na nováčky bez nemocnice: kritičtí i padlí jsou možní (granát nešetří)
  let crit = 0, dead = 0;
  for (let seed = 0; seed < 10; seed++) {
    const t = JSON.parse(JSON.stringify(pre));
    t.soldiers.forEach((x) => { x.id = `${x.id}_${seed}`; });
    for (let d = 3; d <= 8; d++) battleTick(t, theme, story, d);
    crit += t.soldiers.filter((x) => x.lastCrit != null).length;
    dead += t.soldiers.filter((x) => x.status === 'fallen').length;
  }
  assert.ok(crit > 0 && dead > 0, `kritických ${crit}, padlých ${dead} v 10 bězích`);
});

test('boj: převzatí hráči nejsou chránění a nováčci taky ne (newbieDays = 0, od 2026-11-12)', () => {
  const s = emptyState(theme);
  enlist(s, 200);
  s.soldiers.forEach((x, i) => { if (i % 2) x.claimed = true; });
  const hot = { ...theme, battle: { ...theme.battle, hit: 0.5 } };
  battleTick(s, hot, story, 2);
  const hit = s.soldiers.filter((x) => x.wound || x.status === 'fallen'); // kritický zásah může zabít na místě (roles.kill)
  assert.ok(hit.some((x) => x.claimed), 'i převzatí dostávají zásahy');
  assert.equal(theme.battle.newbieDays, 0, 'ochrana nováčků je vypnutá');
  assert.ok(hit.some((x) => x.wound?.sev === 'crit' || x.status === 'fallen'), 'i nováček může dostat kritický zásah');
});

test('boj: hlídací simulace – 100 vojáků, 9 týdnů: horní mez úmrtí (obvaziště < 50, nemocnice < 40 na stranu týdně; od 18. 11. palba 2× denně, cíl ~30 padlých denně na 500), nemocnice pomáhá, texty doplněné', () => {
  const run = (builds, seed) => {
    const s = emptyState(theme);
    enlist(s, 100, `g${seed}_`);
    for (let d = 0; d < 63; d++) {
      if (d === 6) for (const b of builds) for (const f of [0, 1]) build(s, theme, f, b);
      dailyTick(s, theme, story);
    }
    const dead = s.soldiers.reduce((a, x) => a + (x.fallen?.length || 0) + (x.status === 'fallen' ? 1 : 0), 0);
    for (const x of s.soldiers) for (const [, t] of x.record) assert.doesNotMatch(t, /\{\w+\}|undefined/);
    const pub = battlePublic(s, theme);
    pub.forEach((p) => assert.ok(p.beds.length <= p.hospital.beds, 'lůžek nikdy víc, než je místa'));
    return dead / 18; // na stranu za týden
  };
  const dug = [0, 1, 2].map((i) => run(['dugout'], i)).reduce((a, b) => a + b) / 3;
  const aid = [0, 1, 2].map((i) => run([], i)).reduce((a, b) => a + b) / 3;
  assert.ok(dug < 40, `s dugoutem ${dug.toFixed(2)} mrtvých na stranu týdně`);
  assert.ok(aid < 50, `jen obvaziště ${aid.toFixed(2)} mrtvých na stranu týdně`);
  assert.ok(aid > dug, 'nemocnice zachraňuje životy');
});

test('hlasování po frakcích staví: HOSPITAL postaví dugout jen té straně, která ho zvolila', () => {
  const s = emptyState(theme);
  enlist(s, 6, 'hv');
  openVote(s, { mediaId: 'mv', perFaction: true, question: 'Build?', options: [
    { kw: 'FORTIFY', label: 'f', build: 'sandbags', outcome: 'The {side} raised the parapets.' },
    { kw: 'HOSPITAL', label: 'h', build: 'dugout', outcome: 'The {side} dug a hospital.' },
  ] });
  const c = (id, u, text) => applyComment(s, { id, userId: u, username: u, text, mediaId: 'mv' }, theme, story, map);
  c('x1', 'hv0', 'HOSPITAL'); c('x2', 'hv1', 'FORTIFY'); c('x3', 'hv3', 'FORTIFY');
  dailyTick(s, theme, story);
  assert.equal(s.battle.sides[0].built.hospital, 1);
  assert.equal(s.battle.sides[1].built.sandbags, 1);
  assert.ok(!s.battle.sides[1].built.hospital);
  assert.match(s.events.at(-1).text, /field hospital/);
  assert.deepEqual(s.pendingBuilds, [], 'odložená stavba se dokončila po dnešním boji');
  assert.match(s.events.at(-1).text, /patients go in tomorrow/);
});

import { heir as heirOf, lifeRecord, fallSoldier } from './soldier.js';
import { leaderboards, rollOfHonour } from './roster.js';
test('rod: nástupce je nový voják – nic nedědí, dny od nuly, přijde hned ve stejném vydání', () => {
  const s = emptyState(theme);
  enlist(s, 4, 'fam');
  s.day = 20;
  const x = s.soldiers[0];
  Object.assign(x, { archetype: 'medic', rank: 3, medals: ['first-wave', 'obj:ridge'], titles: ['Hero of Verdel Ridge'], scars: 2, tough: 5, treated: 14, woundsTaken: 3, raids: 2, claimed: true });
  x.wound = { sev: 'crit', day: 20, wait: 1, shell: true };
  x.record.push([21, 'Every bed was taken. He died waiting on a stretcher.']);
  fallSoldier(x, 21, 'nobed'); // zemřel v boji dnešního tahu (den 21)
  const gen = x.generation;
  dailyTick(s, theme, story);
  const n = s.soldiers[0];
  assert.equal(n.generation, gen + 1, 'nástupce už je ve hře');
  assert.equal(n.status, 'active');
  assert.equal(n.enlisted, s.day, 'dny na frontě od nuly');
  assert.deepEqual(n.medals, ['first-wave']); // odznak narukování přechází na nástupce (20. 11.), medaile za kótu ne
  assert.deepEqual(n.titles, []);
  assert.ok(!n.scars && !n.treated && !n.woundsTaken && !n.raids && n.tough == null, 'žádné jizvy, zkušenosti ani výdrž po předkovi');
  assert.equal(n.rank, 0);
  assert.equal(n.claimed, true, 'hráč (převzetí) zůstává');
  assert.equal(n.handle, x.handle);
  const p = n.fallen.at(-1);
  assert.equal(p.archetype, 'medic');
  assert.deepEqual(p.medals, ['first-wave', 'obj:ridge']);
  assert.equal(p.cause.kind, 'nobed');
  assert.equal(p.cause.shell, true);
  assert.equal(p.days, 20 - x.enlisted + 1);
  assert.equal(p.treated, 14);
  assert.match(n.record.at(-1)[1], new RegExp(p.name.split(' ')[0]), 'příchod nástupce zmiňuje padlého');
  assert.equal(n.recFrom, n.record.length - 1, 'deník nástupce začíná jeho příchodem');
  const [a, b] = p.rec;
  assert.ok(b > a && n.record.slice(a, b).some(([, t]) => /stretcher|died|waiting/.test(t)), 'rozsah deníku padlého obsahuje jeho smrt');
  const honour = rollOfHonour(s);
  assert.equal(honour[0].name, p.name);
  assert.equal(honour[0].cause.kind, 'nobed');
});

test('žebříčky: nejdéle na frontě, nejstarší rody, vyznamenaní, přeživší, medici', () => {
  const s = emptyState(theme);
  enlist(s, 6, 'lb');
  s.day = 30;
  s.soldiers.forEach((x) => { x.enlisted = 25; x.medals = []; });
  s.soldiers[0].enlisted = 2;
  s.soldiers[1].enlisted = 10;
  s.soldiers[2].medals = ['first-wave', 'x'];
  s.soldiers[3].scars = 2;
  s.soldiers[4].archetype = 'medic'; s.soldiers[4].treated = 9;
  s.soldiers[5].fallen = [{ name: 'Old One', day: 15, days: 40, medals: ['a', 'b', 'c'] }];
  const b = leaderboards(s, theme);
  assert.equal(b.longest[0].handle, s.soldiers[0].handle);
  assert.equal(b.longest[0].value, 29, 'dnešní den se počítá');
  assert.equal(b.houses[0].handle, s.soldiers[5].handle, 'rod se počítá i s padlými předky');
  assert.equal(b.decorated[0].handle, s.soldiers[2].handle);
  assert.equal(b.houseHonours[0].handle, s.soldiers[5].handle);
  assert.equal(b.survivors[0].handle, s.soldiers[3].handle);
  assert.equal(b.medics[0].value, 9);
});

import { awardHouseBadges, awardServiceMedals, deathReply } from './house.js';
test('rod: odznaky rodu zůstávají napříč generacemi, bot dostane oznámení o smrti s odkazem', () => {
  const s = emptyState(theme);
  enlist(s, 2, 'hb');
  const x = s.soldiers[0];
  x.reply = 'c-enlist-1';
  s.day = 20;
  awardHouseBadges(s, theme);
  assert.ok(x.houseBadges.some((b) => b.id === 'days14'), 'přežil 14 dní');
  x.record.push([21, 'Every bed was taken. He died waiting on a stretcher.']);
  fallSoldier(x, 21, 'nobed');
  dailyTick(s, theme, story);
  const n = s.soldiers[0];
  assert.equal(n.generation, 2);
  assert.ok(n.houseBadges.some((b) => b.id === 'days14'), 'odznak rodu zůstal');
  assert.ok(n.houseBadges.some((b) => b.id === 'gen2'), 'nový odznak: druhá generace');
  assert.equal(n.reply, 'c-enlist-1', 'bot ví, kam odpovědět');
  const note = s.notices.at(-1);
  assert.equal(note.handle, n.handle);
  const msg = deathReply(note, theme, 'https://mudandiron.web.app');
  assert.match(msg, new RegExp(`^@${n.handle} .+ fell on Day 20 on a stretcher, waiting for a bed`));
  assert.match(msg, /has taken up the rifle\. Your house: https:\/\/mudandiron\.web\.app\/\?s=.+&fell=1$/);
});

// --- péče, střelba, role (docs/COMBAT_ROLES.md) ---
const quiet = (over = {}) => ({ ...theme, battle: { ...theme.battle, hit: 0, daily: { ...theme.battle.daily, min: 0 }, roles: { ...theme.battle.roles, default: { fire: 0 }, rifleman: { ...theme.battle.roles.rifleman, fire: 0 }, machinegunner: { ...theme.battle.roles.machinegunner, fire: 0 }, sniper: { ...theme.battle.roles.sniper, fire: 0 }, officer: { ...theme.battle.roles.officer, fire: 0 } }, ...over } });
const setup = (n = 40, tag = 'pc') => {
  const s = emptyState(theme);
  enlist(s, n, tag);
  s.day = 20;
  s.soldiers.forEach((x) => { x.enlisted = 0; x.archetype = 'rifleman'; });
  return s;
};
const hurt = (x, sev, day = 20) => { x.status = 'wounded'; x.wound = { sev, day }; };

test('péče: lehce raněný leží v zákopu, s 1 medikem je druhý den v pořádku; potřeba mediků lehký 1, těžký 2, na lůžku 0', () => {
  const s = setup();
  const side = s.soldiers.filter((x) => x.faction === 0);
  side[0].archetype = 'medic';
  hurt(side[1], 'light', 20);
  battleTick(s, quiet(), story, 20); // den zásahu: zůstává ležet
  assert.equal(side[1].wound.place, 'trench');
  battleTick(s, quiet(), story, 21);
  assert.equal(side[1].status, 'active', 'druhý den v pořádku');
  hurt(side[2], 'heavy', 21);
  hurt(side[3], 'light', 21);
  battleTick(s, quiet(), story, 21);
  const m = medicCover(s, theme, 0);
  assert.equal(side[2].wound.place, 'bed', 'těžce raněný dostal lůžko');
  assert.equal(m.demand, theme.battle.care.light.need, 'na lůžku medik není potřeba, lehký potřebuje 1');
});

test('péče: kritičtí první na lůžka, pak nosítka; kritický bez nosítek nepřežije; na nosítkách s 2 mediky přežije, bez nich většinou ne', () => {
  const s = setup(60);
  const side = s.soldiers.filter((x) => x.faction === 0);
  side.slice(0, 2).forEach((x) => { x.archetype = 'medic'; });
  hurt(side[2], 'heavy', 19); hurt(side[3], 'crit', 20); hurt(side[4], 'crit', 20); hurt(side[5], 'crit', 20);
  const cfg = quiet({ aidPost: { ...theme.battle.aidPost, beds: 2, stretchers: 1, critRisk: 0, stretchersPerMedic: 0 }, care: { ...theme.battle.care, linger: null, heavy: { ...theme.battle.care.heavy, minDays: 99, maxDays: 0, worsen: 0 }, crit: { ...theme.battle.care.crit, dieBase: 0 } } }); // test rozdělení míst, ne hojení
  battleTick(s, cfg, story, 20);
  const bedded = [side[3], side[4], side[5]].filter((x) => x.wound?.place === 'bed');
  assert.equal(bedded.length, 2, 'dva kritičtí na lůžkách');
  const third = [side[3], side[4], side[5]].find((x) => !bedded.includes(x));
  assert.equal(third.wound.place, 'stretcher', 'třetí kritický na posledních nosítkách');
  assert.equal(side[2].wound.place, 'trench', 'těžký už se nevešel ani na nosítka');
  assert.equal(third.status, 'wounded', 's 2 mediky přežil noc');
  // bez mediků a bez nosítek: kritický v zákopu umírá
  const t = setup(20, 'pd');
  const v = t.soldiers.find((x) => x.faction === 0);
  hurt(v, 'crit', 20);
  battleTick(t, quiet({ aidPost: { ...theme.battle.aidPost, beds: 0, stretchers: 0 } }), story, 20);
  assert.equal(t.soldiers.find((x) => x.handle === v.handle).generation, 1);
  assert.equal(v.status, 'fallen', 'kritický bez nosítek noc nepřežil');
  // na nosítkách bez mediků: většinou zemře
  let dead = 0;
  for (let i = 0; i < 30; i++) {
    const u = setup(10, `pn${i}_`);
    const x = u.soldiers.find((y) => y.faction === 0);
    hurt(x, 'crit', 20);
    battleTick(u, quiet({ aidPost: { ...theme.battle.aidPost, beds: 0 } }), story, 20);
    if (x.status === 'fallen') dead++;
  }
  assert.ok(dead >= 15, `bez mediků zemřelo ${dead}/30`);
});

test('střelba: všichni občas vystřelí (podpůrné role méně), zapíše se kdo koho trefil, střelec dostane zásah a XP', () => {
  const s = emptyState(theme);
  enlist(s, 200, 'sh2_');
  s.day = 30;
  s.soldiers.forEach((x) => { x.enlisted = 0; });
  const hot = { ...theme, battle: { ...theme.battle, hit: 0, roles: { ...theme.battle.roles, rifleman: { ...theme.battle.roles.rifleman, fire: 0.6 } } } };
  battleTick(s, hot, story, 30);
  const shot = s.soldiers.filter((x) => x.wound?.by);
  assert.ok(shot.length > 10, `zasaženo ${shot.length}`);
  const v = shot[0];
  const shooter = s.soldiers.find((x) => x.handle === v.wound.by.handle);
  assert.notEqual(shooter.faction, v.faction, 'střílí se na nepřítele');
  assert.ok(shooter.hits >= 1 && shooter.xp > 0);
  assert.match(v.record.at(-1)[1], new RegExp(`Shot by .+ \\(@${shooter.handle}\\)`));
  assert.ok(shooter.record.some(([d, t]) => d === 30 && t.includes(v.name)), 'střelec má zásah v deníku');
  const stats = s.battle.stats.at(-1);
  assert.ok(stats.sides[0].shots > 0 && stats.sides[1].shots > 0);
  // podpůrná role střílí méně než střelec
  assert.ok(theme.battle.roles.default.fire < theme.battle.roles.rifleman.fire);
});

test('zkušenosti: úroveň zvyšuje hlavní schopnost (palba, práce medika)', () => {
  const s = setup(4, 'xp');
  const m = s.soldiers.find((x) => x.faction === 0);
  m.archetype = 'medic';
  assert.equal(levelOf(theme, m).name, 'Recruit');
  const w0 = medicCover(s, theme, 0).supply;
  m.xp = 350;
  assert.equal(levelOf(theme, m).name, 'Elite');
  assert.ok(medicCover(s, theme, 0).supply > w0 * 1.3);
});

test('pojistka: nejvýš maxDeaths padlých za den na stranu, ostatní přežijí do zítřka', () => {
  const s = setup(200, 'cap');
  const side = s.soldiers.filter((x) => x.faction === 0);
  side.slice(0, 30).forEach((x) => hurt(x, 'crit', 20));
  battleTick(s, quiet({ aidPost: { ...theme.battle.aidPost, beds: 0, stretchers: 0 } }), story, 20);
  const dead = side.filter((x) => x.status === 'fallen').length;
  const cap = Math.max(theme.battle.maxDeaths.min, Math.floor(100 * theme.battle.maxDeaths.share));
  assert.equal(dead, cap);
  assert.ok(s.battle.stats.at(-1).sides[0].capped > 0);
});

test('vypínač: battle.enabled = false nic nedělá', () => {
  const s = setup(10, 'off');
  const x = s.soldiers[0];
  hurt(x, 'crit', 20);
  battleTick(s, { ...theme, battle: { ...theme.battle, enabled: false } }, story, 20);
  assert.equal(x.status, 'wounded');
});

test('nastavení dává smysl: lůžko je vždy lepší než nosítka s plnou péčí, nemocnice lepší než obvaziště', () => {
  const b = theme.battle, C = b.care.crit, Hv = b.care.heavy;
  const dieStretcher = 1 - (1 - C.dieBase) ** C.stabilize; // kritický na nosítkách s 2 mediky, dokud se nezlepší
  const dieBed = (risk) => 1 - (1 - C.dieBase * risk) ** C.stabilizeBed;
  assert.ok(dieBed(b.aidPost.critRisk) < dieStretcher, `obvaziště ${dieBed(b.aidPost.critRisk)} vs nosítka ${dieStretcher}`);
  assert.ok(dieBed(b.buildings.dugout.critRisk) < dieBed(b.aidPost.critRisk), 'nemocnice < obvaziště');
  assert.ok(b.aidPost.care >= 1 && b.buildings.dugout.care >= b.aidPost.care, 'hojení na lůžku ≥ nosítka s plnou péčí');
  assert.ok(C.stabilizeBed <= C.stabilize);
  assert.ok(Hv.heal * b.aidPost.care <= 1);
});

test('ostrá čísla: střelci za běžného dne náhodou trefí nepřítele (ne každý, ale za 4 týdny se to stane na obou stranách)', () => {
  const s = emptyState(theme);
  enlist(s, 200, 'rnd_');
  s.soldiers.forEach((x) => { x.enlisted = 0; });
  let hits = 0, shots = 0;
  const byF = [0, 0];
  const shooters = new Set();
  for (let day = 30; day < 58; day++) {
    s.day = day;
    battleTick(s, theme, story, day); // výchozí vyvážení, nic nezvýšeno
    const st = s.battle.stats.at(-1);
    shots += st.sides[0].shots + st.sides[1].shots;
    st.sides.forEach((x, f) => { const n = Object.values(x.hits.fire).reduce((a, b) => a + b, 0); hits += n; byF[f] += n; });
    for (const x of s.soldiers) if (x.wound?.by && x.wound.day === day) shooters.add(x.wound.by.handle);
  }
  assert.ok(byF[0] > 0 && byF[1] > 0, `zásahy palbou Heg ${byF[0]}, Con ${byF[1]}`);
  assert.ok(hits < shots * 0.15, `trefa je náhoda: ${hits} zásahů z ${shots} výstřelů`);
  assert.ok(shooters.size > 1, `trefilo víc různých střelců (${shooters.size})`);
  // deterministické kostky: stejný den a stav = stejné zásahy
  const a = emptyState(theme), b = emptyState(theme);
  enlist(a, 200, 'det_'); enlist(b, 200, 'det_');
  [a, b].forEach((x) => { x.day = 30; x.soldiers.forEach((y) => { y.enlisted = 0; }); battleTick(x, theme, story, 30); });
  assert.deepEqual(a.soldiers.map((x) => x.wound?.by?.handle ?? null), b.soldiers.map((x) => x.wound?.by?.handle ?? null));
});

test('místo zranění: každé zranění má část těla, jizvy zůstanou po uzdravení a v zápisech nezůstane {part}', () => {
  const s = emptyState(theme);
  enlist(s, 200, 'pt_');
  s.soldiers.forEach((x) => { x.enlisted = 0; });
  for (let day = 30; day < 60; day++) { s.day = day; battleTick(s, theme, story, day); }
  const marked = s.soldiers.filter((x) => x.marks?.length);
  assert.ok(marked.length > 20, 'zraněným přibývají jizvy');
  assert.ok(marked.every((x) => x.marks.every((m) => m.p && m.d && m.k)), 'jizva má místo, den a druh');
  assert.ok(s.soldiers.some((x) => !x.wound && x.marks?.length), 'po uzdravení jizvy zůstanou');
  for (const x of s.soldiers) for (const [, t] of x.record) assert.ok(!/\{[a-z]+\}/.test(t), `nevyplněná proměnná v zápisu: ${t}`);
});

test('místo zranění: starší zranění s losovaným místem bere místo z deníkového zápisu zásahu (ne „ruka“ po zásahu do hlavy)', () => {
  const s = emptyState(theme);
  enlist(s, 60, 'lg_');
  s.soldiers.forEach((x) => { x.enlisted = 0; x.pos = [1000, 1000, 0]; }); // všichni poblíž: osobní zápis o ošetření je jen od medika poblíž (20. 12.)
  const x = s.soldiers[0];
  x.status = 'wounded'; x.wound = { sev: 'light', day: 30, part: 'hand', place: 'trench' }; // starý tvar: bez partSet, místo z losu
  x.marks = [{ p: 'hand', d: 30, k: 'shot', v: 'light' }];
  x.record.push([30, `A bullet clipped ${x.name}'s helmet and took a strip of scalp with it.`]);
  for (let day = 31; day < 50 && x.wound; day++) { s.day = day; battleTick(s, theme, story, day); }
  for (const [d, t] of x.record) if (d > 30) assert.ok(!/\bhands?\b/i.test(t), `po zásahu do hlavy se píše o ruce: ${t}`);
  assert.equal(x.marks.find((m) => m.d === 30).p, 'head', 'jizva dostane místo ze zápisu, jakmile se místo použije');
});

test('zásah → lůžko: těžce/kriticky zasažený palbou jde hned na lůžko (obvaziště i nemocnice), odtud se vrátí do linie', () => {
  for (const withDugout of [false, true]) {
    const s = emptyState(theme);
    enlist(s, 200, withDugout ? 'hd_' : 'ha_');
    s.soldiers.forEach((x) => { x.enlisted = 0; });
    if (withDugout) { build(s, theme, 0, 'dugout'); build(s, theme, 1, 'dugout'); }
    let patient = null;
    for (let day = 30; day < 90 && !patient; day++) {
      s.day = day;
      battleTick(s, theme, story, day);
      for (let f = 0; f < 2; f++) {
        const H = hospital(s, theme, f);
        const serious = s.soldiers.filter((x) => x.faction === f && x.status === 'wounded' && x.wound.sev !== 'light');
        // kdo není na lůžku, je tam jen proto, že jsou lůžka plná
        if (serious.some((x) => x.wound.place !== 'bed')) assert.equal(s.battle.sides[f].beds.length, H.beds, `den ${day}: volné lůžko a raněný mimo`);
        assert.ok(s.battle.sides[f].beds.length <= H.beds);
      }
      patient = s.soldiers.find((x) => x.wound?.by && x.wound.day === day && x.wound.sev !== 'light' && x.wound.place === 'bed');
    }
    assert.ok(patient, `${withDugout ? 'nemocnice' : 'obvaziště'}: zasažený palbou skončil na lůžku`);
    assert.ok(s.battle.sides[patient.faction].beds.includes(patient.id));
    assert.match(patient.record.at(-1)[1], /Shot by .+ \(@.+\)/);
    assert.ok(battlePublic(s, theme), 'web dostane data o lůžkách');
    // odtud: buď se uzdraví a vrátí do linie, nebo (kritický) zemře na lůžku; nikdy nezůstane viset
    const id = patient.id;
    for (let day = s.day + 1; day < s.day + 40; day++) {
      battleTick(s, theme, story, day);
      const p = s.soldiers.find((x) => x.id === id);
      if (!p || p.status !== 'wounded') break;
      assert.notEqual(p.wound.place, 'trench', 'z lůžka nikdo nevypadne do zákopu');
    }
    const p = s.soldiers.find((x) => x.id === id);
    assert.ok(!p || p.status !== 'wounded' || p.wound.sev === 'light', `po 40 dnech pořád na lůžku (${p?.wound?.sev})`);
  }
});

test('denní mez: za klidu 2–5 nově raněných na stranu (výslovná konfigurace), pod granáty víc, ale nejvýš shellMax', () => {
  // ostrá hra má od v12 max 99 (bez meze) a hlavním zdrojem ztrát je palba hráčů; logiku mezí zkoušíme bez palby a s dřívějšími čísly pozadí
  const cfgD = { ...theme, battle: { ...theme.battle, hit: 0.04, daily: { min: 2, max: 5, shellMax: 8, per: 80 }, roles: { ...theme.battle.roles, default: { fire: 0 }, rifleman: { ...theme.battle.roles.rifleman, fire: 0 }, machinegunner: { ...theme.battle.roles.machinegunner, fire: 0 }, sniper: { ...theme.battle.roles.sniper, fire: 0 }, officer: { ...theme.battle.roles.officer, fire: 0 } } } };
  const D = cfgD.battle.daily;
  const s = emptyState(theme);
  enlist(s, 160, 'dm_');
  s.soldiers.forEach((x) => { x.enlisted = 0; });
  for (let day = 30; day < 44; day++) {
    s.day = day;
    battleTick(s, cfgD, story, day);
    const st = s.battle.stats.at(-1);
    for (const f of [0, 1]) {
      const n = st.sides[f].sev.light + st.sides[f].sev.heavy + st.sides[f].sev.crit;
      assert.ok(n >= D.min, `den ${day}, strana ${f}: ${n} raněných (min ${D.min})`);
      assert.ok(n <= D.max, `den ${day}, strana ${f}: ${n} raněných (max ${D.max})`);
    }
  }
  // bombardování: bombardovaná strana nejvýš shellMax a v průměru víc než za klidu
  let sum = 0;
  for (let day = 50; day < 53; day++) {
    s.victories = [{ id: 'ridge', name: 'Verdel Ridge', faction: 0, day: 49, hero: 'dm_0', from: 50, to: 56, barrageTo: 52, counts: [80, 80] }];
    s.day = day;
    battleTick(s, cfgD, story, day);
    const a = s.battle.stats.at(-1).sides[1];
    const n = a.sev.light + a.sev.heavy + a.sev.crit;
    assert.ok(n <= D.shellMax, `pod granáty ${n} > ${D.shellMax}`);
    sum += n;
  }
  assert.ok(sum / 3 > D.max, `pod granáty v průměru ${sum / 3} za den`);
});

test('hlasování po frakcích: strana bez hlasů nic nepostaví (nemocnice nepřijde zadarmo)', () => {
  const s = emptyState(theme);
  enlist(s, 6, 'nv');
  openVote(s, { mediaId: 'mn', perFaction: true, question: 'Build?', options: [
    { kw: 'HOSPITAL', label: 'h', build: 'dugout', outcome: 'The {side} dug a hospital.' },
    { kw: 'WIRE', label: 'w', build: 'wire', outcome: 'The {side} ran new wire.' },
    { kw: 'SANDBAGS', label: 's', build: 'sandbags', outcome: 'The {side} raised sandbags.' },
  ] });
  applyComment(s, { id: 'y1', userId: 'nv1', username: 'nv1', text: 'wire!', mediaId: 'mn' }, theme, story, map); // Concord
  applyComment(s, { id: 'y2', userId: 'nv3', username: 'nv3', text: 'SANDBAGS', mediaId: 'mn' }, theme, story, map);
  applyComment(s, { id: 'y3', userId: 'nv5', username: 'nv5', text: 'sandbags please', mediaId: 'mn' }, theme, story, map);
  dailyTick(s, theme, story);
  const ev = s.events.at(-1);
  assert.deepEqual(ev.winners, [null, 'SANDBAGS']);
  assert.ok(!s.battle.sides[0].built.dugout, 'Hegemony nehlasovala, nic nedostala');
  assert.equal(s.battle.sides[1].built.sandbags, 1);
  assert.match(ev.text, /No word came back from the Hegemony/);
});

test('děla mlčí do první výhry v závodě: žádné texty o ostřelování, bombardování až po výhře', () => {
  const re = new RegExp(theme.battle.gunsWords, 'i'), T = { ...theme, extra: [] }; // ručně psaná datovaná vydání (theme.extra) patří do ostré války, kde už děla střílejí
  const s = emptyState(theme);
  enlist(s, 160, 'gs_');
  s.soldiers.forEach((x) => { x.enlisted = -10; });
  const len = new Map(s.soldiers.map((x) => [x.id, x.record.length]));
  for (let i = 0; i < 20; i++) dailyTick(s, T, story);
  const fresh = s.soldiers.flatMap((x) => x.record.slice(len.get(x.id) ?? 0).map(([, t]) => t));
  const loud = fresh.filter((t) => re.test(t.replace(/more than shelling|shell fuses/g, ''))); // povahové rysy z minulých zim jsou v pořádku
  assert.equal(loud.length, 0, `texty s děly před výhrou: ${loud.slice(0, 3).join(' | ')}`);
  const gaz = JSON.stringify(s.chronicle.slice(-20).map((c) => ({ ...c, blocks: (c.blocks || []).filter((b) => b.kind !== 'expedition-call') }))); // popis odměn výprav není palba
  assert.ok(!re.test(gaz.replace(/shell holes?/gi, '')), 'Gazette bez ostřelování');
  assert.ok(s.battle.stats.slice(-20).every((x) => x.sides.every((a) => a.hits.shell === 0)));
  assert.ok(s.battle.stats.slice(-20).some((x) => x.sides.some((a) => a.hits.bg > 0)), 'zásahy z pozadí jsou dál (kulky, granáty)');
  // po výhře: děla se ozvou (texty i bombardování)
  s.victories = [{ id: 'ridge', name: 'Verdel Ridge', faction: 0, day: s.day, hero: 'gs_0', from: s.day + 1, to: s.day + 7, barrageTo: s.day + 3, counts: [100, 60] }];
  dailyTick(s, T, story);
  assert.ok(s.battle.stats.at(-1).sides[1].hits.shell > 0, 'bombardování po výhře');
});

test('žebříčky: při shodě rozhoduje pořadí narukování, každá strana má vlastní top, nováček dne se počítá', () => {
  const s = emptyState(theme);
  enlist(s, 60, 'tie_'); // střídavě Hegemony / Concord
  s.day = 1;
  s.soldiers.forEach((x, i) => { x.enlisted = i < 4 ? 0 : 1; });
  s.soldiers.find((x) => x.handle === 'tie_2').handle = '_aaa_first_by_name'; // abecedně první, ale narukoval později než tie_0
  const b = leaderboards(s, theme);
  const heg = b.longest.filter((r) => r.faction === 0), con = b.longest.filter((r) => r.faction === 1);
  assert.equal(heg[0].handle, 'tie_0', 'první narukovaný je první, ne abecedně první');
  assert.equal(heg[1].handle, '_aaa_first_by_name');
  assert.equal(heg.length, 20, 'Hegemony má plný žebříček');
  assert.equal(con.length, 20, 'Concord taky (i ti, co narukovali dnes)');
  assert.equal(con.at(-1).value, 1);
});

test('web: obvaziště jsou vidět i před prvním tahem s bojem (stav se nemění)', () => {
  const s = emptyState(theme);
  enlist(s, 4, 'pre_');
  const pub = battlePublic(s, theme);
  assert.equal(pub.length, 2);
  assert.equal(pub[0].hospital.beds, 2);
  assert.deepEqual(pub[1].beds, []);
  assert.equal(s.battle, undefined, 'náhled stav neupravil');
});

test('výpravy vypnuté: žádná výzva, otevřená se zruší', () => {
  const s = emptyState(theme);
  enlist(s, 10, 'off_');
  s.valley = { holders: {}, contested: {}, next: 2, open: { id: 'x1-church-d2', loc: 'church', day: 2, closesDay: 3, volunteers: [] }, history: [], n: 1 };
  dailyTick(s, theme, story);
  assert.equal(s.valley.open, null);
  assert.ok(!JSON.stringify(s.chronicle.at(-1)).includes('Volunteers wanted'));
});

test('dopis domů: zmínka role v komentáři pod dopisovým postem roli nemění', async () => {
  const { theme, story } = await import('../tools/lib.mjs').then((m) => m.loadTheme());
  const map = (await import('../tools/lib.mjs')).loadMap(theme);
  const state = (await import('../tools/lib.mjs')).loadState(theme);
  const s = state.soldiers.find((x) => x.userId || x.id) || state.soldiers[0];
  const before = s.archetype;
  const role = theme.archetypes.find((a) => a.id !== before && a.id !== 'officer').id;
  const text = `The ${theme.archetypes.find((a) => a.id === role).name.toLowerCase()} dragged a man past our post last night and nobody slept after that.`;
  applyComment(state, { id: 'x1', text, username: s.handle, userId: s.id, mediaId: 'm', letter: true }, theme, story, map);
  assert.equal(s.archetype, before);
});

import { lateVote } from './roster.js';
test('hlasování: běžící se nepřepíše (nové počká), jednotné číslo hesla platí, hlas napsaný před otevřením se dopočítá', () => {
  const s = emptyState(theme);
  applyComment(s, { id: 'e1', userId: 'u1', username: 'anna', text: 'CONCORD' }, theme, story, map);
  applyComment(s, { id: 'e2', userId: 'u2', username: 'bert', text: 'HEGEMONY' }, theme, story, map);
  const opts = [{ kw: 'HOSPITAL', label: 'h', build: 'dugout' }, { kw: 'SANDBAGS', label: 's', build: 'sandbags' }];
  openVote(s, { mediaId: 'm1', perFaction: true, question: 'Build?', options: opts });
  // „Sandbag“ (jednotné číslo) i „hospitals“ se počítá
  assert.equal(applyComment(s, { id: 'v1', userId: 'u1', username: 'anna', text: 'Sandbag for us, prevention beats cure', mediaId: 'm1' }, theme, story, map)?.kw, 'SANDBAGS');
  // post s vlastním hlasováním vyjde, když ještě běží jiné: nepřepíše ho, počká
  const item = { id: 'win', published: { id: 'm2', at: '2026-11-11T10:00:00Z' }, vote: { question: 'After the ridge?', perFaction: true, options: [{ kw: 'FORTIFY', label: 'f' }, { kw: 'HOSPITAL', label: 'h' }] } };
  assert.equal(openItemVote(s, item), 'pending');
  assert.equal(s.vote.mediaId, 'm1');
  assert.equal(Object.keys(s.vote.tallies).length, 1, 'hlasy běžícího hlasování zůstaly');
  assert.ok(item.votePending);
  // komentář pod čekajícím postem se zatím nepočítá, ale zpracuje se (seen)
  assert.equal(applyComment(s, { id: 'v2', userId: 'u2', username: 'bert', text: 'fortify!', mediaId: 'm2' }, theme, story, map), null);
  s.vote = null; // denní tah běžící hlasování vyhodnotil
  assert.equal(openItemVote(s, item, '2026-11-11T13:05:00Z'), 'open');
  assert.equal(s.vote.mediaId, 'm2');
  assert.equal(s.vote.openedAt, '2026-11-11T13:05:00Z', 'lhůta běží od skutečného otevření');
  assert.ok(!item.votePending);
  // dříve napsaný hlas se dopočítá, ale jen jednou a nepřepíše novější
  assert.equal(lateVote(s, { id: 'v2', userId: 'u2', username: 'bert', text: 'fortify!', mediaId: 'm2' })?.kw, 'FORTIFY');
  assert.equal(lateVote(s, { id: 'v0', userId: 'u2', username: 'bert', text: 'hospital', mediaId: 'm2' }), null);
  assert.equal(lateVote(s, { id: 'v3', userId: 'u9', username: 'nobody', text: 'hospital', mediaId: 'm2' }), null, 'bez vojáka se nepočítá');
});

test('dopis domů: dlouhý dopis se jménem nepřítele nikoho nenarukuje, krátké heslo ano', () => {
  const s = emptyState(theme);
  const c = (id, u, text) => applyComment(s, { id, userId: u, username: u, text, mediaId: 'L', letter: true }, theme, story, map);
  assert.equal(c('l1', 'pen', 'Dear mother, the Hegemony guns have not stopped for three nights and we need a hospital.'), null);
  assert.equal(s.soldiers.length, 0);
  assert.equal(c('l2', 'pen', 'CONCORD')?.type, 'enlist');
  assert.equal(s.soldiers[0].faction, 1);
});

test('příběhy nezmiňují výpravy, když jsou vypnuté, ani kóty, o které se ještě nebojuje', async () => {
  const { storyFor } = await import('./roster.js');
  const s = emptyState(theme);
  const off = { ...theme, valley: { ...theme.valley, enabled: false } };
  const q = storyFor(s, off, story);
  const texts = JSON.stringify([q.daily, q.missing, q.enemy, q.arcs, q.enlist, q.background]);
  assert.ok(!/\braid/i.test(texts), 'text o výpravě prošel');
  assert.ok(q.places.includes(theme.race.objectives[0].name), 'dobývaná kóta v místech zůstává');
  for (const o of theme.race.objectives.slice(1)) assert.ok(!q.places.includes(o.name), `${o.name} je v místech předčasně`);
  // po dobytí první kóty se další odemkne; se zapnutými výpravami se texty vrátí
  const later = storyFor({ ...s, race: { idx: 1, base: [0, 0] }, victories: [{ id: 'ridge' }] }, { ...theme, valley: { ...theme.valley, enabled: true } }, story);
  assert.ok(later.places.includes(theme.race.objectives[1].name));
  assert.ok(/\braid/i.test(JSON.stringify(later.daily)));
});

test('titulek novin není každodenní rubrika (Across the wire, obvaziště)', () => {
  const s = emptyState(theme);
  for (let i = 0; i < 120; i++) applyComment(s, { id: `t${i}`, userId: `ut${i}`, username: `titulek${i}x`, text: i % 2 ? 'concord sniper' : 'hegemony sniper' }, theme, story, map);
  const titles = [];
  for (let d = 0; d < 12; d++) { dailyTick(s, theme, story); titles.push(s.chronicle.at(-1).title); }
  for (const t of titles) assert.ok(!/^(Across the wire|The aid posts|The hospitals|Hospitals and aid posts)$/.test(t), `titulek je rubrika: ${t}`);
  for (let i = 1; i < titles.length; i++) assert.notEqual(titles[i], titles[i - 1], `dva dny po sobě stejný titulek: ${titles[i]}`);
});

test('role škálují s počtem hráčů: účinek podle poměru (kulomet, spojař, kuchař, kaplan, velení), nikdy přes plný účinek', () => {
  const R = theme.battle.roles;
  for (const k of ['machinegunner', 'signaller', 'officer', 'runner', 'cook', 'chaplain']) assert.ok(R[k].covers > 0, `${k}.covers`);
  // 4 kulomety naproti 100 střelcům: jen část potlačení; další kulomet vždy přidá
  const mg = (n, crowd) => R.machinegunner.suppressMax * share(n, R.machinegunner.covers, crowd);
  assert.ok(mg(4, 100) < 0.1, `4 kulomety na 100 střelců: ${mg(4, 100)}`);
  assert.ok(mg(5, 100) > mg(4, 100), 'každý kulometčík navíc pomůže');
  assert.ok(mg(50, 10) <= R.machinegunner.suppressMax, 'nikdy víc než suppressMax');
  assert.equal(share(0, 4, 10), 0);
  assert.equal(share(3, 4, 6), 1);
});

test('denní meze rostou s velikostí strany (battle.daily.per; výslovná konfigurace)', () => {
  // ostrá hra má od v12 max 99 (bez meze) a hlavním zdrojem ztrát je palba hráčů; logiku mezí zkoušíme bez palby a s dřívějšími čísly pozadí
  const cfgD = { ...theme, battle: { ...theme.battle, hit: 0.04, daily: { min: 2, max: 5, shellMax: 8, per: 80 }, roles: { ...theme.battle.roles, default: { fire: 0 }, rifleman: { ...theme.battle.roles.rifleman, fire: 0 }, machinegunner: { ...theme.battle.roles.machinegunner, fire: 0 }, sniper: { ...theme.battle.roles.sniper, fire: 0 }, officer: { ...theme.battle.roles.officer, fire: 0 } } } };
  const D = cfgD.battle.daily;
  const s = emptyState(theme);
  enlist(s, D.per * 4, 'big_'); // 2× per na stranu
  s.soldiers.forEach((x) => { x.enlisted = 0; });
  let most = 0;
  for (let day = 30; day < 40; day++) {
    s.day = day;
    battleTick(s, cfgD, story, day);
    for (const f of [0, 1]) {
      const v = s.battle.stats.at(-1).sides[f].sev;
      const n = v.light + v.heavy + v.crit;
      assert.ok(n >= D.min * 2 && n <= D.max * 2, `den ${day}: ${n} raněných (mez ${D.min * 2}–${D.max * 2})`);
      most = Math.max(most, n);
    }
  }
  assert.ok(most > D.max, 'větší strana může mít víc raněných než malá');
});

test('v12: nosítka rostou s medici (aidPost.stretchersPerMedic), lůžka zůstávají pevná', () => {
  const s = setup(60, 'spm');
  const side = s.soldiers.filter((x) => x.faction === 0);
  const base = hospital(s, theme, 0);
  side.slice(0, 5).forEach((x) => { x.archetype = 'medic'; });
  const withMedics = hospital(s, theme, 0);
  assert.equal(withMedics.beds, base.beds, 'lůžka pevná');
  assert.equal(withMedics.stretchers, base.stretchers + 5 * theme.battle.aidPost.stretchersPerMedic, 'nosítka +1 za medika');
});

test('v12: triáž – kritický bez místa vezme lůžko těžce raněnému', () => {
  const s = setup(60, 'tri');
  const side = s.soldiers.filter((x) => x.faction === 0);
  const cfg = quiet({ aidPost: { ...theme.battle.aidPost, beds: 1, stretchers: 0, stretchersPerMedic: 0, critRisk: 0 }, care: { ...theme.battle.care, bedDays: null, heavy: { ...theme.battle.care.heavy, maxDays: 2 }, linger: null, triage: 1, crit: { ...theme.battle.care.crit, dieBase: 0 } } });
  hurt(side[0], 'heavy', 19);
  battleTick(s, cfg, story, 19);
  assert.equal(side[0].wound.place, 'bed', 'těžký dostal lůžko');
  hurt(side[1], 'crit', 20);
  battleTick(s, cfg, story, 20);
  assert.equal(side[1].wound.place, 'bed', 'kritický vzal lůžko');
  assert.equal(side[0].wound.place, 'trench', 'těžký šel o stupeň níž');
  assert.equal(side[1].status, 'wounded', 'kritický na lůžku přežil noc');
});


test('v12: přímý zásah granátem (shell.kill) zabije na místě, lůžko ani medik nepomůže', () => {
  const s = emptyState(theme);
  enlist(s, 120, 'sk');
  s.day = 2;
  s.soldiers.forEach((x) => { x.enlisted = 0; });
  s.victories = [{ id: 'ridge', name: 'Verdel Ridge', faction: 0, day: 2, hero: 'sk0', from: 3, to: 9, barrageTo: 5, counts: [60, 60] }];
  const cfg = { ...theme, battle: { ...theme.battle, shell: { ...theme.battle.shell, hit: 1, kill: 1, severity: { light: 2, heavy: 2 } } } };
  battleTick(s, cfg, story, 3);
  const st = s.battle.stats.at(-1).sides[1];
  assert.ok(st.deaths.shell >= 1, `padlí přímým zásahem: ${st.deaths.shell}`);
  assert.ok(s.soldiers.some((x) => x.faction === 1 && x.status === 'fallen' && x.cause?.kind === 'shell'), 'příčina smrti shell');
  assert.ok(!s.soldiers.some((x) => x.faction === 0 && x.status === 'fallen' && x.cause?.kind === 'shell'), 'vítěz granáty nedostává'); // od 18. 11. může vítěz padnout palbou
});

test('deník: každý voják má každý den právě jeden zápis, bez mezer (theme.storyShare = 1)', () => {
  const s = emptyState(theme);
  enlist(s, 80, 'dj');
  const born = new Map(s.soldiers.map((x) => [x.id, x.record.length]));
  for (let d = 0; d < 15; d++) dailyTick(s, theme, story);
  let checked = 0;
  for (const x of s.soldiers) {
    if (!born.has(x.id) || (x.generation || 1) > 1) continue; // nástupce padlého: smrt předchůdce a jeho příchod jsou dva různí lidé téhož rodu
    const days = x.record.map((r) => r[0]);
    assert.equal(new Set(days).size, days.length, `${x.handle}: víc zápisů za jeden den (${days.join(',')})`);
    for (let d = x.enlisted + 1; d <= s.day; d++) {
      assert.ok(days.includes(d), `${x.handle} (${x.status}) nemá zápis ze dne ${d}; má ${days.join(',')}`);
    }
    checked++;
  }
  assert.ok(checked > 10); // od 18. 11. a znovu 24. 11. víc padlých → méně vojáků první generace
});

test('stav se ukládá po částech: state.json bez zápisů, zápisy po dávkách; načtení vrátí totéž a ztracenou dávku pozná', async () => {
  const os = await import('node:os'), path = await import('node:path');
  const { loadState, saveState, recordsDir } = await import('../tools/lib.mjs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fronta-state-'));
  const f = path.join(dir, 'state.json');
  const s = emptyState(theme);
  enlist(s, 30, 'sp');
  for (let d = 0; d < 4; d++) dailyTick(s, theme, story);
  const ref = JSON.parse(JSON.stringify(s)); // stav tak, jak ho vrátí JSON (bez undefined)
  // bez SPLIT_STATE a bez složky dávek se ukládá po staru (zápisy ve state.json): starší smyčka dávky nepřidává do gitu
  delete process.env.SPLIT_STATE;
  saveState(s, f);
  assert.ok(JSON.parse(fs.readFileSync(f, 'utf8')).soldiers.every((x) => Array.isArray(x.record)), 'výchozí = starý formát');
  assert.ok(!fs.existsSync(recordsDir(f)), 'složka dávek nevznikla');
  process.env.SPLIT_STATE = '1';
  saveState(s, f);
  const slim = JSON.parse(fs.readFileSync(f, 'utf8'));
  assert.ok(slim.soldiers.every((x) => x.record === undefined && x.recN > 0), 'state.json nemá zápisy, jen jejich počet');
  assert.ok(fs.statSync(f).size < JSON.stringify(s).length, 'state.json je menší');
  assert.deepEqual(loadState(theme, f), ref, 'načtení vrátí totéž');
  // starý formát (zápisy přímo ve state.json) se načte a při uložení převede
  fs.writeFileSync(f, JSON.stringify(s));
  assert.deepEqual(loadState(theme, f), ref);
  saveState(loadState(theme, f), f);
  assert.deepEqual(loadState(theme, f), ref);
  // pojistka: ztracená dávka zápisů shodí načtení, deník se neuloží zkrácený
  const shards = fs.readdirSync(recordsDir(f)).filter((n) => fs.readFileSync(path.join(recordsDir(f), n), 'utf8') !== '{}');
  fs.writeFileSync(path.join(recordsDir(f), shards[0]), '{}');
  assert.throws(() => loadState(theme, f), /nenačetly celé/);
  delete process.env.SPLIT_STATE;
});

test('web: počet dávek se zápisy roste s vojáky (~25 na dávku), roster ho udává a karta má v dávce jen posledních 10 zápisů', async () => {
  const { shardCount, buildPublic } = await import('./roster.js');
  assert.equal(shardCount(100), 64);
  assert.equal(shardCount(5000), 200);
  assert.equal(shardCount(50000), 400, 'strop 400 dávek');
  const s = emptyState(theme);
  enlist(s, 20, 'sh');
  s.soldiers[0].record = Array.from({ length: 30 }, (_, i) => [i, `e${i}`]);
  const pub = buildPublic(s, theme);
  assert.equal(pub.roster.shards, 64);
  const card = pub.shards.flatMap((x) => Object.entries(x)).find(([h]) => h === s.soldiers[0].handle)[1];
  assert.equal(card.record.length, 10);
  assert.equal(card.older, 20);
});

import { orderShell, orderFire } from './orders.js';
test('hlasování po frakcích s vlastní nabídkou: každá strana volí jen své možnosti, nové rozkazy (shell, fire, mine) fungují', () => {
  const s = emptyState(theme);
  const c = (id, u, text, mediaId) => applyComment(s, { id, userId: u, username: u, text, mediaId }, theme, story, map);
  c('e1', 'h1', 'HEGEMONY'); c('e2', 'k1', 'CONCORD'); c('e3', 'k2', 'CONCORD');
  openVote(s, { mediaId: 'v1', perFaction: true, question: 'Orders?', options: [
    { kw: 'DUGOUTS', only: 0, label: 'd', shell: 0.7, days: 3, outcome: 'The {side} dug deep.' },
    { kw: 'STORM', only: 0, label: 's', fire: 1.3, danger: 1.15, days: 3, outcome: 'The {side} formed storm troops.' },
    { kw: 'VICKERS', only: 1, label: 'v', fire: { machinegunner: 1.4 }, days: 3, outcome: 'The {side} formed a machine gun corps.' },
    { kw: 'MINE', only: 1, label: 'm', mine: true, days: 3, outcome: 'The {side} tunnellers are digging.' },
  ] });
  assert.equal(c('v1', 'h1', 'dugouts', 'v1').faction, 0);
  const wrong = c('v2', 'k1', 'DUGOUTS', 'v1'); // druhá strana si cizí možnost nevybere
  assert.equal(wrong.reason, 'otherSide');
  assert.deepEqual(wrong.options, ['VICKERS', 'MINE']);
  c('v3', 'k1', 'MINE', 'v1'); c('v4', 'k2', 'vickers', 'v1');
  dailyTick(s, theme, story);
  const ev = s.events.at(-1);
  assert.deepEqual(ev.winners, ['DUGOUTS', 'VICKERS'], 'Concord: remíza 1:1 → dřívější možnost v jeho nabídce');
  assert.equal(orderShell(s, 0, s.day + 1), 0.7);
  assert.equal(orderShell(s, 1, s.day + 1), 1);
  assert.equal(ev.counts[0].STORM, 0);
  assert.ok(!('DUGOUTS' in ev.counts[1]), 'Concord nemá cizí možnost v počtech');
  const f = { ...s, orders: [{ faction: 1, kw: 'V', from: s.day, to: s.day + 2, fire: { machinegunner: 1.4 } }] };
  assert.equal(orderFire(f, 1, s.day, 'machinegunner'), 1.4);
  assert.equal(orderFire(f, 1, s.day, 'rifleman'), 1);
});

test('rozkaz shell snižuje zásahy granátem a mina vybuchne v poslední den pod nejlidnatějším úsekem nepřítele', () => {
  const mk = (orders) => {
    const s = emptyState(theme);
    enlist(s, 200);
    s.victories = [{ id: 'r', name: 'Ridge', faction: 0, day: 1, hero: 'x', from: 2, to: 8, barrageTo: 4, counts: [100, 60] }];
    s.day = 1;
    s.orders = orders;
    return s;
  };
  const hits = (orders) => { let n = 0; for (let r = 0; r < 6; r++) { const s = mk(orders); s.soldiers.forEach((x) => (x.id += `#${r}`)); const out = battleTick(s, { ...theme, id: `t${r}` }, story, 2, { shellOf: (x) => (orders.length ? 0.5 : 1) }); n += out.stats.sides[1].hits.shell; } return n; };
  assert.ok(hits([{ faction: 1, kw: 'D', from: 2, to: 4, shell: 0.5 }]) < hits([]), 'hlubší kryty snižují zásahy granátem');
  const s = mk([{ faction: 0, kw: 'MINE', from: 2, to: 2, mine: true }]);
  const out = battleTick(s, theme, story, 2);
  const mineNews = out.news.find((n) => n.kind === 'mine');
  assert.ok(mineNews, 'mina vybuchla (Gazette)');
  assert.match(mineNews.h, /Mines went up under the Concord line/);
});

import { switchFaction } from './roster.js';
test('převedení hráče k druhé straně: nové stanoviště, jednotka, zápis, počty stran; role a XP zůstávají', () => {
  const s = emptyState(theme);
  const c = applyComment(s, { id: 'sw1', userId: 'sw1', username: 'jonas', text: 'CONCORD sniper' }, theme, story, map).soldier;
  applyComment(s, { id: 'sw2', userId: 'sw2', username: 'other', text: 'HEGEMONY' }, theme, story, map);
  c.xp = 42; c.hits = 3;
  const before = [0, 1].map((f) => s.soldiers.filter((x) => x.faction === f).length);
  const r = switchFaction(s, theme, map, 'jonas', 0);
  assert.equal(r.to, 'Hegemony');
  assert.equal(c.faction, 0);
  assert.deepEqual([0, 1].map((f) => s.soldiers.filter((x) => x.faction === f).length), [before[0] + 1, before[1] - 1]);
  assert.ok(c.sector && c.pos, 'dostal nové stanoviště');
  assert.ok(!s.soldiers.some((x) => x !== c && x.faction === 0 && x.pos && x.pos[0] === c.pos[0] && x.pos[1] === c.pos[1]), 'stanoviště nikdo nesdílí');
  assert.equal(c.archetype, 'sniper'); assert.equal(c.xp, 42); assert.equal(c.hits, 3);
  assert.match(c.record.at(-1)[1], /asked to serve with the Hegemony instead of the Concord/);
  assert.equal(switchFaction(s, theme, map, 'jonas', 0), null, 'už je u Hegemonie');
});

test('dopis domů: voják s dopisem z předchozího dne je méně zasahován; v novinách nic, zápis v deníku', () => {
  const run = (withLetter) => {
    let hits = 0;
    for (let r = 0; r < 12; r++) {
      const s = emptyState(theme);
      enlist(s, 160, `L${r}_`);
      for (const x of s.soldiers) if (withLetter) x.letter = s.day; // odesláno ve dne před tahem
      const T = { ...theme, id: `lt${r}` };
      dailyTick(s, T, story);
      hits += s.battle.stats.at(-1).sides.reduce((a, side) => a + side.sev.light + side.sev.heavy + side.sev.crit, 0);
      if (withLetter && r === 0) {
        assert.ok(!s.chronicle.at(-1).blocks.some((b) => b.h === 'Mail call'), 'Noviny o dopisech nepíšou');
        assert.ok(s.soldiers.some((x) => x.record.some((e) => /letter|Mail came/.test(e[1]))), 'zápis o dopisu');
      }
    }
    return hits;
  };
  const without = run(false), withL = run(true);
  assert.ok(withL < without * 0.95, `s dopisem méně zásahů (${withL} < ${without})`);
});

test('svíčka na hřbitově: voják se svíčkou z předchozího dne je méně zasahován (cut z theme.battle.candle)', () => {
  const run = (lit) => {
    let hits = 0;
    for (let r = 0; r < 12; r++) {
      const s = emptyState(theme);
      enlist(s, 160, `C${r}_`);
      for (const x of s.soldiers) if (lit) x.candle = s.day;
      const T = { ...theme, id: `cd${r}`, battle: { ...theme.battle, candle: { cut: 0.5 } } };
      dailyTick(s, T, story);
      hits += s.battle.stats.at(-1).sides.reduce((a, side) => a + side.sev.light + side.sev.heavy + side.sev.crit, 0);
    }
    return hits;
  };
  const without = run(false), withC = run(true);
  assert.ok(withC < without * 0.85, `se svíčkou méně zásahů (${withC} < ${without})`);
  assert.equal(theme.battle.candle.cut, 0.05);
});

import { grantSupport } from './roster.js';
test('grantSupport: War Bonds medaile, zápis, jedna řádka poděkování za den, podruhé nic', () => {
  const theme = { support: { medal: 'war-bonds', name: 'War Bonds', entry: 'Bonds for {name}.', newsHead: 'The front thanks', newsText: '{names}. Thanks.' } };
  const mk = (h, n) => ({ handle: h, name: n, medals: [], record: [], status: 'active' });
  const st = { day: 4, soldiers: [mk('ann', 'Ann Lee'), mk('bob', 'Bob Ray')], news: [] };
  assert.ok(grantSupport(st, theme, '@Ann'));
  assert.ok(grantSupport(st, theme, 'bob'));
  assert.equal(grantSupport(st, theme, 'ann'), null, 'medaile jen jednou');
  assert.equal(grantSupport(st, theme, 'nikdo'), null);
  assert.deepEqual(st.soldiers[0].medals, ['war-bonds']);
  assert.equal(st.soldiers[0].record.length, 1);
  const t = st.news.filter((n) => n.kind === 'thanks');
  assert.equal(t.length, 1);
  assert.equal(t[0].text, 'Ann Lee (@ann) and Bob Ray (@bob). Thanks.');
});

import { balanceOfficer } from './roster.js';
test('balanceOfficer: strana s méně poručíky dostane poručíka, druhá žádného, přání role vyhraje', () => {
  const theme = { officerBalance: true, factions: [{}, {}], ranks: ['Private', 'L', 'C', 'S', 'SS', 'Second Lieutenant'], archetypes: [{ id: 'rifleman', weight: 50 }, { id: 'medic', weight: 8 }, { id: 'officer', weight: 4 }] };
  const off = (f) => ({ faction: f, archetype: 'officer', status: 'active' });
  const st = { soldiers: [off(0), off(0), off(0), off(1)] };
  const c = { id: 'c1', faction: 1, archetype: 'rifleman', rank: 0 };
  st.soldiers.push(c);
  assert.equal(balanceOfficer(st, theme, c), true);
  assert.equal(c.archetype, 'officer');
  assert.equal(c.rank, 5);
  const h = { id: 'h1', faction: 0, archetype: 'officer', rank: 5 };
  st.soldiers.push(h);
  assert.equal(balanceOfficer(st, theme, h), true, 'Hegemonie má víc: poručíka nedostane');
  assert.notEqual(h.archetype, 'officer');
  assert.equal(h.rank, 0);
  // vyrovnáno (3:3 bez h): běžné losování nechá roli, jak je
  const c2 = { id: 'c2', faction: 1, archetype: 'medic', rank: 0 };
  st.soldiers.push(off(1));
  assert.equal(balanceOfficer(st, theme, c2), false);
  assert.equal(balanceOfficer(st, { ...theme, officerBalance: false }, { id: 'x', faction: 1, archetype: 'medic' }), false);
});

import { rewriteSupport } from './roster.js';
test('rewriteSupport: starý text War Bonds v deníku a poděkování v novinách nahradí novým', () => {
  const theme = { support: { entry: '{name} bought bonds.', newsText: '{names}, thanks.' } };
  const st = { soldiers: [{ handle: 'ann', name: 'Ann', record: [[4, 'Pencil story. Old bonds for Ann. Mail.']] }], news: [{ kind: 'thanks', names: ['Ann'], text: 'Ann. old' }] };
  assert.equal(rewriteSupport(st, theme, 'ann', 'Old bonds for {name}. Mail.'), 1);
  assert.equal(st.soldiers[0].record[0][1], 'Pencil story. Ann bought bonds.');
  assert.equal(st.news[0].text, 'Ann, thanks.');
});

import crypto from 'node:crypto';
test('atlas spritů odpovídá souborům (po změně spritů: python tools/make-atlas.py)', () => {
  const dir = new URL('../web/public/assets/soldiers/', import.meta.url);
  const meta = JSON.parse(fs.readFileSync(new URL('atlas.json', dir), 'utf8'));
  const pngs = fs.readdirSync(dir).filter((f) => f.endsWith('.png') && f !== 'atlas.png').sort();
  assert.deepEqual(Object.keys(meta.files).sort(), pngs, 'atlas neobsahuje přesně všechny sprity');
  for (const f of pngs) assert.equal(meta.files[f], crypto.createHash('sha1').update(fs.readFileSync(new URL(f, dir))).digest('hex').slice(0, 12), `${f} se změnil`);
});

import { openWiring } from './wiring.js';
test('wiring party: přihláška WIRE jen pod otevřeným postem, oprava drátu, zápis, zpráva v novinách, kdo jde ven, nehlídá', () => {
  const s = emptyState(theme);
  enlist(s, 120, 'W_');
  openWiring(s, 'wp', s.day);
  const vol = s.soldiers.filter((x) => x.faction === 0).slice(0, 10);
  const c = (x, mediaId, text) => applyComment(s, { id: `w-${x.handle}-${mediaId}`, text, username: x.handle, userId: x.id, mediaId }, theme, story, map);
  assert.equal(c(vol[0], 'other', 'WIRE'), null, 'pod jiným postem se nepočítá');
  for (const x of vol) assert.equal(c(x, 'wp', 'wire!').reason, 'ok');
  assert.equal(s.wiring.open.ids.length, 10);
  const side = s.battle?.sides?.[0];
  const before = theme.battle.wire.start;
  dailyTick(s, { ...theme, id: 'wt1' }, story);
  assert.equal(s.wiring.open, null, 'po tahu zavřeno');
  assert.equal(s.wiring.nights.at(-1).sides[0].n, 10);
  const wires = Object.values(s.battle.sides[0].wire);
  assert.ok(Math.max(...wires) > before, 'drát opraven');
  assert.ok(vol.every((x) => x.wiring === 1));
  assert.ok(s.chronicle.at(-1).blocks.some((b) => /Wiring parties/.test(b.h)), 'v novinách');
  assert.ok(vol.every((x) => x.record.some((e) => /wir/i.test(e[1]))), 'zápis v deníku');
  void side;
});

test('wiring party: nezvěstný se přihláškou WIRE vrátí do zákopu (zápis se přidá), dřívější přihláška se dorovná', async () => {
  const { wiringReturns } = await import('./wiring.js');
  const s = emptyState(theme);
  enlist(s, 40, 'M_');
  openWiring(s, 'wp', s.day);
  const [a, b] = s.soldiers.filter((x) => x.faction === 0);
  for (const x of [a, b]) { x.status = 'missing'; x.missingDay = s.day; }
  const n = a.record.length;
  const r = applyComment(s, { id: 'm1', text: 'WIRE', username: a.handle, userId: a.id, mediaId: 'wp' }, theme, story, map);
  assert.equal(r.reason, 'returned');
  assert.equal(a.status, 'active');
  assert.equal(a.missingDay, undefined);
  assert.ok(a.record.length >= n && /missing list/.test(a.record.at(-1)[1]), 'zápis o návratu');
  s.wiring.open.ids.push(b.id); // přihlášený dřív, ještě nezvěstný
  assert.deepEqual(wiringReturns(s, theme).map((x) => x.id), [b.id]);
  assert.equal(b.status, 'active');
});

test('odměna kóty: pozorovatelna místo bombardování (Hill 304), 3 dny, jen přesnější palba odstřelovačů a kulometčíků vítěze', async () => {
  const { activeBarrage, activeObservation } = await import('./race.js');
  const st = { victories: [{ id: 'hill304', name: 'Hill 304', faction: 0, day: 6, from: 7, to: 13, reward: 'observation', obsTo: 9 }] };
  assert.equal(activeBarrage(st, 7), null, 'pozorovatelna nebombarduje');
  assert.deepEqual(activeObservation(st, 7), { by: 0, target: 1, name: 'Hill 304', since: 6, to: 9 });
  assert.equal(activeObservation(st, 10), null, 'po 3 dnech konec');
  assert.ok(activeObservation(st, 6, true), 'web ji ukáže už v den dobytí');
});

import { grantStar, revokeStar } from './roster.js';
test('grantStar: hvězda Officers\' Mess dá i stužku, zápis; revokeStar sundá jen hvězdu', () => {
  const theme = { support: { medal: 'war-bonds', name: 'War Bonds', entry: 'Bonds for {name}.', newsHead: 'Thanks', newsText: '{names}.', star: { medal: 'officers-star', entry: 'Star for {name}.' } } };
  const st = { day: 5, news: [], soldiers: [{ handle: 'ann', name: 'Ann', status: 0, record: [] }] };
  assert.ok(grantStar(st, theme, '@Ann'));
  assert.deepEqual(st.soldiers[0].medals, ['war-bonds', 'officers-star']);
  assert.equal(grantStar(st, theme, 'ann'), null, 'hvězda jen jednou');
  assert.ok(revokeStar(st, theme, 'ann'));
  assert.deepEqual(st.soldiers[0].medals, ['war-bonds']);
  assert.equal(revokeStar(st, theme, 'ann'), null);
});

test('linger: dlouho ležící těžce raněný bez lůžka a bez mediků umírá častěji než s péčí', () => {
  const run = (medics) => {
    let dead = 0;
    for (let k = 0; k < 30; k++) {
      const s = setup(60, `lg${k}`);
      const side = s.soldiers.filter((x) => x.faction === 0);
      const cfg = quiet({ care: { ...theme.battle.care, heavy: { ...theme.battle.care.heavy, worsen: 0, heal: 0 } } });
      for (let i = 0; i < 6; i++) { hurt(side[i], 'heavy', 15); side[i].wound.place = 'trench'; }
      for (let i = 6; i < 6 + medics; i++) side[i].archetype = 'medic';
      battleTick(s, cfg, story, 20);
      dead += side.slice(0, 6).filter((x) => x.status === 'fallen').length;
    }
    return dead;
  };
  const noCare = run(0), fullCare = run(20);
  assert.ok(noCare > 0, 'bez péče někdo umře');
  assert.ok(noCare > fullCare, `bez péče víc mrtvých (${noCare} vs ${fullCare})`);
});

test('souboj komentářů (shells): granát za komentář, strop na účet, vítěz rozbije podíl bunkrů poraženého, palba jen zbytkem', async () => {
  const { openShells, addShell, resolveShells } = await import('./shells.js');
  const { orderFire } = await import('./orders.js');
  const theme = { factions: [{ name: 'The Hegemony' }, { name: 'The Concord' }], shells: { base: 0.25, newsHead: 'The guns answered' } };
  const st = { day: 8, soldiers: [{ handle: 'ann', name: 'Ann Lee', faction: 0 }, { handle: 'bob', name: 'Bob Ray', faction: 1 }], news: [],
    orders: [{ faction: 0, kw: 'PILLBOXES', from: 9, to: 13, fire: { machinegunner: 1.6 } }, { faction: 1, kw: 'PILLBOXES', from: 9, to: 13, fire: { machinegunner: 1.6 } }] };
  openShells(st, { mediaId: 'm1', openedAt: '2026-11-16T15:00:00Z', minHours: 8, cap: 3 });
  for (let i = 0; i < 5; i++) addShell(st, { commentId: `a${i}`, userId: 'u1', handle: 'ann', faction: 0 }); // strop 3
  assert.equal(addShell(st, { commentId: 'a0', userId: 'u1', handle: 'ann', faction: 0 }), false, 'stejný komentář dvakrát ne');
  addShell(st, { commentId: 'b1', userId: 'u2', handle: 'bob', faction: 1 });
  assert.deepEqual(st.shells.counts, [3, 1]);
  assert.equal(resolveShells(st, theme, '2026-11-16T20:00:00Z'), null, 'před lhůtou se ještě střílí');
  const r = resolveShells(st, theme, '2026-11-17T13:00:00Z');
  assert.equal(r.winner, 0);
  assert.equal(st.shells, null);
  const ruined = st.orders[1].ruined;
  assert.ok(Math.abs(ruined - (0.25 + 0.75 * 2 / 3)) < 0.01);
  assert.equal(st.orders[0].ruined, undefined, 'vítězi se nic nerozbije');
  assert.ok(Math.abs(orderFire(st, 1, 9, 'machinegunner') - (1 + 0.6 * (1 - ruined))) < 1e-9);
  assert.equal(orderFire(st, 0, 9, 'machinegunner'), 1.6);
  assert.match(st.news.at(-1).text, /The Hegemony fired 3 shells, the Concord 1/);
  assert.match(st.news.at(-1).text, /@ann/);
});

test('pilot: PILOT se nedá přát ani převelet, los dá jednoho pilota na stranu, puškaři střílí líp, sestřelení uvolní roli', async () => {
  const P = await import('./pilots.js');
  const { fallSoldier } = await import('./soldier.js');
  assert.equal(parseRole('I want to be a pilot', theme), null); // role se nepřeje v komentáři
  const st = emptyState(theme);
  const mk = (u, txt) => applyComment(st, { id: `e-${u}`, userId: u, username: u, text: txt }, theme, story, map)?.soldier;
  const a = mk('pa', 'HEGEMONY'), b = mk('pb', 'HEGEMONY'), c = mk('pc', 'CONCORD');
  for (let i = 0; i < 12; i++) mk(`mg${i}`, 'HEGEMONY machine gun');
  P.openPilotCall(st, { mediaId: 'm9', openedAt: '2026-11-17T10:00:00Z', minHours: 24 });
  for (const [i, s] of [a, b, c].entries()) assert.ok(P.addPilotApp(st, { commentId: `k${i}`, userId: s.id, handle: s.handle, faction: s.faction, text: 'PILOT please' }));
  assert.equal(P.addPilotApp(st, { commentId: 'k0', userId: a.id, handle: a.handle, faction: 0, text: 'PILOT' }), false); // stejný komentář podruhé
  assert.equal(P.resolvePilotCall(st, theme, '2026-11-17T20:00:00Z'), null); // ještě běží
  const out = P.resolvePilotCall(st, theme, '2026-11-18T11:00:00Z');
  assert.equal(out.length, 2);
  assert.equal(st.pilots[1].handle, c.handle);
  assert.ok([a.handle, b.handle].includes(st.pilots[0].handle));
  const pil = st.soldiers.find((s) => s.handle === st.pilots[0].handle);
  assert.equal(pil.archetype, 'pilot');
  st.day = st.pilots[0].since + 1; // den losu: bitva téhož rána, pilot ještě nebojuje
  assert.equal(P.pilotFire(st, theme, 0, 'clear'), 1);
  st.day += 1; // další bitva
  assert.equal(P.pilotFire(st, theme, 0, 'clear'), 1.12);
  assert.equal(P.pilotFire(st, theme, 0, 'fog'), 1); // mlha drží letadlo na zemi
  // sestřelení: šance 1 → role se uvolní a pilot padne nebo je raněn
  const hot = { ...theme, pilot: { ...theme.pilot, shotDown: 1 } };
  const r = P.pilotSortie(st, hot, 5, 'clear', fallSoldier, (s, sev) => { s.wound = { sev, day: 5 }; s.status = 'wounded'; });
  assert.equal(r.filter((x) => x.handle === pil.handle).length, 1);
  assert.ok(pil.status === 'fallen' || pil.status === 'wounded');
  if (pil.status === 'fallen') assert.equal(st.pilots[0], null); // padlý pilot uvolní místo
  else { // 9. 12. (uživatel, varianta A): pilot nemění roli, leží na lůžku, nelétá a místo zůstává jeho
    assert.equal(pil.archetype, 'pilot');
    assert.equal(st.pilots[0].handle, pil.handle);
    assert.equal(pil.wound.place, 'bed');
    assert.equal(P.pilotFire(st, theme, 0, 'clear'), 1);
    assert.equal(P.pilotSortie(st, hot, 6, 'clear', fallSoldier, () => {}).length, 0); // raněný nevzlétá
  }
});

test('pilot: za 90 dní je sestřelení vzácné, ale nastane (základ 5 % denně)', async () => {
  const P = await import('./pilots.js');
  const { fallSoldier } = await import('./soldier.js');
  let down = 0, flights = 0;
  for (let run = 0; run < 200; run++) {
    const st = emptyState(theme);
    const s = applyComment(st, { id: 'x', userId: 'z', username: `z${run}`, text: 'HEGEMONY' }, theme, story, map).soldier;
    st.pilots = [{ handle: s.handle, since: 1, variant: 0 }, null]; s.archetype = 'pilot';
    for (let d = 1; d <= 30 && st.pilots[0]; d++) { flights++; const r = P.pilotSortie({ ...st, theme }, { ...theme, id: `t${run}` }, d, 'clear', fallSoldier, () => {}); if (r.length) down++; }
  }
  const per = down / flights;
  assert.ok(per > 0.035 && per < 0.075, `denní šance ${per}`);
});

test('lhůta náboru pilotů a souboje komentářů platí i s časem jako číslem (Date.now())', async () => {
  const { openPilotCall, resolvePilotCall } = await import('./pilots.js');
  const { openShells, resolveShells } = await import('./shells.js');
  const th = { factions: [{ name: 'The Hegemony' }, { name: 'The Concord' }], shells: {} };
  const st = { day: 9, soldiers: [], news: [], orders: [] };
  openPilotCall(st, { mediaId: 'p', openedAt: '2026-11-17T12:17:00Z', minHours: 24 });
  assert.equal(resolvePilotCall(st, th, Date.parse('2026-11-17T13:00:00Z')), null, 'za 43 minut se ještě nelosuje');
  assert.ok(st.pilotCall);
  openShells(st, { mediaId: 's', openedAt: '2026-11-17T12:00:00Z', minHours: 8 });
  assert.equal(resolveShells(st, th, Date.parse('2026-11-17T13:00:00Z')), null, 'souboj po hodině ještě běží');
  assert.ok(st.shells);
});


test('boj: dva výstřely denně (battle.roles.shots) dají víc zásahů než jeden; modifikátory palby dál platí', () => {
  const hits = (shots, seed) => {
    const s = emptyState(theme);
    enlist(s, 160, `sh2${seed}_`);
    s.day = 5;
    const R = Object.fromEntries(Object.entries(theme.battle.roles).map(([k, v]) => [k, v && typeof v === 'object' ? { ...v, shots: undefined } : v])); // výstřely podle role (24. 11.) tu vypnuté: test měří roles.shots
    const cfg = { ...theme, battle: { ...theme.battle, roles: { ...R, shots } } };
    battleTick(s, cfg, story, 6);
    const st = s.battle.stats.at(-1).sides;
    return st.reduce((a, x) => a + Object.values(x.hits.fire).reduce((p, q) => p + q, 0), 0);
  };
  let one = 0, two = 0;
  for (let i = 0; i < 4; i++) { one += hits(1, i); two += hits(2, i); }
  assert.ok(two > one * 1.4, `2 výstřely ${two} vs 1 výstřel ${one}`);
});

test('nábor: heslo strany i s překlepem nebo protahováním (CONCORRRRD, hegemny, concrod), běžná slova ne', () => {
  const p = (x) => parseComment(x, theme)?.faction ?? null;
  assert.equal(p('concorrrrd'), 1);
  assert.equal(p('HEGEMONYYYY 🔥'), 0);
  assert.equal(p('concrod'), 1);
  assert.equal(p('hegemny please'), 0);
  assert.equal(p('Concordddd medic'), 1);
  for (const x of ['concert', 'congrats', 'condor', 'second', 'I love this game']) assert.equal(p(x), null, x);
});

test('noční raid: RAID pod postem přihlásí vojáka, příští boj raideři zasáhnou obránce, zabití se počítají, noviny mají článek', async () => {
  const R = await import('./nightraid.js');
  const s = emptyState(theme);
  enlist(s, 160, 'nr');
  s.day = 5;
  R.openRaid(s, 'mR', 5);
  const vol = s.soldiers.filter((x) => x.faction === 1).slice(0, 25);
  const reply = applyComment(s, { id: 'cR1', userId: vol[0].id, username: vol[0].handle, text: 'RAAAID 🔪', mediaId: 'mR' }, theme, story, map);
  assert.equal(reply.type, 'nightRaid'); assert.equal(reply.reason, 'ok');
  for (const x of vol.slice(1)) R.joinRaid(s, x);
  assert.equal(R.joinRaid(s, vol[1]), 'already');
  dailyTick(s, theme, story);
  const n = s.raid.nights.at(-1);
  assert.equal(n.sides[1].n, 25);
  assert.ok(n.sides[1].kills + n.sides[1].wounded > 0, 'raideři někoho zasáhli');
  assert.equal(s.raid.open, null);
  const news = s.chronicle.at(-1).blocks.find((b) => b.kind === 'raid');
  assert.match(news.text, /25 Concord raiders went over/);
  const victims = s.soldiers.filter((x) => (x.fallen || []).some((r) => r.cause?.kind === 'shot' && vol.some((v) => v.handle === r.cause.by)));
  assert.equal(victims.length >= n.sides[1].kills - 1, true);
  for (const x of s.soldiers) for (const [, t] of x.record) assert.doesNotMatch(t, /\{\w+\}|undefined/);
});

test('raid: „I don\'t want to raid“ ani otázka není přihláška, odmítnutí přihlášeného odhlásí (28. 12.)', async () => {
  const { refusal } = await import('./refuse.js'); const R = await import('./nightraid.js');
  for (const t of ["I don't want to go on the raid", 'i dont want to raid', 'I don’t wanna raid tonight', "No raid for me, I'm a medic", 'not going on the raid', 'raid? no thanks', "I'm not raiding", 'Raid is not for me', "can't raid tonight", 'I will not raid']) assert.equal(refusal(t, 'RAID'), 'refuse', t);
  for (const t of ['When is the next raid?', 'that raid yesterday was brutal', 'how does the raid work']) assert.equal(refusal(t, 'RAID'), 'talk', t);
  for (const t of ['RAID', 'RAAAID 🔪', "I'm in, raid!", "Raid, I don't care if I die", "can't wait to raid", "I don't want to miss the raid", 'why not, raid', 'Raid again, last one was great', 'No fear, RAID', "Let's raid them", 'raid no matter what', 'Hegemony raid']) assert.equal(refusal(t, 'RAID'), null, t);
  const s = emptyState(theme); enlist(s, 20, 'rf'); s.day = 5; R.openRaid(s, 'mF', 5);
  const x = s.soldiers[3], c = (id, text) => applyComment(s, { id, userId: x.id, username: x.handle, text, mediaId: 'mF' }, theme, story, map);
  assert.equal(c('f1', "I don't want to raid").reason, 'notIn'); assert.equal(s.raid.open.ids.length, 0);
  assert.equal(c('f2', 'RAID').reason, 'ok'); assert.equal(c('f3', 'sorry, I dont want to raid').reason, 'left'); assert.equal(s.raid.open.ids.length, 0);
});

test('noční raid jednostranný: útočí jen Hegemonie, Concord brání (DEFEND), obránci jsou zasaženi i odražení, deník bez šablon', async () => {
  const R = await import('./nightraid.js');
  const s = emptyState(theme);
  enlist(s, 160, 'df');
  s.day = 5;
  R.openRaid(s, 'mD', 5, { attacker: 0 });
  const att = s.soldiers.filter((x) => x.faction === 0).slice(0, 25);
  const def = s.soldiers.filter((x) => x.faction === 1).slice(0, 25);
  assert.equal(R.joinRaid(s, def[0]), 'defendSide');
  for (const x of att) R.joinRaid(s, x);
  const d0 = applyComment(s, { id: 'cD1', userId: def[0].id, username: def[0].handle, text: 'DEFEND', mediaId: 'mD' }, theme, story, map);
  assert.equal(d0.type, 'defend'); assert.equal(d0.reason, 'ok');
  assert.equal(R.joinDefend(s, att[0]), 'attackerSide');
  for (const x of def.slice(1)) R.joinDefend(s, x);
  dailyTick(s, theme, story);
  const n = s.raid.nights.at(-1);
  assert.equal(n.sides[0].n, 25); if (process.env.DBG) console.log('SIM', JSON.stringify(n.sides));
  assert.ok(n.sides[0].kills + n.sides[0].wounded > 0, 'útok někoho zasáhl');
  const news = s.chronicle.at(-1).blocks.find((b) => b.kind === 'raid');
  assert.match(news.text, /signed up to hold the trench/);
  assert.ok(s.soldiers.some((x) => x.faction === 1 && [...x.record].some(([, t]) => /shovel|parapet|trench|watch/i.test(t))), 'obránci mají zápis');
  for (const x of s.soldiers) for (const [, t] of x.record) assert.doesNotMatch(t, /\{\w+\}|undefined/);
});

test('podpora se dědí: nástupce padlého podporovatele má stužku i hvězdu (theme.inheritMedals)', async () => {
  const { heir, fallSoldier } = await import('./soldier.js');
  const R = await import('./roster.js');
  const st = emptyState(theme);
  enlist(st, 2, 'inh');
  const s = st.soldiers[0];
  s.medals = ['war-bonds', 'officers-star', 'first-wave'];
  fallSoldier(s, 3, 'shot');
  const n = heir(s, 4, theme, story);
  assert.deepEqual(n.medals, ['war-bonds', 'officers-star', 'first-wave']);
  const t = st.soldiers[1]; t.fallen = [{ medals: ['war-bonds'] }]; t.medals = [];
  assert.equal(R.inheritMedals(st, theme), 1);
  assert.deepEqual(t.medals, ['war-bonds']);
});

test('lepší logistika: vítěz kóty s reward logistics střílí víckrát denně, oprava bombardování na logistiku', async () => {
  const R = await import('./race.js');
  const s = emptyState(theme);
  enlist(s, 160, 'lg');
  s.day = 5;
  s.victories = [{ id: 'canal', name: 'Blackwater Canal', faction: 0, day: 4, from: 5, to: 11, barrageTo: 7 }];
  const txt = R.convertReward(s, theme, 'canal', 'logistics');
  assert.match(txt, /supplies/);
  assert.equal(s.victories[0].barrageTo, undefined);
  assert.equal(R.activeBarrage(s, 6), null);
  assert.equal(R.activeLogistics(s, 6).by, 0);
});

test('nástupce pokračuje v roli, kterou si vybral hráč (převelení, přání, čekající převelení); jinak náhodná', async () => {
  const { heir, fallSoldier } = await import('./soldier.js');
  const st = emptyState(theme);
  enlist(st, 4, 'rol');
  const [a, b, c, d] = st.soldiers;
  a.archetype = 'medic'; a.transferDay = 2; fallSoldier(a, 3, 'shot');
  assert.equal(heir(a, 4, theme, story).archetype, 'medic');
  b.archetype = 'sniper'; b.roleWish = 'sniper'; fallSoldier(b, 3, 'shot');
  const nb = heir(b, 4, theme, story);
  assert.equal(nb.archetype, 'sniper'); assert.equal(nb.roleWish, 'sniper');
  c.archetype = 'rifleman'; c.transferDay = 1; c.pendingRole = 'sapper'; fallSoldier(c, 3, 'shot');
  const nc = heir(c, 4, theme, story);
  assert.equal(nc.archetype, 'sapper'); assert.equal(nc.transferDay, 4);
  d.archetype = 'officer'; d.transferDay = 1; fallSoldier(d, 3, 'shot');
  assert.notEqual(heir(d, 4, theme, story).archetype, 'officer');
});

test('First Thousand: 101.–1 000. narukovaní dostanou odznak jednou, dědí se', async () => {
  const R = await import('./roster.js');
  const { heir, fallSoldier } = await import('./soldier.js');
  const st = emptyState(theme);
  enlist(st, 120, 'ft');
  assert.equal(R.awardFirstThousand(st, theme, story), 20);
  assert.equal(R.awardFirstThousand(st, theme, story), 0);
  assert.ok(!st.soldiers[99].medals?.includes('first-thousand') && st.soldiers[100].medals.includes('first-thousand'));
  const s = st.soldiers[110]; fallSoldier(s, 3, 'shot');
  assert.ok(heir(s, 4, theme, story).medals.includes('first-thousand'));
});

import { grantMine } from './mine.js';
test('mina z kóty: den kopání, pak výbuch v nepřátelské první linii (nebo zavalení), kráter v soupisce', () => {
  const s = emptyState(theme);
  for (let i = 0; i < 160; i++) applyComment(s, { id: `m${i}`, userId: `mu${i}`, username: `miner${i}`, text: i % 2 ? 'CONCORD sapper' : 'HEGEMONY' }, theme, story, map);
  const day = s.day;
  const m = grantMine(s, theme, 1, 'quarry', 'the Bone Quarry', day);
  assert.equal(m.at, day + 3); // dva dny kopání (digDays 2), třetí den výbuch
  assert.ok(m.diggers.length > 0 && m.diggers.length <= 6);
  dailyTick(s, theme, story);
  assert.equal(s.mines[0].status, 'digging');
  dailyTick(s, theme, story);
  assert.equal(s.mines[0].status, 'digging');
  dailyTick(s, theme, story);
  assert.ok(['blown', 'collapsed'].includes(m.status) || ['blown', 'collapsed'].includes(s.mines[0].status));
  const mm = s.mines[0];
  if (mm.status === 'blown') { assert.ok(mm.blown.hit > 0 && mm.blown.x1 >= mm.blown.x0); assert.equal(mm.blown.target, 0); }
});

import { openDig, joinDig, digCall } from './mine.js';
test('DIG: ženisti obou stran se hlásí pod postem; kopáči vítěze zvětšují výbuch, kopáči soupeře zvyšují šanci zavalení', () => {
  const s = emptyState(theme);
  for (let i = 0; i < 200; i++) applyComment(s, { id: `g${i}`, userId: `gu${i}`, username: `dig${i}`, text: i % 2 ? 'CONCORD sapper' : (i % 4 === 0 ? 'HEGEMONY medic' : 'HEGEMONY sapper') }, theme, story, map);
  grantMine(s, theme, 1, 'quarry', 'the Bone Quarry', s.day);
  assert.ok(openDig(s, 'POST1'));
  assert.ok(digCall(s, theme, { mediaId: 'POST1', text: 'diiig!' }));
  assert.ok(!digCall(s, theme, { mediaId: 'OTHER', text: 'DIG' }));
  const sap = s.soldiers.filter((x) => x.archetype === 'sapper');
  const ours = sap.filter((x) => x.faction === 1 && !s.mines[0].diggers.includes(x.handle)).slice(0, 20);
  ours.forEach((x) => assert.equal(joinDig(s, x, 'POST1'), 'ok'));
  assert.equal(joinDig(s, ours[0], 'POST1'), 'already');
  const medic = s.soldiers.find((x) => x.archetype !== 'sapper');
  assert.equal(joinDig(s, medic, 'POST1'), 'notSapper');
  dailyTick(s, theme, story); dailyTick(s, theme, story); dailyTick(s, theme, story);
  const m = s.mines[0];
  if (m.status === 'blown') assert.ok(m.blown.crater.r >= Math.round(0.2 * (420 + 3 * 20)), 'kráter roste s počtem kopáčů');
  assert.ok(m.digCount.ours >= 20);
});

import { grantDog, revokeDog } from './dog.js';
test('Trench Dog: pes se jménem a plemenem, příběhy jen u vojáka se psem, nástupce psa zdědí', () => {
  const s = emptyState(theme);
  for (let i = 0; i < 40; i++) applyComment(s, { id: `d${i}`, userId: `du${i}`, username: `dogman${i}`, text: i % 2 ? 'CONCORD' : 'HEGEMONY' }, theme, story, map);
  const r = grantDog(s, theme, story, '@dogman3', { breed: 'collie', name: 'Rufus' }); // pevné jméno: náhodné (např. Thunder) se shoduje se slovy v textech o počasí
  assert.ok(r && r.dog.name && r.dog.breed === 'collie');
  assert.equal(grantDog(s, theme, story, 'dogman3'), null, 'druhého psa nedostane');
  const owner = s.soldiers.find((x) => x.handle === 'dogman3');
  assert.match(owner.record.at(-1)[1], new RegExp(r.dog.name));
  const often = { ...theme, dog: { ...theme.dog, storyChance: 1 } }; // v testu každý den, ať je co kontrolovat
  for (let d = 0; d < 6; d++) dailyTick(s, often, story);
  const dogLines = (x) => x.record.filter((e) => e[1].includes(r.dog.name)).length;
  assert.ok(dogLines(owner.status === 'fallen' ? owner : s.soldiers.find((x) => x.handle === 'dogman3')) >= 2, 'pes má v deníku příběhy');
  assert.ok(s.soldiers.filter((x) => x.handle !== 'dogman3').every((x) => !x.record.some((e) => e[1].includes(r.dog.name))), 'ostatní vojáci příběhy psa nemají');
  const cur = s.soldiers.find((x) => x.handle === 'dogman3');
  cur.status = 'fallen'; cur.fallenDay = s.day;
  dailyTick(s, theme, story);
  const heir = s.soldiers.find((x) => x.handle === 'dogman3');
  assert.equal(heir.dog?.name, r.dog.name, 'pes zůstává v rodu');
  assert.ok(revokeDog(s, 'dogman3') && !s.soldiers.find((x) => x.handle === 'dogman3').dog);
});

test('konec podpory: hvězda pryč, stužka a deník zůstanou, pes uteče, puška do zbrojnice; po návratu i u nástupce stejný pes a jen dřív získaná puška', async () => {
  const { endSupport } = await import('./dog.js'), { weaponKills } = await import('./weapon.js'), R = await import('./roster.js');
  const s = emptyState(theme); enlist(s, 6, 'lp'); s.day = 5;
  const [a, b] = s.soldiers, at = (h) => s.soldiers.find((x) => x.handle === h);
  for (const x of [a, b]) { R.grantStar(s, theme, x.handle); grantDog(s, theme, story, x.handle); }
  a.fallen = [{ name: 'Old One', first: 'Old', day: 3, kills: 4, gen: 1 }]; a.generation = 2; a.weapon = { variant: 2, since: 3, base: 4, from: 0 }; a.kills = 1;
  const dogA = a.dog.name, dogB = b.dog.name, rec = a.record.map((e) => [...e]);
  assert.ok(endSupport(s, theme, story, `@${a.handle}`)); endSupport(s, theme, story, b.handle);
  assert.ok(!a.dog && !a.weapon && !a.medals.includes(theme.support.star.medal) && a.medals.includes(theme.support.medal), 'zůstala jen stužka');
  assert.ok(rec.every((e, i) => a.record[i][1].startsWith(e[1])), 'staré zápisy beze změny'); assert.match(a.record.at(-1)[1], new RegExp(dogA));
  assert.equal(endSupport(s, theme, story, a.handle), null, 'podruhé už nic');
  const pub = JSON.stringify(buildPublic(s, theme)); assert.ok(!pub.includes('"kept"'), 'archiv není veřejný');
  a.kills = 3; a.status = 'fallen'; a.fallenDay = s.day; dailyTick(s, theme, story); // padl bez rodové pušky
  const h = at(a.handle); assert.equal(h.generation, 3); assert.ok(!h.dog && !h.weapon && h.kept.weapon, 'nástupce drží jen archiv');
  assert.equal(grantDog(s, theme, story, a.handle).back, true); grantDog(s, theme, story, b.handle);
  assert.equal(h.dog.name, dogA); assert.equal(weaponKills(h), 5, 'zářezy z doby bez pušky se nepočítají'); assert.deepEqual(h.weapon.gaps, [[1, 2]]); assert.ok(!h.kept);
  assert.equal(at(b.handle).dog.name, dogB); assert.ok(!at(b.handle).weapon, 'kdo pušku neměl, nedostane ji');
});

test('převzetí: odkaz ?claim=1 místo kódu se pozná (bot poradí), kód ENLIST má přednost', () => {
  const theme = JSON.parse(fs.readFileSync(new URL('../themes/front-ww1/theme.json', import.meta.url)));
  assert.deepEqual(parseComment('https://mudandiron.app/?s=abc&claim=1', theme), { type: 'claimLink' });
  assert.deepEqual(parseComment('@mudandiron https://mudandiron.web.app/?s=abc&claim=1 proud to serve!', theme), { type: 'claimLink' });
  assert.equal(parseComment('ENLIST-AB12 https://mudandiron.app/?s=abc&claim=1', theme).type, 'claim');
  assert.notEqual(parseComment('HEGEMONY', theme)?.type, 'claimLink');
});

test('kartičky: nález jen po návratu z akce, vzácnost podle theme.cards, pilot strop 1, rod je dědí', () => {
  const s = emptyState(theme);
  for (let i = 0; i < 40; i++) applyComment(s, { id: `k${i}`, userId: `ku${i}`, username: `cardman${i}`, text: i % 2 ? 'CONCORD' : 'HEGEMONY' }, theme, story, map);
  const sure = { ...theme, cards: { ...theme.cards, chance: { wire: 1, raid: 1, pilot: 1 } } };
  const a = s.soldiers[0];
  const c = findCard(s, sure, a, 'wire', s.day);
  assert.ok(c && sure.cards.set.some((x) => x.id === c.id));
  assert.equal(a.cards.length, 1);
  assert.match(a.record.at(-1)[1], /sweetheart card/);
  assert.equal(findCard(s, { ...theme, cards: { ...theme.cards, chance: { wire: 0 } } }, a, 'wire', s.day), null, 'bez šance nic');
  const b = s.soldiers[1];
  b.wound = { sev: 'heavy', day: s.day }; b.status = 'wounded';
  assert.equal(findCard(s, sure, b, 'raid', s.day), null, 'těžce raněný na akci nic nenajde');
  const p = s.soldiers[2];
  assert.ok(findCard(s, sure, p, 'pilot', s.day));
  assert.equal(findCard(s, sure, p, 'pilot', s.day + 1), null, 'pilot nejvýš 1');
  // vzácnost: z 4 000 losů ~70 / 25 / 5 %
  const n = { common: 0, rare: 0, legendary: 0 };
  for (let i = 0; i < 4000; i++) { const x = { id: `t${i}`, name: 'T', status: 'active', record: [] }; n[findCard(s, sure, x, 'wire', 1).rarity]++; }
  assert.ok(Math.abs(n.common / 4000 - 0.7) < 0.04 && Math.abs(n.legendary / 4000 - 0.05) < 0.02, JSON.stringify(n));
  // padlý předá kartičky nástupci
  a.status = 'fallen'; a.fallenDay = s.day;
  dailyTick(s, theme, story);
  assert.deepEqual(s.soldiers.find((x) => x.handle === a.handle).cards?.map((x) => x.id), [c.id]);
  // výchozí theme: šance malá, za 2 000 pokusů na drátu ~8 %
  let got = 0;
  for (let i = 0; i < 2000; i++) if (findCard(s, theme, { id: `w${i}`, name: 'W', status: 'active', record: [] }, 'wire', 3)) got++;
  assert.ok(got > 110 && got < 210, `drát ~8 %: ${got}`);
});

test('tank z hlasování: místní účinek (orderTank, issueOrders nese tank), bez rozkazu nic', async () => {
  const { issueOrders, orderTank } = await import('./orders.js');
  const st = { day: 10, orders: [] };
  assert.equal(orderTank(st, 0, 12), null);
  const add = issueOrders(st, [{ faction: 0, kw: 'TANK', label: 'tank', tank: { r: 1200, fire: 2.2, exposed: 1.8 }, days: 4 }], 12);
  assert.equal(add.length, 1);
  assert.deepEqual(add[0].tank, { r: 1200, fire: 2.2, exposed: 1.8 });
  assert.equal(add[0].from, 12); assert.equal(add[0].to, 15);
  assert.ok(orderTank(st, 0, 13));
  assert.equal(orderTank(st, 0, 16), null);
  assert.equal(orderTank(st, 1, 13), null);
});

test('News from the world: citáty vůdců a zprávy ze světa bez nevyplněných proměnných', async () => {
  const { victoryQuote } = await import('./world.js');
  for (const f of [0, 1]) for (const name of ['Hill 304', 'Grey Mill']) {
    const q = victoryQuote(theme, story, { id: 'x' + name, name, faction: f }, 0); // čas 0 = před atentátem, Hale ještě mluví
    assert.ok(q.quote.includes(name) || q.quote.length > 20, q.quote);
    assert.ok(!/[{}]/.test(q.quote), q.quote);
    assert.equal(q.quoteBy, f === 0 ? 'Marshal von Brandt' : 'President Hale');
  }
  for (const [, pools] of Object.entries(story.world.topics)) for (const who of Object.values(pools)) for (const p of (who.t ? [who] : Object.values(who)).filter((v) => v && typeof v === 'object' && v.t)) for (const t of p.t.concat(p.h || [])) assert.ok(!/\{(?!hill\}|fallen\})/.test(t), t);
});

test('autoPilot: uvolněné místo pilota se losuje z nově narukovaných', async () => {
  const { autoPilot } = await import('./pilots.js');
  const st = emptyState(theme);
  st.day = 10;
  for (let i = 0; i < 6; i++) applyComment(st, { id: `ap${i}`, userId: `u${i}`, username: `rec${i}`, text: i % 2 ? 'CONCORD' : 'HEGEMONY' }, theme, story, map);
  st.pilots = [null, null];
  const out = autoPilot(st, theme, st.day);
  assert.ok(out.length >= 1, 'někdo dostal pilota');
  for (const o of out) assert.equal(st.soldiers.find((x) => x.handle === o.handle).archetype, 'pilot');
  assert.equal(autoPilot(st, theme, st.day).length, 0, 'když pilot je, druhý se neurčuje');
});

test('plynový poplach: heslo MASK pod otevřeným postem, jen s maskou jsi v bezpečí', async () => {
  const { openGas, gasCall, joinGas, gasPublic } = await import('./gas.js');
  const { battleTick } = await import('./battle.js');
  const s = emptyState(theme);
  const mk = (id, name) => applyComment(s, { id: `e-${id}`, userId: id, username: name, text: 'concord' }, theme, story, map).soldier;
  const a = mk('u1', 'masked.one'), b = mk('u2', 'bare.two');
  assert.equal(gasCall(s, theme, { mediaId: 'm', text: 'MASK' }), false); // poplach ještě není otevřený
  openGas(s, 'm', s.day);
  assert.equal(gasPublic(s).open, true);
  s.gas.open.openedAt = null; // test: den po otevření stačí (bez hodinové lhůty)
  assert.equal(gasCall(s, theme, { mediaId: 'm', text: 'MASK ON!!' }), true);
  assert.equal(gasCall(s, theme, { mediaId: 'm', text: 'maaask' }), true);
  assert.equal(gasCall(s, theme, { mediaId: 'm', text: 'my task' }), false);
  assert.equal(gasCall(s, theme, { mediaId: 'other', text: 'MASK' }), false); // jiný post
  assert.equal(joinGas(s, a), 'ok');
  assert.equal(joinGas(s, a), 'already');
  assert.ok(gasPublic(s).masks === 1);
  // vyhodnocení: oblak přes všechny úseky, s maskou jen výjimečně zasažen, bez masky skoro vždy
  const cfg = theme.battle.gas; const keep = { cover: cfg.cover, exposure: cfg.exposure, leak: cfg.leak, killCrit: cfg.killCrit, killHeavy: cfg.killHeavy };
  cfg.cover = 1; cfg.exposure = 1; cfg.leak = 0; cfg.killCrit = 0; cfg.killHeavy = 0;
  s.day += 1;
  battleTick(s, theme, story, s.day, {});
  Object.assign(cfg, keep);
  assert.equal(a.wound?.gas, undefined, 'maska chrání');
  assert.equal(b.wound?.gas, true, 'bez masky otrávený');
  assert.ok(['heavy', 'crit', 'light'].includes(b.wound.sev));
  assert.equal(s.gas.open, null);
});

test('jednostranný plyn: MASK chrání, VALVE rozšiřuje oblak (11. 12.)', async () => {
  const { openGas, gasWord, joinGas, gasCover, gasPublic } = await import('./gas.js');
  const theme = JSON.parse(fs.readFileSync(new URL('../themes/front-ww1/theme.json', import.meta.url)));
  const s = { day: 5, soldiers: [] };
  openGas(s, 'm', 5, undefined, { from: 1, cover: 0.1, perValve: 0.0005, maxCover: 0.25 });
  const h = { id: 'h', faction: 0, status: 'active' }, c = { id: 'c', faction: 1, status: 'active' };
  assert.equal(gasWord(s, theme, { mediaId: 'm', text: 'valve open' }), 'VALVE');
  assert.equal(gasWord(s, theme, { mediaId: 'm', text: 'MASK' }), 'MASK');
  assert.equal(joinGas(s, c, 'MASK'), 'upwind');
  assert.equal(joinGas(s, h, 'VALVE'), 'wrongSide');
  assert.equal(joinGas(s, c, 'VALVE'), 'valve');
  assert.equal(joinGas(s, c, 'VALVE'), 'already');
  assert.equal(joinGas(s, h, 'MASK'), 'ok');
  assert.ok(Math.abs(gasCover(s.gas.open, theme.battle.gas) - 0.1005) < 1e-9);
  s.gas.open.valves = Array.from({ length: 1000 }, (_, i) => `v${i}`);
  assert.equal(gasCover(s.gas.open, theme.battle.gas), 0.25);
  assert.equal(gasPublic(s).from, 1);
  delete s.gas.open.opts; // obyčejný plyn: VALVE nic neznamená
  assert.equal(gasWord(s, theme, { mediaId: 'm', text: 'VALVE' }), null);
});

test('medaile za čas na frontě: 14. den dostane jen živý voják, kdo v ten tah padl (nástupce je 1. den), medaili nedostane', () => {
  const s = emptyState(theme);
  enlist(s, 2, 'sm');
  const [a, b] = s.soldiers;
  a.enlisted = 10; b.enlisted = 10;
  s.day = 22; // 13. den (10 = 1. den)
  awardServiceMedals(s, theme);
  assert.ok(!(a.medals || []).includes('days14'), '13 dní ještě ne');
  s.day = 23; // 14. den
  fallSoldier(b, 23, 'shot');
  awardServiceMedals(s, theme);
  assert.ok(a.medals.includes('days14'), '14. den, živý: medaile');
  assert.ok(!(b.medals || []).includes('days14'), 'padl v tahu 14. dne: bez medaile');
  const before = a.medals.length;
  awardServiceMedals(s, theme);
  assert.equal(a.medals.length, before, 'jen jednou');
});

import { backfillKills } from './roster.js';
test('backfillKills: zabití se dopočítají generaci zabijáka podle dne smrti, existující hodnoty se nemění', () => {
  const st = { soldiers: [
    { handle: 'k', enlisted: 6, status: 'active', kills: 1, fallen: [{ enlisted: 1, day: 5, cause: { kind: 'line' } }] },
    { handle: 'v1', enlisted: 2, status: 'active', fallen: [
      { enlisted: 2, day: 3, cause: { kind: 'shot', by: 'k' } },   // padl ve dni 3, zabijákova 1. generace žila 1–5
      { enlisted: 4, day: 7, cause: { kind: 'shot', by: 'k' } },   // padl ve dni 7, zabijákova současná generace
    ] },
  ] };
  assert.equal(backfillKills(st), 3);
  assert.equal(st.soldiers[0].fallen[0].kills, 1);
  assert.equal(st.soldiers[0].kills, 1);
  assert.equal(st.soldiers[1].fallen[0].kills, 0);
  assert.equal(backfillKills(st), 0);
});

test('hodnosti: povýšení podle XP do volných míst čety, bonus velitele (11. 12.)', async () => {
  const { promoteTick, leadMap, assignSquads, leadText } = await import('./ranks.js');
  const theme = JSON.parse(fs.readFileSync(new URL('../themes/front-ww1/theme.json', import.meta.url)));
  const story = JSON.parse(fs.readFileSync(new URL('../themes/front-ww1/story.json', import.meta.url)));
  const mk = (i, xp, rank = 0) => ({ id: `s${i}`, handle: `h${i}`, name: `N${i}`, faction: 0, unit: '1st Platoon, 1st Company', slot: i, status: 'active', archetype: 'rifleman', rank, xp, enlisted: 0, record: [], pronoun: 'he', first: 'N', family: 'X' });
  const state = { day: 10, soldiers: Array.from({ length: 30 }, (_, i) => mk(i, i * 5)) };
  const n = promoteTick(state, theme, story, 10);
  assert.equal(n, 1); // nejvýš jedno povýšení za četu a den
  const p = state.soldiers.find((s) => s.rank === 1);
  assert.equal(p.id, 's29'); // nejzkušenější
  assert.ok(p.record.length === 1);
  assert.equal(promoteTick(state, theme, story, 10), 0); // týž den už ne
  for (let d = 11; d < 30; d++) promoteTick(state, theme, story, d);
  const c = state.soldiers.reduce((a, s) => ((a[s.rank] = (a[s.rank] || 0) + 1), a), {});
  assert.ok(c[1] <= 3 && c[2] <= 3 && (c[3] || 0) <= 1);
  assignSquads(state, theme);
  const lead = leadMap(state, theme);
  const cpl = state.soldiers.find((s) => s.rank === 2);
  const mate = state.soldiers.find((s) => s.squad === cpl.squad && s !== cpl);
  assert.ok(lead(mate) > 0 && lead(mate) < 0.05); // malý bonus
  assert.match(leadText(cpl), /leads the \d(st|nd|rd) Squad/);
});

// lore guard (13. 12.): nejhrubší hlídač světové bible v textech zpráv ze světa; NENAHRAZUJE ruční kontrolu (skill lore-check, TVRDÁ BRÁNA)
test('lore guard: zprávy ze světa neporušují nejhrubší pravidla bible', () => {
  const texts = [];
  const walk = (o, path) => { if (typeof o === 'string') texts.push([path, o]); else if (o && typeof o === 'object') for (const k of Object.keys(o)) walk(o[k], `${path}.${k}`); };
  walk(story.world, 'world');
  for (const [path, t] of texts) {
    for (const sentence of t.split(/(?<=[.!?])\s+/)) {
      assert.ok(!/\b(1[89]\d\d|20\d\d)\b/.test(sentence), `${path}: letopočet v textu: ${sentence}`);
      assert.ok(!/(Hegemony|Concord)\W+\w*\W*(northern|southern)|(northern|southern)\s+(Hegemony|Concord)/i.test(sentence), `${path}: světová strana domoviny: ${sentence}`);
      assert.ok(!/Port Ember/.test(sentence) || !/\b(convoys?|ships?)\b[^.]*\b(from|of)\s+Port Ember|Port Ember[^.]*\b(convoys?|ships?|sent|delivered)\b/i.test(sentence) || /through Port Ember|bought|ordered/.test(sentence), `${path}: Port Ember není dopravce ani spojenec: ${sentence}`);
    }
  }
});

test('převelení: role zděděná nástupcem nezačíná lhůtu 3 dny', () => {
  const s = emptyState(theme);
  const x = applyComment(s, { id: 'c9', userId: 'u9', username: 'ed', text: 'CONCORD' }, theme, story, map).soldier;
  x.claimed = true; x.archetype = 'machinegunner'; x.transferDay = x.enlisted; x.heirRole = true; // nástupce s děděnou rolí
  assert.ok(requestTransfer(s, x, 'chaplain', theme));
  assert.equal(applyTransfers(s, theme, story).length, 1, 'hned, bez čekání');
  assert.equal(x.archetype, 'chaplain');
  requestTransfer(s, x, 'sniper', theme);
  assert.equal(applyTransfers(s, theme, story).length, 0, 'teď už lhůta běží');
});

test('tanky: vypnuté nic nedělají; ochrana těžkého tanku 2 dny; náhrada těžkého po 2 dnech výpadku; souboj tanků jen s aktivním nepřítelem', async () => {
  const T = await import('./tank.js');
  // vypnuto: denní tah nevytvoří žádné tanky
  const s0 = emptyState(theme);
  for (let i = 0; i < 60; i++) applyComment(s0, { id: `t${i}`, userId: `tu${i}`, username: `tank${i}`, text: i % 2 ? 'CONCORD' : 'HEGEMONY' }, theme, story, map);
  dailyTick(s0, theme, story);
  assert.equal(s0.tanks, undefined);
  // zapnuto, umělé prostředí: dělostřelectvo každý den obrovská škoda
  const th = structuredClone(theme);
  th.tanks.enabled = true; th.tanks.sides[1].on = false; // tady jen těžké tanky Hegemonie
  Object.assign(th.tanks.kinds.heavy, { pShell: 1, shellMin: 500, shellMax: 500, pClose: 0, pTank: 1, pStuck: 0 });
  const st = { day: 1, soldiers: [] };
  for (let i = 0; i < 40; i++) st.soldiers.push({ id: `x${i}`, handle: `x${i}`, faction: i % 2, line: 'front', status: 'active', archetype: 'rifleman', enlisted: 1, generation: 1, x: 1000 + i * 10, record: [] });
  const ctx = (day) => ({ day, stats: [{}, {}], X: (s) => s.x, short: (f) => ['Hegemony', 'Concord'][f], wound: (s, sev, extra) => { s.wound = { sev, ...extra }; s.status = 'wounded'; }, ev: (s, type, text) => s.record.push([day, text]), entry: (k) => k, pool: (f) => st.soldiers.filter((s) => s.faction === f && s.status === 'active' && !s.wound) });
  const heal = () => st.soldiers.forEach((s) => { s.wound = null; s.status = 'active'; });
  const crewUp = async (day) => { T.ensureTanks(st, th, day); if (day === 1) { await applyAllTanks(st, th); T.fillCrews(st, th, day); } };
  await crewUp(1); T.tankDay(st, th, ctx(1));
  assert.equal(st.tanks.length, 3); // Concord v tomto testu vypnutý (sides[1].on = false)
  assert.ok(st.tanks.every((t) => t.st === 'active' && t.I >= 10), 'první den: ochrana, žádný těžký tank nepadne');
  T.tankNight(st, th, 1); heal();
  await crewUp(2); T.tankDay(st, th, ctx(2));
  assert.ok(st.tanks.every((t) => t.st === 'active'), 'druhý den: pořád ochrana');
  T.tankNight(st, th, 2); heal();
  await crewUp(3); const r = T.tankDay(st, th, ctx(3));
  assert.ok(st.tanks.every((t) => t.st === 'wreck' && t.destroyedDay === 3), 'třetí den: dělostřelectvo je zničí');
  const ko = r.news.filter((n) => /knocked out/.test(n.h));
  assert.equal(ko.length, 3);
  assert.ok(r.news.filter((n) => /tanks at the front/.test(n.h)).length <= 1, 'denní shrnutí nejvýš jedno za stranu');
  assert.ok(ko.every((n) => /by a shell/.test(n.text)), 'bez nepřátelského tanku souboj tanků není (pTank = 1, ale Concord nemá aktivní tank)');
  const names = st.tanks.map((t) => t.name);
  T.tankNight(st, th, 3);
  assert.ok(st.tanks.every((t) => t.st === 'wreck'), 'den 4 = den výpadku');
  T.tankNight(st, th, 4);
  assert.ok(st.tanks.every((t) => t.st === 'wreck'), 'den 5 = druhý den výpadku (těžký tank: replaceDays 2)');
  T.tankNight(st, th, 5);
  assert.ok(st.tanks.every((t) => t.st === 'active' && t.born === 5 && !names.includes(t.name)), 'noc po dnech výpadku přijede nový tank s novým jménem');
  assert.equal(st.tankWrecks.length, 3);
  assert.ok(T.tanksPublic({ ...st, day: 6 }, th).wrecks.length === 3, 'vrak zůstává na mapě');
});

test('tanky: 20 dní se zapnutými tanky obou stran – zápisy bez proměnných, smrt tankem má příčinu i zápis, hodič nebývá obětí', async () => {
  const th = structuredClone(theme);
  th.tanks.enabled = true; th.tanks.sides[1].on = true;
  const s = emptyState(th);
  for (let i = 0; i < 600; i++) applyComment(s, { id: `k${i}`, userId: `ku${i}`, username: `armour${i}`, text: i % 2 ? 'CONCORD' : 'HEGEMONY' }, th, story, map);
  await applyAllTanks(s, th);
  for (let d = 0; d < 20; d++) dailyTick(s, th, story);
  assert.equal(s.tanks.length, 8);
  const all = s.soldiers.flatMap((x) => [x, ...(x.fallen || []).map((f) => ({ ...f, status: 'fallen', handle: x.handle, record: x.record }))]);
  for (const x of s.soldiers) for (const [, text] of x.record) assert.ok(!/\{[a-zA-Z]+\}/.test(text), `nevyplněná proměnná: ${text}`);
  const tankDead = all.filter((x) => x.cause?.kind === 'tank');
  assert.ok(tankDead.length > 0, 'za 20 dní někoho tank zabil');
  for (const x of s.soldiers) {
    const byDay = new Map();
    for (const [day, text] of x.record) byDay.set(day, (byDay.get(day) || '') + ' ' + text);
    for (const [day, text] of byDay) {
      const threw = /bundle of grenades|bundle against/.test(text);
      const hitByTank = /tank \S+ \d+ (came up and opened fire|fired along|swept|raked|fired into|rolled over|came across)|burst from the \S+ tank/.test(text);
      assert.ok(!(threw && hitByTank), `Den ${day}: @${x.handle} házel a zároveň ho zasáhl tank: ${text.slice(0, 200)}`);
    }
  }
});

test('tanky: posádky – 8 míst v Eisenwurmu, 2 v Alderu; los TANK má přednost a noví hráči dřív; tankista nestřílí z pušky a nejde do zákopu', async () => {
  const T = await import('./tank.js');
  const th = structuredClone(theme);
  th.tanks.enabled = true; th.tanks.sides[1].on = true;
  const s = emptyState(th);
  for (let i = 0; i < 300; i++) applyComment(s, { id: `c${i}`, userId: `cu${i}`, username: `crew${i}`, text: i % 2 ? 'CONCORD' : 'HEGEMONY' }, th, story, map);
  T.ensureTanks(s, th, s.day);
  T.openTankCall(s, { mediaId: 'm1', openedAt: '2026-01-01T00:00:00Z', minHours: 24 });
  let n = 0;
  for (const x of s.soldiers.slice(0, 60)) if (T.addTankApp(s, { commentId: `k${x.id}`, userId: x.id, handle: x.handle, faction: x.faction, text: 'TANK please', theme: th, story })) n++;
  assert.equal(n, 60);
  assert.equal(T.addTankApp(s, { commentId: 'kX', userId: 'u', handle: 'h', faction: 0, text: 'nice tank pic? no' }), true, 'heslo TANK kdekoli v komentáři');
  const filled = T.fillCrews(s, th, s.day, Date.parse('2026-01-03T00:00:00Z'), story);
  assert.equal(filled, 3 * 8 + 5 * 2, 'všechna místa obsazená z přihlášek');
  assert.equal(s.tankCall, null);
  const heavy = s.tanks.find((t) => t.kind === 'heavy'), light = s.tanks.find((t) => t.kind === 'light');
  assert.deepEqual(heavy.crew.map((c) => c.pos), th.tanks.crew.heavy);
  assert.deepEqual(light.crew.map((c) => c.pos), ['driver', 'commander']);
  const tanker = s.soldiers.find((x) => x.id === heavy.crew[0].id);
  assert.equal(tanker.archetype, 'tanker');
  assert.ok(tanker.record.some((r) => story.tankerChosen.some((tpl) => new RegExp(tpl.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{[a-zA-Z]+\}/g, '.+?')).test(r[1]))), 'tankista má zápis o výběru');
  const left = s.soldiers.slice(0, 60).filter((x) => x.archetype !== 'tanker');
  assert.ok(left.length > 0, 'nevybraní zůstali v původní roli');
  assert.ok(left.filter(T.canWish).every((x) => x.record.some((r) => /tank/i.test(r[1])) && !x.record.some((r) => story.tankerChosen.some((tpl) => new RegExp(tpl.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{[a-zA-Z]+\}/g, '.+?')).test(r[1])))), 'nevybraní mají zápis o přihlášce, ne o výběru'); // důstojník a pilot do losu nejdou (31. 12.)
  assert.equal(s.tankReserve, undefined, 'žádná záloha');
  // denní tah s tanky: tankisté mají zápis z tanku, ne ze zákopu, a nikdo z nich nemá zásah kulkou
  let shotAsTanker = 0;
  for (let d = 0; d < 6; d++) {
    const before = new Map(s.soldiers.filter((x) => x.archetype === 'tanker').map((x) => [x.id, x.hits || 0]));
    dailyTick(s, th, story);
    for (const [id, h] of before) { const x = s.soldiers.find((y) => y.id === id); if (x?.archetype === 'tanker' && (x.hits || 0) > h) shotAsTanker++; }
  }
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const tankTpl = Object.keys(story).filter((k) => /^tank(Crew|er)/.test(k)).concat('tankTogetherH', 'tankTogetherL').flatMap((k) => story[k].flatMap((x) => (typeof x === 'string' ? [x] : [x.a, x.b])).map((tpl) => new RegExp(esc(tpl).replace(/\\\{[a-zA-Z]+\\\}/g, '.+?'))));
  const crew = s.soldiers.filter((x) => x.archetype === 'tanker' && x.status !== 'fallen');
  assert.ok(crew.length > 0);
  for (const x of crew) {
    const last = x.record.filter((r) => r[0] === s.day).map((r) => r[1]).join(' ');
    if (x.wound) continue;
    assert.ok(tankTpl.some((rx) => rx.test(last)), `tankista @${x.handle} má zápis z tanku: ${last.slice(0, 160)}`);
    assert.ok(!/Shot by/.test(last), 'tankistu netrefí puškař v zákopu');
  }
  assert.equal(shotAsTanker, 0, 'tankista nestřílí z pušky (zásahy z doby v zákopu mu zůstávají)');
});

test('tanky: čekárna (16. 12.) – žádost z karty i komentáře, před prvním losem se nedoplňuje, uvolněné místo po smrti doplní los, nástupce žádost dědí', async () => {
  const T = await import('./tank.js');
  const S = await import('./soldier.js');
  const th = structuredClone(theme);
  th.tanks.enabled = true;
  const s = emptyState(th);
  for (let i = 0; i < 200; i++) applyComment(s, { id: `w${i}`, userId: `wu${i}`, username: `wish${i}`, text: i % 2 ? 'CONCORD' : 'HEGEMONY' }, th, story, map);
  T.ensureTanks(s, th, s.day);
  const heg = s.soldiers.filter((x) => x.faction === 0);
  assert.equal(T.wishTank(s, heg[0], true), 'ok');
  assert.equal(T.wishTank(s, heg[0], true), 'already');
  assert.equal(heg[0].archetype !== 'tanker', true, 'žádost voják nepřevelí');
  assert.equal(T.fillCrews(s, th, s.day, Date.now(), story), 0, 'před prvním losem (bez náboru) se z čekárny nedoplňuje');
  T.openTankCall(s, { mediaId: 'mw', openedAt: '2026-01-01T00:00:00Z', minHours: 24 });
  for (const x of s.soldiers.slice(0, 80)) T.addTankApp(s, { commentId: `kw${x.id}`, userId: x.id, handle: x.handle, faction: x.faction, text: 'TANK', theme: th, story });
  assert.ok(s.soldiers.slice(0, 80).every((x) => x.tankWish != null || !T.canWish(x)), 'komentář TANK = stejná žádost jako tlačítko');
  assert.equal(T.fillCrews(s, th, s.day, Date.parse('2025-12-31T00:00:00Z'), story), 0, 'dokud běží nábor, nedoplňuje se');
  const first = T.fillCrews(s, th, s.day, Date.parse('2026-01-03T00:00:00Z'), story);
  assert.equal(first, 24 + 10);
  assert.ok(heg[0].archetype === 'tanker' || heg[0].tankWish != null, 'žádost z karty byla v prvním losu');
  const waiting = s.soldiers.filter((x) => x.tankWish != null);
  assert.ok(waiting.length > 0 && waiting.every((x) => x.archetype !== 'tanker'), 'nevybraní čekají dál ve své roli');
  // padlý tankista uvolní místo, ráno ho doplní los z čekárny jeho strany
  const heavy = s.tanks.find((t) => t.kind === 'heavy');
  const dead = s.soldiers.find((x) => x.id === heavy.crew[2].id);
  S.fallSoldier(dead, s.day, 'tank');
  const pool0 = waiting.filter((x) => x.faction === 0).length;
  assert.equal(T.fillCrews(s, th, s.day + 1, Date.now(), story), pool0 > 0 ? 1 : 0);
  if (pool0 > 0) { const nu = s.soldiers.find((x) => x.id === heavy.crew[2].id); assert.equal(nu.archetype, 'tanker'); assert.equal(nu.faction, 0); assert.equal(nu.tankWish, undefined); }
  // nástupce žádost dědí; tankista žádat nemůže; přechod ke druhé straně žádost ruší
  const w = s.soldiers.find((x) => x.tankWish != null);
  S.fallSoldier(w, s.day, 'line');
  const heir = S.heir(w, s.day, th, story, new Set());
  assert.equal(heir.tankWish, w.tankWish);
  assert.equal(T.wishTank(s, s.soldiers.find((x) => x.archetype === 'tanker'), true), 'tanker');
});

test('web: každý zdrojový soubor web/src má platnou syntaxi (16. 12.: rozbitý rear.js se k nikomu nedostal jen náhodou)', async () => {
  const { execFileSync } = await import('node:child_process');
  for (const f of fs.readdirSync(new URL('../web/src/', import.meta.url)).filter((n) => n.endsWith('.js'))) {
    assert.doesNotThrow(() => execFileSync(process.execPath, ['--check', new URL(`../web/src/${f}`, import.meta.url).pathname], { stdio: 'pipe' }), `syntaxe ${f}`);
  }
});

import { backfillMarks, fixWoundParts } from './roster.js';
test('backfillMarks: jizvy se doplní ze zápisů „Shot by“ jen tohoto života a existující se nemění', () => {
  const st = { soldiers: [
    { id: 'a', handle: 'a', recFrom: 1, record: [[1, 'Old. Shot by Old Man of the Concord (@oldman).'], [5, 'A bullet grazed his shoulder at X. Shot by Bob of the Concord (@bob).'], [6, 'Quiet day.']] },
    { id: 'b', handle: 'b', marks: [{ p: 'leg', d: 1, k: 'shot' }], record: [[2, 'Shot by Z of the Concord (@z).']] },
  ] };
  assert.equal(backfillMarks(st), 1);
  assert.deepEqual(st.soldiers[0].marks, [{ p: 'shoulder', d: 5, k: 'shot', v: null, by: 'bob' }]);
  assert.equal(st.soldiers[1].marks.length, 1);
  assert.equal(backfillMarks(st), 0);
});

import { writeChronicle } from './chronicle.js';
test('nemesis: jen část vojáků ho má, odveta končí vlákno; týdenní přehled rolí vychází každý 7. den', () => {
  const s = emptyState(theme);
  enlist(s, 300, 'nm_');
  s.soldiers.forEach((x) => { x.enlisted = 0; });
  for (let day = 30; day < 50; day++) { s.day = day; battleTick(s, theme, story, day); }
  const withN = s.soldiers.filter((x) => x.nemesis).length;
  assert.ok(withN > 0 && withN < s.soldiers.length * 0.5, `nemesis má část vojáků (${withN})`);
  assert.ok(s.soldiers.every((x) => !x.nemesis || x.nemesis.handle !== x.handle));
  for (const x of s.soldiers) for (const [, t] of x.record) assert.ok(!/\{[a-z]+\}/.test(t), `nevyplněná proměnná: ${t}`);
  const wk = (d) => writeChronicle(s, d, { theme, story, weather: null, events: [], news: [] }).blocks.some((b) => b.h === 'The week by role');
  assert.ok(wk(43) && !wk(44) && !wk(42), 'týdenní blok jen v den, kdy zobrazené číslo dne dělitelné 7');
});

test('bojové medaile: za zranění a zabití jen nejvyšší stupeň, nástupce začíná od nuly', async () => {
  const { awardCombatMedals } = await import('./house.js');
  const st = { soldiers: [{ handle: 'a', status: 'active', woundsTaken: 5, kills: 3, medals: ['wound-2'] }, { handle: 'b', status: 'active', woundsTaken: 1, kills: 12 }, { handle: 'c', status: 'fallen', woundsTaken: 10 }] };
  awardCombatMedals(st, theme);
  assert.deepEqual(st.soldiers[0].medals.sort(), ['kill-3', 'wound-5']);
  assert.deepEqual(st.soldiers[1].medals, ['kill-10']);
  assert.ok(!st.soldiers[2].medals);
  assert.equal(awardCombatMedals(st, theme).length, 0, 'podruhé se nic nepřidělí');
});

test('fixWoundParts: v zápisech po zásahu se místo z losu opraví na místo z textu zásahu; cizí pacient medika a starý zásah se nemění', () => {
  const st = emptyState(theme);
  enlist(st, 5, 'fw_');
  const [a, b] = st.soldiers;
  a.record = [[30, `A bullet clipped ${a.name}'s helmet at R-F19 and took a strip of scalp with it. He bled into his collar, swore, and lay low. Shot by Foe of the Concord (@foe).`],
    [31, `The wound on ${a.name}'s hand healed crooked, but it healed. He can hold a rifle and a mug, and those are the two things that matter.`],
    [60, `The wound on ${a.name}'s leg healed crooked, but it healed. He can hold a rifle and a mug, and those are the two things that matter.`]];
  a.marks = [{ p: 'hand', d: 30, k: 'shot', v: 'light' }];
  b.record = [[30, `${b.name} wrapped the hand of Somebody and tied the knot tight. 'Keep it dry.' 'In this trench?' 'Then keep it less wet.'`]];
  const dry = fixWoundParts(st, story, { dry: true });
  assert.equal(a.record[1][1].includes("hand"), true, 'dry run nic nemění');
  assert.ok(dry.entries >= 1);
  const r = fixWoundParts(st, story);
  assert.match(a.record[1][1], /on .+'s head healed crooked/);
  assert.match(a.record[2][1], /leg healed/, 'po 8 dnech už pravé místo neplatí');
  assert.equal(a.marks[0].p, 'head');
  assert.match(b.record[0][1], /wrapped the hand of Somebody/);
  assert.equal(fixWoundParts(st, story).entries, 0, 'podruhé není co opravovat');
  assert.ok(r.entries >= 1);
});

test('Pals: založení, pozvánka jménem, odchod s čekáním, velení, zeď padlých, nástupce zůstává, změna strany', async () => {
  const P = await import('./pals.js');
  const { switchFaction } = await import('./roster.js');
  const st = emptyState(theme);
  enlist(st, 6, 'pl_');
  const [a, b, c, d] = st.soldiers;
  c.faction = a.faction; d.faction = 1 - a.faction; b.faction = a.faction;
  st.day = 10;
  assert.equal(P.createPals(st, a.handle, 'x').reason, 'length');
  assert.equal(P.createPals(st, a.handle, 'Fuck Squad').reason, 'banned');
  assert.equal(P.createPals(st, a.handle, '<b>Hi</b>').reason, 'chars');
  const r = P.createPals(st, a.handle, 'Iron Pals', { open: false });
  assert.ok(r.ok && !r.pals.open);
  assert.equal(P.createPals(st, b.handle, 'iron pals').reason, 'taken', 'název unikátní v rámci strany');
  assert.equal(P.joinPals(st, b.handle, { id: r.pals.id }).reason, 'noinvite', 'zavřené jen na pozvánku');
  assert.equal(P.invitePals(st, b.handle, c.handle).reason, 'notin');
  assert.equal(P.invitePals(st, a.handle, d.handle).reason, 'faction', 'jen stejná strana');
  assert.ok(P.invitePals(st, a.handle, b.handle).ok);
  assert.equal(P.invitePals(st, a.handle, b.handle).reason, 'invited');
  assert.deepEqual(P.publicPals(r.pals, 10).invites, [b.handle]);
  assert.ok(P.declinePals(st, b.handle, r.pals.id).ok);
  assert.equal(P.joinPals(st, b.handle, { id: r.pals.id }).reason, 'noinvite', 'po odmítnutí pozvánka není');
  P.invitePals(st, a.handle, b.handle);
  st.day = 18;
  assert.equal(P.joinPals(st, b.handle, { id: r.pals.id }).reason, 'noinvite', 'pozvánka po 7 dnech propadla');
  P.invitePals(st, a.handle, b.handle);
  assert.ok(P.joinPals(st, b.handle, { id: r.pals.id }).ok);
  assert.equal(b.pals, r.pals.id);
  assert.deepEqual(P.publicPals(r.pals, 18).invites, [], 'pozvánka se po vstupu smazala');
  assert.equal(P.kickPals(st, b.handle, a.handle).reason, 'notleader');
  assert.ok(P.leavePals(st, b.handle).ok);
  assert.equal(P.PALS.cooldownDays, 0, '21. 12.: po odchodu žádná čekací lhůta, hráči přecházejí kdy chtějí');
  st.day = 22;
  P.invitePals(st, a.handle, b.handle);
  assert.ok(P.joinPals(st, b.handle, { id: r.pals.id }).ok);
  assert.ok(P.passLead(st, a.handle, b.handle).ok);
  assert.equal(P.palsOf(st, a.handle).leader, b.handle);
  assert.ok(P.leavePals(st, b.handle).ok);
  assert.equal(P.palsOf(st, a.handle).leader, a.handle, 'velení přešlo na zbylého');
  a.status = 'fallen'; a.fallenDay = 22;
  assert.ok(P.palsFallen(st, a, 22));
  assert.equal(P.palsOf(st, a.handle).fallen[0].handle, a.handle);
  const { heir } = await import('./soldier.js');
  assert.equal(heir(a, 23, theme, story).pals, a.pals, 'nástupce zdědí družstvo');
  a.status = 'active'; delete a.fallenDay;
  switchFaction(st, theme, map, a.handle, 1 - a.faction);
  assert.ok(!a.pals);
  assert.equal(st.pals.list.length, 0, 'prázdné družstvo zaniklo');
  assert.equal(P.createPals(st, a.handle, 'Other Side').ok, true, 'změna strany nedává čekací lhůtu');
});

test('Pals: příkazy z webu (runCmd)', async () => {
  const P = await import('./pals.js');
  const st = emptyState(theme);
  enlist(st, 3, 'pc_');
  const [a, b, c] = st.soldiers; b.faction = a.faction; c.faction = a.faction;
  st.day = 20;
  assert.equal(P.runCmd(st, a.handle, 'create|Iron Pals|closed:19').ok, true, 'včerejšek ještě platí');
  const id = P.palsOf(st, a.handle).id;
  assert.equal(P.runCmd(st, b.handle, `join|${id}:20`).reason, 'noinvite');
  assert.equal(P.runCmd(st, b.handle, 'leave:15').reason, 'stale', 'starý příkaz neplatí');
  assert.ok(P.runCmd(st, a.handle, `invite|${b.handle}:20`).ok);
  assert.ok(P.runCmd(st, b.handle, `join|${id}:20`).ok);
  assert.ok(P.runCmd(st, a.handle, 'open|1:20').ok);
  assert.ok(P.runCmd(st, c.handle, `join|${id}:20`).ok, 'otevřené družstvo podle id');
  assert.equal(P.runCmd(st, c.handle, `kick|${a.handle}:20`).reason, 'notleader');
  assert.ok(P.runCmd(st, a.handle, `kick|${c.handle}:20`).ok);
  assert.equal(P.runCmd(st, a.handle, 'zzz:20').reason, 'op');
  assert.equal(P.runCmd(st, a.handle, 'bez dne').reason, 'format');
});

import * as Wn from './winter.js';
test('Pals: znak družstva (motiv-barva), výchozí znak, změna jen velitelem', async () => {
  const { runCmd, cleanEmblem } = await import('./pals.js');
  const st = { day: 40, soldiers: [{ handle: 'a', name: 'A', faction: 0 }, { handle: 'b', name: 'B', faction: 0 }] };
  const r = runCmd(st, 'a', 'create|Night Owls|closed.wolf-rust:40');
  assert.ok(r.ok); assert.equal(st.pals.list[0].emblem, 'wolf-rust'); assert.equal(st.pals.list[0].open, false);
  assert.ok(!runCmd(st, 'a', 'emblem|nothing-red:40').ok);
  assert.ok(runCmd(st, 'a', 'emblem|owl-dusk:40').ok); assert.equal(st.pals.list[0].emblem, 'owl-dusk');
  assert.ok(runCmd(st, 'a', 'invite|b:40').ok && runCmd(st, 'b', 'join|p1:40').ok);
  assert.equal(runCmd(st, 'b', 'emblem|bear-bone:40').reason, 'notleader');
  const st2 = { day: 40, soldiers: [{ handle: 'c', name: 'C', faction: 1 }] };
  runCmd(st2, 'c', 'create|Plain Squad|open:40'); assert.ok(cleanEmblem(st2.pals.list[0].emblem));
});

test('zimní závod o zásoby: bedny = noví vojáci, na konci bonus na týden, medaile vítězi, zápisy, bez příkazu nečinný', () => {
  const s = emptyState(theme);
  for (let i = 0; i < 20; i++) applyComment(s, { id: `w${i}`, userId: `u${i}`, username: `old${i}`, text: i % 2 ? 'CONCORD' : 'HEGEMONY' }, theme, story, map);
  assert.equal(Wn.winterStatus(s, theme), null, 'bez příkazu nic');
  Wn.winterStart(s, theme, '2026-12-24');
  for (let i = 0; i < 9; i++) applyComment(s, { id: `n${i}`, userId: `m${i}`, username: `new${i}`, text: i < 6 ? 'HEGEMONY' : 'CONCORD' }, theme, story, map);
  assert.deepEqual(Wn.winterStatus(s, theme).crates, [6, 3]);
  const t0 = Date.parse('2026-12-20T13:00:00Z');
  dailyTick(s, theme, story, { now: t0 });
  assert.ok(!s.winter.done, 'před koncem jen zpráva');
  assert.ok(s.chronicle.at(-1).blocks.some((b) => b.kind === 'winter'), 'denní řádek v novinách');
  dailyTick(s, theme, story, { now: Date.parse('2026-12-24T13:00:00Z') });
  assert.ok(s.winter.done && s.winter.winner === 0);
  const h = s.soldiers.find((x) => x.faction === 0 && x.status !== 'fallen'), c = s.soldiers.find((x) => x.faction === 1 && x.status !== 'fallen');
  assert.ok(h.medals.includes('winter-supply') && !(c.medals || []).includes('winter-supply'));
  assert.ok(h.record.some((r) => /parcel|Parcel/.test(r[1])) && c.record.some((r) => /parcel|Parcel/.test(r[1])));
  const day = s.day;
  h.wound = { sev: 'crit' }; c.wound = { sev: 'heavy' };
  assert.ok(Math.abs(Wn.winterDie(s, theme, h, day + 1) - (1 - theme.winterSupply.cut.crit * 0.06)) < 1e-9, 'krit: cut × naplnění 6/100');
  assert.equal(Wn.winterDie(s, theme, h, day + 8), 1, 'po týdnu končí');
  assert.equal(Wn.winterDie(s, theme, h, day), 1, 'začíná další den');
});

import { dueWeapon, inheritWeapon, weaponKills, weaponStories } from './weapon.js';
test('Rodová puška: při každé smrti šance 20 %, kills padlého jsou odkaz, zdědí se', () => {
  assert.equal(theme.weapon.needFallen, 1, 'losuje se už od první smrti (uživatel 22. 12.)');
  {
    const live = { ...theme, weapon: { ...theme.weapon, enabled: true, chance: 1 } }, st = emptyState(live);
    applyComment(st, { id: 'wf1', userId: 'wfu1', username: 'wfirst', text: 'CONCORD' }, live, story, map);
    const f = st.soldiers.find((x) => x.handle === 'wfirst'); f.dog = { name: 'Rex', breed: 'collie', since: 1 };
    assert.ok(heirOf(f, 3, live, story).weapon, 'puška i po prvním padlém v rodu');
  }
  const on = { ...theme, weapon: { enabled: true, needFallen: 5, chance: 0.2 } };
  const mk = (n, dog, gen = 6) => ({ id: 'w1', handle: 'wtest', generation: gen, fallen: Array.from({ length: n }, (_, i) => ({ name: `P${i}`, kills: i + 1 })), dog: dog ? { name: 'Rex', breed: 'collie', since: 1 } : undefined, kills: 0 });
  assert.equal(dueWeapon(mk(4, true), { ...on, weapon: { ...on.weapon, chance: 1 } }, 5, 3), null, 'po 4 padlých ještě ne');
  assert.equal(dueWeapon(mk(5, false), { ...on, weapon: { ...on.weapon, chance: 1 } }, 5, 3), null, 'bez psa (War Bonds) ne');
  assert.equal(dueWeapon(mk(5, true), { ...theme, weapon: { enabled: false } }, 5, 3), null, 'vypnuto');
  const sure = { ...on, weapon: { ...on.weapon, chance: 1 } };
  const w = dueWeapon(mk(5, true), sure, 5, 3);
  assert.ok(w && w.variant >= 0 && w.variant < 4 && w.base === 3, 'kills padlého jsou v pušce');
  assert.equal(dueWeapon(mk(5, true), { ...on, weapon: { ...on.weapon, chance: 0 } }, 5, 3), null, 'šance 0 → nikdy');
  let got = 0; for (let g = 6; g < 506; g++) if (dueWeapon(mk(5, true, g), on, 5, 0)) got++;
  assert.ok(got > 60 && got < 140, `kolem 20 % ze 500 smrtí (${got})`);
  const heir = inheritWeapon({ weapon: w }, 3);
  assert.equal(heir.base, 6, 'kills dalšího padlého se připočtou');
  assert.equal(weaponKills({ weapon: heir, kills: 2 }), 8);
  const s = emptyState(sure);
  for (let i = 0; i < 4; i++) applyComment(s, { id: `wg${i}`, userId: `wgu${i}`, username: `wgman${i}`, text: 'HEGEMONY' }, sure, story, map);
  const p = s.soldiers.find((x) => x.handle === 'wgman1');
  p.dog = { name: 'Rex', breed: 'collie', since: 1 }; p.fallen = Array.from({ length: 4 }, (_, i) => ({ name: `P${i}`, kills: 1 })); p.kills = 4;
  const n = heirOf(p, 3, sure, story);
  assert.ok(n.weapon && n.weapon.base === 4, 'při smrti 5. předka (kills 4) nástupce dostal pušku');
  assert.ok(n.record.some((e) => /rifle/i.test(e[1])), 'zápis do deníku');
  n.kills = 3; const n2 = heirOf(n, 8, sure, story);
  assert.equal(n2.weapon.base, 7, 'puška putuje dál, kills 2. držitele se připočtou (4 + 3)');
  assert.ok(n2.record.slice(n.record.length).some((e) => /family rifle/i.test(e[1])), 'zápis o zdědění pušky');
  for (let d = 10; d < 40; d++) { // předek bez kills: puška bez zářezů, deník o zářezech mlčí
    const z = { ...p, kills: 0, fallen: p.fallen.map((f) => ({ ...f, kills: 0 })), record: [...p.record], generation: d };
    const zn = heirOf(z, d, sure, story);
    assert.ok(zn.weapon && zn.weapon.base === 0);
    assert.ok(!zn.record.slice(p.record.length).some((e) => /rifle/i.test(e[1]) && /\b(marks?|notch(es)?)\b/i.test(e[1])), 'žádné zářezy, když žádné nejsou');
  }
  { // vzpomínky: jen na toho, kdo pušku opravdu nosil; žádná nevyplněná proměnná; zářezy a den podle historie rodu
    const all = { ...sure, weapon: { ...sure.weapon, memoryChance: 1 } }, st = { soldiers: [n2] }, names = new Set(n2.fallen.slice(n2.weapon.from).map((x) => `${x.first} ${n2.family}`)), txt = new Set();
    assert.equal(names.size, 2, 'pušku nosili dva padlí');
    for (const status of ['active', 'wounded']) for (let d = 20; d < 220; d++) { n2.status = status; const [[, t]] = weaponStories(st, all, story, d); txt.add(t);
      assert.ok(!/[{}]|undefined|null/.test(t), t); assert.ok([...names].some((x) => t.includes(x)), t); assert.ok(!/\bP\d\b/.test(t), 'předek, který pušku nenosil'); }
    n2.status = 'active'; assert.ok(txt.size > 25, `rozmanitost ${txt.size}`);
    assert.equal(weaponStories(st, all, story, n2.enlisted).length, 0, 'v den převzetí žádná vzpomínka');
  }
  const q = s.soldiers.find((x) => x.handle === 'wgman2'); q.fallen = Array.from({ length: 2 }, () => ({ name: 'P', kills: 1 })); q.dog = { name: 'Rex', breed: 'collie', since: 1 };
  assert.equal(heirOf(q, 3, sure, story).weapon, undefined, 'po 3 padlých ještě ne');
});

// 22. 12.: příměří: nikdo není zasažen (na starší rány se umírá dál), zprávy štábů vyjdou v den začátku, slovník bez náboženských slov
test('příměří: nikdo zasažen ani nově raněn, na starší rány se umírá dál, vydání before / eve / day / back mají své zprávy a titulek', () => {
  const T = JSON.parse(JSON.stringify(theme));
  const s = emptyState(T);
  for (let i = 0; i < 240; i++) applyComment(s, { id: `t${i}`, userId: `tu${i}`, username: `tr${i}`, text: i % 2 ? 'CONCORD' : 'HEGEMONY' }, T, story, map);
  for (let d = 0; d < 6; d++) dailyTick(s, T, story);
  const a = s.day + 1;
  T.truce = { ...T.truce, enabled: true, from: null, days: [a, a + 1] };
  const seen = [];
  for (const phase of ['before', 'eve', 'day', 'back']) {
    dailyTick(s, T, story);
    const ch = s.chronicle.at(-1), st = s.battle.stats.at(-1);
    assert.equal(ch.title, T.truce.titles[phase]);
    assert.equal(ch.blocks[0].h, T.truce.news[phase][0].h);
    if (phase === 'eve' || phase === 'day') for (const side of st.sides) {
      for (const c of ['shot', 'shell', 'gas', 'tank']) assert.equal(side.deaths[c] || 0, 0, `${phase}: nikdo nepadl v boji (${c})`);
      assert.equal(side.sev.light + side.sev.heavy + side.sev.crit, 0, `${phase}: nikdo zraněn`);
    }
    seen.push(phase);
  }
  assert.equal(seen.length, 4);
  assert.ok(!/christmas|church|prayer|carol|choir|\bgod\b|&/i.test(JSON.stringify([T.truce.news, T.truce.lines, T.truce.titles])));
});

test('příměří: povýšení nemluví o palbě ani o padlých, mimo příměří zůstává celá nabídka', () => {
  const T = { ...theme, truce: { ...theme.truce, enabled: true, days: [46, 47] } };
  const calm = calmStory(T, story, 47); // tah, který uzavírá první den příměří
  assert.ok(calm.promotion.length >= 8 && calm.promotion.length < story.promotion.length);
  assert.ok(!/barrage|under fire|machine gun|did not come back/i.test(JSON.stringify(calm.promotion)));
  assert.equal(calm.promotionStripes, undefined);
  assert.equal(calmStory(T, story, 46), story);
  assert.equal(calmStory(T, story, 49), story);
});

test('příměří: CHRISTMAS pošle vojáka ven hned, nováček narukuje a jde ven, raněný zůstane, deník a noviny mají své texty, po konci zavřeno', async () => {
  const { openTruceCall, truceOut } = await import('./truce.js');
  const T = JSON.parse(JSON.stringify(theme)), s = emptyState(T);
  const say = (h, text, mediaId = 'tp') => applyComment(s, { id: `${h}-${text}-${mediaId}-${s.day}`, userId: `u-${h}`, username: h, text, mediaId }, T, story, map);
  for (let i = 0; i < 60; i++) say(`q${i}`, i % 2 ? 'CONCORD' : 'HEGEMONY', 'x');
  T.truce = { ...T.truce, enabled: true, from: null, days: [s.day + 1, s.day + 2] };
  assert.equal(say('q0', 'CHRISTMAS'), null, 'bez výzvy nic');
  dailyTick(s, T, story); // before → příměří běží
  openTruceCall(s, 'tp', s.day);
  const own = (h) => s.soldiers.find((x) => x.handle === h);
  for (const h of ['q2', 'q3', 'q4']) { const x = own(h); x.status = 'active'; delete x.wound; }
  assert.equal(say('q2', 'christmas!').reason, 'ok');
  assert.equal(say('q2', 'CHRISTMAS please').reason, 'already');
  assert.equal(say('q3', 'Merry Christmas', 'jiny').reason, 'ok');
  assert.equal(say('q5', 'what do you all do at christmas at home', 'jiny'), null);
  own('q4').wound = { sev: 'light' }; assert.equal(say('q4', 'CHRISTMAS').reason, 'wounded'); assert.ok(!truceOut(s, T).some((x) => x.handle === 'q4'), 'raněný venku není'); s.truceCall.ids.pop(); delete own('q4').wound;
  assert.equal(say('nobody', 'CHRISTMAS').reason, 'notEnlisted');
  const n = say('newbie', 'CONCORD CHRISTMAS'); assert.equal(n.type, 'enlist'); assert.equal(n.truce, 'ok');
  assert.equal(truceOut(s, T).length, 3);
  assert.deepEqual(buildPublic(s, T).roster.truceOut.sort(), ['newbie', 'q2', 'q3']);
  dailyTick(s, T, story);
  assert.ok(s.chronicle.at(-1).blocks.some((b) => b.h === T.truce.out.news.eve.h && /^1 Hegemony and 2 Concord/.test(b.text)));
  const last = (h) => own(h).record.at(-1)[1], mate = s.soldiers.find((x) => x.id === s.truceCall.pairs[own('q2').id]);
  assert.ok(last('q2').includes(mate.first) && last(mate.handle).includes(own('q2').first), 'dvojice má v deníku jeden druhého');
  assert.ok(last('q2').split('. ').length >= 3 && !/\{\w+\}|undefined/.test(last('q2') + last('q3') + last('newbie')), last('q2'));
  dailyTick(s, T, story); // konec příměří
  assert.equal(truceOut(s, T).length, 0);
  assert.equal(say('q6', 'CHRISTMAS').reason, 'closed');
  assert.ok(!/christmas|church|prayer|carol|\bgod\b|&/i.test(JSON.stringify(T.truce.out)));
});

test('příměří: začátek v danou hodinu (from) prvního dne, tah toho dne je už bez boje, prostřední den má vlastní vydání', async () => {
  const { truceOn, silentTick, truceTickPhase } = await import('./truce.js');
  const T = { truce: { enabled: true, days: [45, 47], from: '2026-12-23T21:00:00Z' } };
  assert.equal(truceOn(T, 45, Date.parse('2026-12-23T20:59:00Z')), false);
  assert.equal(truceOn(T, 45, Date.parse('2026-12-23T21:00:00Z')), true);
  assert.equal(truceOn(T, 48, Date.parse('2026-12-26T14:00:00Z')), false);
  assert.deepEqual([45, 46, 47, 48, 49].map((d) => silentTick(T, d)), [false, true, true, true, false]);
  assert.deepEqual([45, 46, 47, 48, 49, 50].map((d) => truceTickPhase(T, d)), ['before', 'eve', 'mid', 'day', 'back', null]);
  assert.ok(theme.truce.news.mid && theme.truce.titles.mid && theme.truce.lines.mid && theme.truce.out.news.mid && theme.truce.out.diary.mid);
});

test('web: žádné dvě funkce stejného jména na stejné úrovni souboru (24. 12.: druhá openTank v ui.js potichu přepsala žádost o tank)', () => {
  const dir = new URL('../web/src/', import.meta.url), bad = [];
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.js')) continue;
    // stejné odsazení ve stejném obalujícím bloku: blok končí řádkem s menším odsazením
    const stack = new Map();
    for (const line of fs.readFileSync(new URL(f, dir), 'utf8').split('\n')) {
      if (!line.trim()) continue;
      const ind = line.match(/^ */)[0].length;
      for (const k of [...stack.keys()]) if (k > ind) stack.delete(k);
      const m = line.match(/^ *(?:export )?(?:async )?function\*? ([\w$]+)\(/);
      if (m) { const set = stack.get(ind) || stack.set(ind, new Set()).get(ind); if (set.has(m[1])) bad.push(`${f}: ${m[1]}`); set.add(m[1]); }
    }
  }
  assert.deepEqual(bad, []);
});

test('noční raid na mapě: přihlášení jsou hned v roster.raidOut, ranění ne, po vyhodnocení nikdo', async () => {
  const R = await import('./nightraid.js');
  const { buildPublic: pub } = await import('./roster.js');
  const s = emptyState(theme);
  for (const h of ['ra', 'rb', 'rc']) applyComment(s, { id: `e-${h}`, userId: `u-${h}`, username: h, text: h === 'rb' ? 'CONCORD' : 'HEGEMONY' }, theme, story, map);
  const own = (h) => s.soldiers.find((x) => x.handle === h);
  assert.equal(pub(s, theme).roster.raidOut, undefined);
  R.openRaid(s, 'mR', s.day);
  assert.equal(pub(s, theme).roster.raidOut, undefined);
  for (const h of ['rc', 'ra', 'rb']) R.joinRaid(s, own(h));
  assert.deepEqual(pub(s, theme).roster.raidOut, ['rc', 'ra', 'rb'], 'v pořadí přihlášek');
  own('ra').wound = { sev: 'light' };
  assert.deepEqual(pub(s, theme).roster.raidOut, ['rc', 'rb']);
  s.raid.open = null;
  assert.equal(pub(s, theme).roster.raidOut, undefined);
});

test('muži velitele na kartě (28. 12.): corporal své družstvo, sergeant velitele družstev, vojín nic', async () => {
  const { menOf } = await import('./ranks.js');
  const mk = (handle, rank, squad, status = 'active') => ({ handle, rank, squad, status, squadOf: '0|A' });
  const l = [mk('c', 2, 0), mk('a', 0, 0), mk('b', 0, 1), mk('lc', 1, 1), mk('s', 3, 2), mk('dead', 0, 0, 'fallen')], by = new Map([['0|A', l]]);
  assert.deepEqual(menOf(l[0], by), ['a']);
  assert.deepEqual(menOf(l[4], by), ['c', 'lc']);
  assert.deepEqual(menOf(l[1], by), []);
});

test('tanky (28. 12.): příhodu osádky mají oba ve stejný den, skutečné zásahy se dostanou do deníku, přeživší znají padlé z osádky', async () => {
  const T = await import('./tank.js');
  const { fill, soldierVars, eventEntry } = await import('./story.js');
  const th = structuredClone(theme);
  th.tanks.enabled = true; Object.assign(th.tanks.sides[0], { n: 1 }); Object.assign(th.tanks.sides[1], { n: 1 });
  const s = emptyState(th);
  for (let i = 0; i < 80; i++) applyComment(s, { id: `ct${i}`, userId: `ct${i}`, username: `ct${i}`, text: i % 2 ? 'CONCORD' : 'HEGEMONY' }, th, story, map);
  T.ensureTanks(s, th, 1); await applyAllTanks(s, th); T.fillCrews(s, th, 1, null, story);
  const run = (day, kinds) => {
    Object.assign(th.tanks.kinds.heavy, kinds); const log = new Map();
    T.tankDay(s, th, { day, story, stats: [{}, {}], X: () => 1600, short: (f) => (f ? 'Concord' : 'Hegemony'), pool: (f) => s.soldiers.filter((x) => x.faction === f && x.archetype !== 'tanker').map((x) => Object.assign(x, { line: 'front' })),
      wound: (x, sev, extra) => { if (extra.crew && extra.outright) (log.dead ??= []).push(x); }, ev: (x, _, t) => log.set(x.handle, t),
      say: (tpl, x, v) => fill(tpl, soldierVars(x, th, story, v), () => 0), entry: (k, x, v = {}) => (story[k]?.length ? eventEntry(k, x, day, th, story, v) : null) });
    return log;
  };
  const crew = () => s.tanks.find((t) => t.kind === 'heavy').crew.map((c) => c.handle);
  const a = run(1, { pShell: 1, shellMin: 1, shellMax: 1, pClose: 0, pStuck: 0, pTank: 0 });
  const mine = crew(), linked = mine.filter((h) => mine.some((o) => o !== h && a.get(h)?.includes(`(@${o})`)));
  assert.equal(linked.length, 2, 'jedna příhoda = dva zápisy');
  assert.ok(linked.every((h) => a.get(h).includes(`(@${linked.find((o) => o !== h)})`)), 'odkazují na sebe navzájem');
  assert.ok(mine.every((h) => a.get(h)), 'zápis má celá osádka');
  assert.ok(![...a.values()].some((t) => /[{}]|undefined/.test(t)));
  th.tanks.crewFate.heavy = { killed: 0.3, wounded: 0.3 };
  let b; for (let d = 5; d < 40 && !(b?.dead?.length && b.dead.length <= 3); d++) { const t = s.tanks.find((x) => x.kind === 'heavy'); Object.assign(t, { st: 'active', I: 50, age: 9 }); b = run(d, { pShell: 1, shellMin: 900, shellMax: 900 }); }
  assert.ok(b.dead?.length);
  const out = crew().filter((h) => !b.dead.some((x) => x.handle === h));
  assert.ok(out.length && out.every((h) => b.dead.every((x) => b.get(h).includes(`@${x.handle}`))), 'přeživší mají v zápisu jména padlých');
});

test('rodokmen (28. 12.): příbuzní na sebe navazují (nejvýš 1 generace dolů, 6 bratrů v řadě)', async () => {
  const F = await import('./family.js');
  let seed = 7; const rand = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
  let bro = 0, all = 0;
  for (let h = 0; h < 400; h++) {
    const rel = [];
    for (let i = 0; i < 16; i++) rel.push(F.pickRelation(rand, rel));
    assert.ok(rel.filter((r) => r === 'father' || r === 'uncle').length <= 1);
    assert.ok(!/B{6}/.test(rel.map((r) => (/brother/.test(r) ? 'B' : 'x')).join('')));
    bro += rel.filter((r) => /brother/.test(r)).length; all += rel.length;
  }
  assert.ok(bro / all > 0.5, 'hlavně bratři');
});

test('rodokmen (28. 12.): nikdo nemá dva otce ani dva dědy a každý je popsaný vůči dnešnímu vojákovi', async () => {
  const { familyTree } = await import('./family.js');
  const L = (...r) => [{}, ...r.map((relation) => ({ relation }))];
  assert.deepEqual(familyTree(L('father', 'brother')).map((n) => n.kin), ['father', 'brother', null]);
  assert.deepEqual(familyTree(L('brother', 'uncle')).map((n) => n.kin), ['uncle', 'uncle', null]);
  assert.deepEqual(familyTree(L('father', 'uncle')).map((n) => n.kin), ['grandfather', 'uncle', null]);
  const R = ['brother', 'older brother', 'father', 'uncle', 'cousin', undefined];
  for (let k = 0; k < 6 ** 5; k++) {
    const t = familyTree(L(...[0, 1, 2, 3, 4].map((i) => R[Math.floor(k / 6 ** i) % 6])));
    for (const w of ['father', 'grandfather']) assert.ok(t.filter((n) => n.kin === w).length <= 1);
    assert.ok(t.every((n, i) => n.i === i && (n.kin || i === 5)));
  }
});

test('tank na nočním raidu (28. 12.): bere ho jen velitel, nejvýš jeden za stranu', async () => {
  const R = await import('./nightraid.js');
  const mk = (id, f, slot, pos) => ({ id, handle: id, faction: f, archetype: 'tanker', status: 'active', tank: { f, slot, pos } });
  const S = [mk('a', 0, 1, 'commander'), mk('b', 0, 1, 'driver'), mk('c', 0, 2, 'commander'), mk('d', 1, 1, 'commander')];
  const tank = (f, slot, c, st = 'active') => ({ id: `t${f}${slot}`, f, slot, st, crew: c.map((s) => ({ pos: s.tank.pos, id: s.id, gen: 1, handle: s.handle })) });
  const st = { soldiers: S, day: 5, raid: { open: { day: 5, media: 'm', ids: [] } }, tanks: [tank(0, 1, [S[0], S[1]]), tank(0, 2, [S[2]]), tank(1, 1, [S[3]], 'wreck')] };
  assert.equal(R.joinRaid(st, S[1]), 'tankCrew');
  assert.equal(R.joinRaid(st, S[0]), 'tankOk');
  assert.equal(R.joinRaid(st, S[0]), 'tankAlready');
  assert.equal(R.joinRaid(st, S[2]), 'tankTaken');
  assert.equal(R.joinRaid(st, S[3]), 'tankDown');
  assert.equal(R.leaveRaid(st, S[0]), 'left');
  assert.equal(R.joinRaid(st, S[2]), 'tankOk');
});

test('rodokmen (28. 12.): rozvržení se vejde a karty se nepřekrývají pro každý tvar rodu, nikdy víc než 3 vedle sebe ani osamocená karta na konci', async () => {
  const { treeLayout, splitRow, TREE_W } = await import('./family.js');
  for (let n = 1; n < 40; n++) { const l = splitRow(n); assert.equal(l.reduce((a, b) => a + b, 0), n); assert.ok(l.every((k) => k <= 3 && (k > 1 || n === 1))); }
  const R = ['brother', 'father', 'uncle', 'cousin'];
  for (let len = 1; len < 22; len++) for (let k = 0; k < 60; k++) {
    const { placed, meBox, GH } = treeLayout(Array.from({ length: len }, (_, i) => ({ relation: R[(k * 7 + i * (k % 5 + 1)) % 4] }))), B = [...placed, meBox];
    assert.equal(placed.length, len - 1);
    B.forEach((a, i) => { assert.ok(a.x >= 10 && a.x + a.w <= TREE_W - 10 && a.y >= 48 && a.y + a.h < GH - 34); for (const b of B.slice(i + 1)) assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y); });
  }
});

test('raid s granáty (28. 12.): část raiderů hází, zápis má raider i zasažený, druhý souboj nezačíná raid znovu', async () => {
  const T = structuredClone(theme); T.battle.raid.grenade.share = 1; T.battle.raid.roles = {}; T.battle.raid.base = 5; T.battle.raid.maxWin = 1;
  const R = await import('./nightraid.js'), s = emptyState(T);
  enlist(s, 240, 'ng'); s.day = 5; R.openRaid(s, 'mG', 5);
  for (const x of s.soldiers.filter((q) => q.faction === 0).slice(0, 25)) R.joinRaid(s, x);
  dailyTick(s, T, story);
  const n = s.raid.nights.at(-1).sides[0], all = s.soldiers.flatMap((x) => x.record.map((e) => e[1])).join('\n');
  assert.ok(n.nades > 0 && n.nades <= n.n, JSON.stringify(n));
  assert.match(all, /grenade/i); assert.ok(!/[{}]|undefined/.test(all));
  assert.match(s.chronicle.at(-1).blocks.find((b) => b.kind === 'raid').text, /raiders? threw grenades/);
});

test('raid: deník raněného a raidera mluví o stejné zbrani, jizva nese jméno tehdejšího střelce', async () => {
  const { agree } = await import('./agree.js'), { scarName } = await import('./roster.js');
  const V = (told) => agree(story, 'nightRaidStabbed', told).nightRaidStabbed;
  assert.ok(V('swung the shovel at').length && V('swung the shovel at').every((t) => !/\bclub\b/i.test(t)));
  assert.ok(V('with a trench club').length && V('with a trench club').every((t) => !/shovel/i.test(t)));
  assert.equal(V('ran on').length, story.nightRaidStabbed.length);
  assert.ok([...story.nightRaidWound, ...story.nightRaidKill].every((t) => !/\b(bomb|grenade)/i.test(t)), 'granáty mají vlastní texty');
  const q = { name: 'Ivo', fallen: [{ name: 'Hugo', day: 44 }, { name: 'Rafael', day: 50 }] };
  assert.deepEqual([scarName(q, 40), scarName(q, 50), scarName(q, 51), scarName(undefined, 3)], ['Hugo', 'Rafael', null, null]);
});

// 28. 12. (hráč: „these reports don't line up“): deníky VŠECH zúčastněných se porovnají se skutečností i mezi sebou (engine/diary-audit.js). Velká kontrola na živém stavu: tools/audit-diaries.mjs
test('deníky sedí: útočník, oběť, medik, tank i pilot píší totéž (raid, plyn, drát, běžný den)', async () => {
  const { auditDiaries, auditPairs } = await import('./diary-audit.js'), { startTrace, auditRelations, auditPublic, linesToRe, uncovered } = await import('./diary-relations.js');
  assert.deepEqual(uncovered(story), [], 'nový druh textu nemá kontrolu: přidej ho do RELATIONS v engine/diary-relations.js (skill vazby-deniku)');
  const themeLines = linesToRe([theme.letters?.lines, Object.values(theme.cards?.entry || {}), theme.battle.wiring?.keptBack]), seen = {}; let gas = 0;
  const N = await import('./nightraid.js'), G = await import('./gas.js');
  const s = emptyState(theme);
  enlist(s, 700, 'aud');
  s.day = 12; s.soldiers.forEach((x, i) => { const f = `Aud${String(i).padStart(3, '0')}`; x.name = x.name.replace(x.family, f); x.family = f; x.enlisted = 1; }); // ve hře má každý rod jiné příjmení
  let wounds = 0, treated = 0;
  for (let d = 0; d < 4; d++) {
    const fit = s.soldiers.filter((x) => x.status === 'active' && !x.wound && !['tanker', 'pilot'].includes(x.archetype));
    if (d < 3) { N.openRaid(s, `m${d}`, s.day, d ? { attacker: d - 1 } : null); fit.forEach((x, i) => { if (i % 4 === 0) (d === 0 || x.faction === d - 1 ? N.joinRaid : N.joinDefend)(s, x); }); }
    if (d === 1) { G.openGas(s, 'g', s.day, '2026-01-01T00:00:00Z'); fit.forEach((x, i) => { if (i % 2) applyComment(s, { id: `g${x.id}`, userId: x.id, username: x.handle, text: 'MASK', mediaId: 'g' }, theme, story, map); }); }
    const before = new Map(s.soldiers.map((x) => [x.handle, { name: x.name, first: x.first, nick: x.nick, f: x.faction, status: x.status, nemesis: x.nemesis ? { ...x.nemesis } : null, gen: x.generation || 1, family: x.family, role: x.archetype, len: x.record.length, kills: x.kills || 0, pals: x.pals, wound: x.wound && x.status !== 'fallen' ? { ...x.wound } : null, tank: x.archetype === 'tanker' && s.tanks?.find((k) => k.crew?.some((c) => c?.handle === x.handle))?.name }])), facts = [];
    const set = (o, k = 'ids') => new Set(o?.[k] || []), signed = { raid: set(s.raid?.open), def: set(s.raid?.open, 'defIds'), wire: set(s.wiring?.open), gas: set(s.gas?.open) };
    const tr = startTrace(s); let trace; try { dailyTick(s, theme, story, { facts }); } finally { trace = tr.stop(); }
    gas += facts.filter((f) => f.k === 'wound' && f.w.gas).length;
    const rc = { facts, before, day: s.day, theme, story, signed, trace, themeLines };
    assert.deepEqual([...auditPairs(s, facts, before, s.day, story, seen), ...auditRelations(s, trace, rc, seen), ...auditPublic(s, buildPublic(s, theme), rc, seen)].map((b) => `${b.rule}: ${b.text}`), []);
    wounds += facts.filter((f) => f.k === 'wound').length; treated += facts.filter((f) => f.k === 'text' && f.type === 'treated').length;
    assert.deepEqual(auditDiaries(s, facts, before, s.day, story).map((b) => `${b.rule}: ${b.text}`), []);
  }
  assert.ok(gas > 20, `plyn opravdu přešel (${gas})`);
  assert.ok(wounds > 100 && treated > 20, `kontrola má co kontrolovat (${wounds} zranění, ${treated} ošetření)`);
});

test('změna IG jména: voják, družstvo, zásluhy i komentáře fungují dál pod novým jménem', async () => {
  const { renameHandle } = await import('./rename.js'); const P = await import('./pals.js');
  const s = emptyState(theme); enlist(s, 20, 'rn');
  const [a, b] = s.soldiers.filter((x) => x.faction === 0); P.createPals(s, a.handle, 'Old Boys'); P.joinPals(s, b.handle, { id: a.pals });
  const old = a.handle, rec = a.record; b.fallen = [{ name: 'X', day: 2, cause: { kind: 'shot', by: old } }]; b.marks = [{ p: 'arm', d: 2, by: old }]; b.record.push([2, `Shot by (@${old})`]); s.race = { ...(s.race || {}), killsFrom: { [old]: 3 } };
  assert.equal(renameHandle(s, old, b.handle).reason, 'taken'); assert.equal(renameHandle(s, 'nobody', 'x').reason, 'nosoldier');
  assert.equal(renameHandle(s, `@${old}`, 'Tomcatt.wav').ok, true);
  assert.equal(a.handle, 'tomcatt.wav'); assert.equal(a.record, rec); assert.equal(P.findPals(s, a.pals).leader, 'tomcatt.wav'); assert.equal(b.fallen[0].cause.by, 'tomcatt.wav'); assert.equal(b.marks[0].by, 'tomcatt.wav'); assert.equal(s.race.killsFrom['tomcatt.wav'], 3);
  assert.match(b.record.at(-1)[1], new RegExp(old)); assert.equal(buildPublic(s, theme).roster.renamed[old], 'tomcatt.wav');
  const r = applyComment(s, { id: 'rn1', userId: a.id, username: 'tomcatt.wav', text: theme.factions[0].keyword, mediaId: 'm' }, theme, story, map); assert.notEqual(r?.type, 'enlisted'); assert.equal(s.soldiers.length, 20);
});

test('mimořádné vydání (theme.extra): vyjde jednou, na začátku a bez losované zprávy ze světa; zraněný Hale pak nemluví', async () => {
  const full = theme.extra; theme.extra = full.slice(0, 1); try { // jen první; vydání po sobě kontroluje test níž
  const { worldNews, victoryQuote } = await import('./world.js'); const { extraNews } = await import('./extra.js');
  const x = theme.extra[0], now = Date.parse(x.at) + 3600e3, s = emptyState(theme); enlist(s, 20, 'ex');
  assert.equal(extraNews(structuredClone(s), theme, 5, Date.parse(x.at) - 1), null);
  dailyTick(s, theme, story, { now }); const a = s.chronicle.at(-1);
  assert.equal(a.title, x.title); assert.deepEqual(a.blocks.slice(0, x.blocks.length).map((b) => b.h), x.blocks.map((b) => b.h));
  assert.ok(a.blocks[0].lead && a.blocks[0].pic && !a.blocks.some((b) => b.kind === 'world'));
  dailyTick(s, theme, story, { now: now + 864e5 }); assert.ok(!s.chronicle.at(-1).blocks.some((b) => b.kind === 'extra'));
  for (let d = 1; d < 400; d++) { const w = worldNews({ chronicle: [], day: d }, theme, story, d, { news: [{ kind: d % 2 ? 'raid' : 'gas' }], now }); assert.ok(w?.who !== 'hale' && !/^President Hale/.test(w?.by || ''), `den ${d}: ${w?.by}`); }
  assert.equal(victoryQuote(theme, story, { id: 'q', name: 'Hill 304', faction: 1 }, now), null); assert.ok(victoryQuote(theme, story, { id: 'q', name: 'Hill 304', faction: 0 }, now));
  } finally { theme.extra = full; }
});

test('mimořádná vydání po sobě: každý den právě jedno, v pořadí podle času', () => {
  const s = emptyState(theme); enlist(s, 20, 'ey');
  for (const x of theme.extra) { dailyTick(s, theme, story, { now: Date.parse(x.at) + 3600e3 }); assert.equal(s.chronicle.at(-1).title, x.title); assert.equal(s.chronicle.at(-1).blocks.filter((b) => b.kind === 'extra').length, x.blocks.length); assert.equal(s.chronicle.at(-1).blocks[0].band, x.blocks[0].band); }
});

import { backfillStruck, struckPublic, partOfDeath, noteStruck } from './struck.js';
test('zásahy na kartě střelce: jen tento život, místo podle zasaženého, osud ze skutečného stavu', () => {
  const st = { soldiers: [
    { handle: 'a', faction: 0, first: 'Ada', name: 'Ada A', status: 'active', enlisted: 5, fallen: [{ first: 'Old', name: 'Old A', day: 4 }], record: [], marks: [] },
    { handle: 'b', faction: 1, first: 'Bo', name: 'Bo B', status: 'wounded', enlisted: 8, wound: { day: 9 }, marks: [{ p: 'leg', d: 9, k: 'raid', by: 'a' }], fallen: [{ first: 'Al', name: 'Al B', day: 7, cause: { kind: 'shot', by: 'a' } }],
      record: [[3, 'Hit in the arm. Shot by Old A of the Hegemony (@a).'], [6, 'A bullet hit Al in the hand. He swore. Shot by Ada A of the Hegemony (@a).'], [7, 'Al fell. The men on either side ran. Shot by Ada A of the Hegemony (@a).']] },
  ] };
  assert.deepEqual(backfillStruck(st), { soldiers: 1, hits: 3 });
  const by = new Map(st.soldiers.map((s) => [s.handle, s]));
  assert.deepEqual(struckPublic(st.soldiers[0], by), [['hand', 6, 'shot', 'b', 'Al B', 'f', 7], [null, 7, 'shot', 'b', 'Al B', 'k', 7], ['leg', 9, 'raid', 'b', 'Bo B', 'w']]);
  assert.equal(backfillStruck(st).soldiers, 0, 'podruhé nic');
  st.soldiers[1].wound = null; assert.equal(struckPublic(st.soldiers[0], by)[2][5], 'b');
  assert.equal(partOfDeath('He fell with a bullet in the head.'), 'head'); assert.equal(partOfDeath('The men on either side ran.'), null);
  noteStruck(st, 10, [{ by: { handle: 'a' }, s: st.soldiers[1], first: 'Bo', part: 'neck' }]);
  assert.deepEqual(st.soldiers[0].struck.at(-1), ['b', 'Bo', 10, 'shot', 'neck']);
});
