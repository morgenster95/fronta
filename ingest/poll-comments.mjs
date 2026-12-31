// Stáhne nové komentáře pod našimi posty (Instagram API s Instagram Login, Standard Access = vlastní účet),
// narukuje vojáky, spáruje kódy pro převzetí, volitelně pošle soukromou odpověď a přegeneruje statická data webu.
//
// Proměnné prostředí:
//   IG_ACCESS_TOKEN   systémový token z firemního portfolia (instagram_basic, instagram_manage_comments, instagram_content_publish[, _manage_messages])
//   IG_USER_ID        ID IG účtu (Business Suite → Nastavení → Instagramové účty), @mudandiron = 17841437072520448
//   IG_MEDIA_IDS      čárkou oddělená ID postů, které se hlídají vždy (připnutý náborový Reel); k nim posledních IG_RECENT (5)
//   IG_REPLY=1        odpovědět veřejně pod komentář nového rekruta (šablony theme.replies)
//   IG_SEND_DM=1      poslat Private Reply novým rekrutům
//   SITE_URL          adresa webu pro odkaz v DM
//   FIREBASE_SERVICE_ACCOUNT  JSON service accountu (pro párování převzetí přes Firestore), volitelné
//   DRY_RUN=1         nic neukládat
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadTheme, loadMap, loadState, saveState, writePublic } from '../tools/lib.mjs';
import { addShell } from '../engine/shells.js';
import { addPilotApp, undoPilots, restorePilot } from '../engine/pilots.js';
import { addTankApp, wishTank } from '../engine/tank.js';
import { addEntry } from '../engine/soldier.js';
import { backfillStruck } from '../engine/struck.js';
import { renameHandle, cleanHandle } from '../engine/rename.js';
import { endSupport, grantDog, revokeDog, renameDog } from '../engine/dog.js';
import { awardCombatMedals } from '../engine/house.js';
import { runCmd as palsRun } from '../engine/pals.js';
import { winterStart } from '../engine/winter.js';
import { createHash } from 'node:crypto';
import { moveToPals, awardFirstThousand, inheritMedals, switchFaction, grantSupport, grantStar, revokeStar, rewriteSupport, rewriteMine, backfillKills, backfillMarks, fixWoundParts, linkSupport, grantTitle, lateVote, applyComment, parseComment, requestTransfer, moveToFriend, applyTransfers, parseRole, wishRole, roleReply, findOwnSoldier, TAKEN } from '../engine/roster.js';
import { volunteer, raidReply } from '../engine/valley.js';
import { wiringReturns, joinWiring } from '../engine/wiring.js';
import { joinGas } from '../engine/gas.js';
import { joinRaid, joinDefend } from '../engine/nightraid.js';
import { digCall } from '../engine/mine.js';
import { build, fillBeds } from '../engine/battle.js';
import { rewriteWorld } from '../engine/world.js';
import { convertReward } from '../engine/race.js';
import { deathReply } from '../engine/house.js';

// Nové aplikace Meta: Unified login + systémový token z firemního portfolia → graph.facebook.com (token nevyprší).
// Starší token z „Instagram login“ funguje s IG_API_HOST=graph.instagram.com.
const API = `https://${process.env.IG_API_HOST || 'graph.facebook.com'}/${process.env.IG_API_VERSION || 'v23.0'}`;
const TOKEN = process.env.IG_ACCESS_TOKEN;
const USER = process.env.IG_USER_ID;

