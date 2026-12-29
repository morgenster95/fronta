// News from the world (29. 11.): krátká zpráva z hlavních měst v novinách. Mluví vůdci stran a korespondent; jen příběh, žádný herní účinek.
// Téma se vybírá podle toho, co se ten den stalo (kóta, těžký den, raid, stavba, pilot, počasí); jinak občas klidná zpráva.
// Šablony: story.world (datelines, kickers, topics). Střídání: použité šablony se nevybírají (state.worldSeen, pickVaried), zpráva má 3 díly.
import { rngFor, pick, weighted } from './rng.js';
import { fill, pickVaried } from './story.js';
import { isSilent } from './extra.js';

const LEADER = ['vane', 'hale']; // frakce 0 Hegemonie = maršál, 1 Concord = president
const WHO_NAME = { vane: 'Marshal von Brandt', hale: 'President Hale', wray: 'Tomas Wray' };

// Nadpis ke zprávě (18. 12.): nadpisy a texty šablon jsou dva nezávislé seznamy a dřív se losovaly každý zvlášť, takže nadpis často nesouhlasil s textem
// („Where the machine guns sleep“ nad zprávou o očích armády). Teď se vybere nadpis, který sdílí s textem nejvíc slov; když žádný, neutrální podle mluvčího.
const HEAD_STOP = new Set('the a an of to for and in on at is are was were he she they it his her their our we you that this with by from as be has have had not no do does did will would who what when where'.split(' '));
const words = (t) => new Set(String(t).toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !HEAD_STOP.has(w)).map((w) => w.replace(/(ing|ed|es|s)$/, '')));
const FALLBACK_HEAD = { vane: "From the marshal's staff", hale: 'From the president', wray: 'From our correspondent' };
export function pickHead(heads, text, who) {
  const tw = words(text);
  let best = null, score = 0;
  for (const h of heads || []) { let c = 0; for (const w of words(h)) if (tw.has(w)) c++; if (c > score) { score = c; best = h; } }
  return best || FALLBACK_HEAD[who] || 'From the front';
}

// průměr padlých za posledních 7 vydání (z kroniky: blok Roll call, „Fallen: N.“)
function fallenBaseline(state) {
  const nums = (state.chronicle || []).slice(-7).map((c) => {
    const t = (c.blocks || []).find((b) => b.h === 'Roll call')?.text || '';
    const m = t.match(/Fallen: (\d+)/);
    return m ? +m[1] : 0;
  });
  return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
}