async function ig(path, params = {}) {
  const url = new URL(path.startsWith('http') ? path : `${API}/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  if (!url.searchParams.has('access_token')) url.searchParams.set('access_token', TOKEN);
  const r = await fetch(url);
  const j = await r.json();
  if (j.error) throw new Error(`IG ${path}: ${j.error.message}`);
  return j;
}

// Odpovědi, které už odešly (kolo smyčky se může opakovat; nesmí odpovědět dvakrát)
const REPLIED = process.env.REPLIED_LOG;
const replied = new Set(REPLIED && fs.existsSync(REPLIED) ? fs.readFileSync(REPLIED, 'utf8').split(/\r?\n/).filter(Boolean) : []);
// c = komentář z comments(); odpověď na odpověď jde do vlákna nadřazeného komentáře (IG má jen jednu úroveň).
// key: jiný klíč než ID komentáře, když pod jeden komentář smí přijít druhá odpověď (dodatečně splněná role)
async function replyOnce(c, message, key = c.id) {
  if (replied.has(key)) return;
  await igPost(`${c.replyTo || c.id}/replies`, { message });
  replied.add(key);
  if (REPLIED) fs.appendFileSync(REPLIED, `${key}\n`);
}

async function igPost(path, body) {
  const r = await fetch(`${API}/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${TOKEN}` },
    body: JSON.stringify(body),
  });
  const j = await r.json();
  if (j.error) throw new Error(`IG POST ${path}: ${j.error.message}`);
  return j;
}

// připnuté posty (IG_MEDIA_IDS) + nejnovější posty; připnutý Reel by jinak časem vypadl z „posledních 5“
// Sledujeme VŠECHNY posty (až IG_SCAN, výchozí 100 nejnovějších), ale komentáře stahujeme jen tam, kde se od minula
// změnil počet komentářů (comments_count přijde se seznamem postů zadarmo) → pár dotazů na kolo i se stovkou postů.
// Připnuté (IG_MEDIA_IDS) a IG_RECENT nejnovějších se stahují vždy (pojistka: smazaný + nový komentář = stejný počet).
// Vrací [{ id, count }]; počet se uloží do state.mediaCounts až po zpracování postu (chyba = zkusí se znovu).
async function mediaToPoll(state) {
  const pinned = (process.env.IG_MEDIA_IDS || '').split(',').map((s) => s.trim()).filter(Boolean);
  const scan = Number(process.env.IG_SCAN || 100), recent = Number(process.env.IG_RECENT || 5);
  const known = (state.mediaCounts ||= {});
  const out = new Map(pinned.map((id) => [id, undefined]));
  let page = await ig(`${USER}/media`, { fields: 'id,comments_count', limit: Math.min(scan, 100) });
  let n = 0;
  for (;;) {
    for (const m of page.data || []) {
      if (n < recent || known[m.id] !== m.comments_count || out.has(m.id)) out.set(m.id, m.comments_count);
      n++;
    }
    if (n >= scan || !page.paging?.next) break;
    page = await ig(page.paging.next);
  }
  return [...out].map(([id, count]) => ({ id, count }));
}

// Komentáře i ODPOVĚDI pod nimi (hráči často píšou HEGEMONY jako odpověď pod cizí komentář).
// Komentáře našeho účtu se přeskakují: odpovědi bota obsahují hesla frakcí a bot by narukoval sám sebe.
// full = projít všechny stránky (změnil se počet komentářů: nová odpověď může být i pod starým komentářem).
let OWN = { id: USER, username: null };
const tankAddedIds = new Set(); // komentáře TANK, které se právě přijaly jako přihláška (pro větu v odpovědi na narukování)
const C_FIELDS = 'id,text,username,timestamp,from,like_count';
async function* comments(mediaId, seen, full = true) {
  const name = (c) => (c.username || c.from?.username || '').toLowerCase();
  const own = (c) => (c.from?.id && c.from.id === OWN.id) || (OWN.username && name(c) === OWN.username);
  const item = (c, parent = null) => ({ id: c.id, text: c.text, username: c.username || c.from?.username, userId: c.from?.id, timestamp: c.timestamp, likes: c.like_count ?? 0, mediaId, parentId: parent, replyTo: parent || c.id });
  let page = await ig(`${mediaId}/comments`, { fields: `${C_FIELDS},replies.limit(50){${C_FIELDS}}`, limit: 50 });
  for (;;) {
    let allSeen = true;
    for (const c of page.data || []) {
      if (!seen.has(c.id)) allSeen = false;
      if (!own(c)) yield item(c);
      let rp = c.replies;
      while (rp) {
        for (const x of rp.data || []) {
          if (!seen.has(x.id)) allSeen = false;
          if (!own(x)) yield item(x, c.id);
        }
        rp = rp.paging?.next ? await ig(rp.paging.next) : null;
      }
    }
    // komentáře chodí od nejnovějších: když je celá stránka známá a počet se nezměnil, dál nemá smysl
    if (!page.paging?.next || (allSeen && !full)) break;
    page = await ig(page.paging.next);
  }
}

// Firestore (převzetí vojáků přes Google) se používá až po zapnutí: variable FIRESTORE=1
async function firestore() {
  if (!process.env.FIREBASE_SERVICE_ACCOUNT || process.env.FIRESTORE !== '1') return null;
  const { initializeApp, cert } = await import('firebase-admin/app');
  const { getFirestore } = await import('firebase-admin/firestore');
  initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
  return getFirestore();
}

async function main() {
  if (!TOKEN || !USER) {
    console.log('IG_ACCESS_TOKEN / IG_USER_ID chybí: nic se nestahuje.');
    return;
  }
  const { theme, story } = loadTheme();
  const map = loadMap(theme);
  const state = loadState(theme);
  const inTank = (h) => state.soldiers.find((s) => s.handle === h)?.archetype === 'tanker'; // 28. 12.: tankista dostával na RAID / DEFEND odpověď pro pilota
  const seen = new Set(state.seenComments);
  // ruční zrušení běžícího hlasování (např. smazaný post): data/cancel-vote.json { "mediaId": "…" } (jednou, pak se soubor ignoruje)
  try {
    const cv = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'cancel-vote.json'), 'utf8'));
    if (state.vote && state.vote.mediaId === cv.mediaId) { console.log(`✖ hlasování ${cv.mediaId} zrušeno: ${state.vote.question}`); state.vote = null; }
  } catch { /* soubor není */ }
  // ruční příkazy (data/commands.json): { id, cmd: 'switchFaction', handle, faction }; každý se provede jednou (state.commandsDone)
  try {
    const cmds = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'commands.json'), 'utf8'));
    state.commandsDone ??= [];
    for (const c of cmds) {
      if (state.commandsDone.includes(c.id)) continue;
      if (c.cmd === 'rename') continue; // změna IG jména potřebuje Firestore, provede se níž
      if (c.cmd === 'claim') continue; // ruční převzetí potřebuje Firestore, provede se níž
      try { // chyba jednoho příkazu nesmí potichu zastavit ostatní (22. 11.)
      if (c.cmd === 'switchFaction') {
        const r = switchFaction(state, theme, map, c.handle, c.faction);
        console.log(r ? `⇄ @${r.handle}: ${r.from} → ${r.to}, ${r.unit}, ${r.sector}` : `⇄ příkaz ${c.id}: nic se nezměnilo`);
      }
      if (c.cmd === 'restorePilot') { // 9. 12. (uživatel): pilot nemění roli; sestřelenému, kterému stará pravidla vzala roli, se vrátí místo pilota
        console.log(`✈ pilot @${c.handle}: ${restorePilot(state, theme, c.handle, c.since ?? null) ? 'znovu pilotem' : 'nic se nezměnilo'}`);
      }
      if (c.cmd === 'raid') { // ruční přihláška na noční raid (24. 11.): Instagram hráčovy komentáře skrývá a API je nevrátí (jesus.gr9)
        const sol = state.soldiers.find((x) => x.handle === String(c.handle || '').toLowerCase().replace(/^@/, ''));
        console.log(`🗡 ruční raid @${c.handle}: ${sol ? joinRaid(state, sol) : 'voják nenalezen'}`);
      }
      if (c.cmd === 'enlist') { // ruční nábor (18. 11.): komentář, který bot nepoznal (např. před opravou překlepů); IG ID se doplní z dalšího komentáře hráče
        const r = applyComment(state, { id: `cmd-${c.id}`, userId: null, username: c.handle, text: c.text || theme.factions[c.faction].keyword, timestamp: new Date().toISOString() }, theme, story, map);
        console.log(r?.soldier ? `🪖 ruční nábor @${c.handle}: ${r.soldier.name}` : `🪖 příkaz ${c.id}: nenaverbováno (voják už existuje?)`);
      }
      if (c.cmd === 'inheritMedals') console.log(`🎗 dědičné medaile vráceny nástupcům: ${inheritMedals(state, theme)}`);
      if (c.cmd === 'convertReward') { // oprava odměny kóty (19. 11.: kanál = logistika, ne bombardování)
        const txt = convertReward(state, theme, c.id_obj, c.reward);
        if (txt && !c.noNews) state.news = [...(state.news || []), { day: state.day, kind: 'race', h: c.newsHead || 'Supplies, not guns', text: txt }];
        console.log(`🚚 odměna ${c.id_obj} → ${c.reward}: ${txt || 'nic'}`);
      }
      if (c.cmd === 'restoreRole') { // vrácení role vybrané hráčem, kterou nástupce ztratil (chyba do 20. 11.); jen na pokyn uživatele
        const x = state.soldiers.find((y) => y.handle === c.handle);
        const nm = theme.archetypes.find((a) => a.id === c.role)?.name.toLowerCase();
        if (x && nm && x.archetype !== c.role) {
          x.archetype = c.role; x.pendingRole = null; x.arc = null;
          addEntry(x, state.day, `${x.name} asked for the old family post and took up the work of a ${nm}. The sergeant remembered the name and signed it without a question.`);
        }
        console.log(`⇄ ${c.handle}: role ${x ? x.archetype : 'voják nenalezen'}`);
      }
      if (c.cmd === 'firstThousand') { // odznak First Thousand (20. 11.): 101.–1 000. narukovaní + zpráva do novin
        const n = awardFirstThousand(state, theme, story);
        if (n && c.newsText) state.news = [...(state.news || []), { day: state.day, kind: 'honour', h: c.newsHead || 'The First Thousand', text: c.newsText }];
        console.log(`🎖 First Thousand: ${n} vojáků`);
      }
      if (c.cmd === 'endSafer') { // konec „bezpečnějšího týdne“ po kótě (19. 11., uživatel): raceDanger od příštího tahu neplatí
        const v = (state.victories || []).find((x) => x.id === c.id_obj);
        if (v) v.to = Math.min(v.to, state.day);
        console.log(`🛡 bezpečnější týden ${c.id_obj} ukončen: ${v ? `to = ${v.to}` : 'kóta nenalezena'}`);
      }
      if (c.cmd === 'skipTransferWait') { // jednorázová výjimka na pokyn uživatele (13. 12., edheadl se spletl): čekající převelení se provede bez 7denní lhůty
        const x = state.soldiers.find((o) => o.handle === c.handle); if (x && x.pendingRole) x.heirRole = true;
        console.log(`⇄ výjimka z lhůty převelení @${c.handle}: ${x?.pendingRole || 'žádné čekající převelení'}`);
      }
      if (c.cmd === 'pals') { // 19. 12.: družstva hráčů, ruční příkaz k zkoušce: { cmd: 'pals', handle, run: 'create|Název|open' } (stejná slova jako palsCmd z webu, den se doplní)
        const o = palsRun(state, c.handle, `${c.run}:${state.day}`);
        console.log(`👥 pals ${o.op} @${c.handle}: ${o.ok ? 'ok' : o.reason}`);
        if (o.op === 'join' && o.ok) { const x = state.soldiers.find((q) => q.handle === c.handle), pl = state.pals?.list?.find((z) => z.members.includes(c.handle)); if (x && pl && pl.leader !== c.handle) console.log(`👥 přesun k veliteli @${c.handle} → @${pl.leader}: ${moveToPals(state, theme, loadMap(theme), x, pl.leader).reason}`); }
      }
      if (c.cmd === 'winterStart') { const w = winterStart(state, theme, c.end); console.log(`❄ zimní závod o zásoby spuštěn do ${c.end}: základ ${w.base}`); }
      if (c.cmd === 'worldTopic') { (state.worldQueue ||= []).push(c.topic); console.log(`📰 téma ze světa ve frontě: ${c.topic}`); }
      if (c.cmd === 'fixEntry' && c.find != null) { // (16. 12.: dvě varianty příkazu, find/replace tady, from/to níž; každá jen ta svá) oprava jednoho zápisu v deníku vojáka (jen na výslovný pokyn uživatele; výjimka z nedotknutelných deníků)
        const x = state.soldiers.find((y) => y.handle === c.handle);
        let n = 0;
        for (const r of x?.record || []) if (r[0] === c.day && r[1].includes(c.find)) { r[1] = r[1].replace(c.find, c.replace); n++; }
        console.log(`✎ deník @${c.handle} den ${c.day}: ${n}×`);
      }
      if (c.cmd === 'rewriteWorld') console.log(`📰 zpráva ze světa dne ${c.day} přepsána: ${rewriteWorld(state, theme, story, c.day, c.topic)}×`); // 29. 11. (uživatel): dnešní noviny s novými texty
      if (c.cmd === 'amendChronicle') { // oprava textu už vydaných novin (jen na výslovný pokyn uživatele; výjimka z nedotknutelné kroniky)
        const ch = (state.chronicle || []).find((x) => x.day === c.day);
        let n = 0;
        for (const b of ch?.blocks || []) if (b.text?.includes(c.find)) { b.text = b.text.replace(c.find, c.replace); n++; }
        console.log(`✎ noviny dne ${c.day} opraveny: ${n}×`);
      }
      if (c.cmd === 'build') { // ruční stavba (19. 11., uživatel: každé straně jednu nemocnici navíc); zpráva do příštích novin
        const txt = build(state, theme, c.faction, c.kind);
        if (txt && c.newsText !== '') state.news = [...(state.news || []), { day: state.day, kind: 'build', h: c.newsHead || 'New hospitals behind the line', text: c.newsText || `${txt}.` }];
        console.log(`🏗 stavba ${c.kind} pro stranu ${c.faction}: ${txt || 'nic (max nebo chybí podmínka)'}`);
      }
      if (c.cmd === 'undoPilots') console.log(`✈ los pilotů vrácen: ${undoPilots(state, theme, c)} rolí, nábor znovu otevřen (${Object.keys(state.pilotCall?.apps || {}).length} přihlášek)`);
      if (c.cmd === 'title') { const r = grantTitle(state, c.handle, c); console.log(r ? `🎖 titul @${r.handle}: ${r.title}` : `🎖 příkaz ${c.id}: voják nenalezen nebo titul už má`); }
      if (c.cmd === 'linkSupport') console.log(`🎗 @${c.handle} doplněn do poděkování v novinách: ${linkSupport(state, c.handle, c.day)}×`);
      if (c.cmd === 'rewriteNews') { // jednorázová oprava textu už vydané zprávy v kronice (výjimka na pokyn uživatele): { day, h, old, text }
        let n = 0; for (const e of state.chronicle || []) if (e.day === c.day) for (const b of e.blocks || []) if (b.h === c.h && typeof b.text === 'string' && b.text.includes(c.old)) { b.text = b.text.replace(c.old, c.text); n++; }
        console.log(`📰 oprava zprávy „${c.h}“: ${n}×`);
      }
      if (c.cmd === 'dropNews') { // jednorázové odstranění už vydané zprávy z kroniky (výjimka na pokyn uživatele): { day, h }
        let n = 0; for (const e of state.chronicle || []) if (e.day === c.day) { const k = (e.blocks || []).length; e.blocks = (e.blocks || []).filter((b) => b?.h !== c.h); n += k - e.blocks.length; }
        console.log(`📰 odstraněna zpráva „${c.h}“: ${n}×`);
      }
      if (c.cmd === 'openDig') { // DIG pod dalšími posty (reel-front26/27 neměly `dig: true`): { media: [...] }; jednou se znovu projdou už viděné komentáře s DIG
        const m = (state.mines || []).find((x) => x.status === 'digging' && x.dig);
        if (m) { const add = [].concat(c.media || []); m.dig.medias = [...new Set([...(m.dig.medias || []), ...add])]; m.dig.replay = [...new Set([...(m.dig.replay || []), ...add])]; }
        console.log(`⛏ DIG otevřen pod ${[].concat(c.media || []).join(', ')} (${m ? 'ok' : 'mina nenalezena'})`);
      }
      if (c.cmd === 'mineAt') { // jednorázový posun výbuchu miny (výjimka na pokyn uživatele): { mine, at }
        const m = (state.mines || []).find((x) => x.id === c.mine && x.status === 'digging'); if (m) m.at = c.at;
        console.log(`⛏ mina ${c.mine}: výbuch ve dni ${c.at} (${m ? 'ok' : 'nenalezena'})`);
      }
      if (c.cmd === 'awardCombatMedals') console.log(`🏅 bojové medaile přiděleny hned: ${awardCombatMedals(state, theme).length}`);
      if (c.cmd === 'fixWoundParts') { const r = fixWoundParts(state, story); console.log(`⌖ místa zranění ve starých zápisech opravena: ${r.entries} zápisů, ${r.soldiers} vojáků, ${r.marks} jizev`); } // 18. 12. (uživatel): zápisy uzdravení nesouhlasily s místem zásahu
      if (c.cmd === 'fixHead') { let n = 0; for (const e of state.chronicle || []) if (e.day === c.day) for (const b of e.blocks || []) if (b.h === c.old) { b.h = c.h; n++; } console.log(`📰 nadpis „${c.old}“ → „${c.h}“: ${n}×`); } // jednorázová oprava nadpisu už vydané zprávy (na pokyn uživatele)
      if (c.cmd === 'backfillMarks') console.log(`⌖ jizvy doplněny ze zápisů: ${backfillMarks(state)} vojákům`);
      if (c.cmd === 'backfillStruck') { const r = backfillStruck(state); console.log(`⌖ zásahy nepřátel doplněny: ${r.hits} u ${r.soldiers} vojáků`); }
      if (c.cmd === 'backfillKills') console.log(`⌖ zabití dřívějších generací dopočítána: ${backfillKills(state)} životů`);
      if (c.cmd === 'rewriteSupport') console.log(`🎗 přepis War Bonds @${c.handle}: ${rewriteSupport(state, theme, c.handle, c.old)} zápis(ů)`);
      if (c.cmd === 'fixEntry' && c.from != null) { const x = state.soldiers.find((o) => o.handle === c.handle); let n = 0; for (const r of x?.record || []) if (r[0] === c.day && typeof r[1] === 'string' && r[1].includes(c.from)) { r[1] = r[1].replace(c.from, c.to ?? '').trim(); n++; } console.log(`✎ oprava zápisu @${c.handle} den ${c.day}: ${n}`); } // jednorázově na pokyn uživatele (staré hlášky o odmítnutí v deníku)
      if (c.cmd === 'rewriteMine') { const f = JSON.parse(fs.readFileSync(c.file, 'utf8')); console.log(`💥 přepis zápisů obětí miny: ${rewriteMine(state, f.items, f.story)} zápisů`); }
      if (c.cmd === 'support') {
        const r = grantSupport(state, theme, c.handle);
        console.log(r ? `🎗 War Bonds: @${r.handle} (${r.name})` : `🎗 příkaz ${c.id}: voják nenalezen nebo medaili už má`);
      }
      if (c.cmd === 'star') {
        const r = grantStar(state, theme, c.handle);
        console.log(r ? `★ Officers' Mess: @${r.handle} (${r.name})` : `★ příkaz ${c.id}: voják nenalezen nebo hvězdu už má`);
      }
      if (c.cmd === 'frame') { // 16. 12.: rámeček patrona podle délky podpory; kind bonds|field|mess, tier 1–4 (1/3/6/12 měsíců; bonds jen 1), tier 0 = sundat
        const x = state.soldiers.find((o) => o.handle === String(c.handle || '').toLowerCase().replace(/^@/, ''));
        const ok = c.tier === 0 || (c.tier >= 1 && c.tier <= 4 && ['field', 'mess'].includes(c.kind)) || (c.tier === 1 && c.kind === 'bonds');
        if (x && ok && c.tier) x.frame = { k: c.kind, t: c.tier }; else if (x && ok) delete x.frame; // 28. 12.: dvě řady podle úrovně
        console.log(x && ok ? `🖼 rámeček @${x.handle}: ${c.kind || ''} ${c.tier}` : `🖼 příkaz ${c.id}: ${x ? 'chybí kind (bonds|field|mess) nebo platný tier' : 'voják nenalezen'}`);
      }
      if (c.cmd === 'dog') { // Trench Dog (nejvyšší úroveň Patreonu): pes u vojáka, jméno se vylosuje, plemeno náhodně nebo c.breed
        const r = grantDog(state, theme, story, c.handle, { breed: c.breed, name: c.name });
        console.log(r ? `🐕 pes pro @${r.handle}: ${r.dog.name} (${r.dog.breed})` : `🐕 příkaz ${c.id}: voják nenalezen nebo psa už má`);
      }
      if (c.cmd === 'news') { // zvláštní zpráva do příštích novin (uživatel)
        state.news ??= []; state.news.push({ day: state.day, kind: 'special', h: c.h, text: c.text });
        console.log(`📰 zpráva do novin: ${c.h}`);
      }
      if (c.cmd === 'newsEdit') { // oprava ještě nevydané zprávy (state.news, ne kronika ani deníky)
        let n = 0; for (const x of state.news || []) if (x.day >= state.day - 1 && typeof x.text === 'string' && x.text.includes(c.find)) { x.text = x.text.replaceAll(c.find, c.replace); n++; }
        console.log(`📰 oprava zprávy: ${n}×`);
      }
      if (c.cmd === 'newsDrop') { // vyřazení ještě nevydané zprávy (uživatel: nemá jít do novin)
        const before = (state.news || []).length; state.news = (state.news || []).filter((x) => !(x.h === c.h && x.day >= state.day - 1));
        console.log(`📰 vyřazeno ${before - state.news.length}× „${c.h}“`);
      }
      if (c.cmd === 'fillBeds') console.log(`🛏 volná lůžka obsazena z nosítek: ${fillBeds(state, theme)}`); // po dostavění nemocnice (26. 11., uživatel: lůžka volná, ranění na zemi)
      if (c.cmd === 'endGun') { // konec těžkého děla po dnešní palbě (26. 11., uživatel: odměna nemá platit donekonečna): dnešní tah ještě vystřelí, pak se stáhne
        const g = (state.guns || []).find((x) => x.id === c.id_gun);
        if (g) g.until = state.day + 1;
        console.log(`🔫 dělo ${c.id_gun}: naposledy střílí v tahu dne ${g ? g.until : '?'}`);
      }
      if (c.cmd === 'setLogTo') { // konec lepších zásob z kóty (interní, v novinách se nehlásí)
        const v = (state.victories || []).find((x) => x.id === c.id_victory);
        if (v && v.logTo != null) { v.logTo = c.to; console.log(`📦 zásoby ${v.id} do dne ${c.to}`); }
      }
      if (c.cmd === 'renameDog') { // patron si vybral jméno psa
        const r = renameDog(state, theme, story, c.handle, c.name);
        console.log(r ? `🐕 pes @${r.handle}: ${r.old} → ${r.name}` : `🐕 příkaz ${c.id}: voják bez psa nebo stejné jméno`);
      }
      if (c.cmd === 'lapse') { // konec podpory: hvězda pryč, stužka a deník zůstanou, pes uteče, puška do zbrojnice (vrátí je příkaz dog)
        const r = endSupport(state, theme, story, c.handle);
        console.log(r ? `👋 konec podpory @${r.handle}: ${Object.entries(r.had).filter(([, v]) => v).map(([k]) => k).join(', ')}` : `👋 příkaz ${c.id}: nic k odebrání`);
      }
      if (c.cmd === 'undog') {
        const r = revokeDog(state, c.handle);
        console.log(r ? `🐕 pes odebrán: @${r.handle}` : `🐕 příkaz ${c.id}: nic k odebrání`);
      }
      if (c.cmd === 'unstar') {
        const r = revokeStar(state, theme, c.handle);
        console.log(r ? `★ hvězda odebrána: @${r.handle}` : `★ příkaz ${c.id}: nic k odebrání`);
      }
      } catch (e) { console.warn(`⚠ příkaz ${c.id} selhal: ${e.message}`); }
      state.commandsDone.push(c.id);
    }
  } catch (e) { if (e.code !== 'ENOENT') console.warn(`⚠ data/commands.json: ${e.message}`); }
  const db = await firestore();
  let enlisted = 0, claimed = 0;
  // ruční převzetí (22. 11.): hráč poslal kód mnohokrát, ale Instagram jeho komentáře skryl (API je nevrátí).
  // { id, cmd: 'claim', handle, code }: stejné ověření jako komentář (kód v claims patří tomuto handle a čeká), pak voják převzatý.
  if (db && !process.env.DRY_RUN) try {
    const cmds = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'commands.json'), 'utf8'));
    for (const c of cmds.filter((c) => c.cmd === 'claim' && !state.commandsDone.includes(c.id))) {
      try {
        const handle = String(c.handle || '').toLowerCase().replace(/^@/, '');
        const s = state.soldiers.find((x) => x.handle === handle);
        const q = await db.collection('claims').where('code', '==', String(c.code || '').toUpperCase()).limit(1).get();
        const doc = q.docs[0];
        const valid = doc && doc.get('handle') === handle && ['pending', 'done'].includes(doc.get('status'));
        if (!s) console.log(`✗ ruční claim @${handle}: voják nenalezen`);
        else if (s.claimed) console.log(`✓ ruční claim @${handle}: už převzatý`);
        else if (!valid) console.log(`✗ ruční claim @${handle}: kód ${c.code} neplatný (${doc ? `patří @${doc.get('handle')}, ${doc.get('status')}` : 'nenalezen'})`);
        else {
          s.claimed = true;
          s.ownerUid = doc.get('uid');
          if (doc.get('status') !== 'done') await doc.ref.update({ status: 'done', verifiedAt: new Date() });
          claimed++;
          console.log(`✓ ruční claim @${handle}: ${s.name}`);
        }
      } catch (e) { console.warn(`⚠ ruční claim ${c.id} selhal: ${e.message}`); continue; } // chyba Firestore: zkusí se příště
      state.commandsDone.push(c.id);
    }
  } catch (e) { if (e.code !== 'ENOENT') console.warn(`⚠ ruční claim: ${e.message}`); }

  // změna IG jména (28. 12.): { id, cmd: 'rename', handle: staré, to: nové }; nejdřív účet na webu (claims/{uid}), pak stav; bez Firestore se zkusí příště
  if (db && !process.env.DRY_RUN) try {
    const cmds = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'commands.json'), 'utf8'));
    for (const c of cmds.filter((c) => c.cmd === 'rename' && !state.commandsDone.includes(c.id))) {
      try {
        const from = cleanHandle(c.handle), to = cleanHandle(c.to), s = state.soldiers.find((x) => x.handle === from), free = !state.soldiers.some((x) => x.handle === to);
        if (s?.ownerUid && free) { const ref = db.collection('claims').doc(s.ownerUid), doc = await ref.get(); if (doc.exists && doc.get('handle') === from) await ref.update({ handle: to }); }
        const r = renameHandle(state, from, to);
        console.log(r.ok ? `✎ @${from} → @${to} (${r.soldier.name}, ${r.places} míst)` : `✎ příkaz ${c.id}: ${r.reason}`);
      } catch (e) { console.warn(`⚠ rename ${c.id} selhal: ${e.message}`); continue; }
      state.commandsDone.push(c.id);
    }
  } catch (e) { if (e.code !== 'ENOENT') console.warn(`⚠ rename: ${e.message}`); }

  try {
    const prof = await ig(USER, { fields: 'followers_count,username' });
    OWN = { id: USER, username: prof.username?.toLowerCase() || null };
    state.followers = prof.followers_count ?? state.followers;
  } catch (e) {
    console.warn(e.message);
  }

  const posts = await mediaToPoll(state);
  console.log(`posty ke kontrole: ${posts.length}`);
  // hlasy fronty: delší komentáře pod hlasováním (proč chtějí nemocnici…) a pod dopisovým postem do data/voices.json, pro reely a výběr nejlepších
  const VOICES = path.join(ROOT, 'data', 'voices.json');
  const voices = fs.existsSync(VOICES) ? JSON.parse(fs.readFileSync(VOICES, 'utf8')) : {};
  voices.posts ??= {};
  // + posty z fronty s `voices: true` (např. „Letters from the front“: dopisy domů do komentářů)
  const queue = JSON.parse(fs.readFileSync(path.join(ROOT, 'marketing', 'queue.json'), 'utf8'));
  const letterMedia = (queue.items || []).filter((i) => i.voices && i.published?.id).map((i) => i.published.id);
  const councilMedia = (queue.items || []).filter((i) => i.council && i.published?.id).map((i) => i.published.id); // „Rada fronty“: nápady hráčů, vyhrává nejvíc lajků (tools/council.mjs)
  const voteMedia = new Set([state.vote?.mediaId, ...(state.events || []).filter((e) => e.perFaction && e.day >= state.day - 2).map((e) => e.mediaId), ...letterMedia].filter(Boolean));
  for (const mid of voteMedia) if (!posts.some((p) => p.id === mid)) posts.push({ id: mid, count: undefined }); // hlasování projít vždy
  if (state.shells?.mediaId && !posts.some((p) => p.id === state.shells.mediaId)) posts.push({ id: state.shells.mediaId, count: undefined }); // souboj komentářů projít vždy
  if (state.pilotCall?.mediaId && !posts.some((p) => p.id === state.pilotCall.mediaId)) posts.push({ id: state.pilotCall.mediaId, count: undefined }); // nábor pilotů projít vždy
  if (state.tankCall?.mediaId && !posts.some((p) => p.id === state.tankCall.mediaId)) posts.push({ id: state.tankCall.mediaId, count: undefined }); // nábor tankistů projít vždy
  for (const id of state.truceCall?.medias || []) if (!posts.some((p) => p.id === id)) posts.push({ id, count: undefined }); // výzva CHRISTMAS: i trial reel, který v seznamu postů chybí
  let shellsAdded = 0, pilotApps = 0, tankApps = 0;
  // hesla všech hlasování (běžící, nedávná i čekající ve frontě), ne napevno v kódu
  const voiceKws = [...new Set([...(state.vote?.options || []), ...(queue.items || []).flatMap((i) => i.vote?.options || [])].map((o) => o.kw))];
  let voicesDirty = false;
  const keepVoice = (c, mid) => {
    const text = (c.text || '').trim();
    const list = (voices.posts[mid] ??= []);
    const old = list.find((v) => v.id === c.id);
    if (old) { if (c.likes != null && old.likes !== c.likes) { old.likes = c.likes; voicesDirty = true; } return; } // počty lajků se obnovují při každém průchodu
    if (text.split(/\s+/).length < (councilMedia.includes(mid) ? 2 : 6)) return; // jen heslo nebo pár slov: to není zdůvodnění (v radě fronty stačí nápad o dvou slovech)
    const s = state.soldiers.find((x) => x.id === c.userId) || state.soldiers.find((x) => x.handle === (c.username || '').toLowerCase());
    const kw = voiceKws.find((k) => new RegExp(`\\b${k.replace(/S$/, '')}S?\\b`).test(text.toUpperCase())) || null;
    list.push({ id: c.id, handle: c.username, faction: s?.faction ?? null, kw, text: text.slice(0, 800), at: c.timestamp, likes: c.likes ?? 0, reply: !!c.parentId });
    voicesDirty = true;
  };
  for (const { id: mid, count } of posts) {
    const fullVote = voteMedia.has(mid) && !voices.scanned?.[mid]; // první průchod hlasováním: projít i už viděné komentáře
    // běžící hlasování: jednou projít i už zpracované komentáře (hlasy napsané před otevřením nebo jiným tvarem hesla)
    const recount = state.vote?.mediaId === mid && state.vote.perFaction && state.vote.recounted !== 1;
    const digReplay = (state.mines || []).some((m) => m.dig?.replay?.includes(mid));
    const changed = count === undefined || state.mediaCounts?.[mid] !== count || fullVote || recount || digReplay;
    for await (const c of comments(mid, seen, changed)) {
      if (voteMedia.has(mid)) keepVoice(c, mid);
      if (letterMedia.includes(mid)) c.letter = true;
      if (recount && seen.has(c.id)) { const lv = lateVote(state, c); if (lv) console.log(`☑ dodatečný hlas @${lv.handle}: ${lv.kw}`); }
      // náborový komentář starších vojáků (před uložením s.reply): pod něj bot odpoví při smrti
      if (seen.has(c.id) && c.userId) {
        const own = state.soldiers.find((s) => s.id === c.userId);
        if (own && !own.reply && parseComment(c.text, theme)?.type === 'enlist') own.reply = c.replyTo || c.id;
      }
      if (digReplay && seen.has(c.id) && digCall(state, theme, c)) { const k = state.seenComments.indexOf(c.id); if (k >= 0) state.seenComments.splice(k, 1); }
      const res = applyComment(state, c, theme, story, map);
      // souboj komentářů (engine/shells.js): každý komentář vojáka pod postem = granát pro jeho stranu (i nováčka, který tím narukoval); bot na granáty neodpovídá
      if (state.shells?.mediaId === mid) {
        const sol = state.soldiers.find((x) => x.id === c.userId) || state.soldiers.find((x) => x.handle === (c.username || '').toLowerCase());
        if (sol && addShell(state, { commentId: c.id, userId: c.userId, handle: sol.handle, faction: sol.faction })) shellsAdded++;
      }
      // nábor pilotů (engine/pilots.js): komentář PILOT vojáka pod náborovým příspěvkem = přihláška; bot neodpovídá, losuje se ranními novinami
      if (state.pilotCall?.mediaId === mid) {
        const sol = state.soldiers.find((x) => x.id === c.userId) || state.soldiers.find((x) => x.handle === (c.username || '').toLowerCase());
        if (sol && addPilotApp(state, { commentId: c.id, userId: c.userId, handle: sol.handle, faction: sol.faction, text: c.text })) pilotApps++;
      }
      // nábor tankistů (engine/tank.js, NÁVRH): komentář TANK pod náborovým příspěvkem = přihláška; los v ranních novinách, noví hráči mají přednost
      if (state.tankCall?.mediaId === mid) {
        const sol = state.soldiers.find((x) => x.id === c.userId) || state.soldiers.find((x) => x.handle === (c.username || '').toLowerCase());
        const added = sol && addTankApp(state, { commentId: c.id, userId: c.userId, handle: sol.handle, faction: sol.faction, text: c.text, theme, story });
        if (added) { tankApps++; tankAddedIds.add(c.id); }
        // odpověď (16. 12., uživatel: bot pod výzvou mlčel): přihláška přijata / nejdřív narukovat; nováček s HEGEMONY TANK dostane větu v odpovědi na narukování
        if (/\btanks?\b/i.test(c.text || '') && process.env.IG_REPLY === '1' && !process.env.DRY_RUN && res?.type !== 'enlist') {
          const text = added ? `@${c.username} Tank application received. Crews are drawn at the morning edition (13:00 UTC). If you are picked, your diary writes it down.`
            : !sol ? `@${c.username} Only soldiers can apply for a tank. Comment HEGEMONY or CONCORD (with TANK) to enlist and apply at once.` : null;
          if (text) await replyOnce(c, text, `tank:${c.id}`).catch((e) => console.warn(e.message));
        }
      }
      if (!res) continue;
      // přihláška na výpravu (heslo místa v komentáři), i u nováčka, který tím zároveň narukoval
      const raid = res.type === 'volunteer' ? res : res.raid;
      if (raid) {
        const s = res.soldier;
        console.log(`⚑ výprava @${s.handle}: ${raid.reason}`);
        const text = raidReply(state, theme, s, raid.reason);
        if (text && process.env.IG_REPLY === '1' && !process.env.DRY_RUN && res.type === 'volunteer') {
          await replyOnce(c, text).catch((e) => console.warn(e.message));
        }
      }
      if (res.type === 'gas') {
        console.log(`☣ maska @${res.handle}: ${res.reason}`);
        const text = {
          ok: state.gas?.open?.opts?.from != null
            ? `@${res.handle}, MASK ON. Keep it on, breathe slowly, and tell your friends. The wind turns in the next Trench Gazette (13:00 UTC).`
            : `@${res.handle}, MASK ON. Keep it on, breathe slowly, and tell your friends. The cloud rolls over both lines in the next Trench Gazette (13:00 UTC).`,
          valve: `@${res.handle}, you're with the sappers at the cylinders tonight. Every VALVE makes the cloud wider. The wind turns in the next Trench Gazette (13:00 UTC).`,
          upwind: `@${res.handle}, your side is upwind, the gas won't reach your trench. Your job tonight is VALVE: go to the cylinders with the sappers.`,
          wrongSide: `@${res.handle}, the gas is coming at YOUR trench. Comment MASK and put yours on.`,
          already: null,
          notEnlisted: state.gas?.open?.opts?.from != null
            ? `@${res.handle}, you need a soldier first. Comment ${theme.factions[1 - state.gas.open.opts.from].keyword} MASK to enlist with your mask on, or ${theme.factions[state.gas.open.opts.from].keyword} VALVE to enlist and join the sappers.`
            : `@${res.handle}, you need a soldier first. Comment ${theme.factions.map((f) => f.keyword).join(' or ')} together with MASK and you'll enlist with your mask on.`,
          fallen: null, captured: null, closed: null,
        }[res.reason];
        if (text && process.env.IG_REPLY === '1' && !process.env.DRY_RUN) await replyOnce(c, text).catch((e) => console.warn(e.message));
      }
      if (res.type === 'dig') {
        console.log(`⛏ dig @${res.handle}: ${res.reason}`);
        const text = {
          ok: `@${res.handle}, your pick is on the list. Sappers dig, the tunnel grows. Results in the Trench Gazette at 13:00 UTC.`,
          notEnlisted: `@${res.handle}, you need a soldier first, and only sappers dig. Comment ${theme.factions.map((f) => f.keyword).join(' or ')} sapper to enlist as one, then DIG again.`,
          notSapper: `@${res.handle}, only sappers dig. Your soldier's job is on the card. Ask for a role change on the website.`,
          wounded: `@${res.handle}, your soldier is wounded and stays with the medics. Only fit sappers dig.`,
          fallen: null, captured: null, closed: null, already: null,
        }[res.reason];
        if (text && process.env.IG_REPLY === '1' && !process.env.DRY_RUN) await replyOnce(c, text).catch((e) => console.warn(e.message));
      }
      if (res.type === 'nightRaid') {
        console.log(`🗡 raid @${res.handle}: ${res.reason}`);
        const text = {
          ok: `@${res.handle}, you're on the raid list tonight. Black your face, leave your letters behind, follow the sergeant. Results in the Trench Gazette at 13:00 UTC.`,
          notEnlisted: `@${res.handle}, you need a soldier first. Comment ${theme.factions.map((f) => f.keyword).join(' or ')} to enlist, then RAID again.`,
          defendSide: `@${res.handle}, tonight your side holds the trench. Comment DEFEND to take a post on the parapet.`,
          wounded: `@${res.handle}, your soldier is wounded and stays with the medics tonight. Only fit men go over.`,
          left: `@${res.handle}, understood. Your soldier is off the raid list and stays in the trench tonight.`,
          notIn: null,
          pilot: `@${res.handle}, pilots fly, they don't crawl. Your plane needs you tomorrow.`,
          tankOk: `@${res.handle}, your tank goes out with the raiders tonight. It stays in the park tomorrow while the crew sleeps. Results in the Trench Gazette at 13:00 UTC.`,
          tankTaken: `@${res.handle}, another tank of your side is already going tonight. Only one can go with a raid.`,
          tankCrew: `@${res.handle}, only the commander can take the tank on a raid. Tell your commander to comment TANK here.`,
          tankDown: `@${res.handle}, your tank is not ready to roll tonight. Wait for the mechanics.`,
          tankAlready: null,
          tankNone: `@${res.handle}, only tank commanders can bring a tank. Comment RAID and your soldier goes on foot.`,
          fallen: null, already: null, closed: null, captured: null,
        }[res.reason];
        if (text && process.env.IG_REPLY === '1' && !process.env.DRY_RUN) await replyOnce(c, text).catch((e) => console.warn(e.message));
      }
      if (res.type === 'defend') {
        console.log(`🛡 defend @${res.handle}: ${res.reason}`);
        const text = {
          ok: `@${res.handle}, you're on the trench tonight. Keep the shovel by the parapet, the raiders come before dawn. Results in the Trench Gazette at 13:00 UTC.`,
          notEnlisted: `@${res.handle}, you need a soldier first. Comment ${theme.factions.map((f) => f.keyword).join(' or ')} to enlist, then DEFEND again.`,
          attackerSide: `@${res.handle}, your side is the one going over tonight. Comment RAID to join the raiders.`,
          wounded: `@${res.handle}, your soldier is wounded and stays with the medics tonight. Only fit men hold the trench.`,
          pilot: inTank(res.handle) ? `@${res.handle}, tank crews stay with their tank. The men in the trench will hold it tonight.` : `@${res.handle}, pilots fly, they don't hold trenches. Your plane needs you tomorrow.`,
          fallen: null, already: null, closed: null, captured: null,
        }[res.reason];
        if (text && process.env.IG_REPLY === '1' && !process.env.DRY_RUN) await replyOnce(c, text).catch((e) => console.warn(e.message));
      }
      if (res.type === 'truce') {
        console.log(`🕯 příměří @${res.handle}: ${res.reason}`);
        const link = `Find your soldier at mudandiron.app in about ten minutes.`;
        const text = {
          ok: `@${res.handle}, ${res.soldier.name} put the rifle down and climbed out of the trench. Nobody is shooting. ${link}`,
          returned: `@${res.handle}, ${res.soldier.name} is back from the missing list and just climbed out of the trench. Nobody is shooting. ${link}`,
          early: `@${res.handle}, ${res.soldier.name} is on the list. When the guns go quiet, your soldier climbs out of the trench. Watch it at mudandiron.app.`,
          notEnlisted: `@${res.handle}, you need a soldier first. Comment ${theme.factions.map((f) => f.keyword).join(' or ')} CHRISTMAS and your soldier enlists and climbs out right away.`,
          wounded: `@${res.handle}, your soldier is on the list but still with the medics. As soon as they let your soldier go, out of the trench it is, if the guns are still quiet.`,
          fallen: `@${res.handle}, your soldier has fallen. The next of the family can climb out once they arrive. Comment CHRISTMAS again then.`,
          closed: `@${res.handle}, the truce is over. Everyone is back in the trench.`,
          already: null, captured: null,
        }[res.reason];
        if (text && process.env.IG_REPLY === '1' && !process.env.DRY_RUN) await replyOnce(c, text).catch((e) => console.warn(e.message));
      }
      if (res.type === 'wiring') {
        console.log(`⛓ wiring party @${res.handle}: ${res.reason}`);
        const text = {
          returned: `@${res.handle}, ${res.soldier.name} just walked back into the trench and is on the wiring party tonight. Keep your head down when the flares go up. Results in the Trench Gazette at 13:00 UTC.`,
          ok: `@${res.handle}, you're on the wiring party tonight. Keep your head down when the flares go up. Results in the Trench Gazette at 13:00 UTC.`,
          notEnlisted: `@${res.handle}, you need a soldier first. Comment ${theme.factions.map((f) => f.keyword).join(' or ')} to enlist, then WIRE again.`,
          wounded: `@${res.handle}, your soldier is badly wounded and stays with the medics tonight.`,
          fallen: null, already: null, closed: null, captured: null,
        }[res.reason];
        if (text && process.env.IG_REPLY === '1' && !process.env.DRY_RUN) await replyOnce(c, text).catch((e) => console.warn(e.message));
      }
      if (res.type === 'role' || res.roleWish) {
        const w = res.type === 'role' ? res : res.roleWish;
        console.log(`⚒ role @${res.soldier.handle} → ${w.role}: ${w.reason}`);
        const text = res.type === 'role' && roleReply(theme, res.soldier, w.role, w.reason);
        if (text && process.env.IG_REPLY === '1' && !process.env.DRY_RUN) await replyOnce(c, text).catch((e) => console.warn(e.message));
      }
      // hlas frakce (hlasování po vítězství v závodě): potvrzení pod komentář
      if (res.type === 'vote' && (res.faction != null || res.reason === 'notEnlisted')) {
        console.log(`☑ hlas @${res.handle}: ${res.kw}${res.reason ? ` (${res.reason})` : ` za ${theme.factions[res.faction].name}`}`);
        const side = res.faction != null && theme.factions[res.faction].name;
        const text = res.reason === 'otherSide'
          ? `@${res.handle} ${res.kw} is an order of the other side. Your side chooses: ${res.options.join(', ')}. Comment one of those.`
          : res.reason === 'notEnlisted'
          ? `@${res.handle} Only soldiers vote on orders. Comment ${theme.factions.map((f) => f.keyword).join(' or ')} together with ${res.kw} and you'll enlist and vote at once.`
          : `@${res.handle} Vote counted: ${res.kw} for ${side}. Orders are read out in the next Trench Gazette (13:00 UTC). Your last comment counts.`;
        if (process.env.IG_REPLY === '1' && !process.env.DRY_RUN) await replyOnce(c, text).catch((e) => console.warn(e.message));
      }
      if (res.type === 'enlist') {
        enlisted++;
        if (res.vote) console.log(`☑ hlas @${res.soldier.handle}: ${res.vote.kw} (při narukování)`);
        console.log(`+ @${res.soldier.handle} → ${theme.factions[res.soldier.faction].name}, ${res.soldier.sector}`);
        if (res.victory) console.log(`★ ${theme.factions[res.victory.faction].name} dobyli ${res.victory.name} (rozhodl @${res.victory.hero})`);
        if (process.env.IG_REPLY === '1' && !process.env.DRY_RUN && theme.replies) {
          const s = res.soldier;
          const pool = theme.replies[theme.factions[s.faction].id] || theme.replies.any;
          let text = pool[Math.floor(Math.random() * pool.length)].replace('{handle}', s.handle).replace('{sector}', s.sector).replace('{rank}', theme.ranks[s.rank]);
          const rw = res.roleWish;
          const role = theme.archetypes.find((a) => a.id === s.archetype).name;
          const extra = rw?.reason === 'granted' || rw?.reason === 'same' ? ` Role: ${role}, as you asked.` : rw?.reason === 'officer' ? ` Lieutenants aren't requested, the front chooses them, so you start as ${role}.` : '';
          text += extra;
          if (res.truce === 'ok') text += ' Nobody is shooting today, and your soldier already climbed out to meet the other side.';
          if (res.truce === 'early') text += ' When the guns go quiet, your soldier climbs out to meet the other side.';
          if (res.vote) text += ` Your vote for ${res.vote.kw} is counted.`;
          if (tankAddedIds.has(c.id)) text += ' Your tank application is in too.';
          // selže-li odeslání (limit IG, výpadek), komentář je už „viděný“ a voják narukoval: odpověď se zkusí znovu v dalších kolech
          await replyOnce(c, text).catch((e) => { console.warn(e.message); s.replyPending = { to: c.replyTo || c.id, text, tries: 1, day: state.day }; });
        }
        if (process.env.IG_SEND_DM === '1' && !process.env.DRY_RUN) {
          const s = res.soldier;
          const text = theme.dm.enlisted
            .replace('{rank}', theme.ranks[s.rank])
            .replace('{handle}', s.handle)
            .replace('{unit}', s.unit)
            .replace('{sector}', s.sector)
            .replace('{url}', `${process.env.SITE_URL || ''}/?s=${encodeURIComponent(s.handle)}`);
          await igPost(`${USER}/messages`, { recipient: { comment_id: c.id }, message: { text } }).catch((e) => console.warn(e.message));
        }
      } else if (res.type === 'claimLink') {
        // místo kódu ENLIST-XXXX vložil odkaz ?claim=1 (prohlížeč v Instagramu zkopíruje odkaz pro otevření v Safari/Chrome)
        console.log(`✗ claim @${res.handle}: odkaz místo kódu`);
        if (process.env.IG_REPLY === '1' && !process.env.DRY_RUN) {
          await replyOnce(c, `@${res.handle}, that's the link, not the code. Open it in Safari or Chrome, sign in with Google, tap Claim on your card, then comment the ENLIST code it shows (like ENLIST-AB12).`).catch((e) => console.warn(e.message));
        }
      } else if (res.type === 'claim' && db && !res.soldier) {
        // kód od někoho, kdo ještě nenarukoval
        console.log(`✗ claim @${res.handle}: nenarukovaný`);
        if (process.env.IG_REPLY === '1' && !process.env.DRY_RUN) {
          await replyOnce(c, `@${res.handle}, you need a soldier first. Comment ${theme.factions.map((f) => f.keyword).join(' or ')} to enlist, then send your claim code again.`).catch((e) => console.warn(e.message));
        }
      } else if (res.type === 'claim' && db && res.soldier) {
        // i už potvrzené (status done): opakované kolo smyčky musí převzetí zapsat znovu
        const q = await db.collection('claims').where('code', '==', res.code).limit(1).get();
        const doc = q.docs[0];
        const valid = doc && doc.get('handle') === res.handle && ['pending', 'done'].includes(doc.get('status'));
        if (!valid && !res.soldier.claimed) {
          // starý (přepsaný) kód nebo kód z cizí karty
          console.log(`✗ claim @${res.handle}: neplatný kód ${res.code}`);
          if (process.env.IG_REPLY === '1' && !process.env.DRY_RUN) {
            await replyOnce(c, `@${res.handle}, that code isn't valid. Open your own soldier's card (link in bio), tap claim and comment the code shown there.`).catch((e) => console.warn(e.message));
          }
        }
        if (valid && !res.soldier.claimed) {
          res.soldier.claimed = true;
          res.soldier.ownerUid = doc.get('uid');
          if (doc.get('status') !== 'done') await doc.ref.update({ status: 'done', verifiedAt: new Date() });
          claimed++;
          console.log(`✓ claim @${res.handle}`);
          if (process.env.IG_REPLY === '1' && !process.env.DRY_RUN) {
            await replyOnce(c, `✓ @${res.handle}, ${res.soldier.name} is now yours. Your claim is confirmed, soldier. Open your card on the front (link in bio) to request a transfer to another role.`).catch((e) => console.warn(e.message));
          }
        }
      }
    }
    // post zpracován: zapamatovat počet komentářů (příště se stáhne jen při změně)
    if (count !== undefined) state.mediaCounts[mid] = count;
    for (const m of state.mines || []) if (m.dig?.replay?.includes(mid)) m.dig.replay = m.dig.replay.filter((x) => x !== mid); // DIG zpětně projit jen jednou
  }

  // opakování odpovědí novým rekrutům, které se napoprvé nepodařilo odeslat (max. 12 pokusů, jen 2 dny)
  if (process.env.IG_REPLY === '1' && !process.env.DRY_RUN) {
    for (const s of state.soldiers) {
      const p = s.replyPending;
      if (!p) continue;
      if (p.tries >= 12 || state.day - p.day > 2) { delete s.replyPending; continue; }
      try {
        await replyOnce({ id: p.to, replyTo: p.to }, p.text, `pending:${s.id}`);
        console.log(`↻ odpověď odeslána dodatečně @${s.handle}`);
        delete s.replyPending;
      } catch (e) { console.warn(e.message); p.tries++; }
    }
  }

  // oznámení o smrti: odpověď pod náborový komentář hráče („tvůj voják padl, nastoupil …“). Jen s IG_DEATH_NOTICE=1.
  if (state.notices?.length && process.env.IG_REPLY === '1' && process.env.IG_DEATH_NOTICE === '1' && !process.env.DRY_RUN) {
    const left = [];
    for (const n of state.notices) {
      const s = state.soldiers.find((x) => x.handle === n.handle);
      if (n.kind !== 'death' || !s?.reply || state.day - n.day > 2) continue; // bez náborového komentáře není kam odpovědět; stará oznámení se neposílají
      try {
        await replyOnce({ id: s.reply, replyTo: s.reply }, deathReply(n, theme, process.env.SITE_URL), `death:${n.handle}:${n.gen}`);
        console.log(`✝ oznámení @${n.handle}: ${n.prev} → ${n.heir}`);
      } catch (e) {
        console.warn(e.message);
        if ((n.tries = (n.tries || 0) + 1) < 3) left.push(n);
      }
    }
    state.notices = left;
  } else if (state.notices?.length > 200) state.notices = state.notices.slice(-200);

  // jednorázově: přání rolí ze starších (už zpracovaných) komentářů, od nejstarších; první přání platí
  // verze 2 = znovu s volnějším pravidlem (bez slov „want/be“); už přidělené role se nemění, odpovědi se neopakují
  if ((state.roleBackfillV || 0) < 3) try {
    const all = [];
    let page = await ig(`${USER}/media`, { fields: 'id', limit: 100 });
    for (;;) {
      for (const m of page.data || []) for await (const c of comments(m.id, new Set())) if (seen.has(c.id)) all.push(c);
      if (!page.paging?.next) break;
      page = await ig(page.paging.next);
    }
    all.sort((a, b) => String(a.timestamp).localeCompare(String(b.timestamp)));
    let granted = 0;
    for (const c of all) {
      const role = parseRole(c.text, theme);
      const s = role && findOwnSoldier(state, c.userId, (c.username || '').toLowerCase());
      if (!s || s === TAKEN) continue;
      const reason = wishRole(state, s, role, theme, story);
      // v3: i těm, kterým role padla v minulém průchodu a odpověď se kvůli chybě klíče neposlala
      if (reason !== 'granted' && !(reason === 'same' && s.roleWish === role)) continue;
      granted++;
      console.log(`⚒ role (zpětně) @${s.handle} → ${role}`);
      if (process.env.IG_REPLY === '1' && !process.env.DRY_RUN) await replyOnce(c, roleReply(theme, s, role, 'granted'), `${c.id}:role`).catch((e) => console.warn(e.message));
    }
    console.log(`přání rolí zpětně: ${all.length} komentářů, splněno ${granted}`);
    state.roleBackfill = new Date().toISOString();
    state.roleBackfillV = 3;
  } catch (e) {
    console.warn('role backfill:', e.message);
  }

  // úpravy karet od převzatých hráčů (bio, zájmena, převelení) z Firestore
  if (db) try {
    const owners = new Map(state.soldiers.filter((s) => s.ownerUid).map((s) => [s.ownerUid, s]));
    const since = new Date(state.profilesSyncedAt || 0);
    const readAt = Date.now() - 180e3; // 22. 12.: další čtení začne 3 min před tímto dotazem; dřív se bral čas PO zpracování a zápis odeslaný mezitím se tiše ztratil (vše níž se vyřídí jen jednou)
    const snap = await db.collection('profiles').where('updatedAt', '>', since).get();
    for (const d of snap.docs) try { // chyba u jednoho hráče nesmí zastavit ostatní
      const s = owners.get(d.id);
      if (!s) continue;
      const p = d.data();
      if (typeof p.bio === 'string') s.bio = p.bio.slice(0, 280);
      if (['he', 'she', 'they'].includes(p.pronoun)) s.pronoun = p.pronoun;
      // změna místa u kamaráda (7. 12.): „handle:den“, platí jen pro právě běžící den nebo včerejšek; jednou za 3 dny (engine)
      const moveKey = p.moveN ? `${p.moveTo}#${p.moveN}` : p.moveTo;
      if (typeof p.moveTo === 'string' && s.status !== 'fallen' && s.moveSeen !== moveKey) {
        const [fh, dS] = p.moveTo.split(':'), d = Number(dS);
        s.moveSeen = moveKey; // každá žádost se vyřídí jednou; výsledek (i odmítnutí) ukáže karta
        const r = d === state.day || d === state.day - 1 ? moveToFriend(state, theme, loadMap(theme), s, fh) : { ok: false, reason: 'late' };
        if (p.moveN) s.moveRes = { n: p.moveN, ok: !!r.ok, reason: r.reason, day: state.day };
        console.log(`👥 přesun k kamarádovi @${s.handle} → @${fh}: ${r.reason}`);
      }
      // žádost o roli se vyřídí jednou. 22. 12.: klíč je číslo žádosti (roleN); dřív čas změny profilu, takže každý dopis nebo postoj znovu poslal i starou žádost (i u nástupce)
      const roleKey = p.roleN ? `${p.role}#${p.roleN}` : p.role, roleOld = !p.roleN && String(s.roleSeen ?? '').split(/[|#]/)[0] === p.role;
      if (typeof p.role === 'string' && s.roleSeen !== roleKey && !roleOld) { s.roleSeen = roleKey; if (requestTransfer(state, s, p.role, theme)) console.log(`žádost o převelení @${s.handle} → ${p.role}`); }
      // dopis domů: platí jen den, který právě běží (den války při odeslání); engine ho uplatní v příštím tahu (-15 % zásahů)
      if (Number.isInteger(p.letterDay) && p.letterDay === state.day && s.status !== 'fallen') s.letter = p.letterDay;
      // svíčka na hřbitově (12. 12.): jen úcta, platí do dalšího vydání, bez vlivu na hru
      if (Number.isInteger(p.candleDay) && p.candleDay === state.day) s.candle = p.candleDay;
      // postoj na kartě (9. 12.): AIM / DIGIN / HELP / MEND / DRILL, NONE = bez postoje; platí do přepnutí (engine/stance.js)
      if (typeof p.stance === 'string' && /^(AIM|DIGIN|HELP|MEND|DRILL|NONE)$/.test(p.stance) && s.status !== 'fallen') s.stance = p.stance === 'NONE' ? null : p.stance.toLowerCase();
      // přihláška tlačítkem z webu (4. 12.): „RAID:26“ / „WIRE:26“ / „MASK:26“, platí jen pro právě otevřenou výzvu téhož dne
      if (typeof p.signup === 'string' && s.status !== 'fallen') {
        const [kind, dayS] = p.signup.split(':'), day = Number(dayS);
        const fresh = s.signupSeen !== p.signup && day >= state.day - 1; s.signupSeen = p.signup; // vysvětlení do deníku jen jednou za žádost
        const open = { RAID: state.raid?.open, WIRE: state.wiring?.open, MASK: state.gas?.open, PILOT: state.pilotCall ? { day: state.day } : null }[kind];
        if (kind === 'PILOT' && open && open.day === day) {
          const ok = addPilotApp(state, { commentId: `web-${s.id}-${day}`, userId: s.id, handle: s.handle, faction: s.faction, text: 'PILOT' });
          console.log(`🔘 přihláška (web) PILOT @${s.handle}: ${ok ? 'ok' : 'already'}`);
        } else if (open && open.day === day) {
          const r = kind === 'RAID' ? joinRaid(state, s) : kind === 'WIRE' ? joinWiring(state, s, theme) : joinGas(state, s);
          if (['wounded', 'captured', 'pilot', 'defendSide', 'wrongSide', 'upwind', 'tankTaken', 'tankCrew', 'tankDown'].includes(r)) s.signupRes = { k: p.signup, r }; else delete s.signupRes; // odmítnutí ukáže karta
          console.log(`🔘 přihláška (web) ${kind} @${s.handle}: ${r}`);
        }
      }
      // žádost o místo v tanku z karty (16. 12.): „ON:den“ / „OFF:den“, každá se vyřídí jednou (čekárna tankistů, engine/tank.js); do deníku nic
      if (typeof p.tankWish === 'string' && /^(ON|OFF):\d{1,5}$/.test(p.tankWish) && s.tankWishSeen !== p.tankWish && s.status !== 'fallen') {
        s.tankWishSeen = p.tankWish;
        console.log(`🛡 tank (web) @${s.handle} ${p.tankWish}: ${wishTank(state, s, p.tankWish.startsWith('ON'))}`);
      }
      // družstva hráčů z webu (19. 12., Pals, engine/pals.js): „op|…:den“, každý příkaz se vyřídí jednou (otisk v `s.palsSeen`); odpověď se nepíše, web po pár minutách ukáže výsledek z veřejných dat
      const pals = (cmd, n) => {
        const r = palsRun(state, s.handle, cmd);
        s.palsRes = { op: r.op, ok: !!r.ok, ...(r.ok ? {} : { reason: r.reason, ...(r.days != null ? { days: r.days } : {}) }), day: state.day, n: n ?? null };
        console.log(`👥 pals (web) ${r.op} @${s.handle}: ${r.ok ? 'ok' : r.reason}`);
        if (r.op === 'join' && r.ok) {
          const pl = state.pals?.list?.find((z) => z.members.includes(s.handle));
          if (pl && pl.leader !== s.handle) { const m = moveToPals(state, theme, loadMap(theme), s, pl.leader); if (!m.ok) s.palsRes.move = m.reason; console.log(`👥 přesun k veliteli @${s.handle} → @${pl.leader}: ${m.reason}`); }
        }
        if (n != null) s.palsLog = [...(s.palsLog || []), s.palsRes].slice(-12);
      };
      if (typeof p.palsCmd === 'string' && p.palsCmd.length <= 80 && s.status !== 'fallen') {
        const seen = createHash('sha256').update(p.palsN == null ? p.palsCmd : `${p.palsCmd}#${p.palsN}`).digest('hex').slice(0, 12);
        if (s.palsSeen !== seen) { s.palsSeen = seen; pals(p.palsCmd, p.palsN); }
      }
      // 22. 12.: fronta příkazů „číslo#příkaz:den“. Dřív bylo v profilu místo jen na jeden: kdo poslal dva během 5 minut (vyhodit dva hráče, otevřít družstvo), o první tiše přišel
      if (Array.isArray(p.palsQ) && s.status !== 'fallen') for (const x of p.palsQ.slice(0, 12)) {
        const m = typeof x === 'string' && x.length <= 100 && /^(\d{10,15})#(.+)$/.exec(x), n = m && Number(m[1]);
        if (!m || n <= (s.palsN || 0)) continue;
        s.palsN = n; pals(m[2], n);
      }
      // dobrovolník na výpravu z webu (tlačítko Volunteer), platí jen pro právě otevřenou výpravu
      if (typeof p.volunteer === 'string' && p.volunteer === state.valley?.open?.id) console.log(`⚑ výprava (web) @${s.handle}: ${volunteer(state, theme, s, 'web').reason}`);
    } catch (e) { console.warn(`⚠ profil ${owners.get(d.id)?.handle}: ${e.message}`); }
    state.profilesSyncedAt = new Date(readAt).toISOString();
  } catch (e) {
    console.warn('Firestore:', e.message);
  }
  // oprava (jednorázová): voják je ve hře převzatý, ale claims/{uid} zůstal „pending“ (web pak nenabízí převelení ani dopis)
  if (db && !process.env.DRY_RUN && (state.claimSyncV || 0) < 1) try {
    const own = state.soldiers.filter((s) => s.claimed && s.ownerUid);
    let fixed = 0;
    for (let i = 0; i < own.length; i += 100) {
      const part = own.slice(i, i + 100);
      const docs = await db.getAll(...part.map((s) => db.collection('claims').doc(s.ownerUid)));
      for (const [k, d] of docs.entries()) {
        if (d.exists && d.get('handle') === part[k].handle && d.get('status') === 'pending') {
          await d.ref.update({ status: 'done', verifiedAt: new Date() });
          fixed++;
          console.log(`✓ převzetí dopsáno do Firestore @${part[k].handle}`);
        }
      }
    }
    console.log(`kontrola převzetí: ${own.length} vojáků, opraveno ${fixed}`);
    state.claimSyncV = 1;
  } catch (e) {
    console.warn('claim sync:', e.message);
  }
  for (const s of wiringReturns(state, theme)) console.log(`⛓ nezvěstný se vrátil na wiring party @${s.handle}`);
  for (const s of applyTransfers(state, theme, story)) console.log(`⇄ @${s.handle} převelen: ${s.archetype}`);

  for (const mid of voteMedia) if (posts.some((p) => p.id === mid)) { (voices.scanned ??= {})[mid] = true; voicesDirty = true; }
  if (state.vote?.perFaction && posts.some((p) => p.id === state.vote.mediaId)) state.vote.recounted = 1;
  if (voicesDirty && !process.env.DRY_RUN) fs.writeFileSync(VOICES, JSON.stringify(voices, null, 1) + '\n');
  console.log(`hlasy fronty: ${Object.values(voices.posts).reduce((a, l) => a + l.length, 0)} delších komentářů pod hlasováním`);
  if (state.pilotCall) console.log(`✈ přihlášky pilotů: +${pilotApps}, celkem ${Object.keys(state.pilotCall.apps).length}`);
  if (state.tankCall) console.log(`▣ přihlášky tankistů: +${tankApps}, celkem ${Object.keys(state.tankCall.apps).length}`);
  if (state.shells) console.log(`💥 granáty: +${shellsAdded}, celkem ${state.shells.counts.join(' : ')}`);
  console.log(`hotovo: +${enlisted} rekrutů, ${claimed} převzetí, celkem ${state.soldiers.length}, followers ${state.followers}`);
  if (process.env.DRY_RUN) return;
  saveState(state);
  writePublic(state, theme);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