export function worldNews(state, theme, story, day, { weather, events = [], news = [], decided = null, now = Date.now() } = {}) {
  const W = story.world;
  if (!W) return null;
  const rand = rngFor(theme.id, 'world', day);
  const short = (f) => theme.factions[f].name.replace(/^The /, '');
  const fallen = events.filter((e) => e.type === 'fallen').length;
  const base = fallenBaseline(state);
  let topic = null, who = null, vars = { fallen: String(fallen) };

  const took = news.find((n) => !n.kind && / took /.test(n.h || ''));
  // plynový poplach (30. 11., uživatel): obě strany se dozví o plynu a generálové rozdají masky; po útoku reagují (engine/gas.js)
  // 4. 12.: den po vraku Kharsunu (engine/third.js) se vůdci a Wray vyjádří k papírům z letadla (jednou)
  const mn = news.find((n) => n.kind === 'mine' && n.mine);
  if (state.worldQueue?.length && story.world.topics[state.worldQueue[0]]) { // ručně zadané téma (uživatel 8. 12.): vyjde v nejbližších novinách, jednou
    topic = state.worldQueue.shift(); who = 'wray';
  } else if (mn) { // 6. 12. (uživatel): mina Bone Quarry: kopání (generál Hegemonie ji podpoří, Concord věří svým posluchačům), výbuch, zavalení
    topic = mn.mine === 'digging' ? 'mineDigging' : mn.mine === 'blown' ? 'mineBlown' : 'mineCollapsed'; who = 'wray';
  } else if (state.third && !state.third.reacted && state.third.day === day - 1 && story.world.topics.kharsun) {
    topic = 'kharsun'; who = 'wray'; state.third.reacted = true;
  } else if (state.gas?.open) {
    topic = state.gas.open.opts?.from != null && story.world.topics.gasWarningReturned ? 'gasWarningReturned' : 'gasWarning'; who = 'wray'; // 11. 12.: jednostranný plyn má vlastní varování
  } else if (news.some((n) => n.kind === 'gas' && n.from === 1) && story.world.topics.gasReturned) { // 11. 12.: plyn z drátu Concordu, Hale se brání, Wray vysvětluje
    topic = 'gasReturned'; who = 'wray';
  } else if (news.some((n) => n.kind === 'gas')) {
    topic = 'gasAfter'; who = pick(rand, ['vane', 'hale', 'wray']);
  } else if (took) {
    const v = (state.victories || []).filter((x) => x.day >= day - 1).at(-1);
    const winner = v ? v.faction : (took.h || '').startsWith(short(0)) ? 0 : 1;
    const loser = rand() < 0.35;
    topic = loser ? 'hillLose' : 'hillWin';
    who = LEADER[loser ? 1 - winner : winner];
    vars.hill = v?.name || (took.h || '').replace(/^.* took /, '');
  } else if (fallen >= 8 && fallen >= base * 1.35) { // těžký den: víc padlých než obvykle
    topic = 'bad'; who = pick(rand, ['vane', 'hale', 'wray']);
  } else if (news.some((n) => n.kind === 'raid' || n.kind === 'nightraid') && rand() < 0.8) {
    topic = 'raid'; who = pick(rand, ['vane', 'hale', 'wray']);
  } else if (news.some((n) => n.kind === 'pilotDown')) {
    topic = 'planeDown'; who = pick(rand, ['vane', 'hale', 'wray']);
  } else if (news.some((n) => n.kind === 'pilot')) {
    topic = 'pilot'; who = pick(rand, ['vane', 'hale', 'wray']);
  } else if (news.some((n) => ['mine', 'gun', 'shells', 'observation'].includes(n.kind)) && rand() < 0.7) {
    topic = 'guns'; who = pick(rand, ['vane', 'hale', 'wray']);
  } else if (news.some((n) => n.kind === 'thanks') && rand() < 0.6) {
    topic = 'thanks'; who = pick(rand, ['vane', 'hale', 'wray']);
  } else if (decided && /HOSPITAL|DUGOUT|DOCTOR/i.test(JSON.stringify([decided.winner, decided.winners]))) {
    topic = 'hospital'; who = pick(rand, ['vane', 'hale', 'wray']);
  } else if (decided && /AMMO|PILLBOX/i.test(JSON.stringify([decided.winner, decided.winners]))) {
    topic = 'guns'; who = pick(rand, ['vane', 'hale', 'wray']);
  } else if (weather && ['rain', 'fog', 'frost', 'storm', 'wind'].includes(weather.id) && rand() < 0.45) {
    topic = 'weather'; who = pick(rand, ['vane', 'hale', 'wray']);
  } else if (rand() < 0.4) {
    topic = 'quiet'; who = pick(rand, ['vane', 'hale', 'wray']);
  }
  if (!topic) return null;
  if (isSilent(theme, 'hale', now)) { // 29. 12.: po atentátu Hale nemluví; místo něj Wray, společné zprávy s jeho dílem se vynechají
    if (W.topics[topic]?.multi && W.topics[topic].only !== 'wray' && W.topics[topic].only !== 'vane') return null;
    if (who === 'hale') who = (topic === 'weather' ? W.topics.weather[weather.id] : W.topics[topic])?.wray ? 'wray' : null;
    if (!who) return null;
  }
  // ne víc než jedna zpráva ze světa denně; stejné téma dva dny po sobě jen u kóty
  const last = (state.chronicle || []).at(-1)?.blocks?.find((b) => b.kind === 'world');
  if (last && last.topic === topic && topic !== 'hillWin' && topic !== 'hillLose' && rand() < 0.8) return null;

  if (W.topics[topic]?.multi) { // zpráva ze tří dílů (vůdce Hegemonie, president, Wray)
    const K = W.topics[topic], hk = { seen: state.worldSeen || [] }, tk = new Set();
    const part = (w) => pickVaried(rand, K[w].t.map((x) => [x, 1]), hk, tk);
    state.worldSeen = hk.seen.slice(-260);
    const bk = pickVaried(rand, W.datelines.wray.map((x) => [x, 1]), hk, tk);
    if (K.only) return { day, kind: 'world', routine: true, topic, who: K.only, by: K.only === 'wray' ? `${WHO_NAME.wray} · ${K.dateline || bk}` : `${WHO_NAME[K.only]} · reported by Tomas Wray · ${bk}`, ...(() => { const text = part(K.only); return { h: pickHead(K[K.only].h, text, K.only), text }; })() }; // 7. 12. (uživatel): po výbuchu jen president Concordu (smutek)
    return { day, kind: 'world', routine: true, topic, who, by: `${WHO_NAME.wray} · ${bk}`, ...(() => { const text = `${part('vane')} ${part('hale')} ${part('wray')}`; return { h: pickHead(K.wray.h, text, 'wray'), text }; })() };
  }
  if (topic === 'kharsun') { // jedna zpráva ze tří dílů: maršál přijímá jednání, Hale odpovídá Zahranem, Wray hlásí nepokoje na jihu
    const K = W.topics.kharsun, holderK = { seen: state.worldSeen || [] }, todayK = new Set();
    const part = (w) => pickVaried(rand, K[w].t.map((t) => [t, 1]), holderK, todayK);
    state.worldSeen = holderK.seen.slice(-260);
    const byK = pickVaried(rand, W.datelines.wray.map((t) => [t, 1]), holderK, todayK);
    return { day, kind: 'world', routine: true, topic, who, by: `${WHO_NAME.wray} · ${byK}`, ...(() => { const text = `${part('vane')} ${part('hale')} ${part('wray')}`; return { h: pickHead(K.wray.h, text, 'wray'), text }; })() };
  }
  let pool = W.topics[topic]?.[who];
  if (topic === 'weather') pool = W.topics.weather[weather.id]?.[who];
  if (!pool?.t?.length) return null;

  const holder = { seen: state.worldSeen || [] };
  const today = new Set();
  const body = fill(pickVaried(rand, pool.t.map((t) => [t, 1]), holder, today), vars, rand);
  const head = fill(pickHead(pool.h, body, who), vars, rand);
  const by = pickVaried(rand, W.datelines[who === 'wray' ? 'wray' : who].map((t) => [t, 1]), holder, today);
  const kicker = who === 'wray' && topic !== 'bad' && rand() < 0.55 ? pickVaried(rand, W.kickers.map((t) => [t, 1]), holder, today) : '';
  state.worldSeen = holder.seen.slice(-260);
  return { day, kind: 'world', routine: true, topic, who, by: `${WHO_NAME[who]}${who === 'wray' ? '' : ' · reported by Tomas Wray'} · ${by}`, h: head, text: `${body}${kicker ? ' ' + kicker : ''}` };
}

// Citát vůdce k dobyté kótě (29. 11., uživatel): Hegemonie tvrdá a fanatická, Concord demokratický a pro občany. Deterministický podle kóty.
export function victoryQuote(theme, story, v, now = Date.now()) {
  if (v.faction === 1 && isSilent(theme, 'hale', now)) return null; // doplní se, až zase promluví (backfillQuotes)
  const pool = story.world?.quotes?.[String(v.faction)];
  if (!pool?.length) return null;
  const rand = rngFor(theme.id, 'quote', v.id);
  return { quote: fill(pick(rand, pool), { hill: v.name }, rand), quoteBy: v.faction === 0 ? 'Marshal von Brandt' : 'President Hale' };
}
// dosud dobyté kóty bez citátu (vznikly před 29. 11.) ho dostanou při dalším tahu; stejná kóta má vždy stejný citát
export function backfillQuotes(state, theme, story) {
  for (const v of state.victories || []) if (!v.quote) Object.assign(v, victoryQuote(theme, story, v) || {});
}

// Přepis už vydané zprávy ze světa novými šablonami (příkaz rewriteWorld {day, topic?}; výjimka z nedotknutelné kroniky na výslovný pokyn uživatele 29. 11.)
export function rewriteWorld(state, theme, story, day, topicOverride = null) {
  const ch = (state.chronicle || []).find((c) => c.day === day);
  const b = ch?.blocks?.find((x) => x.kind === 'world');
  if (!b) return 0;
  const topic = topicOverride || b.topic;
  const who = b.who;
  let pool = story.world.topics[topic]?.[who];
  if (topic === 'weather') pool = story.world.topics.weather[ch.weather]?.[who];
  if (!pool?.t?.length) return 0;
  const rand = rngFor(theme.id, 'world-rewrite', day);
  const holder = { seen: state.worldSeen || [] };
  const today = new Set();
  const body = fill(pickVaried(rand, pool.t.map((t) => [t, 1]), holder, today), { fallen: '0' }, rand);
  const head = fill(pickHead(pool.h, body, who), {}, rand);
  const by = pickVaried(rand, story.world.datelines[who].map((t) => [t, 1]), holder, today);
  const kicker = who === 'wray' && topic !== 'bad' && rand() < 0.55 ? pickVaried(rand, story.world.kickers.map((t) => [t, 1]), holder, today) : '';
  state.worldSeen = holder.seen.slice(-260);
  Object.assign(b, { topic, h: head, text: `${body}${kicker ? ' ' + kicker : ''}`, by: `${WHO_NAME[who]}${who === 'wray' ? '' : ' · reported by Tomas Wray'} · ${by}` });
  return 1;
}
